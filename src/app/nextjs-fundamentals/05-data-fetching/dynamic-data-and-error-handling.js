// ============================================================
// 1. CONCEPT NAME: Dynamic Data (`cookies`, `headers`) & Error Handling
// ============================================================

/*
2. WHAT IS IT?
Reading dynamic request data in Next.js 15/16 Server Components (`await cookies()`,
`await headers()`, `await searchParams`) and handling fetch/DB errors cleanly
with `try/catch`, `notFound()`, and `error.js`.

3. WHY DO WE NEED IT?
Dynamic pages need safe access to request headers/cookies and graceful fallbacks
when external APIs return `500`, `404`, or network errors.

4. WHAT PROBLEM DOES IT SOLVE?
Prevents unhandled server crashes and avoids rendering stale or unauthenticated data.

5. SIMPLE REAL-LIFE ANALOGY
Checking a visitor's ticket (`await cookies()`) and having a polite backup plan
(`try/catch` / `error.js`) if the back-office system is temporarily down.

6. SYNTAX
import { cookies, headers } from "next/headers";
const cookieStore = await cookies();
const headersList = await headers();
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import React from "react";
import { cookies, headers } from "next/headers";

// Example 1: Reading `cookies()` and `headers()` Safely (Async in Next.js 15/16!)
export async function RequestInfoBanner() {
  const cookieStore = await cookies();
  const headersList = await headers();

  const theme = cookieStore.get("theme")?.value ?? "light";
  const userAgent = headersList.get("user-agent") ?? "Unknown";

  return (
    <div>
      <p>Theme cookie: {theme}</p>
      <p>Client: {userAgent.slice(0, 40)}</p>
    </div>
  );
}

// Example 2: Safe Data Fetch Helper with `res.ok` Check & Fallback
export async function fetchSafeExternalJson(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) {
      return { ok: false, status: res.status, data: null };
    }
    return { ok: true, status: res.status, data: await res.json() };
  } catch (err) {
    return { ok: false, status: 500, data: null, error: err.message };
  }
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- `await cookies()` and `await headers()` are async in Next.js 15/16 and automatically
  opt the surrounding dynamic boundary into request-time rendering.
- `fetchSafeExternalJson` checks `res.ok` (since `fetch` doesn't reject on 404/500!)
  and catches network errors without crashing the whole page.

9. EXPECTED OUTPUT
Renders user's `theme` cookie safely and returns structured `{ ok, status, data }`.

10. REAL-WORLD USAGE
Theme preference SSR without flash, reading auth session cookies, handling flaky third-party APIs.

11. COMMON MISTAKES
- Mistake 1: Calling `cookies().get("token")` WITHOUT `await` in Next.js 15/16!
- Mistake 2: Putting `redirect()` or `notFound()` INSIDE `try/catch` (the `catch`
  block catches Next.js's internal redirect throw!).

12. INTERVIEW POINTS
1. Why are `cookies()` and `headers()` async in Next.js 15/16? To support asynchronous
   request lifecycle and PPR/Streaming cleanly.
2. What happens if `fetch()` in a Server Component throws an uncaught error?
   The nearest `error.js` boundary catches it and shows the fallback UI + `reset()`.

13. QUICK REVISION
- Always `await cookies()` and `await headers()` in Next.js 15/16.
- Check `if (!res.ok)` on every `fetch()`.
- Never put `redirect()` / `notFound()` inside `try/catch`.

14. PRACTICE EXERCISES
1. Wrap `<RequestInfoBanner />` inside `<Suspense fallback={<p>Loading...</p>}>`.
2. Handle HTTP 404 from an external API by calling `notFound()` OUTSIDE `try/catch`.
*/
