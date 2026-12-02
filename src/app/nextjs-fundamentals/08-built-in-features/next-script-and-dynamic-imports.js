// ============================================================
// 1. CONCEPT NAME: `next/script` & `next/dynamic` (Lazy Loading)
// ============================================================

/*
2. WHAT IS IT?
- `next/script` (`<Script />`): Loads third-party scripts (analytics, chat
  widgets, payment SDKs) cleanly without blocking page rendering, using a
  `strategy` prop (`afterInteractive`, `lazyOnload`, `beforeInteractive`).
- `next/dynamic`: Next.js's built-in wrapper over `React.lazy` + `Suspense` for
  lazy-loading heavy Client Components (rich text editors, charts, maps) AND
  optionally disabling SSR (`{ ssr: false }`) for browser-only libraries!

3. WHY DO WE NEED IT?
Loading a 400KB chart library or third-party analytics script upfront slows down
first paint and can crash SSR if the library accesses `window` at import time!

4. WHAT PROBLEM DOES IT SOLVE?
Defers non-critical scripts and splits heavy client-only widgets out of the main bundle.

5. SIMPLE REAL-LIFE ANALOGY
- `next/script`: Telling third-party vendors to set up AFTER customers sit down (`afterInteractive`).
- `next/dynamic`: Only rolling out the heavy projector (`Chart`) when someone clicks "View Chart".

6. SYNTAX
import Script from "next/script";
import dynamic from "next/dynamic";
const HeavyChart = dynamic(() => import("./HeavyChart"), {
  loading: () => <p>Loading chart...</p>,
  ssr: false, // Only in Client Components when library crashes on SSR!
});
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
"use client";
import React, { useState } from "react";
import dynamic from "next/dynamic";
import Script from "next/script";

// Example 1: Lazy Loading a Heavy Component with `next/dynamic`
const LazyPreviewWidget = dynamic(
  () => Promise.resolve({ default: () => <p>Loaded Heavy Chart Widget!</p> }),
  {
    loading: () => <p>Loading widget...</p>,
    ssr: false, // Skips SSR if component uses browser-only canvas/window libraries
  }
);

export function AnalyticsPageSection() {
  const [showChart, setShowChart] = useState(false);

  return (
    <div>
      {/* Example 2: Third-Party Script Loaded After Page Becomes Interactive */}
      <Script
        src="https://example.com/analytics.js"
        strategy="afterInteractive"
      />

      <button onClick={() => setShowChart(true)}>Show Heavy Chart</button>
      {showChart && <LazyPreviewWidget />}
    </div>
  );
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- `<Script strategy="afterInteractive" />` waits until Next.js hydration finishes
  before loading the third-party script.
- `dynamic(..., { loading, ssr: false })` downloads `HeavyChart` only after
  `showChart` becomes `true`, showing `"Loading widget..."` meanwhile.

9. EXPECTED OUTPUT
Clicking "Show Heavy Chart" displays `"Loading widget..."` briefly, then `"Loaded Heavy Chart Widget!"`.

10. REAL-WORLD USAGE
Maps (Leaflet/Mapbox), charts, rich-text editors (Quill/TipTap), Stripe/analytics scripts.

11. COMMON MISTAKES
- Mistake 1: Using `{ ssr: false }` inside a Server Component in Next.js 15/16 ->
  `ssr: false` with `next/dynamic` is ONLY allowed inside `"use client"` components!
- Mistake 2: Using raw `<script src="...">` inside a component instead of `<Script />`.

12. INTERVIEW POINTS
1. `next/script` strategies: `afterInteractive` (default—analytics/tags),
   `lazyOnload` (chat widgets during browser idle), `beforeInteractive` (rare—critical scripts in root layout).
2. When do you pass `{ ssr: false }` to `next/dynamic`? Inside a Client Component
   when a third-party UI library references `window`/`document` at module top level.

13. QUICK REVISION
- Use `<Script strategy="afterInteractive" | "lazyOnload" />` for 3rd-party scripts.
- Use `next/dynamic` to lazy-load heavy components and show a `loading` fallback.
- `{ ssr: false }` must be inside a `"use client"` component.

14. PRACTICE EXERCISES
1. Explain why a Leaflet Map library often needs `dynamic(..., { ssr: false })` inside a Client Component.
2. Which `next/script` strategy fits a non-urgent customer-support chat bubble? (`lazyOnload`)
*/
