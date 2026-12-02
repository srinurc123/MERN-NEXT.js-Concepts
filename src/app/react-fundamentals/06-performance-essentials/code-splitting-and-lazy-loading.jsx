"use client";

// ============================================================
// A. CONCEPT NAME: Code Splitting with React.lazy & Suspense
// ============================================================

/*
B. WHAT IS IT?
Normally, bundlers pack your entire React app into one big JS file loaded upfront.
- `React.lazy(() => import("./HeavyChart"))`: Splits `HeavyChart` into its own
  separate JS chunk and downloads it ONLY when rendered.
- `<Suspense fallback={<Spinner />}>`: Shows a temporary loading UI while that
  lazy chunk is downloading.

C. WHY DO WE NEED IT?
Faster initial page load! A user visiting `/login` shouldn't have to download
heavy Admin Charts or PDF Export libraries right away.

D. REAL-LIFE EXAMPLE
An e-book reader: it downloads Chapter 1 immediately so you can start reading
fast, and downloads Chapter 12 only when you actually flip to it.

E. SYNTAX
const HeavyModal = React.lazy(() => import("./HeavyModal"));

<Suspense fallback={<p>Loading modal...</p>}>
  {isOpen && <HeavyModal />}
</Suspense>
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { Suspense, lazy, useState } from "react";

// Simulated dynamic import (in real apps: `lazy(() => import("./AnalyticsChart"))`)
const LazyAnalyticsPanel = lazy(() =>
  Promise.resolve({
    default: function AnalyticsPanel() {
      return <div>Heavy Analytics Chart Loaded!</div>;
    },
  })
);

export function AdminDashboard() {
  const [showAnalytics, setShowAnalytics] = useState(false);

  return (
    <div>
      <button onClick={() => setShowAnalytics(true)}>Open Analytics</button>

      {/* Lazy component MUST be rendered inside <Suspense fallback={...}> */}
      {showAnalytics && (
        <Suspense fallback={<p>Loading analytics module...</p>}>
          <LazyAnalyticsPanel />
        </Suspense>
      )}
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. Initially `showAnalytics` is `false` -> `AnalyticsPanel`'s JS chunk is NOT loaded yet.
2. User clicks "Open Analytics" -> `showAnalytics` becomes `true`.
3. While the lazy chunk loads, `<Suspense>` renders `"Loading analytics module..."`.
4. Once downloaded, React swaps in `<AnalyticsPanel />` automatically!

H. COMMON MISTAKES
- Mistake 1: Rendering a `lazy()` component WITHOUT a parent `<Suspense>` -> throws a runtime error!
- Mistake 2: Using named exports directly with `React.lazy` (`React.lazy` expects
  a `default` export!).

I. WHEN SHOULD I USE IT?
- Route-level pages (`/admin`, `/settings`, `/reports`).
- Heavy modals, rich text editors, charts, or map widgets not visible on initial load.
(Note: In Next.js, App Router splits routes automatically, and `next/dynamic` provides `lazy` + SSR options.)

J. IMPORTANT INTERVIEW POINTS
1. What is Code Splitting and why does it help performance? Splitting the JS bundle
   into smaller chunks loaded on demand, reducing initial load time / Time to Interactive.
2. What is `<Suspense>` used for here? Showing a fallback UI while waiting for a lazy
   component chunk (or async data in modern React) to resolve.

K. QUICK REVISION
- `React.lazy(() => import("./Comp"))` loads a component chunk on demand.
- Always wrap lazy components inside `<Suspense fallback={...}>`.
- Best applied to routes, heavy charts, and conditional modals.

L. PRACTICE QUESTIONS
1. What happens if you forget `<Suspense>` around a `React.lazy` component?
2. Why shouldn't you lazy-load small above-the-fold UI like `<Navbar>`?
   (Adds an extra network waterfall delay to the first paint!)
*/
