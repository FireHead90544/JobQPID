"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateReadinessScore, generateGapAnalysis } from "@/lib/gemini";

export async function generateAnalysis() {
    const session = await auth();
    if (!session?.user?.id) return { error: "Unauthorized" };

    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        include: {
            targetCompanies: true,
            resume: true,
        },
    });

    if (!user || !user.roleType || !user.techRole) {
        return { error: "Please complete onboarding first" };
    }

    const input = {
        roleType: user.roleType,
        techRole: user.techRole,
        confidenceLevel: user.confidenceLevel || 3,
        targetCompanies: user.targetCompanies.map((tc) => ({
            companyName: tc.companyName,
            companyCategory: tc.companyCategory,
        })),
        resumeData: user.resume
            ? {
                extractedSkills: user.resume.extractedSkills,
                extractedProjects: user.resume.extractedProjects,
                roleAlignment: user.resume.roleAlignment,
            }
            : null,
    };

    // generate score
    const { score, explanation } = await generateReadinessScore(input);

    // generate gaps
    const gaps = await generateGapAnalysis(input, score);

    // save results
    const result = await prisma.readinessResult.create({
        data: {
            userId: session.user.id,
            score,
            explanation,
            gaps: JSON.stringify(gaps),
        },
    });

    return {
        success: true,
        result: {
            id: result.id,
            score: result.score,
            explanation: result.explanation,
            gaps,
        },
    };
}

export async function getLatestAnalysis() {
    const session = await auth();
    if (!session?.user?.id) return null;

    const result = await prisma.readinessResult.findFirst({
        where: { userId: session.user.id },
        orderBy: { createdAt: "desc" },
    });

    if (!result) return null;

    return {
        id: result.id,
        score: result.score,
        explanation: result.explanation,
        gaps: JSON.parse(result.gaps) as {
            title: string;
            description: string;
            severity: string;
        }[],
        createdAt: result.createdAt,
    };
}
