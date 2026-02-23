export function Footer() {
    return (
        <footer className="border-t border-border/40 bg-background/50">
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                    <div className="flex items-center gap-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-md gradient-bg">
                            <span className="text-[10px] font-bold text-white">Q</span>
                        </div>
                        <span className="text-sm font-semibold">
                            Job<span className="text-[#4F46E5]">QPID</span>
                        </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        &copy; {new Date().getFullYear()} JobQPID. Your AI-powered career companion.
                    </p>
                </div>
            </div>
        </footer>
    );
}
