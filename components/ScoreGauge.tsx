"use client";

import { useEffect, useState } from "react";

interface ScoreGaugeProps {
    score: number;
    size?: number;
    label?: string;
}

export function ScoreGauge({ score, size = 180, label }: ScoreGaugeProps) {
    const [animatedScore, setAnimatedScore] = useState(0);

    const radius = (size - 20) / 2;
    const circumference = 2 * Math.PI * radius;
    const progress = (animatedScore / 100) * circumference;
    const offset = circumference - progress;

    // color based on score
    const getColor = (s: number) => {
        if (s >= 70) return "#22c55e"; // green
        if (s >= 45) return "#F59E0B"; // amber
        return "#ef4444"; // red
    };

    useEffect(() => {
        // animate counting up
        const duration = 1500;
        const steps = 60;
        const increment = score / steps;
        let current = 0;
        const timer = setInterval(() => {
            current += increment;
            if (current >= score) {
                setAnimatedScore(score);
                clearInterval(timer);
            } else {
                setAnimatedScore(Math.round(current));
            }
        }, duration / steps);

        return () => clearInterval(timer);
    }, [score]);

    return (
        <div className="flex flex-col items-center gap-2">
            <div className="relative" style={{ width: size, height: size }}>
                <svg
                    width={size}
                    height={size}
                    className="-rotate-90"
                    viewBox={`0 0 ${size} ${size}`}
                >
                    {/* bg circle */}
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="8"
                        className="text-muted/30"
                    />
                    {/* progress circle */}
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="none"
                        stroke={getColor(animatedScore)}
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        className="transition-all duration-1000 ease-out"
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span
                        className="text-4xl font-bold"
                        style={{ color: getColor(animatedScore) }}
                    >
                        {animatedScore}
                    </span>
                    <span className="text-xs text-muted-foreground">/ 100</span>
                </div>
            </div>
            {label && (
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
            )}
        </div>
    );
}
