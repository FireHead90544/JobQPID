import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default async function AdminBookingsPage() {
    const session = await auth();
    if (!session || session.user?.email !== process.env.ADMIN_EMAIL) {
        redirect("/dashboard");
    }

    const mentors = await prisma.mentor.findMany({
        include: {
            bookings: {
                include: {
                    user: true,
                    timeSlot: true,
                },
                orderBy: {
                    createdAt: "desc",
                },
            },
        },
    });

    // filter only mentors that have at least one booking
    const mentorsWithBookings = mentors.filter((m) => m.bookings.length > 0);

    return (
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Admin Dashboard</h1>
                <p className="text-muted-foreground mt-1">
                    System view of all mentor bookings
                </p>
            </div>

            {mentorsWithBookings.length === 0 ? (
                <Card className="glass-card text-center py-12">
                    <CardContent>
                        <span className="text-4xl block mb-4">📭</span>
                        <h3 className="text-xl font-semibold">No bookings yet</h3>
                        <p className="text-muted-foreground mt-2">
                            When users book a session, they will appear here.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-6">
                    {mentorsWithBookings.map((mentor) => (
                        <Card key={mentor.id} className="glass-card overflow-hidden">
                            <CardHeader className="bg-muted/30 border-b border-border/50 pb-4">
                                <div className="flex items-center gap-4">
                                    {mentor.imageUrl ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img
                                            src={mentor.imageUrl}
                                            alt={mentor.name}
                                            className="h-12 w-12 rounded-full object-cover border-2 border-background"
                                        />
                                    ) : (
                                        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                            {mentor.name.charAt(0)}
                                        </div>
                                    )}
                                    <div>
                                        <CardTitle className="text-xl">{mentor.name}</CardTitle>
                                        <p className="text-sm text-muted-foreground">
                                            {mentor.role} @ {mentor.company}
                                        </p>
                                    </div>
                                    <Badge variant="secondary" className="ml-auto">
                                        {mentor.bookings.length} Booking{mentor.bookings.length !== 1 ? "s" : ""}
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="divide-y divide-border/50">
                                    {mentor.bookings.map((booking) => (
                                        <div key={booking.id} className="p-4 sm:p-6 hover:bg-muted/10 transition-colors">
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                                <div>
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="font-semibold text-lg">{booking.user.name}</span>
                                                        <Badge variant="outline" className={
                                                            booking.status === "CONFIRMED" ? "border-green-500/30 text-green-500"
                                                                : booking.status === "PENDING" ? "border-yellow-500/30 text-yellow-500"
                                                                    : "border-red-500/30 text-red-500"
                                                        }>
                                                            {booking.status}
                                                        </Badge>
                                                    </div>
                                                    <div className="text-sm text-muted-foreground flex items-center gap-2">
                                                        <span>✉️ {booking.user.email}</span>
                                                        <span>•</span>
                                                        <span>Booked on {booking.createdAt.toLocaleDateString()}</span>
                                                    </div>
                                                </div>
                                                <div className="text-right bg-primary/5 rounded-lg border border-primary/10 p-3 min-w-[200px]">
                                                    <div className="text-sm font-medium">Session Time</div>
                                                    <div className="text-sm text-muted-foreground mt-1">
                                                        {DAYS[booking.timeSlot.dayOfWeek]}
                                                    </div>
                                                    <div className="text-sm font-medium gradient-text">
                                                        {booking.timeSlot.startTime} - {booking.timeSlot.endTime}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
