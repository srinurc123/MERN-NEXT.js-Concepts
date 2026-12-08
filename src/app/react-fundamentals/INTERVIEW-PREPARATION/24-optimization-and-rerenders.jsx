"use client";

/*
===============================================================================
  FILE: 24-optimization-and-rerenders.jsx
  TOPICS: Re-render Triggers, State Colocation, Profiling, List Virtualization, Memoization
  QUESTIONS:
   47. Why does a component re-render, and how to debug it
   48. How to optimize a slow React app (profiling, virtualization, memoization)
===============================================================================
*/

import React, { memo, useMemo, useRef, useState } from "react";

// ============================================================================
// QUESTION 47: Why does a component re-render, and how to debug it (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests clearing up the biggest React myth ("components re-render when props change"—actually,
   components re-render when their PARENT re-renders!), knowing the 4 real triggers,
   and practical debugging tools (React DevTools Profiler + Highlight Updates).

3. What problem it solves:
   Pinpointing wasted renders quickly instead of guessing blindly with random `useMemo` calls.

4. Explanation in simple English:
   - **The 4 real triggers for a component re-render**:
     1) **Its own state updates** (`useState` / `useReducer` with a new `Object.is` value).
     2) **Its parent re-renders** (React re-renders all children downward by default, even if props didn't change!).
     3) **A subscribed Context changes** (`useContext(Ctx)` — bypasses `React.memo`).
     4) **An external store updates** (`useSyncExternalStore` / Redux `useSelector` / Zustand).
   - *Note*: Mutating `useRef` does **NOT** trigger a re-render. Also, "prop changes" alone don't cause re-renders—the parent re-rendering does!
   - **How to debug it**:
     1) Turn on **"Highlight updates when components render"** in React DevTools.
     2) Record a **React DevTools Profiler** flamegraph and hover a component to see *"Why did this render?"*.
     3) Compare `prevProps` vs `nextProps` in a temporary dev `useEffect` to spot unstable inline objects/functions.
*/

// 5. Code: Wrong (Parent holds fast-changing state -> SlowChild re-renders) vs Right (Colocate state!)

const SlowUnmemoizedChild = memo(function SlowUnmemoizedChild({ label }) {
  return (
    <div style={{ padding: 8, background: "#f0fdf4", border: "1px solid #86efac", marginTop: 6 }}>
      {label} (Protected from sibling state updates!)
    </div>
  );
});

// RIGHT WAY (State Colocation): Isolate fast-changing input state inside its own small component
function ColocatedSearchBox() {
  const [text, setText] = useState("");
  return (
    <input
      value={text}
      onChange={(e) => setText(e.target.value)}
      placeholder="Typing here ONLY re-renders ColocatedSearchBox!"
      style={{ width: "100%", boxSizing: "border-box" }}
    />
  );
}

// WRONG WAY: Putting `text` inside `RerenderDebugDemo` would re-render `<HeavySibling />` on every keystroke!
function RerenderDebugDemo() {
  const [parentCount, setParentCount] = useState(0);

  return (
    <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 16 }}>
      <h3>Q47 Demo: Why Components Re-render &amp; State Colocation</h3>
      <ColocatedSearchBox />
      <div style={{ marginTop: 8 }}>
        <button type="button" onClick={() => setParentCount((c) => c + 1)}>
          Update Parent State ({parentCount})
        </button>
      </div>
      <SlowUnmemoizedChild label="Memoized Child" />
    </section>
  );
}

/*
6. How it works / flow:
   - Typing inside `ColocatedSearchBox`: ONLY `ColocatedSearchBox` re-renders; `RerenderDebugDemo` and `SlowUnmemoizedChild` don't even run!
   - Clicking "Update Parent State": `RerenderDebugDemo` re-renders, `SlowUnmemoizedChild` receives identical `label` prop -> `React.memo` skips it.

7. Edge cases and gotchas:
   - React StrictMode runs component bodies TWICE in development to catch impure renders—don't mistake StrictMode double-renders in dev for a production re-render bug!
   - Remember: a re-render in React (calling the function) does NOT mean the real DOM was mutated—if Virtual DOM output is identical, DOM commits zero changes.

8. Performance notes:
   - State colocation + `children` composition fix 80% of wasted renders with ZERO `React.memo` complexity.

9. Sample usage:
   - Render `<RerenderDebugDemo />` and enable "Highlight updates when components render" in React DevTools to visually verify isolated renders.

10. Common follow-up questions:
    - Q: Why did `setItems(items)` after `items.push(x)` NOT trigger a re-render?
      A: React uses `Object.is(prevState, nextState)`; since `items` is the exact same array reference, `Object.is` is `true` and React bails out!
    - Q: Does a component re-render when `props` change, or when the parent re-renders?
      A: Strictly when the parent re-renders (even if NO props changed, unless wrapped in `React.memo`).
    - Q: What does React 19 Compiler change about manual debugging?
      A: React Compiler auto-memoizes components and hooks at compile time, reducing unnecessary parent-triggered child re-renders automatically.

11. Mistakes to avoid:
    - Saying "props changing causes re-renders" without mentioning parent re-renders.
    - Blaming React when `console.log` prints twice in development because of `<React.StrictMode>`.

12. One-line answer:
    "A component re-renders when its own state updates, its parent re-renders, a subscribed Context value changes, or an external store updates—debug it with React DevTools Profiler and 'Highlight updates'."
*/


// ============================================================================
// QUESTION 48: How to optimize a slow React app (profiling, virtualization, memoization) (Medium / Hard)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests a systematic, measurement-first performance workflow: Measure -> Fix Architecture
   (colocation, composition, virtualization, debouncing, code splitting) -> Memoize last.

3. What problem it solves:
   Speeding up sluggish dashboards rendering 10,000+ rows, laggy typing inputs,
   and bloated initial JS bundles.

4. Explanation in simple English:
   - **Step 1: Profile First** using React DevTools Profiler & Chrome Performance tab (don't optimize blindly!).
   - **Step 2: Render Fewer DOM Nodes (Virtualization / Windowing)**:
     If a list has 10,000 rows, only ~15 fit on screen! Render ONLY the visible rows + a tiny overscan buffer
     using absolute positioning inside a spacer container (`react-window` / TanStack Virtual, or a lightweight DIY window!).
   - **Step 3: Architectural Fixes**:
     - Colocate fast-changing state; lift static JSX out as `children`.
     - Debounce/throttle expensive search/scroll handlers; use `useTransition` for heavy filtering.
   - **Step 4: Targeted Memoization & Splitting**:
     - `React.memo` + `useMemo` + `useCallback` for genuinely slow subtrees.
     - `React.lazy` + `Suspense` for heavy routes/modals/charts.
*/

// 5. Code: Working DIY Virtualized List rendering 10,000 rows smoothly in ~12 DOM nodes!

const TEN_THOUSAND_ROWS = Array.from({ length: 10000 }, (_, i) => ({
  id: i + 1,
  label: `Row #${i + 1} — Virtualized Item`,
}));

function VirtualizedListDemo({ items = TEN_THOUSAND_ROWS, rowHeight = 32, viewportHeight = 192 }) {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef(null);

  const totalHeight = items.length * rowHeight;
  const overscan = 3;

  // Compute exact visible slice [startIndex .. endIndex] from current scrollTop
  const { startIndex, visibleItems } = useMemo(() => {
    const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
    const visibleCount = Math.ceil(viewportHeight / rowHeight) + overscan * 2;
    const end = Math.min(items.length, start + visibleCount);
    return {
      startIndex: start,
      visibleItems: items.slice(start, end),
    };
  }, [items, scrollTop, rowHeight, viewportHeight]);

  return (
    <section style={{ border: "1px solid #ddd", padding: 12 }}>
      <h3>Q48 Demo: DIY List Virtualization (10,000 Rows, ~12 DOM Nodes)</h3>
      <p style={{ fontSize: 13, margin: "0 0 8px" }}>
        Currently mounted DOM rows: <strong>{visibleItems.length}</strong> of{" "}
        <strong>{items.length}</strong> (starting at index {startIndex})
      </p>

      <div
        ref={containerRef}
        onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
        style={{
          height: viewportHeight,
          overflowY: "auto",
          border: "1px solid #94a3b8",
          position: "relative",
          background: "#f8fafc",
        }}
      >
        {/* Full-height spacer preserves accurate scrollbar proportions */}
        <div style={{ height: totalHeight, position: "relative" }}>
          {visibleItems.map((item, offset) => {
            const actualIndex = startIndex + offset;
            return (
              <div
                key={item.id}
                style={{
                  position: "absolute",
                  top: actualIndex * rowHeight,
                  left: 0,
                  right: 0,
                  height: rowHeight,
                  lineHeight: `${rowHeight}px`,
                  padding: "0 10px",
                  borderBottom: "1px solid #e2e8f0",
                  boxSizing: "border-box",
                  fontSize: 13,
                }}
              >
                {item.label}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/*
6. How it works / flow:
   - Mount (`scrollTop = 0`): `startIndex = 0`, `visibleItems` slices ~12 items out of 10,000 -> mounts 12 `<div>`s instead of 10,000!
   - Scroll down (`scrollTop = 3200`): `startIndex` jumps around `97` -> positions rows at `top = actualIndex * 32px` inside the `320,000px` spacer.

7. Edge cases and gotchas:
   - Variable-height rows (dynamic text wrapping): requires measuring rendered heights (`ResizeObserver` + prefix-sum offsets) or using TanStack Virtual / `react-window`.
   - Unkeyed or `index`-keyed virtual items: always key by `item.id` so DOM nodes aren't mismatched during fast scrolling.

8. Performance notes:
   - Reduces initial mount & layout time from O(N) (thousands of DOM nodes -> seconds) to O(viewport / rowHeight) (~12 nodes -> <1ms!).
   - Combine with: (1) React DevTools Profiler, (2) Code Splitting (`React.lazy`), (3) Debounce/Transitions, (4) Web Workers for heavy CPU loops, (5) `useMemo` / `React.memo`.

9. Sample usage:
   - Render `<VirtualizedListDemo />` and drag the scrollbar rapidly through 10,000 rows—notice only ~12 DOM nodes are mounted at any moment!

10. Common follow-up questions:
    - Q: Why can't `React.memo` alone fix a 10,000-row table?
      A: `React.memo` skips *re-renders*, but still leaves 10,000 real DOM nodes in memory slowing initial mount, CSS layout, and browser scrolling—only **virtualization** or **pagination** solves DOM bloat!
    - Q: When does `useMemo` actually make an app SLOWER?
      A: Wrapping cheap operations in `useMemo` adds memory overhead and dependency array comparisons on every render without meaningful savings.
    - Q: How do you keep a heavy chart or map from blocking typing in an input?
      A: Colocate input state, wrap the heavy update in `startTransition` / `useDeferredValue`, or offload heavy parsing to a Web Worker.

11. Mistakes to avoid:
    - Optimizing blindly without profiling with React DevTools Profiler first.
    - Suggesting `React.memo` as the first/only answer when the real bottleneck is rendering 10,000 DOM nodes or un-split bundles.

12. One-line answer:
    "Profile first with React DevTools to find the real bottleneck, fix architecture with state colocation and virtualization for large lists, code-split heavy routes with `React.lazy`, and apply `React.memo`/`useMemo`/`useTransition` selectively."
*/

export default function OptimizationAndRerendersApp() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto" }}>
      <h2>24 - Optimization &amp; Re-renders</h2>
      <RerenderDebugDemo />
      <VirtualizedListDemo />
    </main>
  );
}
