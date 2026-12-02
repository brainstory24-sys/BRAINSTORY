import { randomBytes } from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";
import { buildContentSecurityPolicy } from "@/lib/security-headers";
import { SESSION_COOKIE, verifySession } from "@/lib/session";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const PUBLIC_API = new Set(["/api/contact", "/api/subscribe"]);
const production = process.env.NODE_ENV === "production";

function isSameOrigin(request: NextRequest): boolean {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite === "cross-site") return false;
  const origin = request.headers.get("origin");
  if (!origin) return fetchSite !== "same-site";

  try {
    // Compare against the host serving this request. SITE_URL is the canonical
    // public URL, but production can also be reached through an allowed alias
    // (for example, the hosting provider's domain); browser same-origin
    // requests from that host must still be accepted.
    return origin === request.nextUrl.origin;
  } catch {
    return false;
  }
}

function apiError(status: 401 | 403) {
  return NextResponse.json(
    { success: false, error: status === 401 ? "Unauthorized" : "Forbidden" },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname.replace(/\/$/, "");
  const isApi = pathname.startsWith("/api/");
  if (isApi && MUTATING_METHODS.has(request.method) && !isSameOrigin(request)) {
    return apiError(403);
  }

  const isAdminPage = pathname === "/app" || pathname.startsWith("/app/");
  if (isAdminPage || (isApi && !PUBLIC_API.has(pathname))) {
    const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);
    if (!session) {
      if (isApi) return apiError(401);
      const response = NextResponse.redirect(new URL("/auth/login", request.url));
      response.headers.set("Cache-Control", "no-store");
      return response;
    }
  }

  if (!production || isApi) return NextResponse.next();

  const nonce = randomBytes(18).toString("base64");
  const policy = buildContentSecurityPolicy(nonce);
  const headers = new Headers(request.headers);
  headers.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/((?!_next/|favicon\\.ico|icon\\.png|apple-icon\\.png|robots\\.txt|sitemap\\.xml|uploads/|brand/|hero/|SAWIR/).*)"],
};
