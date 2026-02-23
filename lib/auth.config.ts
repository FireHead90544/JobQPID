import type { NextAuthConfig } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";

// edge-safe auth config (no prisma, no bcrypt, no node modules)
// used by middleware only
export const authConfig: NextAuthConfig = {
    pages: {
        signIn: "/auth/signin",
    },
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        }),
        // credentials stub (actual auth happens in full auth.ts)
        CredentialsProvider({
            name: "credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            authorize: () => null,
        }),
    ],
    callbacks: {
        authorized({ auth, request: { nextUrl } }) {
            const isLoggedIn = !!auth?.user;
            const protectedPaths = ["/dashboard", "/onboarding", "/booking", "/mentors"];
            const isProtected = protectedPaths.some((p) => nextUrl.pathname.startsWith(p));

            if (isProtected && !isLoggedIn) {
                return false; // redirect to signIn page
            }

            // redirect logged-in users away from auth pages
            const isAuthPage = nextUrl.pathname.startsWith("/auth/");
            if (isAuthPage && isLoggedIn) {
                return Response.redirect(new URL("/dashboard", nextUrl));
            }

            return true;
        },
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id;
            }
            return token;
        },
        async session({ session, token }) {
            if (token?.id) {
                session.user.id = token.id as string;
            }
            return session;
        },
    },
    session: { strategy: "jwt" },
};
