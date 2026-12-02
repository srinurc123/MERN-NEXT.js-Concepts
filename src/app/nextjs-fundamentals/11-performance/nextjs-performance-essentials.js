// ============================================================
// 1. CONCEPT NAME: Next.js Performance Essentials
// ============================================================

/*
2. WHAT IS IT?
The highest-impact performance habits for 1-year Next.js developers:
1. Keep `"use client"` boundaries small (less JS sent to browser!).
2. Fetch independent data in parallel (`Promise.all`) or stream with `<Suspense>`.
3. Use `next/image` (auto WebP/sizing + `preload`/`fetchPriority="high"` on hero) and `next/font`.
4. Lazy-load heavy client-only widgets (charts, editors) with `next/dynamic`.
5. Cache shared non-personal reads appropriately (`"use cache"` + `cacheLife`).

3. WHY DO WE NEED IT?
Fast websites rank higher in Google SEO (Core Web Vitals: LCP, INP, CLS) and
convert better on slow mobile connections.

4. WHAT PROBLEM DOES IT SOLVE?
Prevents bloated JS bundles, slow server waterfalls, and layout jumps.

5. SIMPLE REAL-LIFE ANALOGY
Packing light for a flight: leave heavy kitchen appliances on the server
(Server Components), stream slow luggage separately (`<Suspense>`), and compress
photos (`next/image`).

6. SYNTAX
// 1. Keep page.js Server Component
// 2. Parallel fetches: const [a, b] = await Promise.all([getA(), getB()]);
// 3. Stream slow parts: <Suspense fallback={...}><SlowWidget /></Suspense>
// 4. Heavy client UI: const Chart = dynamic(() => import("./Chart"));
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import React, { Suspense } from "react";

async function FastSummary() {
  return <h2>Summary loaded immediately</h2>;
}

async function HeavyMetrics() {
  await new Promise((r) => setTimeout(r, 20));
  return <p>Detailed analytics streamed in!</p>;
}

export default function OptimizedDashboardPage() {
  return (
    <main>
      <FastSummary />
      <Suspense fallback={<p>Loading metrics...</p>}>
        <HeavyMetrics />
      </Suspense>
    </main>
  );
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- `FastSummary` renders immediately without waiting for `HeavyMetrics`.
- `<Suspense>` streams `HeavyMetrics` as soon as it resolves.

9. EXPECTED OUTPUT
Instant first paint (`FastSummary`) followed smoothly by `HeavyMetrics`.

10. REAL-WORLD USAGE
Check bundle size with `@next/bundle-analyzer` and Lighthouse / Chrome DevTools
Performance tab when pages feel slow.

11. COMMON MISTAKES
- Mistake 1: Importing giant libraries (`lodash`, `moment`, `chart.js`) into a
  `"use client"` component instead of running formatting on the server or using
  lightweight ES imports / `next/dynamic`.
- Mistake 2: Omitting `preload` (Next 16 replacement for deprecated `priority`) on the main hero `<Image />`, hurting LCP!

12. INTERVIEW POINTS
1. Name 4 ways to improve performance in a Next.js App Router app:
   Server Components (shrink client JS), `Promise.all` + `<Suspense>` streaming,
   `next/image` + `next/font`, and `next/dynamic` code splitting.

13. QUICK REVISION
- Minimize `"use client"` surface area.
- Eliminate fetch waterfalls (`Promise.all` + `<Suspense>`).
- Use `next/image`, `next/font`, and `next/dynamic` for heavy client widgets.

14. PRACTICE EXERCISES
1. Audit one of your pages: how many components actually need `"use client"`?
2. Explain how `<Suspense>` improves Time to First Byte (TTFB) and First Contentful Paint (FCP).
*/
