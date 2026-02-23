import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { BookingClient } from "./BookingClient";
import { getMentorWithSlots } from "@/app/actions/booking";

interface BookingPageProps {
    params: Promise<{ mentorId: string }>;
}

export default async function BookingPage({ params }: BookingPageProps) {
    const session = await auth();
    if (!session?.user?.id) redirect("/auth/signin");

    const { mentorId } = await params;
    const mentor = await getMentorWithSlots(mentorId);

    if (!mentor) redirect("/mentors");

    return <BookingClient mentor={mentor} />;
}
