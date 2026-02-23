"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { StepProgress } from "@/components/StepProgress";
import { saveOnboardingData, completeOnboarding } from "@/app/actions/auth";
import { toast } from "sonner";

const ROLE_TYPES = [
    { value: "INTERNSHIP", label: "Internship", icon: "🎓", desc: "Looking for internship opportunities" },
    { value: "FULLTIME", label: "Full-time Job", icon: "💼", desc: "Ready for a full-time position" },
];

const TECH_ROLES = [
    { value: "FRONTEND", label: "Frontend Developer", icon: "🎨" },
    { value: "BACKEND", label: "Backend Developer", icon: "⚙️" },
    { value: "FULLSTACK", label: "Full-Stack Developer", icon: "🔗" },
    { value: "DATA_ANALYST", label: "Data Analyst", icon: "📊" },
    { value: "AI_ML", label: "AI/ML Engineer", icon: "🧠" },
    { value: "PRODUCT_MANAGER", label: "Product Manager", icon: "📱" },
    { value: "UI_UX", label: "UI/UX Designer", icon: "✨" },
    { value: "QA", label: "QA / Automation", icon: "🧪" },
];

const POPULAR_COMPANIES = [
    "Google", "Microsoft", "Amazon", "Flipkart", "Razorpay",
    "Swiggy", "Zomato", "Cred", "PhonePe", "Atlassian",
    "Paytm", "Zerodha", "Meesho", "Ola",
];

const COMPANY_CATEGORIES = [
    { value: "PRODUCT", label: "Product Company", icon: "🏢" },
    { value: "SERVICE", label: "Service Company", icon: "🏗️" },
    { value: "STARTUP", label: "Startup", icon: "🚀" },
];

const STEP_LABELS = ["Role Type", "Tech Role", "Companies", "Confidence", "Resume"];

export default function OnboardingPage() {
    const router = useRouter();
    const fileRef = useRef<HTMLInputElement>(null);

    const [step, setStep] = useState(1);
    const [saving, setSaving] = useState(false);

    // form state
    const [roleType, setRoleType] = useState("");
    const [techRole, setTechRole] = useState("");
    const [hasTarget, setHasTarget] = useState<boolean | null>(null);
    const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
    const [companyCategory, setCompanyCategory] = useState("");
    const [confidence, setConfidence] = useState(3);
    const [resumeFile, setResumeFile] = useState<File | null>(null);
    const [resumeUploaded, setResumeUploaded] = useState(false);

    const totalSteps = 5;

    function toggleCompany(company: string) {
        setSelectedCompanies((prev) => {
            if (prev.includes(company)) return prev.filter((c) => c !== company);
            if (prev.length >= 3) {
                toast.error("You can select up to 3 companies");
                return prev;
            }
            return [...prev, company];
        });
    }

    async function handleNext() {
        setSaving(true);

        try {
            if (step === 1 && roleType) {
                await saveOnboardingData({ roleType });
            } else if (step === 2 && techRole) {
                await saveOnboardingData({ techRole });
            } else if (step === 3) {
                const companies = hasTarget
                    ? selectedCompanies.map((c) => ({ companyName: c }))
                    : companyCategory
                        ? [{ companyCategory }]
                        : [];
                await saveOnboardingData({ targetCompanies: companies });
            } else if (step === 4) {
                await saveOnboardingData({ confidenceLevel: confidence });
            }

            if (step < totalSteps) {
                setStep(step + 1);
            }
        } catch {
            toast.error("Failed to save. Please try again.");
        } finally {
            setSaving(false);
        }
    }

    async function uploadResume(): Promise<boolean> {
        if (!resumeFile || resumeUploaded) return true;

        try {
            const formData = new FormData();
            formData.append("resume", resumeFile);

            const res = await fetch("/api/upload", { method: "POST", body: formData });
            const data = await res.json();

            if (!res.ok) throw new Error(data.error);
            setResumeUploaded(true);
            toast.success("Resume uploaded!");
            return true;
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Upload failed");
            return false;
        }
    }

    async function handleFinish() {
        if (saving) return; // prevent double clicks
        setSaving(true);

        try {
            // upload resume only if file is selected and not already uploaded
            if (resumeFile && !resumeUploaded) {
                const uploaded = await uploadResume();
                if (!uploaded) {
                    setSaving(false);
                    return;
                }
            }

            await completeOnboarding();
            window.location.href = "/dashboard";
        } catch (err) {
            console.error("Finish error:", err);
            toast.error("Something went wrong. Please try again.");
            setSaving(false);
        }
    }

    function canProceed() {
        switch (step) {
            case 1: return !!roleType;
            case 2: return !!techRole;
            case 3: return hasTarget !== null && (hasTarget ? selectedCompanies.length > 0 : !!companyCategory);
            case 4: return true;
            case 5: return true;
            default: return false;
        }
    }

    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-8">
            <div className="w-full max-w-2xl">
                <StepProgress currentStep={step} totalSteps={totalSteps} stepLabels={STEP_LABELS} />

                <Card className="glass-card">
                    <CardContent className="p-6 sm:p-8">
                        {/* step 1: role type */}
                        {step === 1 && (
                            <div className="space-y-6">
                                <div>
                                    <h2 className="text-2xl font-bold mb-1">What are you preparing for?</h2>
                                    <p className="text-sm text-muted-foreground">This helps us tailor your experience</p>
                                </div>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    {ROLE_TYPES.map((rt) => (
                                        <button
                                            key={rt.value}
                                            onClick={() => setRoleType(rt.value)}
                                            className={`
                        p-5 rounded-xl border-2 text-left transition-all hover:shadow-md
                        ${roleType === rt.value
                                                    ? "border-[#4F46E5] bg-[#4F46E5]/5 shadow-sm"
                                                    : "border-border hover:border-[#4F46E5]/30"
                                                }
                      `}
                                        >
                                            <span className="text-2xl">{rt.icon}</span>
                                            <h3 className="mt-2 font-semibold">{rt.label}</h3>
                                            <p className="text-xs text-muted-foreground mt-1">{rt.desc}</p>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* step 2: tech role */}
                        {step === 2 && (
                            <div className="space-y-6">
                                <div>
                                    <h2 className="text-2xl font-bold mb-1">Choose your target tech role</h2>
                                    <p className="text-sm text-muted-foreground">Select the role you&apos;re aiming for</p>
                                </div>
                                <div className="grid gap-3">
                                    {TECH_ROLES.map((tr) => (
                                        <button
                                            key={tr.value}
                                            onClick={() => setTechRole(tr.value)}
                                            className={`
                        flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all hover:shadow-md
                        ${techRole === tr.value
                                                    ? "border-[#4F46E5] bg-[#4F46E5]/5 shadow-sm"
                                                    : "border-border hover:border-[#4F46E5]/30"
                                                }
                      `}
                                        >
                                            <span className="text-xl">{tr.icon}</span>
                                            <span className="font-medium">{tr.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* step 3: company targeting */}
                        {step === 3 && (
                            <div className="space-y-6">
                                <div>
                                    <h2 className="text-2xl font-bold mb-1">Do you have a target company?</h2>
                                    <p className="text-sm text-muted-foreground">We&apos;ll customize your analysis accordingly</p>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    <button
                                        onClick={() => { setHasTarget(true); setCompanyCategory(""); }}
                                        className={`p-4 rounded-xl border-2 text-left transition-all ${hasTarget === true ? "border-[#4F46E5] bg-[#4F46E5]/5" : "border-border hover:border-[#4F46E5]/30"
                                            }`}
                                    >
                                        <span className="font-medium">Yes, I have targets</span>
                                    </button>
                                    <button
                                        onClick={() => { setHasTarget(false); setSelectedCompanies([]); }}
                                        className={`p-4 rounded-xl border-2 text-left transition-all ${hasTarget === false ? "border-[#4F46E5] bg-[#4F46E5]/5" : "border-border hover:border-[#4F46E5]/30"
                                            }`}
                                    >
                                        <span className="font-medium">Not sure yet</span>
                                    </button>
                                </div>

                                {hasTarget === true && (
                                    <div>
                                        <Label className="text-sm mb-3 block">Select up to 3 companies</Label>
                                        <div className="flex flex-wrap gap-2">
                                            {POPULAR_COMPANIES.map((c) => (
                                                <button
                                                    key={c}
                                                    onClick={() => toggleCompany(c)}
                                                    className={`
                            px-3 py-1.5 rounded-full text-sm transition-all border
                            ${selectedCompanies.includes(c)
                                                            ? "border-[#4F46E5] bg-[#4F46E5]/10 text-[#4F46E5]"
                                                            : "border-border hover:border-[#4F46E5]/30"
                                                        }
                          `}
                                                >
                                                    {c}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {hasTarget === false && (
                                    <div>
                                        <Label className="text-sm mb-3 block">Select a company category</Label>
                                        <div className="grid gap-3 sm:grid-cols-3">
                                            {COMPANY_CATEGORIES.map((cc) => (
                                                <button
                                                    key={cc.value}
                                                    onClick={() => setCompanyCategory(cc.value)}
                                                    className={`
                            p-4 rounded-xl border-2 text-center transition-all
                            ${companyCategory === cc.value
                                                            ? "border-[#4F46E5] bg-[#4F46E5]/5"
                                                            : "border-border hover:border-[#4F46E5]/30"
                                                        }
                          `}
                                                >
                                                    <span className="text-xl block">{cc.icon}</span>
                                                    <span className="text-sm font-medium mt-1 block">{cc.label}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* step 4: confidence */}
                        {step === 4 && (
                            <div className="space-y-6">
                                <div>
                                    <h2 className="text-2xl font-bold mb-1">How confident are you right now?</h2>
                                    <p className="text-sm text-muted-foreground">Be honest — it helps us help you better</p>
                                </div>

                                <div className="py-8">
                                    <div className="flex items-center justify-between mb-4 text-sm text-muted-foreground">
                                        <span>Just starting</span>
                                        <span>Almost ready</span>
                                    </div>

                                    <div className="flex items-center justify-center gap-4">
                                        {[1, 2, 3, 4, 5].map((level) => (
                                            <button
                                                key={level}
                                                onClick={() => setConfidence(level)}
                                                className={`
                          flex h-14 w-14 items-center justify-center rounded-xl text-lg font-bold transition-all
                          ${confidence === level
                                                        ? "gradient-bg text-white scale-110 shadow-lg shadow-[#4F46E5]/30"
                                                        : "bg-muted/50 text-muted-foreground hover:bg-muted"
                                                    }
                        `}
                                            >
                                                {level}
                                            </button>
                                        ))}
                                    </div>

                                    <p className="text-center mt-4 text-sm text-muted-foreground">
                                        {confidence <= 2 && "No worries — everyone starts somewhere!"}
                                        {confidence === 3 && "Good starting point — let's push you further."}
                                        {confidence >= 4 && "Great confidence! Let's validate and sharpen it."}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* step 5: resume */}
                        {step === 5 && (
                            <div className="space-y-6">
                                <div>
                                    <h2 className="text-2xl font-bold mb-1">Upload your resume</h2>
                                    <p className="text-sm text-muted-foreground">Optional, but recommended for better accuracy</p>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <span className="text-green-500">✓</span> Improves readiness score accuracy
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <span className="text-green-500">✓</span> Helps us recommend better mentors
                                    </div>
                                </div>

                                <div
                                    onClick={() => fileRef.current?.click()}
                                    className="cursor-pointer rounded-xl border-2 border-dashed border-border hover:border-[#4F46E5]/30 p-8 text-center transition-all hover:bg-[#4F46E5]/5"
                                >
                                    <input
                                        ref={fileRef}
                                        type="file"
                                        accept=".pdf,.doc,.docx"
                                        className="hidden"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0] || null;
                                            setResumeFile(file);
                                            setResumeUploaded(false); // reset if they pick a new file
                                        }}
                                    />
                                    {resumeFile ? (
                                        <div>
                                            <span className="text-3xl block mb-2">📄</span>
                                            <p className="font-medium text-sm">{resumeFile.name}</p>
                                            <p className="text-xs text-muted-foreground mt-1">
                                                {resumeUploaded ? "✓ Uploaded — click to change" : "Selected — will upload on finish"}
                                            </p>
                                        </div>
                                    ) : (
                                        <div>
                                            <span className="text-3xl block mb-2">📤</span>
                                            <p className="font-medium text-sm">Click to select your resume</p>
                                            <p className="text-xs text-muted-foreground mt-1">PDF or DOC, max 5MB</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* nav buttons */}
                        <div className="flex items-center justify-between mt-8 pt-6 border-t border-border/40">
                            <Button
                                variant="ghost"
                                onClick={() => setStep(step - 1)}
                                disabled={step === 1}
                            >
                                ← Back
                            </Button>

                            {step < totalSteps ? (
                                <Button
                                    className="gradient-bg text-white hover:opacity-90"
                                    onClick={handleNext}
                                    disabled={!canProceed() || saving}
                                >
                                    {saving ? "Saving..." : "Continue →"}
                                </Button>
                            ) : (
                                <Button
                                    className="gradient-bg text-white hover:opacity-90"
                                    onClick={handleFinish}
                                    disabled={saving}
                                >
                                    {saving ? "Finishing..." : "Finish & See Results →"}
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
