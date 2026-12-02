// ============================================================
// 1. CONCEPT NAME: Proxy (`proxy.js` in Next.js 16) & Middleware Basics
// ============================================================

/*
2. WHAT IS IT?
**Proxy** (`proxy.js` / `proxy.ts` in Next.js 16+ — previously called **Middleware**
`middleware.js` in Next.js 13–15!) lets you run code **BEFORE** a request completes
and matches a page or Route Handler.
You can redirect, rewrite URLs, add security headers, or check session cookies early.

3. WHY DO WE NEED IT?
Centralizes cross-cutting request logic (redirects, security headers, A/B rewrites,
optimistic cookie checks) in ONE file instead of repeating it on 20 routes.

4. WHAT PROBLEM DOES IT SOLVE?
Intercepts requests at the front gate before routes render.

5. SIMPLE REAL-LIFE ANALOGY
A building reception desk (`proxy.js`): checks your visitor badge (`cookie`) or
redirects you to `/login` before you ever walk to `/dashboard`, and stamps headers
on outgoing visitors!

6. SYNTAX
// Next.js 16 (`src/proxy.js` or root `proxy.js`):
import { NextResponse } from "next/server";
export function proxy(request) {
  return NextResponse.next();
}
export const config = { matcher: ["/dashboard/:path*"] };
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import { NextResponse } from "next/server";

// Example 1 & 2: Next.js 16 `proxy.js` (Redirects + Custom Headers + Matcher)
// Note: In Next.js 14/15 projects, the same file was named `middleware.js` exporting `middleware(request)`.
export function proxy(request) {
  const { pathname } = request.nextUrl;
  const sessionToken = request.cookies.get("session")?.value;

  // Optimistic redirect if visiting `/dashboard` without a session cookie
  if (pathname.startsWith("/dashboard") && !sessionToken) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Allow request to proceed and attach a custom header
  const response = NextResponse.next();
  response.headers.set("x-app-version", "next-16");
  return response;
}

export const config = {
  // Run ONLY on matching paths (skip static files / _next/static!)
  matcher: ["/dashboard/:path*", "/account/:path*"],
};

/*
8. STEP-BY-STEP CODE EXPLANATION
- `proxy(request)` inspects `request.nextUrl.pathname` and `request.cookies`.
- If unauthenticated on `/dashboard/*`, `NextResponse.redirect(...)` redirects to `/login`.
- Otherwise `NextResponse.next()` lets the request continue cleanly with a custom header.
- `config.matcher` ensures Proxy doesn't run needlessly on images or `_next/static`.

9. EXPECTED OUTPUT
Unauthenticated `GET /dashboard` -> 307 Redirect to `/login`.
Authenticated `GET /dashboard` -> proceeds with `x-app-version: next-16` header.

10. REAL-WORLD USAGE
Adding security headers, locale redirects, A/B rewrites, optimistic login redirects.

11. COMMON MISTAKES
- Mistake 1: Doing slow database queries or trusting Proxy ALONE for security!
  Always verify auth/permissions inside Server Components, Server Actions, and Route
  Handlers too (defense in depth!).
- Mistake 2: Omitting `matcher` -> Proxy runs on EVERY static image, CSS, and font request!

12. INTERVIEW POINTS
1. What changed with Middleware in Next.js 16? Renamed to **Proxy** (`proxy.js` /
   `export function proxy(request)`) to clarify its role at the network boundary!
2. Why shouldn't Proxy be your ONLY authorization check? Proxy is great for optimistic
   cookie redirects, but real data access checks belong next to the data (Server Components/Actions/Route Handlers).

13. QUICK REVISION
- Next.js 16 uses `proxy.js` (`export function proxy(req)`)—previously `middleware.js`.
- Always configure `config.matcher` so static assets are skipped.
- Runs exclusively on the **Node.js runtime** in Next.js 16 (Edge runtime is unsupported in `proxy.js`).
- Keep Proxy fast and lightweight; always enforce real auth at data boundaries too.

14. PRACTICE EXERCISES
1. Write a `matcher` that matches `/admin/:path*` and `/api/private/:path*`.
2. Explain the difference between `NextResponse.redirect(...)` and `NextResponse.rewrite(...)`.
*/
