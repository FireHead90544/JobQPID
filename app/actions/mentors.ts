"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateMentorExplanations } from "@/lib/gemini";

export async function getRecommendedMentors() {
    const session = await auth();
    if (!session?.user?.id) return { error: "Unauthorized" };

    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        include: { targetCompanies: true, resume: true },
    });

    if (!user?.techRole || !user?.roleType) {
        return { error: "Complete onboarding first" };
    }

    // Check if we have cached mentors for the latest analysis
    const latestResult = await prisma.readinessResult.findFirst({
        where: { userId: session.user.id },
        orderBy: { createdAt: "desc" }
    });

    if (latestResult?.recommendedMentors) {
        return { mentors: JSON.parse(latestResult.recommendedMentors) };
    }

    // find mentors matching the user's criteria
    const mentors = await prisma.mentor.findMany({
        include: {
            expertise: true,
            timeSlots: { where: { isBooked: false } },
        },
    });

    // score each mentor by relevance
    const scored = mentors.map((mentor) => {
        let score = 0;

        const hasRoleMatch = mentor.expertise.some(
            (e) => e.techRole === user.techRole
        );
        if (hasRoleMatch) score += 10;

        const hasTypeMatch = mentor.expertise.some(
            (e) => e.roleType === user.roleType
        );
        if (hasTypeMatch) score += 5;

        const hasBothMatch = mentor.expertise.some(
            (e) => e.techRole === user.techRole && e.roleType === user.roleType
        );
        if (hasBothMatch) score += 10;

        if (mentor.timeSlots.length > 0) score += 3;

        return { mentor, score, availableSlots: mentor.timeSlots.length };
    });

    // sort by score descending, take top 5
    scored.sort((a, b) => b.score - a.score);
    const topMentors = scored.slice(0, 5);

    const companyStr =
        user.targetCompanies.length > 0
            ? user.targetCompanies
                .map((c) => c.companyName || c.companyCategory)
                .join(", ")
            : "tech companies";

    const gapsArray = latestResult?.gaps ? JSON.parse(latestResult.gaps) as { title: string, description: string }[] : [];
    const gapsList = gapsArray.map(g => g.title).join(", ");

    // single batched LLM call for all mentor explanations
    const explanations = await generateMentorExplanations(
        {
            techRole: user.techRole!,
            roleType: user.roleType!,
            targetCompanies: companyStr,
            gaps: gapsList,
            resumeData: user.resume ? {
                extractedSkills: user.resume.extractedSkills,
                extractedProjects: user.resume.extractedProjects
            } : null
        },
        topMentors.map(({ mentor }) => ({
            id: mentor.id,
            name: mentor.name,
            company: mentor.company,
            role: mentor.role,
            bio: mentor.bio,
        }))
    );

    const results = topMentors.map(({ mentor, availableSlots }) => ({
        id: mentor.id,
        name: mentor.name,
        company: mentor.company,
        role: mentor.role,
        bio: mentor.bio,
        imageUrl: mentor.imageUrl,
        expertise: mentor.expertise.map((e) => ({
            techRole: e.techRole,
            roleType: e.roleType,
        })),
        availableSlots,
        whyThisMentor: explanations[mentor.id] || `${mentor.name} has relevant experience at ${mentor.company}.`,
    }));

    // Cache results in the latest readiness result
    if (latestResult) {
        await prisma.readinessResult.update({
            where: { id: latestResult.id },
            data: { recommendedMentors: JSON.stringify(results) }
        });
    }

    return { mentors: results };
}

export async function getAllMentors(filters?: {
    techRole?: string;
    roleType?: string;
}) {
    const where = filters
        ? {
            expertise: {
                some: {
                    ...(filters.techRole && { techRole: filters.techRole }),
                    ...(filters.roleType && { roleType: filters.roleType }),
                },
            },
        }
        : {};

    const mentors = await prisma.mentor.findMany({
        where,
        include: {
            expertise: true,
            timeSlots: { where: { isBooked: false } },
        },
    });

    return mentors.map((m) => ({
        id: m.id,
        name: m.name,
        company: m.company,
        role: m.role,
        bio: m.bio,
        imageUrl: m.imageUrl,
        expertise: m.expertise.map((e) => ({
            techRole: e.techRole,
            roleType: e.roleType,
        })),
        availableSlots: m.timeSlots.length,
    }));
}
