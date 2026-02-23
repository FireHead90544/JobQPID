"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

interface BookingInfo {
    id: string;
    mentorName: string;
    mentorCompany: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    status: string;
}

export default function ConfirmationPage() {
    const [booking, setBooking] = useState<BookingInfo | null>(null);

    useEffect(() => {
        const stored = sessionStorage.getItem("lastBooking");
        if (stored) {
            setBooking(JSON.parse(stored));
            sessionStorage.removeItem("lastBooking");
        }
    }, []);

    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
            <Card className="w-full max-w-md glass-card text-center">
                <CardContent className="p-8">
                    <div className="mb-6">
                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10">
                            <span className="text-3xl">✅</span>
                        </div>
                        <h1 className="text-2xl font-bold mb-2">Booking Confirmed!</h1>
                        <p className="text-sm text-muted-foreground">
                            Your mentor session has been booked successfully.
                        </p>
                    </div>

                    {booking && (
                        <div className="rounded-xl bg-muted/30 p-4 mb-6 text-left space-y-2">
                            <div className="flex justify-between">
                                <span className="text-sm text-muted-foreground">Mentor</span>
                                <span className="text-sm font-medium">{booking.mentorName}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-sm text-muted-foreground">Company</span>
                                <span className="text-sm font-medium">{booking.mentorCompany}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-sm text-muted-foreground">Day</span>
                                <span className="text-sm font-medium">{DAYS[booking.dayOfWeek]}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-sm text-muted-foreground">Time</span>
                                <span className="text-sm font-medium">
                                    {booking.startTime} - {booking.endTime}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-sm text-muted-foreground">Status</span>
                                <span className="text-sm font-medium text-green-500">{booking.status}</span>
                            </div>
                        </div>
                    )}

                    <div className="flex flex-col gap-3">
                        <Link href="/dashboard">
                            <Button className="w-full gradient-bg text-white hover:opacity-90">
                                Back to Dashboard
                            </Button>
                        </Link>
                        <Link href="/mentors">
                            <Button variant="outline" className="w-full">
                                Browse More Mentors
                            </Button>
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
