import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

interface ReadinessInput {
    roleType: string;
    techRole: string;
    confidenceLevel: number;
    targetCompanies: { companyName: string | null; companyCategory: string | null }[];
    resumeData?: {
        extractedSkills: string | null;
        extractedProjects: string | null;
        roleAlignment: string | null;
    } | null;
}

interface GapItem {
    title: string;
    description: string;
    severity: "HIGH" | "MEDIUM" | "LOW";
}

export async function generateReadinessScore(input: ReadinessInput) {
    const companyInfo = input.targetCompanies.length > 0
        ? input.targetCompanies.map(c => c.companyName || c.companyCategory).join(", ")
        : "No specific companies targeted";

    const resumeInfo = input.resumeData
        ? `Resume uploaded - Skills: ${input.resumeData.extractedSkills || "N/A"}, Projects: ${input.resumeData.extractedProjects || "N/A"}`
        : "No resume uploaded";

    const prompt = `You are a career readiness assessment system. Evaluate this candidate and return a JSON response.

Candidate Profile:
- Preparing for: ${input.roleType} position
- Target role: ${input.techRole}
- Self-assessed confidence: ${input.confidenceLevel}/5
- Target companies: ${companyInfo}
- ${resumeInfo}

Return ONLY valid JSON (no markdown, no code fences):
{
  "score": <number between 0 and 100>,
  "explanation": "<2-3 sentence explanation of the score>"
}

Be realistic. A confidence of 1-2 with no resume should score 15-35. Confidence 3 with some signals should be 35-55. Confidence 4-5 with good signals should be 55-80. Almost nobody scores above 85 without strong signals. Scale accordingly.`;

    try {
        const response = await ai.models.generateContent({
            model: "gemma-4-31b-it",
            contents: prompt,
            config: {
                temperature: 0.1,
                maxOutputTokens: 8192
            }
        });
        const text = response.text || "";
        const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        return JSON.parse(cleaned) as { score: number; explanation: string };
    } catch (err) {
        console.error("Gemini readiness score error:", err);
        const base = (input.confidenceLevel / 5) * 60;
        const resumeBonus = input.resumeData ? 15 : 0;
        return {
            score: Math.min(Math.round(base + resumeBonus), 100),
            explanation: "Score generated using fallback calculation. AI service was temporarily unavailable.",
        };
    }
}

export async function generateGapAnalysis(input: ReadinessInput, score: number): Promise<GapItem[]> {
    const companyInfo = input.targetCompanies.length > 0
        ? input.targetCompanies.map(c => c.companyName || c.companyCategory).join(", ")
        : "general companies";

    const prompt = `You are a career gap analysis system. Based on this candidate's profile, identify their top gaps.

Candidate:
- Role: ${input.techRole} (${input.roleType})
- Readiness score: ${score}/100
- Confidence: ${input.confidenceLevel}/5
- Target: ${companyInfo}
- Has resume: ${input.resumeData ? "Yes" : "No"}
- Resume data: ${input.resumeData ? JSON.stringify(input.resumeData) : "N/A"}

Return ONLY valid JSON array (no markdown, no code fences):
[
  { "title": "<short gap title>", "description": "<actionable 1-sentence advice>", "severity": "HIGH|MEDIUM|LOW" }
]

Return 3-5 gaps. Be specific and actionable. Focus on practical things they can fix.`;

    try {
        const response = await ai.models.generateContent({
            model: "gemma-4-31b-it",
            contents: prompt,
            config: {
                temperature: 0.2,
                maxOutputTokens: 8192
            }
        });
        const text = response.text || "";
        const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        return JSON.parse(cleaned) as GapItem[];
    } catch (err) {
        console.error("Gemini gap analysis error:", err);
        return [
            { title: "Resume Enhancement", description: "Tailor your resume to highlight relevant skills for the target role.", severity: "HIGH" },
            { title: "Project Portfolio", description: "Build 2-3 projects that demonstrate your expertise in the target tech stack.", severity: "HIGH" },
            { title: "Interview Preparation", description: "Practice common technical interview questions for your role.", severity: "MEDIUM" },
        ];
    }
}

export async function generateMentorExplanations(
    userProfile: {
        techRole: string;
        roleType: string;
        targetCompanies: string;
        gaps?: string;
        resumeData?: { extractedSkills: string | null; extractedProjects: string | null } | null;
    },
    mentorProfiles: { id: string; name: string; company: string; role: string; bio: string }[]
): Promise<Record<string, string>> {
    if (mentorProfiles.length === 0) return {};

    const mentorList = mentorProfiles
        .map((m, i) => `${i + 1}. ${m.name} — ${m.role} at ${m.company}. Bio: ${m.bio}`)
        .join("\n");

    const gapsInfo = userProfile.gaps ? `\n- Identified Gaps: ${userProfile.gaps}` : "";
    const resumeInfo = userProfile.resumeData
        ? `\n- Current Skills: ${userProfile.resumeData.extractedSkills || "N/A"}\n- Experience: ${userProfile.resumeData.extractedProjects ? userProfile.resumeData.extractedProjects.replace(/\n/g, " ") : "N/A"}`
        : "";

    const prompt = `You are a career mentor matcher tying candidate needs to seasoned professionals. For each mentor, write exactly 2 sentences explaining why they are a great match. Be specific, personal, and tie the mentor's explicit experience directly to the student's goals and identified skill gaps.

Student Profile:
- Wants: ${userProfile.techRole} ${userProfile.roleType} role
- Targeting: ${userProfile.targetCompanies}${gapsInfo}${resumeInfo}

Mentors:
${mentorList}

Return ONLY a valid JSON object (no markdown, no code fences) where keys are the mentor numbers (as strings) and values are the 2-sentence explanations:
{"1": "explanation for mentor 1", "2": "explanation for mentor 2", ...}`;

    try {
        const response = await ai.models.generateContent({
            model: "gemma-4-31b-it",
            contents: prompt,
            config: {
                temperature: 0.4,
                maxOutputTokens: 8192
            }
        });
        const text = response.text || "";
        const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        const parsed = JSON.parse(cleaned) as Record<string, string>;

        const mapped: Record<string, string> = {};
        mentorProfiles.forEach((m, i) => {
            mapped[m.id] = parsed[String(i + 1)] || `${m.name} at ${m.company} has experience relevant to your career goals.`;
        });
        return mapped;
    } catch (err) {
        console.error("Gemini batch mentor explanation error:", err);
        const fallback: Record<string, string> = {};
        mentorProfiles.forEach((m) => {
            fallback[m.id] = `${m.name} has relevant experience at ${m.company} that aligns with your career goals.`;
        });
        return fallback;
    }
}

export async function extractResumeData(
    resumeText: string,
    roleType: string,
    techRole: string
): Promise<{ extractedSkills: string; extractedProjects: string; roleAlignment: string } | null> {
    const prompt = `You are an expert technical recruiter analyzing a resume.
Target Role: ${techRole} (${roleType})

Resume Text:
${resumeText.substring(0, 10000)} // max 10k chars

Analyze the resume and extract the following:
1. extractedSkills: A comma-separated list of the 10 most prominent technical skills (e.g. "React, Node.js, Python, AWS").
2. extractedProjects: A 2-sentence summary (each) of all their technical project or experience.
3. roleAlignment: A 3-sentence assessment of how well their resume aligns with the target role of ${techRole}.

Return ONLY valid JSON (no markdown, no code fences):
{
  "extractedSkills": "skill1, skill2, ...",
  "extractedProjects": "Project 1 summary. \\nProject 2 summary.",
  "roleAlignment": "alignment assessment"
}

Note: Use the exact literal string "\\n" (backslash n) to separate projects instead of actual newlines, to ensure the output is valid parsable JSON.`;

    try {
        const response = await ai.models.generateContent({
            model: "gemma-4-31b-it",
            contents: prompt,
            config: {
                temperature: 0.1,
                maxOutputTokens: 8192
            }
        });
        const text = response.text || "";
        const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        return JSON.parse(cleaned) as { extractedSkills: string; extractedProjects: string; roleAlignment: string };
    } catch (err) {
        console.error("Gemini resume extraction error:", err);
        return null; // return null so we don't save garbage
    }
}
