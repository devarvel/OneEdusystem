
import { NextRequest, NextResponse } from "next/server";

export const config = {
    matcher: [
        /*
         * Match all paths except for:
         * 1. /api routes
         * 2. /_next (Next.js internals)
         * 3. /_static (inside /public)
         * 4. all root files inside /public (e.g. /favicon.ico)
         */
        "/((?!api/|_next/|_static/|_vercel|[\\w-]+\\.\\w+).*)",
    ],
};

const rateLimit = new Map();

export default async function middleware(req: NextRequest) {
    const ip = (req as any).ip || req.headers.get("x-forwarded-for") || "127.0.0.1";
    const limit = 100; // Requests per minute
    const windowMs = 60 * 1000;

    if (!rateLimit.has(ip)) {
        rateLimit.set(ip, { count: 0, lastReset: Date.now() });
    }

    const data = rateLimit.get(ip);

    if (Date.now() - data.lastReset > windowMs) {
        data.count = 0;
        data.lastReset = Date.now();
    }

    data.count++;

    if (data.count > limit) {
        return new NextResponse("Too Many Requests", { status: 429 });
    }

    const url = req.nextUrl;
    const hostname = req.headers.get("host")!;

    // Handle localhost vs production domains
    // Allow configured root domain or localhost:3000
    const searchParams = req.nextUrl.searchParams.toString();
    const path = `${url.pathname}${searchParams.length > 0 ? `?${searchParams}` : ""}`;

    // Enhanced Root Domain Detection
    let currentHost: string;
    const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN;
    const isVercelDomain = hostname.includes("vercel.app");
    const isLocalhost = hostname.includes("localhost");

    if (
        hostname === "oneedu.com" ||
        hostname === "www.oneedu.com" ||
        isVercelDomain ||
        (rootDomain && hostname === rootDomain) ||
        (isLocalhost && (hostname === "localhost" || hostname === "localhost:3000"))
    ) {
        currentHost = "ROOT";
    } else {
        // If defined, remove the root domain from the hostname to get the tenant
        if (rootDomain) {
            currentHost = hostname.replace(`.${rootDomain}`, "");
        } else {
            // Fallback for custom domains or when env var is missing
            currentHost = hostname.split(".")[0];
        }
    }

    // DEBUG LOGGING
    console.log(`[Middleware] Host: ${hostname} | RootDomain: ${rootDomain} | ResolvedHost: ${currentHost} | Path: ${path} | IsAPI: ${path.startsWith('/api')}`);

    // Rewrite logic with header injection for Layout access

    // Rewrite logic with header injection for Layout access
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set('x-invoke-path', path);

    if (currentHost === 'ROOT') {
        return NextResponse.next({
            request: {
                headers: requestHeaders,
            },
        });
    }

    // It's a tenant subdomain
    console.log(`[Middleware] Rewriting to: /(tenant)/${currentHost}${path}`);
    return NextResponse.rewrite(
        new URL(`/(tenant)/${currentHost}${path}`, req.url),
        {
            request: {
                headers: requestHeaders,
            },
        }
    );
}
