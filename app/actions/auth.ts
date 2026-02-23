"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";

// signup action
const signupSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
});

export async function signUp(formData: FormData) {
    const parsed = signupSchema.safeParse({
        name: formData.get("name"),
        email: formData.get("email"),
        password: formData.get("password"),
    });

    if (!parsed.success) {
        return { error: parsed.error.issues[0].message };
    }

    const { name, email, password } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
        return { error: "An account with this email already exists" };
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await prisma.user.create({
        data: { name, email, password: hashedPassword },
    });

    return { success: true };
}

// save onboarding step data
export async function saveOnboardingData(data: {
    roleType?: string;
    techRole?: string;
    confidenceLevel?: number;
    targetCompanies?: { companyName?: string; companyCategory?: string }[];
}) {
    const session = await auth();
    if (!session?.user?.id) return { error: "Unauthorized" };

    const userId = session.user.id;

    // update user fields
    const updateData: Record<string, unknown> = {};
    if (data.roleType) updateData.roleType = data.roleType;
    if (data.techRole) updateData.techRole = data.techRole;
    if (data.confidenceLevel) updateData.confidenceLevel = data.confidenceLevel;

    if (Object.keys(updateData).length > 0) {
        await prisma.user.update({
            where: { id: userId },
            data: updateData,
        });
    }

    // handle target companies
    if (data.targetCompanies) {
        // remove old ones first
        await prisma.targetCompany.deleteMany({ where: { userId } });
        for (const tc of data.targetCompanies) {
            await prisma.targetCompany.create({
                data: {
                    userId,
                    companyName: tc.companyName || null,
                    companyCategory: tc.companyCategory || null,
                },
            });
        }
    }

    return { success: true };
}

// mark onboarding complete
export async function completeOnboarding() {
    const session = await auth();
    if (!session?.user?.id) return { error: "Unauthorized" };

    // Delete existing analysis to force a recalculation with new inputs
    await prisma.readinessResult.deleteMany({
        where: { userId: session.user.id }
    });

    await prisma.user.update({
        where: { id: session.user.id },
        data: { onboardingComplete: true },
    });

    return { success: true };
}

// get current user profile for client components
export async function getUserProfile() {
    const session = await auth();
    if (!session?.user?.id) return null;

    return prisma.user.findUnique({
        where: { id: session.user.id },
        include: {
            targetCompanies: true,
            resume: true,
            readinessResults: { orderBy: { createdAt: "desc" }, take: 1 },
        },
    });
}
