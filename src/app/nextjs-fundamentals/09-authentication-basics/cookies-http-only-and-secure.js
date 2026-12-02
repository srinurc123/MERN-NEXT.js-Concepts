// ============================================================
// 1. CONCEPT NAME: Reading & Setting `HttpOnly` / `Secure` Cookies in Next.js
// ============================================================

/*
2. WHAT IS IT?
In Next.js 15/16, `cookies()` from `"next/headers"` is an **async** server helper
used to read, set, and delete cookies inside Route Handlers, Server Actions, and
Server Components (read-only in Server Components!).

Key security flags for session cookies:
- `httpOnly: true`: **Browser JavaScript (`document.cookie`) CANNOT read it** (protects from XSS!).
- `secure: true`: Sent ONLY over HTTPS (use `process.env.NODE_ENV === "production"` so localhost HTTP works!).
- `sameSite: "lax"`: Helps prevent CSRF attacks on cross-site requests.
- `path: "/"`, `maxAge: 60 * 60 * 24 * 7` (7 days in seconds).

3. WHY DO WE NEED IT?
Storing auth tokens in `localStorage` leaves them readable by any malicious XSS
script—and Server Components cannot read `localStorage` at all! `HttpOnly`
cookies work seamlessly on BOTH SSR requests and API calls!

4. WHAT PROBLEM DOES IT SOLVE?
Safe, automatic server-and-client session transport immune to JS XSS theft.

5. SIMPLE REAL-LIFE ANALOGY
An `HttpOnly` cookie is a tamper-proof wristband put on by staff (`Server Action` /
`Route Handler`): your browser shows it automatically at every server door, and
no client-side script can reach in and steal it!

6. SYNTAX
import { cookies } from "next/headers";
const cookieStore = await cookies();
const token = cookieStore.get("session")?.value;
cookieStore.set("session", value, { httpOnly: true, secure: isProd, sameSite: "lax", path: "/" });
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

// Example 1: Setting an `HttpOnly` Session Cookie inside a Server Action / Route Handler
export async function loginRouteHandler(request) {
  const { email } = await request.json().catch(() => ({}));
  if (!email) {
    return NextResponse.json({ error: "Email required" }, { status: 400 });
  }

  const cookieStore = await cookies();
  cookieStore.set("session_id", "signed_session_placeholder", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });

  return NextResponse.json({ loggedIn: true }, { status: 200 });
}

// Example 2: Reading & Deleting Cookies (Logout)
export async function logoutRouteHandler() {
  const cookieStore = await cookies();
  cookieStore.delete("session_id");
  return NextResponse.json({ loggedOut: true }, { status: 200 });
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- `await cookies()` resolves Next's async cookie store.
- `cookieStore.set(...)` attaches a `Set-Cookie` header with `httpOnly: true`,
  `sameSite: "lax"`, and `secure` enabled in production.
- `cookieStore.delete("session_id")` clears the cookie on logout.

9. EXPECTED OUTPUT
Browser stores `session_id` invisibly to `document.cookie`, and automatically
attaches it to future Next.js page & API requests.

10. REAL-WORLD USAGE
Login, logout, session refresh, storing user locale/theme server-readable preferences.

11. COMMON MISTAKES
- Mistake 1: Trying to call `cookieStore.set(...)` inside a Server Component `page.js`—
  Server Components can ONLY READ cookies (`get`); you can ONLY `set`/`delete`
  cookies inside **Server Actions** or **Route Handlers**!
- Mistake 2: Setting `secure: true` unconditionally—breaks cookies on `http://localhost:3000`
  in some browsers! Use `secure: process.env.NODE_ENV === "production"`.

12. INTERVIEW POINTS
1. Why prefer `HttpOnly` cookies over `localStorage` in Next.js?
   `HttpOnly` cookies cannot be stolen via `document.cookie` XSS AND are sent
   automatically to Server Components during SSR (`localStorage` doesn't exist on server!).
2. Where are you allowed to `.set()` or `.delete()` cookies with `cookies()`?
   Only in Server Actions or Route Handlers (not in Server Component pages/layouts).

13. QUICK REVISION
- Always `await cookies()` in Next.js 15/16.
- Enable `httpOnly: true`, `sameSite: "lax"`, and `secure: process.env.NODE_ENV === "production"`.
- Read cookies anywhere on server; set/delete only in Server Actions or Route Handlers.

14. PRACTICE EXERCISES
1. Explain what happens if `httpOnly` is `false` and an XSS script runs on your site.
2. Why does `cookies().set()` throw an error inside `app/page.js`?
*/
