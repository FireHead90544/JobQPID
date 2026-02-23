import Link from "next/link";
import { auth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { UserNav } from "@/components/UserNav";

export async function Navbar() {
    const session = await auth();

    return (
        <nav className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                <Link href="/" className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-bg">
                        <span className="text-sm font-bold text-white">Q</span>
                    </div>
                    <span className="text-xl font-bold tracking-tight">
                        Job<span className="text-[#4F46E5]">QPID</span>
                    </span>
                </Link>

                <div className="flex items-center gap-4">
                    {session?.user ? (
                        <>
                            <Link href="/dashboard">
                                <Button variant="ghost" size="sm">
                                    Dashboard
                                </Button>
                            </Link>
                            <Link href="/mentors">
                                <Button variant="ghost" size="sm">
                                    Mentors
                                </Button>
                            </Link>
                            <UserNav user={session.user} />
                        </>
                    ) : (
                        <>
                            <Link href="/auth/signin">
                                <Button variant="ghost" size="sm">
                                    Sign In
                                </Button>
                            </Link>
                            <Link href="/auth/signup">
                                <Button
                                    size="sm"
                                    className="gradient-bg text-white hover:opacity-90 transition-opacity"
                                >
                                    Get Started
                                </Button>
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}
