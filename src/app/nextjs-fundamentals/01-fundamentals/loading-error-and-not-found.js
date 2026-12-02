// ============================================================
// 1. CONCEPT NAME: `loading.js`, `error.js`, and `not-found.js`
// ============================================================

/*
2. WHAT IS IT?
Next.js App Router automatically wires React `<Suspense>` and Error Boundaries
for you using 3 special files inside any route folder:
- `loading.js`: Instant fallback UI (skeleton/spinner) shown while `page.js` is loading/streaming.
- `error.js`: Must be a `"use client"` component! Catches runtime errors in that
  route segment and receives `{ error, retry, reset }` (`retry()` in Next.js 16 re-fetches &
  re-renders Server Components; `error.digest` correlates masked prod errors with server logs).
- `not-found.js`: Custom 404 UI rendered when `notFound()` is called or no route matches.

3. WHY DO WE NEED IT?
Instead of manually wrapping every page in `<ErrorBoundary><Suspense>...</Suspense></ErrorBoundary>`,
Next.js turns simple files into route-level loading, recovery, and 404 boundaries!

4. WHAT PROBLEM DOES IT SOLVE?
Instant navigation feedback, graceful error recovery, and branded 404 pages.

5. SIMPLE REAL-LIFE ANALOGY
- `loading.js`: "Please wait, preparing your table..." sign.
- `error.js`: A circuit breaker with a "Try Again" (`reset()`) switch.
- `not-found.js`: A polite "Room 404 doesn't exist—go back to Lobby" sign.

6. SYNTAX
// app/products/loading.js  -> export default function Loading() { return <p>Loading...</p>; }
// app/products/error.js    -> "use client"; export default function Error({ error, reset }) { ... }
// app/not-found.js         -> export default function NotFound() { return <p>404</p>; }
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
"use client";
import React from "react";

// Example 1: Route Loading Skeleton (`app/products/loading.js`)
export function ProductsLoading() {
  return <div aria-busy="true">Loading products...</div>;
}

// Example 2: Route Error Boundary (`app/products/error.js` — MUST have `"use client"`)
export function ProductsError({ error, retry, reset }) {
  return (
    <div role="alert">
      <h2>Something went wrong loading products!</h2>
      <p>{error?.message || `Error digest: ${error?.digest ?? "unknown"}`}</p>
      <button onClick={() => (retry ? retry() : reset())}>Try Again</button>
    </div>
  );
}

// Example 3: 404 UI (`app/not-found.js`)
export function CustomNotFound() {
  return (
    <div>
      <h2>404 — Page Not Found</h2>
      <p>The item you are looking for does not exist.</p>
    </div>
  );
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- Next.js wraps `page.js` inside `<ErrorBoundary fallback={Error}><Suspense fallback={Loading}><Page /></Suspense></ErrorBoundary>`.
- Clicking `reset()` re-attempts rendering the failed route segment cleanly.
- Calling `notFound()` inside a Server Component (`import { notFound } from "next/navigation"`)
  triggers the nearest `not-found.js` with HTTP 404!

9. EXPECTED OUTPUT
Shows `Loading products...` immediately during navigation, catches crashes with
a `Try Again` button, or shows `404 — Page Not Found` when `notFound()` runs.

10. REAL-WORLD USAGE
Every data-fetching route (`/products`, `/dashboard`, `/orders/[id]`) should have
`loading.js`, `error.js`, and `notFound()` handling.

11. COMMON MISTAKES
- Mistake 1: Forgetting `"use client"` at the top of `error.js` -> Next.js build error!
- Mistake 2: Expecting `app/error.js` to catch errors thrown inside `app/layout.js`
  in the SAME folder! (`layout.js` wraps `error.js`, so errors in root `layout.js`
  require `app/global-error.js`!)

12. INTERVIEW POINTS
1. Why MUST `error.js` be a Client Component (`"use client"`)? Because React Error
   Boundaries rely on client lifecycle/state and interactive `reset()` buttons.
2. Does `app/dashboard/error.js` catch errors thrown in `app/dashboard/layout.js`?
   No—`error.js` sits INSIDE `layout.js`! Put `error.js` in the parent segment (or `global-error.js` for root).

13. QUICK REVISION
- `loading.js` = automatic `<Suspense>` fallback.
- `error.js` = automatic Error Boundary (requires `"use client"` + receives `{ error, reset }`).
- `not-found.js` = custom 404 triggered automatically or via `notFound()`.

14. PRACTICE EXERCISES
1. Explain the nesting order of `layout.js`, `error.js`, `loading.js`, and `page.js`.
2. Show how a `/products/[id]/page.js` triggers `not-found.js` when a product is null.
*/
