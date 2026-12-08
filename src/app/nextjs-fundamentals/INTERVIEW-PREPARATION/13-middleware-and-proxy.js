/*
===============================================================================
  FILE: 13-middleware-and-proxy.js
  TOPICS: middleware.js vs Next.js 16 proxy.js, config.matcher, Auth Redirects & Role-Based Protection
  TARGET VERSIONS: Next.js 16.4.6 (`proxy.js`) & Next.js 13–15 (`middleware.js`)
  QUESTIONS:
   25. Middleware (and proxy.js in newer versions): what it is and its use cases
   26. Build an auth redirect and role-based protection
===============================================================================
*/

// ============================================================================
// QUESTION 25: Middleware (and proxy.js in newer versions): what it is and its use cases (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests the Next.js request-interception layer—AND catches whether you stay up to
   date with **Next.js 16**, which deprecated `middleware.js` and renamed it to **`proxy.js`**!

3. What problem it solves:
   Intercepts incoming requests *before* routes render—ideal for fast URL redirects,
   rewrites (A/B testing, multi-tenant subdomains), setting security/locale headers,
   and optimistic cookie-presence redirects.

4. Explanation in simple English:
   - **Version Difference (CRITICAL for Next.js 16!)**:
     - **Next.js 13–15**: File is named `middleware.js` (or `.ts`) exporting `middleware(request)`,
       running on the **Edge Runtime** by default (Node runtime experimental in 15.2+).
     - **Next.js 16**: `middleware.js` is deprecated and renamed to **`proxy.js`** (exporting `proxy(request)`),
       running on the **Node.js runtime** to clarify its role at the network boundary!
   - **Where it lives**: Root of project (`./proxy.js` or `./src/proxy.js`, next to `app/`).
   - **Common Use Cases**:
     1) Fast optimistic auth redirect if session cookie is missing.
     2) URL rewrites (`tenant.app.com` -> `/tenants/tenant/...`) & A/B testing cookies.
     3) Locale detection & redirecting `/ -> /en`.
     4) Injecting security headers or rate-limit checks.
   - **Golden Limitation**: Keep it fast and lightweight—don't run heavy DB queries or treat it as your ONLY security gate!

5. Code: Next.js 16 `proxy.js` (with Next 15 `middleware.js` note) + `config.matcher`

Folder structure:
  src/
  ├── proxy.js          # Next.js 16 (replaces middleware.js!)
  └── app/
      ├── page.js
      └── ...

// src/proxy.js (Next.js 16)
// (In Next.js 13-15: name this file `src/middleware.js` and export `function middleware(request)`)
import { NextResponse } from "next/server";

export function proxy(request) {
  const { pathname } = request.nextUrl;

  // Example 1: Redirect legacy URL `/old-blog` -> `/blog`
  if (pathname === "/old-blog") {
    return NextResponse.redirect(new URL("/blog", request.url), 308);
  }

  // Example 2: Rewrite `/docs` internally to `/en/docs` without changing browser URL
  if (pathname.startsWith("/docs")) {
    return NextResponse.rewrite(new URL(`/en${pathname}`, request.url));
  }

  // Example 3: Continue and attach custom response header
  const response = NextResponse.next();
  response.headers.set("x-handled-by", "nextjs-proxy");
  return response;
}

// WRONG WAY: Omitting `config.matcher`!
// Without a matcher, proxy/middleware runs on EVERY `/_next/static/*.js`, CSS, and image request!
// RIGHT WAY: Exclude static assets & images with a negative regex matcher:
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$).*)"],
};

6. How it works / flow:
   - Incoming HTTP request arrives -> Next.js checks `config.matcher` -> runs `proxy(request)` BEFORE any Server Component, static cache, or Route Handler -> either redirects (`NextResponse.redirect`), rewrites (`NextResponse.rewrite`), returns early JSON (`NextResponse.json`), or forwards (`NextResponse.next()`).

7. Edge cases and gotchas:
   - **Infinite Redirect Loop**: If `proxy` redirects `/dashboard -> /login` AND ALSO matches `/login` and redirects logged-out users somehow, the browser loops! Always check `!pathname.startsWith("/login")`.
   - **Cannot put `proxy.js` inside `app/`**: Must live at project root (or `src/proxy.js` alongside `src/app/`).
   - **Next.js 16 migration codemod**: `npx @next/codemod@latest middleware-to-proxy .` automatically renames `middleware` -> `proxy`.

8. Performance, SEO and security notes:
   - **CVE-2025-29927 lesson**: NEVER rely solely on `middleware.js` / `proxy.js` as your only authentication check! Always enforce real session + role verification in your Data Access Layer (DAL), Server Components, Server Actions, and Route Handlers!

9. Sample usage:
   - Place `src/proxy.js` next to `src/app/`, visit `/old-blog` (redirects 308 to `/blog`), and inspect response headers for `x-handled-by: nextjs-proxy`.

10. Common follow-up questions:
    - Q: Why did Next.js 16 rename `middleware.js` to `proxy.js`?
      A: To clearly express its purpose as a network-boundary request proxy (routing, rewrites, headers, optimistic checks) and discourage treating it like Express middleware that runs heavy DB queries or full app auth logic.
    - Q: What is the difference between `NextResponse.redirect()` and `NextResponse.rewrite()`?
      A: `redirect()` sends an HTTP 307/308 instructing the browser to change its URL bar; `rewrite()` silently serves content from a different internal path while keeping the browser's URL unchanged.
    - Q: Why exclude `_next/static` and `_next/image` in `config.matcher`?
      A: Otherwise auth/redirect rules can accidentally block your JS bundles, CSS stylesheets, and images from loading!

11. Mistakes to avoid:
    - Leaving out `config.matcher` (causes proxy to run on every static asset and slows the app).
    - Trusting `proxy.js` alone for security without verifying sessions inside Server Actions, Route Handlers, and Data Access Layer functions.

12. One-line answer:
    "`proxy.js` (named `middleware.js` in Next.js 13–15) intercepts requests at the network boundary before routes render for fast redirects, rewrites, and headers—always scoped with `config.matcher` and paired with server-side auth checks."
*/


// ============================================================================
// QUESTION 26: Build an auth redirect and role-based protection (Medium / Hard)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests building a practical two-layer route protection flow:
   (1) fast optimistic cookie/JWT check in `proxy.js` (with `?callbackUrl=` redirect), AND
   (2) authoritative role verification inside protected Server Components / Data Access Layer!

3. What problem it solves:
   Redirects unauthenticated visitors straight to `/login` cleanly while preventing
   regular `"user"` accounts from accessing `/admin`—even if someone forges a cookie!

4. Explanation in simple English:
   - **Basic version**: checks whether a `session` cookie exists in `proxy.js`; if not, redirects `/dashboard` to `/login`.
   - **Improved version**:
     1) **Layer 1 (`src/proxy.js`)**: Checks cookie + parses/verifies signed HMAC/JWT token (using Web Crypto `crypto.subtle` or `jose`), redirects unauthenticated requests to `/login?next=/dashboard/settings`, and redirects non-admin users away from `/admin` to `/unauthorized`!
     2) **Layer 2 (`src/lib/auth.js` + `app/admin/page.js`)**: Performs authoritative server-side session + role verification inside the Data Access Layer so security never depends solely on `proxy.js`!
*/

// 5a. Basic Auth Redirect (`src/proxy.js`)
/*
// src/proxy.js
import { NextResponse } from "next/server";

export function proxy(request) {
  const token = request.cookies.get("session")?.value;
  if (!token && request.nextUrl.pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/dashboard/:path*"] };
*/

// 5b. Improved Auth Redirect + Role-Based Protection (`proxy.js` + DAL verification)

// Folder structure:
//   src/
//   ├── lib/
//   │   └── session.js          # Server-side HMAC token signer & verifier
//   ├── proxy.js                # Optimistic boundary redirect + role gate
//   └── app/
//       ├── unauthorized/page.js
//       ├── login/page.js
//       └── admin/page.js       # Authoritative DAL role check!

// src/lib/session.js (Zero-dependency Web Crypto HMAC session verification)
const SECRET = process.env.AUTH_SECRET || "dev-only-secret-change-in-prod";

export async function verifySessionCookie(token) {
  if (!token || !token.includes(".")) return null;
  const [payloadB64, sigHex] = token.split(".");
  try {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(SECRET),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );
    const sigBytes = Uint8Array.from(sigHex.match(/.{1,2}/g).map((b) => parseInt(b, 16)));
    const isValid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes,
      new TextEncoder().encode(payloadB64)
    );
    if (!isValid) return null;
    const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
    if (payload.exp && Date.now() > payload.exp) return null;
    return payload; // e.g., { userId: "u1", role: "admin", exp: ... }
  } catch {
    return null;
  }
}

// src/proxy.js (Next.js 16)
import { NextResponse } from "next/server";
// In real project: import { verifySessionCookie } from "@/lib/session";

const PROTECTED_PREFIXES = ["/dashboard", "/admin"];
const ADMIN_PREFIX = "/admin";

export async function proxy(request) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get("session")?.value;
  const session = await verifySessionCookie(token);

  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));

  // 1. Unauthenticated access to protected path -> redirect to /login?next=...
  if (isProtected && !session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Role check for /admin -> non-admin redirected to /unauthorized
  if (pathname.startsWith(ADMIN_PREFIX) && session?.role !== "admin") {
    return NextResponse.redirect(new URL("/unauthorized", request.url));
  }

  // 3. Logged-in user visiting /login -> bounce to /dashboard
  if (pathname === "/login" && session) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/login"],
};

// src/app/admin/page.js (Layer 2: Authoritative Server Component DAL verification!)
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function AdminPage() {
  const token = (await cookies()).get("session")?.value;
  const session = await verifySessionCookie(token);

  if (!session) redirect("/login?next=/admin");
  if (session.role !== "admin") redirect("/unauthorized");

  return <h1>Admin Console — Welcome {session.userId}</h1>;
}

/*
6. How it works / flow:
   - **Logged out visits `/admin?tab=users`**: `proxy.js` detects missing/invalid `session` cookie and redirects to `/login?next=%2Fadmin%3Ftab%3Dusers`.
   - **User with `role: "member"` visits `/admin`**: `proxy.js` verifies HMAC signature, sees `role !== "admin"`, and redirects to `/unauthorized`.
   - **Defense in depth**: `AdminPage` ALSO verifies `session` and `role === "admin"` directly using `await cookies()` before fetching or rendering any admin data!

7. Edge cases and gotchas:
   - **Open Redirect Vulnerability on `?next=`**: After login, NEVER blindly call `redirect(next)` if `next` is `"https://evil.com"`! Always validate `next.startsWith("/") && !next.startsWith("//")`!
   - **Checking ONLY `if (cookie)` without verifying signature**: Any user can open DevTools and set `document.cookie = "session=admin"`! Always verify HMAC/JWT signature or lookup server session in DB!
   - **Prefetching `/admin` while logged out**: Make sure `/login` redirect doesn't break client router cache when user logs in (`router.refresh()` after login!).

8. Performance, SEO and security notes:
   - Always validate `next` redirect targets against relative paths (`/^\/(?!\/)/`) to prevent phishing Open Redirects.
   - Store session tokens in `httpOnly`, `secure`, `sameSite: "lax"` cookies—never `localStorage`.

9. Sample usage:
   - Visit `/admin` logged out -> redirects to `/login?next=%2Fadmin`. Sign in with `role: "member"` -> redirects to `/unauthorized`. Sign in with `role: "admin"` -> loads `Admin Console`.

10. Common follow-up questions:
    - Q: Why check `session` in BOTH `proxy.js` AND `AdminPage`?
      A: `proxy.js` provides fast early redirects before rendering, while the Data Access Layer / `page.js` enforces real authorization right next to the data (defense-in-depth!).
    - Q: How do you prevent an Open Redirect attack with `?next=`?
      A: Validate `const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";`.
    - Q: Why use Web Crypto (`crypto.subtle`) instead of Node `crypto` or `jsonwebtoken` if running in Edge Middleware?
      A: Edge Runtime (Next 13–15 `middleware.js`) lacks Node's `crypto` module (`jose` or `crypto.subtle` work in both Edge and Node, whereas Next 16 `proxy.js` runs on Node.js!).

11. Mistakes to avoid:
    - Checking `if (request.cookies.has("session"))` without verifying the token's cryptographic signature or expiry.
    - Allowing external URLs in `?next=https://attacker.com`.

12. One-line answer:
    "Use `proxy.js` (or `middleware.js` in Next 13–15) to verify the signed session cookie, redirect unauthenticated users to `/login?next=...`, and enforce role checks—always backed by a second authoritative check in your Data Access Layer."
*/
