import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_PREFIXES = ["/workspace", "/admin", "/settings"];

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

export function proxy(request: NextRequest): NextResponse {
    const { pathname, search } = request.nextUrl;
    const sessionCookie = getSessionCookie(request);
    const enforceAuth = process.env.ENFORCE_SESSION_PROXY === "true";

    // Uses Better Auth's session cookie helper. Enable ENFORCE_SESSION_PROXY=true
    // once sign-in/sign-up forms are wired to Better Auth.
    if (enforceAuth && isProtectedPath(pathname) && !sessionCookie) {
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
        "/((?!api|_next/static|_next/image|favicon\\.png|robots\\.txt|sitemap\\.xml).*)",
    ],
};
