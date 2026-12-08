/*
===============================================================================
  FILE: 21-performance.js
  TOPICS: next/dynamic, Lazy Loading, Bundle Size Reduction, Core Web Vitals (LCP, CLS, INP)
  TARGET VERSIONS: Next.js 16.4.6 (App Router) & React 19.3.0
  QUESTIONS:
   41. next/dynamic, lazy loading and bundle size reduction
   42. Core Web Vitals (LCP, CLS, INP) and how Next.js helps
===============================================================================
*/

// ============================================================================
// QUESTION 41: next/dynamic, lazy loading and bundle size reduction (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests client-bundle optimization in Next.js—when `next/dynamic` beats normal
   imports, why `ssr: false` is ONLY allowed inside `"use client"` components in App Router,
   and how to keep heavy third-party libraries off initial page load.

3. What problem it solves:
   Stops a heavy chart library (Chart.js), rich text editor (TipTap/Quill), or PDF viewer
   used only in a modal/tab from bloating the initial JS bundle for every visitor!

4. Explanation in simple English:
   - **`next/dynamic`**: Next.js's built-in wrapper around `React.lazy()` + `<Suspense>` with extra `loading` and `ssr` options!
   - **3 Ways to shrink bundle size in Next.js**:
     1) **Keep heavy dependencies in Server Components**: Parsing Markdown (`marked`), formatting dates, or validating Zod schemas on the server adds **0 KB** to the browser!
     2) **Lazy-load heavy Client Components on demand**: `const Chart = dynamic(() => import("./SalesChart"), { loading: () => <p>Loading chart...</p> })` loads the chart chunk ONLY when rendered (e.g., when a tab/modal opens!).
     3) **`ssr: false` for browser-only libraries**: Libraries touching `window`/`document` at import time (Leaflet maps, Canvas editors) can pass `{ ssr: false }`, **ONLY inside a `"use client"` file**!
   - **Also**: Use named imports / `optimizePackageImports` in `next.config.js` (Next.js auto-optimizes `lucide-react`, `@mui/icons-material`, `lodash-es`, etc.!).

5. Code: Conditional `next/dynamic` + `ssr: false` inside Client wrapper + Wrong vs Right

Folder structure:
  app/
  └── reports/
      ├── page.js           # Server Component
      ├── ReportShell.js    # Client Component using next/dynamic (supports ssr: false!)
      └── HeavyChart.js     # Heavy Client-only visualization component

// app/reports/HeavyChart.js
"use client";
export default function HeavyChart({ data }) {
  // Imagine a 200KB charting library imported here
  return <div>Chart rendered with {data.length} points (Browser width: {typeof window !== "undefined" ? window.innerWidth : 0})</div>;
}

// WRONG WAY in Next.js 15/16 App Router:
// Putting `dynamic(() => import("./HeavyChart"), { ssr: false })` inside a Server Component (`app/reports/page.js`)!
// -> Build error: `ssr: false is not allowed with next/dynamic in Server Components`!

// RIGHT WAY: app/reports/ReportShell.js ("use client")
"use client";
import { useState } from "react";
import dynamic from "next/dynamic";

// Chunk only downloads AFTER `showChart` becomes true; skips SSR safely inside "use client"!
const LazyHeavyChart = dynamic(() => import("./HeavyChart"), {
  ssr: false,
  loading: () => <div style={{ height: 120 }}>Loading interactive chart...</div>,
});

export default function ReportShell({ data }) {
  const [showChart, setShowChart] = useState(false);

  return (
    <div>
      <button type="button" onClick={() => setShowChart((s) => !s)}>
        {showChart ? "Hide Chart" : "Load Heavy Chart"}
      </button>
      {showChart && <LazyHeavyChart data={data} />}
    </div>
  );
}

// app/reports/page.js (Server Component)
import ReportShell from "./ReportShell";
export default function ReportsPage() {
  return (
    <main>
      <h1>Quarterly Report</h1>
      <ReportShell data={[12, 34, 56]} />
    </main>
  );
}

6. How it works / flow:
   - Initial load of `/reports`: `HeavyChart`'s JS chunk is **NOT downloaded or parsed** at all!
   - Click `"Load Heavy Chart"`: React mounts `LazyHeavyChart`, shows `loading` fallback, downloads `HeavyChart` chunk, and renders it.

7. Edge cases and gotchas:
   - **`ssr: false` inside Server Components**: Forbidden in App Router! Move the `dynamic(..., { ssr: false })` call into a `"use client"` component!
   - **Dynamic-loading a named export**: `dynamic(() => import("./Charts").then((mod) => mod.BarChart))`.
   - **Barrel files (`index.js` re-exporting 50 components)**: Can pull unused code into bundles unless Next.js `experimental.optimizePackageImports` handles that package or you import directly (`import Button from "./Button"`).

8. Performance, SEO and security notes:
   - Don't use `ssr: false` on SEO-critical main content—crawlers and users will see the loading spinner instead of real initial HTML!
   - Inspect real bundle composition using `@next/bundle-analyzer` (`ANALYZE=true npm run build`).

9. Sample usage:
   - Visit `/reports`, check Network tab (`JS` filter)—no `HeavyChart` chunk downloads until you click `"Load Heavy Chart"`.

10. Common follow-up questions:
    - Q: Why did `dynamic(() => import("./Map"), { ssr: false })` throw an error inside `app/page.js`?
      A: In Next.js App Router, `ssr: false` is disallowed inside Server Components—wrap it inside a `"use client"` wrapper component!
    - Q: How can you reduce bundle size *without* `next/dynamic`?
      A: Move non-interactive formatting/parsing/markdown code into Server Components (`0 KB` client JS!), and avoid barrel imports or enable `optimizePackageImports` in `next.config.js`.
    - Q: Does `next/dynamic` help if the component is ALWAYS rendered immediately above the fold?
      A: No—actually it can *hurt* LCP slightly because it splits out a second waterfall chunk! Use `next/dynamic` for **conditional** UI (modals, tabs, drawers, below-the-fold widgets).

11. Mistakes to avoid:
    - Putting `dynamic(..., { ssr: false })` inside a Server Component (`page.js` without `"use client"`).
    - Lazy-loading tiny 1KB buttons or above-the-fold hero headings.

12. One-line answer:
    "`next/dynamic` code-splits heavy Client Components (like charts, editors, and modals) so their JS chunks load only when rendered—with `ssr: false` placed inside a `'use client'` file for browser-only libraries."
*/


// ============================================================================
// QUESTION 42: Core Web Vitals (LCP, CLS, INP) and how Next.js helps (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests connecting Next.js features directly to Google's 3 real-user Core Web Vitals
   (which replaced FID with **INP** in 2024!), explaining how to measure and fix each metric.

3. What problem it solves:
   Improves search rankings, conversion rates, and perceived snappiness by preventing
   slow hero images, jumping layouts, and laggy button clicks.

4. Explanation in simple English:
   - **1. LCP (Largest Contentful Paint — Target `<= 2.5s`)**: How fast the main hero image or headline renders.
     *How Next.js helps*: SSR/SSG/ISR sends HTML immediately (fast TTFB), `<Image priority />` preloads the hero image in WebP/AVIF, and `<Suspense>` streaming renders above-the-fold content without waiting on slow secondary panels!
   - **2. CLS (Cumulative Layout Shift — Target `<= 0.1`)**: How much elements jump unexpectedly while loading.
     *How Next.js helps*: `<Image width height />` / `fill` reserves exact pixel space, `next/font` applies size-adjusted fallback metrics (`adjustFontFallback`), and exact-height `<Suspense>` skeletons prevent shifting!
   - **3. INP (Interaction to Next Paint — Target `<= 200ms`, replaced FID!)**: How fast the UI responds visually after clicks/typing.
     *How Next.js helps*: Server Components reduce client JS hydration/parsing blocking the main thread, `next/script` defers heavy 3rd-party scripts (`lazyOnload` / `afterInteractive`), and React 19 `useTransition` keeps typing/clicks responsive during heavy UI updates!

5. Code: Core Web Vitals Optimized Page + `useReportWebVitals` Telemetry Hook

Folder structure:
  app/
  ├── components/
  │   └── WebVitalsReporter.js   # Measures real LCP, CLS, INP via next/web-vitals
  └── landing/
      └── page.js                # Optimized Hero (LCP + CLS + INP)

// app/components/WebVitalsReporter.js ("use client")
"use client";
import { useReportWebVitals } from "next/web-vitals";

export default function WebVitalsReporter() {
  useReportWebVitals((metric) => {
    // Send real-user LCP, CLS, INP, TTFB, FCP to analytics endpoint
    if (["LCP", "CLS", "INP"].includes(metric.name)) {
      console.log(`[WebVital] ${metric.name}:`, Math.round(metric.value * 100) / 100);
    }
  });
  return null;
}

// app/landing/page.js (Server Component — zero JS shipped for static hero!)
import Image from "next/image";
import { Suspense } from "react";

async function SlowReviews() {
  await new Promise((r) => setTimeout(r, 500));
  return <div style={{ height: 120 }}>5-star verified reviews!</div>;
}

export default function LandingPage() {
  return (
    <main>
      {/* LCP + CLS optimized: fixed aspect ratio + priority preload + AVIF/WebP */}
      <Image src="/hero.jpg" alt="Product Hero" width={1200} height={600} priority />
      <h1>Ship Faster with Next.js 16</h1>

      {/* Exact-height skeleton prevents CLS when SlowReviews streams in */}
      <Suspense fallback={<div style={{ height: 120 }}>Loading reviews...</div>}>
        <SlowReviews />
      </Suspense>
    </main>
  );
}

6. How it works / flow:
   - Server streams pre-rendered hero HTML + `<link rel="preload">` for the `priority` image immediately (low LCP).
   - Browser reserves `1200x600` for hero image, metric-matched font space via `next/font`, and `120px` for reviews skeleton (`CLS ≈ 0`).
   - Minimal Client JS leaves the main thread free, keeping click/tap INP well below 200ms!

7. Edge cases and gotchas:
   - **Putting `priority` on 10 images**: Competes for bandwidth with the actual LCP hero image and *hurts* LCP! Only set `priority` on the single hero image.
   - **Injecting banners at the top of the page after client mount** (e.g., cookie/promo banner loaded in `useEffect`): Pushes the entire page downward -> massive CLS! Reserve space or render as a fixed bottom/overlay toast.

8. Performance, SEO and security notes:
   - Core Web Vitals are an official Google Search ranking signal—measure lab metrics with Lighthouse and real-user metrics (RUM) with `useReportWebVitals` or Vercel Speed Insights.

9. Sample usage:
   - Mount `<WebVitalsReporter />` in `app/layout.js` and run Lighthouse on a production build (`npm run build && npm run start`, NOT `next dev`!).

10. Common follow-up questions:
    - Q: What replaced FID (First Input Delay) in 2024, and how is it different?
      A: **INP (Interaction to Next Paint)** replaced FID! While FID only measured delay on the *first* interaction, INP measures the worst responsiveness across *all* clicks, taps, and keypresses during the entire page visit (`<= 200ms`).
    - Q: Why should you NEVER benchmark Core Web Vitals in `next dev`?
      A: Dev mode skips minification, ships source maps/HMR, disables production caching/prefetching, and runs React StrictMode double-renders—always test `next build && next start`!
    - Q: How do React Server Components improve INP?
      A: Less client JavaScript means less hydration work and fewer heavy JS computations blocking the browser main thread when users click or type.

11. Mistakes to avoid:
    - Testing Lighthouse scores against `next dev` instead of a production build.
    - Rendering client-only promo banners at the top of the page after hydration (causes CLS!).

12. One-line answer:
    "Next.js boosts LCP (SSR/SSG/streaming + `<Image priority />`), eliminates CLS (`<Image>` dimensions + `next/font` metric fallbacks + sized `<Suspense>` skeletons), and lowers INP (Server Components shrinking client JS + `next/script` deferral + `useTransition`)."
*/
