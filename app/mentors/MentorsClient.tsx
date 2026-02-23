"use client";

import { useState, useEffect } from "react";
import { MentorCard } from "@/components/MentorCard";
import { Button } from "@/components/ui/button";
import { getAllMentors } from "@/app/actions/mentors";

const TECH_ROLES = [
    { value: "", label: "All Roles" },
    { value: "FRONTEND", label: "Frontend" },
    { value: "BACKEND", label: "Backend" },
    { value: "FULLSTACK", label: "Full-Stack" },
    { value: "DATA_ANALYST", label: "Data Analyst" },
    { value: "AI_ML", label: "AI/ML" },
    { value: "PRODUCT_MANAGER", label: "Product" },
    { value: "UI_UX", label: "Design" },
    { value: "QA", label: "QA" },
];

const ROLE_TYPES = [
    { value: "", label: "All Types" },
    { value: "INTERNSHIP", label: "Internship" },
    { value: "FULLTIME", label: "Full-time" },
];

interface Mentor {
    id: string;
    name: string;
    company: string;
    role: string;
    bio: string;
    imageUrl: string | null;
    expertise: { techRole: string; roleType: string }[];
    availableSlots: number;
}

export function MentorsClient() {
    const [mentors, setMentors] = useState<Mentor[]>([]);
    const [loading, setLoading] = useState(true);
    const [techRole, setTechRole] = useState("");
    const [roleType, setRoleType] = useState("");

    async function loadMentors() {
        setLoading(true);
        try {
            const filters: { techRole?: string; roleType?: string } = {};
            if (techRole) filters.techRole = techRole;
            if (roleType) filters.roleType = roleType;

            const data = await getAllMentors(Object.keys(filters).length > 0 ? filters : undefined);
            setMentors(data);
        } catch {
            console.error("Failed to load mentors");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadMentors();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [techRole, roleType]);

    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">
                    Browse <span className="gradient-text">Mentors</span>
                </h1>
                <p className="text-muted-foreground mt-1">
                    Find the perfect mentor for your career journey
                </p>
            </div>

            {/* filters */}
            <div className="flex flex-wrap gap-2 mb-8">
                {TECH_ROLES.map((r) => (
                    <Button
                        key={r.value}
                        variant={techRole === r.value ? "default" : "outline"}
                        size="sm"
                        onClick={() => setTechRole(r.value)}
                        className={
                            techRole === r.value
                                ? "gradient-bg text-white hover:opacity-90"
                                : ""
                        }
                    >
                        {r.label}
                    </Button>
                ))}
                <div className="w-px bg-border mx-2" />
                {ROLE_TYPES.map((r) => (
                    <Button
                        key={r.value}
                        variant={roleType === r.value ? "default" : "outline"}
                        size="sm"
                        onClick={() => setRoleType(r.value)}
                        className={
                            roleType === r.value
                                ? "gradient-bg text-white hover:opacity-90"
                                : ""
                        }
                    >
                        {r.label}
                    </Button>
                ))}
            </div>

            {/* grid */}
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <div className="h-12 w-12 rounded-full border-4 border-[#4F46E5] border-t-transparent animate-spin" />
                </div>
            ) : mentors.length > 0 ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {mentors.map((m) => (
                        <MentorCard key={m.id} {...m} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-20">
                    <span className="text-4xl block mb-3">🔍</span>
                    <p className="text-muted-foreground">
                        No mentors match your filters. Try adjusting them.
                    </p>
                </div>
            )}
        </div>
    );
}
