import Link from "next/link";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface MentorCardProps {
    id: string;
    name: string;
    company: string;
    role: string;
    bio: string;
    expertise: { techRole: string; roleType: string }[];
    availableSlots: number;
    whyThisMentor?: string;
    showBookButton?: boolean;
}

const roleLabels: Record<string, string> = {
    FRONTEND: "Frontend",
    BACKEND: "Backend",
    FULLSTACK: "Full-Stack",
    DATA_ANALYST: "Data Analyst",
    AI_ML: "AI/ML Engineer",
    PRODUCT_MANAGER: "Product Manager",
    UI_UX: "UI/UX Designer",
    QA: "QA",
    INTERNSHIP: "Internship",
    FULLTIME: "Full-time",
};

export function MentorCard({
    id,
    name,
    company,
    role,
    bio,
    expertise,
    availableSlots,
    whyThisMentor,
    showBookButton = true,
}: MentorCardProps) {
    const initials = name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase();

    // unique roles for display
    const uniqueRoles = [...new Set(expertise.map((e) => e.techRole))];

    return (
        <Card className="glass-card hover:border-[#4F46E5]/30 transition-all hover:shadow-lg hover:shadow-[#4F46E5]/5 flex flex-col">
            <CardContent className="p-5 flex-1">
                <div className="flex items-start gap-4 mb-3">
                    <Avatar className="h-12 w-12 shrink-0">
                        <AvatarFallback className="gradient-bg text-white text-sm font-semibold">
                            {initials}
                        </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                        <h3 className="font-semibold text-base">{name}</h3>
                        <p className="text-sm text-muted-foreground">
                            {role} @ {company}
                        </p>
                    </div>
                </div>

                <p className="text-sm text-muted-foreground leading-relaxed mb-3 line-clamp-2">
                    {bio}
                </p>

                <div className="flex flex-wrap gap-1.5 mb-3">
                    {uniqueRoles.map((r) => (
                        <Badge key={r} variant="secondary" className="text-[10px]">
                            {roleLabels[r] || r}
                        </Badge>
                    ))}
                </div>

                {whyThisMentor && (
                    <div className="rounded-lg bg-[#4F46E5]/5 border border-[#4F46E5]/10 p-3 mt-2">
                        <p className="text-xs font-medium text-[#4F46E5] mb-1">
                            Why this mentor?
                        </p>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            {whyThisMentor}
                        </p>
                    </div>
                )}
            </CardContent>

            {showBookButton && (
                <CardFooter className="p-4 pt-0 flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                        {availableSlots > 0
                            ? `${availableSlots} slots available`
                            : "No slots available"}
                    </span>
                    {availableSlots > 0 && (
                        <Link href={`/booking/${id}`}>
                            <Button
                                size="sm"
                                className="gradient-bg text-white hover:opacity-90"
                            >
                                Book Session
                            </Button>
                        </Link>
                    )}
                </CardFooter>
            )}
        </Card>
    );
}
