"use client";

/*
===============================================================================
  FILE: 10-performance-and-lazy-loading.jsx
  TOPICS: React.memo, Shallow Comparison, Code Splitting, React.lazy, Suspense
  QUESTIONS:
   19. React.memo and preventing unnecessary re-renders
   20. Code splitting with React.lazy and Suspense
===============================================================================
*/

import React, { Suspense, lazy, memo, useCallback, useState } from "react";

// ============================================================================
// QUESTION 19: React.memo and preventing unnecessary re-renders (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests understanding of React's default top-down re-render behavior (when Parent renders,
   ALL children re-render even if their props didn't change) and why `React.memo` fails
   if you pass inline objects, arrays, or functions.

3. What problem it solves:
   Prevents heavy subtrees (charts, large tables, rich cards) from wasting CPU
   when an unrelated parent state (like a clock tick or modal open flag) updates.

4. Explanation in simple English:
   - By default, whenever a parent component re-renders, React re-renders every child inside it.
   - Wrapping a child in `React.memo(Child)` tells React:
     "Before re-rendering `Child`, shallow-compare previous props vs next props with `Object.is`.
      If every prop is identical, **skip** re-rendering `Child`!"
   - **Gotcha**: If the parent passes an inline object `style={{ color: "red" }}` or inline
     arrow `onClick={() => ...}`, `Object.is(prev, next)` is `false` on every render—defeating `React.memo`!
     Pair `React.memo` with `useMemo` / `useCallback` (or move static objects outside the component).
*/

// 5. Code: HeavyChild with `React.memo` + Broken inline prop vs Fixed stable prop

const HeavyCard = memo(function HeavyCard({ config, onPing }) {
  // Note: In React DevTools Profiler, this only highlights when `config` or `onPing` changes!
  return (
    <div style={{ padding: 8, border: "1px solid #94a3b8", marginTop: 6 }}>
      <strong>{config.title}</strong>{" "}
      <button type="button" onClick={onPing}>
        Ping
      </button>
    </div>
  );
});

// Static object lifted outside component -> never recreated across renders!
const STABLE_CONFIG = { title: "Memoized Heavy Card (Stable Props)" };

function ReactMemoDemo() {
  const [parentTicks, setParentTicks] = useState(0);
  const [pingMessage, setPingMessage] = useState("");

  // WRONG WAY (defeats React.memo):
  // const brokenConfig = { title: "Unstable" }; // New reference on every parentTick!
  // const brokenPing = () => setPingMessage("Pinged!"); // New function on every parentTick!

  // RIGHT WAY: Stable reference with useCallback (or lifted constant for objects)
  const handlePing = useCallback(() => {
    setPingMessage(`Pinged at tick #${Date.now() % 10000}`);
  }, []);

  return (
    <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 16 }}>
      <h3>Q19 Demo: React.memo &amp; Prop Reference Stability</h3>
      <p>
        Parent Ticks: <strong>{parentTicks}</strong>{" "}
        <button type="button" onClick={() => setParentTicks((t) => t + 1)}>
          Re-render Parent
        </button>
      </p>
      <HeavyCard config={STABLE_CONFIG} onPing={handlePing} />
      {pingMessage && <p style={{ margin: "6px 0 0", fontSize: 13 }}>{pingMessage}</p>}
    </section>
  );
}

/*
6. How it works / flow:
   - First render: `HeavyCard` mounts and renders.
   - Click "Re-render Parent": `parentTicks` updates -> `ReactMemoDemo` re-renders.
   - React checks `HeavyCard`'s props: `Object.is(prev.config, STABLE_CONFIG)` is `true` and
     `Object.is(prev.onPing, handlePing)` is `true` -> `HeavyCard` is **skipped**!

7. Edge cases and gotchas:
   - Passing JSX `children` like `<MemoCard><span>Hi</span></MemoCard>` passes a new `children` object
     every render—so `React.memo` still re-renders unless `children` itself is memoized!
   - `React.memo(Comp, areEqual)` accepts a custom comparator `(prevProps, nextProps) => boolean`
     (note: returns `true` to SKIP re-render—the exact opposite of `shouldComponentUpdate`!).

8. Performance notes:
   - Wrapping tiny cheap components in `React.memo` can be slower than just re-rendering them because shallow-comparing 10 props isn't free.
   - Often **composition** (moving the fast-changing `parentTicks` state down into its own small `<Ticker />` component) eliminates child re-renders without `React.memo` at all!

9. Sample usage:
   - Render `<ReactMemoDemo />` and inspect with React DevTools Profiler while clicking "Re-render Parent".

10. Common follow-up questions:
    - Q: Can a `React.memo` component STILL re-render even when its props didn't change?
      A: Yes! If its OWN internal `useState` updates, or if a `useContext` value it subscribes to changes!
    - Q: Why is moving state down ("state colocation") often better than `React.memo`?
      A: If only a small child needs `parentTicks`, putting `parentTicks` inside that child means the parent never re-renders at all—zero memoization boilerplate needed.
    - Q: Does `React.memo` do a deep comparison or shallow comparison?
      A: Shallow comparison (`Object.is` on each top-level prop key).

11. Mistakes to avoid:
    - Wrapping a component in `React.memo` while still passing `onClick={() => ...}` or `options={{ a: 1 }}` inline.
    - Writing a custom `areEqual` comparator that forgets to compare callback props (causing stale closures!).

12. One-line answer:
    "`React.memo` skips re-rendering a component when its props are shallowly equal (`Object.is`) to the previous render, provided parent objects and callbacks keep stable references via `useMemo`/`useCallback`."
*/


// ============================================================================
// QUESTION 20: Code splitting with React.lazy and Suspense (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests bundle optimization—reducing initial JavaScript download time by loading
   heavy routes, modals, or charts on demand with `React.lazy` and `Suspense`.

3. What problem it solves:
   Stops users from downloading megabytes of Admin Dashboards, PDF viewers, or Chart
   libraries on initial landing-page load when they might never open those screens.

4. Explanation in simple English:
   - Normally, `import HeavyChart from "./HeavyChart"` bundles everything into one huge JS file.
   - `const HeavyChart = React.lazy(() => import("./HeavyChart"))` tells the bundler (Vite/Webpack/Next)
     to split `HeavyChart` into a separate JS chunk and fetch it ONLY when `<HeavyChart />` first renders.
   - Wrap lazy components in `<Suspense fallback={<Spinner />}>` so React shows a fallback UI
     while the chunk is downloading.
   - Note: `React.lazy` requires the dynamically imported module to have a **default export**.
*/

// 5. Code: Self-contained runnable demo simulating an async lazy component chunk

// Simulates `React.lazy(() => import("./AnalyticsPanel"))` with a tiny network delay
const LazyAnalyticsPanel = lazy(
  () =>
    new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          default: function AnalyticsPanel() {
            return (
              <div style={{ padding: 10, background: "#ecfeff", border: "1px solid #06b6d4" }}>
                <strong>Lazy-Loaded Analytics Chunk!</strong>
                <p style={{ margin: "4px 0 0" }}>
                  This component was loaded dynamically only after you clicked the button.
                </p>
              </div>
            );
          },
        });
      }, 400);
    })
);

function LazyLoadingDemo() {
  const [showAnalytics, setShowAnalytics] = useState(false);

  return (
    <section style={{ border: "1px solid #ddd", padding: 12 }}>
      <h3>Q20 Demo: Code Splitting with React.lazy &amp; Suspense</h3>
      <button
        type="button"
        onClick={() => setShowAnalytics((s) => !s)}
        style={{ marginBottom: 10 }}
      >
        {showAnalytics ? "Hide Analytics Panel" : "Load Heavy Analytics Panel"}
      </button>

      {showAnalytics && (
        <Suspense fallback={<p aria-busy="true">Downloading component chunk...</p>}>
          <LazyAnalyticsPanel />
        </Suspense>
      )}
    </section>
  );
}

/*
6. How it works / flow:
   - First render: `showAnalytics` is `false` -> the lazy chunk isn't requested or parsed yet!
   - Click button: `showAnalytics` becomes `true` -> `LazyAnalyticsPanel` triggers dynamic `import()` and suspends.
   - While loading: nearest `<Suspense>` catches the suspension and renders `fallback`.
   - Once resolved: React mounts `AnalyticsPanel` and caches the module for future toggles.

7. Edge cases and gotchas:
   - Chunk load fails (user goes offline or deploy invalidated old hash): `<Suspense>` does NOT catch errors—wrap `<Suspense>` inside an **Error Boundary** with a Retry button!
   - Only works with **default exports** (`lazy(() => import("./Comp").then(m => ({ default: m.NamedComp })))` if the file uses named exports).
   - Never declare `const Comp = lazy(...)` INSIDE another component—that recreates a new lazy wrapper on every render!

8. Performance notes:
   - Best places to split: route pages, heavy admin tabs, modals/drawers, rich text editors, chart libraries.
   - Prefetching on hover (`onMouseEnter={() => import("./HeavyModal")}`) eliminates the spinner wait!

9. Sample usage:
   - Render `<LazyLoadingDemo />`, click "Load Heavy Analytics Panel", observe the 400ms fallback, then the loaded panel.

10. Common follow-up questions:
    - Q: What happens if a lazy component's network chunk fails to download?
      A: It rejects and bubbles to the nearest Error Boundary; you can display a "Failed to load, please reload" fallback.
    - Q: How do you lazy-load a **named** export?
      A: `const Panel = lazy(() => import("./Panel").then(mod => ({ default: mod.Panel })));`.
    - Q: Can you avoid a loading flash by preloading on hover?
      A: Yes—call the `import("./Panel")` promise in `onMouseEnter` or `onFocus` so the browser caches the chunk before the user clicks.

11. Mistakes to avoid:
    - Putting `const LazyComp = React.lazy(...)` inside the parent component's function body instead of module top-level.
    - Forgetting `<Suspense fallback={...}>` around the lazy component (throws an error).
    - Over-splitting tiny 1KB components (extra HTTP round-trip overhead hurts more than it helps).

12. One-line answer:
    "`React.lazy` splits a component into a separate JS bundle loaded on demand via dynamic `import()`, while `<Suspense fallback={...}>` displays loading UI until that chunk arrives."
*/

export default function PerformanceAndLazyApp() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto" }}>
      <h2>10 - Performance &amp; Lazy Loading</h2>
      <ReactMemoDemo />
      <LazyLoadingDemo />
    </main>
  );
}
