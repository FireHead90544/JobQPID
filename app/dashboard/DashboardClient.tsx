"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScoreGauge } from "@/components/ScoreGauge";
import { GapCard } from "@/components/GapCard";
import { MentorCard } from "@/components/MentorCard";
import { generateAnalysis } from "@/app/actions/analysis";
import { getRecommendedMentors } from "@/app/actions/mentors";
import { toast } from "sonner";

const roleLabels: Record<string, string> = {
    FRONTEND: "Frontend",
    BACKEND: "Backend",
    FULLSTACK: "Full-Stack",
    DATA_ANALYST: "Data Analyst",
    AI_ML: "AI/ML Engineer",
    PRODUCT_MANAGER: "Product Manager",
    UI_UX: "UI/UX Designer",
    QA: "QA / Automation",
    INTERNSHIP: "Internship",
    FULLTIME: "Full-time",
};

interface DashboardClientProps {
    user: {
        name: string;
        roleType: string;
        techRole: string;
        targetCompanies: string[];
        hasResume: boolean;
    };
    existingResult: {
        score: number;
        explanation: string;
        gaps: { title: string; description: string; severity: string }[];
    } | null;
}

interface MentorData {
    id: string;
    name: string;
    company: string;
    role: string;
    bio: string;
    imageUrl: string | null;
    expertise: { techRole: string; roleType: string }[];
    availableSlots: number;
    whyThisMentor: string;
}

export function DashboardClient({ user, existingResult }: DashboardClientProps) {
    const router = useRouter();
    const [result, setResult] = useState(existingResult);
    const [analyzing, setAnalyzing] = useState(false);
    const [mentors, setMentors] = useState<MentorData[]>([]);
    const [loadingMentors, setLoadingMentors] = useState(false);

    const companyStr = user.targetCompanies.filter(Boolean).join(", ") || "General";
    const goalStr = `${roleLabels[user.techRole]} ${roleLabels[user.roleType]} @ ${companyStr}`;

    async function handleAnalyze() {
        setAnalyzing(true);
        try {
            const res = await generateAnalysis();
            if ("error" in res) {
                toast.error(res.error);
            } else if (res.result) {
                setResult(res.result);
                toast.success("Analysis complete!");
            }
        } catch {
            toast.error("Analysis failed. Please try again.");
        } finally {
            setAnalyzing(false);
        }
    }

    async function loadMentors() {
        setLoadingMentors(true);
        try {
            const res = await getRecommendedMentors();
            if ("error" in res) {
                toast.error(res.error);
            } else if (res.mentors) {
                setMentors(res.mentors);
            }
        } catch {
            toast.error("Failed to load mentors");
        } finally {
            setLoadingMentors(false);
        }
    }

    const hasFetched = useRef(false);

    // auto-generate on mount if no results
    useEffect(() => {
        if (hasFetched.current) return;
        hasFetched.current = true;

        if (!existingResult) {
            handleAnalyze();
        }
        loadMentors();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            {/* header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold">
                    Welcome back, <span className="gradient-text">{user.name}</span>
                </h1>
                <p className="text-muted-foreground mt-1">
                    Your goal: {goalStr}
                </p>
            </div>

            <div className="grid gap-8 lg:grid-cols-3">
                {/* left column: score + gaps */}
                <div className="lg:col-span-2 space-y-6">
                    {/* readiness score */}
                    <Card className="glass-card">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle className="text-xl">Readiness Score</CardTitle>
                                <p className="text-sm text-muted-foreground mt-1">
                                    Your readiness for {roleLabels[user.techRole]} {roleLabels[user.roleType]}
                                </p>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => router.push("/onboarding")}
                                disabled={analyzing}
                            >
                                Restart Onboarding
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {analyzing && !result ? (
                                <div className="flex flex-col items-center py-12">
                                    <div className="h-12 w-12 rounded-full border-4 border-[#4F46E5] border-t-transparent animate-spin mb-4" />
                                    <p className="text-sm text-muted-foreground">AI is analyzing your profile...</p>
                                </div>
                            ) : result ? (
                                <div className="flex flex-col sm:flex-row items-center gap-8">
                                    <ScoreGauge score={result.score} label="Readiness Score" />
                                    <div className="flex-1">
                                        <p className="text-sm text-muted-foreground leading-relaxed">
                                            {result.explanation}
                                        </p>
                                    </div>
                                </div>
                            ) : null}
                        </CardContent>
                    </Card>

                    {/* gap analysis */}
                    {result && result.gaps.length > 0 && (
                        <Card className="glass-card">
                            <CardHeader>
                                <CardTitle className="text-xl">Gap Analysis</CardTitle>
                                <p className="text-sm text-muted-foreground">
                                    Top gaps you need to fix
                                </p>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {result.gaps.map((gap, i) => (
                                    <GapCard key={i} {...gap} />
                                ))}
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* right column: mentor recommendations */}
                <div className="space-y-6">
                    <Card className="glass-card">
                        <CardHeader>
                            <CardTitle className="text-xl">Recommended Mentors</CardTitle>
                            <p className="text-sm text-muted-foreground">
                                Based on your goal: {goalStr}
                            </p>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {loadingMentors ? (
                                <div className="flex flex-col items-center py-8">
                                    <div className="h-10 w-10 rounded-full border-4 border-[#7C3AED] border-t-transparent animate-spin mb-3" />
                                    <p className="text-sm text-muted-foreground">Finding best mentors...</p>
                                </div>
                            ) : mentors.length > 0 ? (
                                mentors.map((mentor) => (
                                    <MentorCard key={mentor.id} {...mentor} />
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground text-center py-4">
                                    No mentors found for your criteria
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
