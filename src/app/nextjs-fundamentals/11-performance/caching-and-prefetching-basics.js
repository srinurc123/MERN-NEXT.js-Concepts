// ============================================================
// 1. CONCEPT NAME: Prefetching (`<Link>`) & Caching Basics
// ============================================================

/*
2. WHAT IS IT?
- **Prefetching**: When a `<Link href="/pricing">` enters the user's viewport in
  production, Next.js automatically downloads that route's payload in the
  background—so clicking it feels instantaneous!
- **Partial Prefetching / Cache Layers**: Static shells and `"use cache"` data
  are prefetched right away, while dynamic `<Suspense>` holes stream on demand.

3. WHY DO WE NEED IT?
Makes multi-page navigation feel as fast as switching tabs in a desktop app.

4. WHAT PROBLEM DOES IT SOLVE?
Eliminates waiting for network round-trips when users click common navigation links.

5. SIMPLE REAL-LIFE ANALOGY
A waiter noticing you looking toward the dessert menu (`<Link>` in viewport) and
getting the dessert tray ready before you even say "please"!

6. SYNTAX
import Link from "next/link";
<Link href="/pricing">Pricing</Link>                // Prefetches automatically in prod
<Link href="/heavy-archive" prefetch={false}>Old</Link> // Opt out for rare links
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import React from "react";
import Link from "next/link";

export function SmartNavigationMenu() {
  return (
    <nav>
      {/* Frequently visited -> default prefetching makes navigation instant */}
      <Link href="/dashboard">Dashboard</Link>

      {/* Rarely visited / huge table -> disable automatic viewport prefetch */}
      <Link href="/admin/audit-logs" prefetch={false}>
        Audit Logs
      </Link>
    </nav>
  );
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- `<Link href="/dashboard">` prefetches static/cached route segments in production
  (`npm run start`—note prefetching is minimized in `next dev`!).
- `prefetch={false}` prevents downloading chunks for rare links unless clicked or hovered.

9. EXPECTED OUTPUT
Clicking `/dashboard` transitions almost instantaneously; `/admin/audit-logs`
downloads only when clicked.

10. REAL-WORLD USAGE
Keep default prefetching on primary navbar/CTA links; use `prefetch={false}` on
pages with 100+ footer/table links (like huge pagination lists).

11. COMMON MISTAKES
- Mistake 1: Rendering 200 `<Link>` rows in an admin table without `prefetch={false}`
  (triggers dozens of unnecessary background prefetch requests!).
- Mistake 2: Caching private per-user pages (`"use cache"` around personal data)
  and accidentally leaking one user's data to another user!

12. INTERVIEW POINTS
1. How does `<Link>` prefetching work in Next.js? In production, when `<Link>`
   becomes visible in the viewport, Next.js prefetches the static/cached route
   payload in the background (`prefetch={false}` disables it).
2. Why might navigation seem slower in `npm run dev` than `npm run build && npm run start`?
   Dev mode compiles routes on-demand and skips full production caching/prefetching!

13. QUICK REVISION
- `<Link>` prefetches visible routes automatically in production.
- Use `prefetch={false}` on long lists of links to save bandwidth.
- Always test real performance using `npm run build && npm run start`, never `next dev`.

14. PRACTICE EXERCISES
1. Explain why `<Link href="/logout">` (if logout were a GET endpoint) with default
   prefetching would accidentally log users out! (Never use GET for logout—use POST / Server Action!)
2. Add `prefetch={false}` to a pagination link list.
*/
