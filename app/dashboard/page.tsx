import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardClient } from "./DashboardClient";

export default async function DashboardPage() {
    const session = await auth();
    if (!session?.user?.id) redirect("/auth/signin");

    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        include: {
            targetCompanies: true,
            resume: true,
            readinessResults: { orderBy: { createdAt: "desc" }, take: 1 },
        },
    });

    if (!user) redirect("/auth/signin");

    // if not onboarded, redirect
    if (!user.onboardingComplete) redirect("/onboarding");

    const latestResult = user.readinessResults[0] || null;
    const parsedGaps = latestResult
        ? (JSON.parse(latestResult.gaps) as { title: string; description: string; severity: string }[])
        : [];

    return (
        <DashboardClient
            user={{
                name: user.name || "User",
                roleType: user.roleType || "",
                techRole: user.techRole || "",
                targetCompanies: user.targetCompanies.map(
                    (tc) => tc.companyName || tc.companyCategory || ""
                ),
                hasResume: !!user.resume,
            }}
            existingResult={
                latestResult
                    ? {
                        score: latestResult.score,
                        explanation: latestResult.explanation,
                        gaps: parsedGaps,
                    }
                    : null
            }
        />
    );
}
