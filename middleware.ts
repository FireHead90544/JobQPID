import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// pure edge middleware — no nextauth, no prisma, no native modules
// checks for the session cookie that next-auth sets
export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // check for nextauth session token (set by credentials or oauth)
    const sessionToken =
        request.cookies.get("authjs.session-token")?.value ||
        request.cookies.get("__Secure-authjs.session-token")?.value ||
        request.cookies.get("next-auth.session-token")?.value ||
        request.cookies.get("__Secure-next-auth.session-token")?.value;

    const isLoggedIn = !!sessionToken;

    // protect these routes
    const protectedPaths = ["/dashboard", "/onboarding", "/booking", "/mentors", "/admin"];
    const isProtected = protectedPaths.some((p) => pathname.startsWith(p));

    if (isProtected && !isLoggedIn) {
        const signInUrl = new URL("/auth/signin", request.url);
        signInUrl.searchParams.set("callbackUrl", pathname);
        return NextResponse.redirect(signInUrl);
    }

    // redirect signed-in users away from auth pages
    const isAuthPage = pathname.startsWith("/auth/");
    if (isAuthPage && isLoggedIn) {
        return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/dashboard/:path*",
        "/onboarding/:path*",
        "/booking/:path*",
        "/mentors/:path*",
        "/auth/:path*",
        "/admin/:path*",
    ],
};
