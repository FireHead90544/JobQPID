import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface GapCardProps {
    title: string;
    description: string;
    severity: string;
}

export function GapCard({ title, description, severity }: GapCardProps) {
    const severityConfig = {
        HIGH: {
            color: "bg-red-500/10 text-red-500 border-red-500/20",
            icon: "🔴",
        },
        MEDIUM: {
            color: "bg-amber-500/10 text-amber-500 border-amber-500/20",
            icon: "🟡",
        },
        LOW: {
            color: "bg-green-500/10 text-green-500 border-green-500/20",
            icon: "🟢",
        },
    };

    const config = severityConfig[severity as keyof typeof severityConfig] || severityConfig.MEDIUM;

    return (
        <Card className="glass-card hover:border-[#4F46E5]/30 transition-colors">
            <CardContent className="flex items-start gap-3 p-4">
                <span className="text-lg mt-0.5">{config.icon}</span>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                        <h4 className="font-medium text-sm">{title}</h4>
                        <Badge variant="outline" className={`text-[10px] shrink-0 ${config.color}`}>
                            {severity}
                        </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                        {description}
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}
