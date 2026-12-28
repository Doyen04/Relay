import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";

const PROTECTED_PREFIXES = ["/workspace", "/admin", "/settings"];
const AUTH_PATHS = new Set([
    "/sign-in",
    "/sign-up",
    "/forgot-password",
    "/reset-password",
    "/verify-email",
]);

function isProtectedPath(pathname: string): boolean {
    return PROTECTED_PREFIXES.some(
        (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    );
}

function withSecurityHeaders(response: NextResponse): NextResponse {
    response.headers.set("X-Content-Type-Options", "nosniff");
    response.headers.set("X-Frame-Options", "DENY");
    response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    return response;
}

export async function proxy(request: NextRequest): Promise<NextResponse> {
    const { pathname, search } = request.nextUrl;
    const sessionCookie = getSessionCookie(request);

    if (AUTH_PATHS.has(pathname) && sessionCookie) {
        try {
            const session = await auth.api.getSession({ headers: request.headers });
            if (session?.user.emailVerified) {
                const requestedNext = request.nextUrl.searchParams.get("next");
                const defaultPath = session.user.isAdmin ? "/admin" : "/workspace";
                let destination = new URL(defaultPath, request.url);

                if (requestedNext?.startsWith("/") && !requestedNext.startsWith("//")) {
                    const candidate = new URL(requestedNext, request.url);
                    if (candidate.origin === request.nextUrl.origin) destination = candidate;
                }

                return withSecurityHeaders(NextResponse.redirect(destination));
            }
        } catch (error) {
            console.error("Proxy auth session check failed:", error);
        }
    }

    if (isProtectedPath(pathname) && !sessionCookie) {
        const signInUrl = request.nextUrl.clone();
        signInUrl.pathname = "/sign-in";
        signInUrl.search = "";
        signInUrl.searchParams.set("next", `${pathname}${search}`);
        return withSecurityHeaders(NextResponse.redirect(signInUrl));
    }

    return withSecurityHeaders(NextResponse.next());
}

export const config = {
    matcher: [
        "/((?!api|_next/static|_next/image|favicon\\.png|sw\\.js|manifest\\.webmanifest|icons|robots\\.txt|sitemap\\.xml).*)",
    ],
};
