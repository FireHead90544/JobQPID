"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { createBooking } from "@/app/actions/booking";
import { toast } from "sonner";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

interface TimeSlot {
    id: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
}

interface BookingClientProps {
    mentor: {
        id: string;
        name: string;
        company: string;
        role: string;
        bio: string;
        expertise: { techRole: string; roleType: string }[];
        timeSlots: TimeSlot[];
    };
}

export function BookingClient({ mentor }: BookingClientProps) {
    const router = useRouter();
    const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
    const [booking, setBooking] = useState(false);

    // group slots by day
    const slotsByDay: Record<number, TimeSlot[]> = {};
    mentor.timeSlots.forEach((slot) => {
        if (!slotsByDay[slot.dayOfWeek]) slotsByDay[slot.dayOfWeek] = [];
        slotsByDay[slot.dayOfWeek].push(slot);
    });

    const initials = mentor.name.split(" ").map((n) => n[0]).join("").toUpperCase();

    async function handleBook() {
        if (!selectedSlot) return;
        setBooking(true);

        try {
            const result = await createBooking(mentor.id, selectedSlot);
            if ("error" in result) {
                toast.error(result.error);
            } else {
                // store booking info for confirmation page
                sessionStorage.setItem("lastBooking", JSON.stringify(result.booking));
                router.push("/booking/confirmation");
            }
        } catch {
            toast.error("Booking failed. Please try again.");
        } finally {
            setBooking(false);
        }
    }

    return (
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
            <Button
                variant="ghost"
                className="mb-6"
                onClick={() => router.back()}
            >
                ← Back
            </Button>

            <div className="grid gap-8 lg:grid-cols-3">
                {/* mentor info */}
                <Card className="glass-card lg:col-span-1">
                    <CardContent className="p-6">
                        <div className="flex flex-col items-center text-center">
                            <Avatar className="h-20 w-20 mb-4">
                                <AvatarFallback className="gradient-bg text-white text-xl font-bold">
                                    {initials}
                                </AvatarFallback>
                            </Avatar>
                            <h2 className="text-xl font-bold">{mentor.name}</h2>
                            <p className="text-sm text-muted-foreground">
                                {mentor.role} @ {mentor.company}
                            </p>
                            <div className="flex flex-wrap gap-1 mt-3 justify-center">
                                {[...new Set(mentor.expertise.map((e) => e.techRole))].map((r) => (
                                    <Badge key={r} variant="secondary" className="text-[10px]">
                                        {r}
                                    </Badge>
                                ))}
                            </div>
                            <p className="text-sm text-muted-foreground mt-4 leading-relaxed">
                                {mentor.bio}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* slot selection */}
                <Card className="glass-card lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Select a Time Slot</CardTitle>
                        <p className="text-sm text-muted-foreground">
                            Pick an available slot that works for you
                        </p>
                    </CardHeader>
                    <CardContent>
                        {Object.keys(slotsByDay).length === 0 ? (
                            <p className="text-center text-muted-foreground py-8">
                                No available slots at the moment. Check back later.
                            </p>
                        ) : (
                            <div className="space-y-6">
                                {Object.entries(slotsByDay)
                                    .sort(([a], [b]) => Number(a) - Number(b))
                                    .map(([day, slots]) => (
                                        <div key={day}>
                                            <h3 className="text-sm font-medium mb-3">
                                                {DAYS[Number(day)]}
                                            </h3>
                                            <div className="flex flex-wrap gap-2">
                                                {slots.map((slot) => (
                                                    <button
                                                        key={slot.id}
                                                        onClick={() => setSelectedSlot(slot.id)}
                                                        className={`
                              px-4 py-2 rounded-lg text-sm font-medium transition-all border
                              ${selectedSlot === slot.id
                                                                ? "border-[#4F46E5] bg-[#4F46E5]/10 text-[#4F46E5]"
                                                                : "border-border hover:border-[#4F46E5]/30 hover:bg-muted/50"
                                                            }
                            `}
                                                    >
                                                        {slot.startTime} - {slot.endTime}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        )}

                        {selectedSlot && (
                            <div className="mt-8 pt-6 border-t border-border/40 flex justify-end">
                                <Button
                                    className="gradient-bg text-white hover:opacity-90"
                                    onClick={handleBook}
                                    disabled={booking}
                                >
                                    {booking ? "Booking..." : "Confirm Booking"}
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
