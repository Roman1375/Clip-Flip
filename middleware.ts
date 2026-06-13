import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import aj, { createMiddleware, detectBot, shield } from "./lib/arcjet";

// Arcjet protection: shield + bot detection, applied to every matched request.
const validate = aj
    .withRule(
        shield({
            mode: "LIVE",
        })
    )
    .withRule(
        detectBot({
            mode: "LIVE",
            allow: ["CATEGORY:SEARCH_ENGINE", "G00G1E_CRAWLER"],
        })
    );

// Auth gate: redirect to /sign-in when the Better Auth session cookie is absent.
// This is an optimistic, cookie-only check (no network call) so it runs safely in
// the Edge runtime. Full session validation still happens in server actions/pages
// via auth.api.getSession().
const authGate = async (request: NextRequest) => {
    const sessionCookie = getSessionCookie(request);

    if (!sessionCookie) {
        return NextResponse.redirect(new URL("/sign-in", request.url));
    }

    return NextResponse.next();
};

// Run Arcjet first; if the request is allowed, fall through to the auth gate.
export default createMiddleware(validate, authGate);

export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico|sign-in|assets).*)"],
};
