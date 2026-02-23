"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function getMentorWithSlots(mentorId: string) {
    const mentor = await prisma.mentor.findUnique({
        where: { id: mentorId },
        include: {
            expertise: true,
            timeSlots: {
                where: { isBooked: false },
                orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
            },
        },
    });

    if (!mentor) return null;

    return {
        id: mentor.id,
        name: mentor.name,
        company: mentor.company,
        role: mentor.role,
        bio: mentor.bio,
        imageUrl: mentor.imageUrl,
        expertise: mentor.expertise,
        timeSlots: mentor.timeSlots.map((s) => ({
            id: s.id,
            dayOfWeek: s.dayOfWeek,
            startTime: s.startTime,
            endTime: s.endTime,
        })),
    };
}

export async function createBooking(mentorId: string, timeSlotId: string) {
    const session = await auth();
    if (!session?.user?.id) return { error: "Unauthorized" };

    // check if slot is still available
    const slot = await prisma.timeSlot.findUnique({
        where: { id: timeSlotId },
    });

    if (!slot || slot.isBooked) {
        return { error: "This time slot is no longer available" };
    }

    // create booking and mark slot as booked in a transaction
    const booking = await prisma.$transaction(async (tx) => {
        await tx.timeSlot.update({
            where: { id: timeSlotId },
            data: { isBooked: true },
        });

        return tx.booking.create({
            data: {
                userId: session.user.id,
                mentorId,
                timeSlotId,
                status: "CONFIRMED",
            },
            include: {
                mentor: true,
                timeSlot: true,
            },
        });
    });

    return {
        success: true,
        booking: {
            id: booking.id,
            mentorName: booking.mentor.name,
            mentorCompany: booking.mentor.company,
            dayOfWeek: booking.timeSlot.dayOfWeek,
            startTime: booking.timeSlot.startTime,
            endTime: booking.timeSlot.endTime,
            status: booking.status,
        },
    };
}

export async function getUserBookings() {
    const session = await auth();
    if (!session?.user?.id) return [];

    const bookings = await prisma.booking.findMany({
        where: { userId: session.user.id },
        include: {
            mentor: true,
            timeSlot: true,
        },
        orderBy: { createdAt: "desc" },
    });

    return bookings.map((b) => ({
        id: b.id,
        mentorName: b.mentor.name,
        mentorCompany: b.mentor.company,
        dayOfWeek: b.timeSlot.dayOfWeek,
        startTime: b.timeSlot.startTime,
        endTime: b.timeSlot.endTime,
        status: b.status,
        createdAt: b.createdAt,
    }));
}
