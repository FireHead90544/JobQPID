"use client";

interface StepProgressProps {
    currentStep: number;
    totalSteps: number;
    stepLabels: string[];
}

export function StepProgress({ currentStep, totalSteps, stepLabels }: StepProgressProps) {
    return (
        <div className="w-full mb-8">
            <div className="flex items-center justify-between mb-2">
                {Array.from({ length: totalSteps }, (_, i) => {
                    const stepNum = i + 1;
                    const isActive = stepNum === currentStep;
                    const isComplete = stepNum < currentStep;

                    return (
                        <div key={i} className="flex items-center flex-1 last:flex-none">
                            <div className="flex flex-col items-center">
                                <div
                                    className={`
                    flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold transition-all
                    ${isComplete ? "gradient-bg text-white" : ""}
                    ${isActive ? "ring-2 ring-[#4F46E5] ring-offset-2 ring-offset-background gradient-bg text-white" : ""}
                    ${!isActive && !isComplete ? "bg-muted text-muted-foreground" : ""}
                  `}
                                >
                                    {isComplete ? "✓" : stepNum}
                                </div>
                                <span className={`mt-1 text-[10px] hidden sm:block ${isActive ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                                    {stepLabels[i]}
                                </span>
                            </div>
                            {i < totalSteps - 1 && (
                                <div
                                    className={`mx-2 h-[2px] flex-1 transition-colors ${isComplete ? "bg-[#4F46E5]" : "bg-muted"
                                        }`}
                                />
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
