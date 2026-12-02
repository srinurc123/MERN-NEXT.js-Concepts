// ============================================================
// 1. CONCEPT NAME: Static vs Dynamic Rendering in Next.js App Router
// ============================================================

/*
2. WHAT IS IT?
- **Static Rendering (Prerendering)**: Route HTML/RSC payload is generated at
  build time (or cached) and reused across users for ultra-fast responses.
- **Dynamic Rendering**: Route is rendered on the server at **request time**
  for each visitor because it reads request-specific data!

What triggers Dynamic Rendering automatically?
- Reading `await cookies()`, `await headers()`, or `await searchParams`
- Uncached `fetch()` / DB calls (when not wrapped in `"use cache"`)
- `connection()` from `"next/server"` (in Next.js 16 Cache Components; legacy `export const dynamic = "force-dynamic"` is only used when `cacheComponents` is disabled).
- Note: With `cacheComponents: true`, accessing `cookies()`/`headers()`/`searchParams` or `connection()` must be wrapped in `<Suspense>` so it doesn't block static shell prerendering!

3. WHY DO WE NEED IT?
Static pages serve in milliseconds from CDNs; dynamic pages ensure personalized
data (your private cart, cookies, live inventory) never leaks to other users!

4. WHAT PROBLEM DOES IT SOLVE?
Automatically picks fast static caching when safe, and per-request rendering when needed.

5. SIMPLE REAL-LIFE ANALOGY
- Static: Printing 1,000 identical menus (same for every customer).
- Dynamic: Printing a personalized receipt (`cookies()`) per customer at checkout!

6. SYNTAX
// Static: pure component or `"use cache"`
// Dynamic: `const cookieStore = await cookies();` inside Server Component
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import React from "react";
import { cookies } from "next/headers";

// Example 1: Static Page (No request-time APIs -> prerendered fast!)
export function StaticPricingPage() {
  return (
    <section>
      <h1>Plans</h1>
      <p>Pro Plan: ₹499/month</p>
    </section>
  );
}

// Example 2: Dynamic Page (Reads `cookies()` -> rendered per request on server!)
export async function PersonalizedGreeting() {
  const cookieStore = await cookies();
  const userName = cookieStore.get("username")?.value ?? "Guest";

  return <p>Welcome back, {userName}!</p>;
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- `StaticPricingPage` reads nothing per-request, so Next.js prerenders it statically.
- `PersonalizedGreeting` calls `await cookies()`, signaling Next.js that output
  depends on the incoming user's request—so it renders dynamically per request!

9. EXPECTED OUTPUT
Static page serves identical cached HTML to everyone; Dynamic component greets
each user using their own cookie safely.

10. REAL-WORLD USAGE
Keep public marketing/docs static; keep dashboards, carts, and search results dynamic
(wrapped in `<Suspense>` so the static page shell still loads instantly!).

11. COMMON MISTAKES
- Mistake: Putting `await cookies()` inside root `app/layout.js`! That forces
  EVERY page in your entire app to become dynamic! Read `cookies()` only inside
  the specific page or `<Suspense>`-wrapped component that needs it!

12. INTERVIEW POINTS
1. Static vs Dynamic rendering: Build-time/cached shared output vs request-time
   per-user server rendering.
2. What APIs opt a Next.js route into Dynamic Rendering? `cookies()`, `headers()`,
   `searchParams`, and uncached `fetch`/DB queries.

13. QUICK REVISION
- Static = shared, fast, cached; Dynamic = rendered fresh per request.
- Calling `cookies()` or `headers()` opts that component into Dynamic Rendering.
- Never put `cookies()` in root `layout.js` unless every route needs it.

14. PRACTICE EXERCISES
1. Why should `<UserAvatar />` (reading `cookies()`) sit inside `<Suspense>` in `Navbar`?
2. Check what `npm run build` prints (`○ Static` vs `ƒ Dynamic`) in Next.js!
*/
