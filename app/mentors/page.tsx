import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { MentorsClient } from "./MentorsClient";

export default async function MentorsPage() {
    const session = await auth();
    if (!session?.user?.id) redirect("/auth/signin");

    return <MentorsClient />;
}
