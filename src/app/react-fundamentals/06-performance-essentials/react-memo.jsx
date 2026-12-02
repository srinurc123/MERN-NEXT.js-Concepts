"use client";

// ============================================================
// A. CONCEPT NAME: React.memo
// ============================================================

/*
B. WHAT IS IT?
Normally, when a Parent component re-renders, ALL of its Child components also
re-render—even if the child's props did not change.
`React.memo(Child)` wraps a component so React skips re-rendering it when its
props are shallowly equal (`Object.is`) to the previous render.

C. WHY DO WE NEED IT?
If a heavy chart or a 500-row table receives unchanged props while a sibling
timer/input in Parent updates every second, `React.memo` avoids wasted work.

D. REAL-LIFE EXAMPLE
A photocopy check: if the worksheet you're handing to an assistant is identical
to the last one, they keep their previous answer instead of redoing all the math.

E. SYNTAX
const ExpensiveRow = React.memo(function ExpensiveRow({ title }) {
  return <div>{title}</div>;
});
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useState } from "react";

// Wrapped in React.memo -> ONLY re-renders if `label` actually changes!
const StaticBanner = React.memo(function StaticBanner({ label }) {
  return <h2>{label}</h2>;
});

export function DashboardWithTicker() {
  const [ticks, setTicks] = useState(0);

  return (
    <div>
      {/* `label="Sales"` never changes, so clicking Tick skips re-rendering StaticBanner! */}
      <StaticBanner label="Sales Overview" />
      <p>Live ticks: {ticks}</p>
      <button onClick={() => setTicks((t) => t + 1)}>Tick</button>
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. Clicking `Tick` updates `ticks` in `DashboardWithTicker`.
2. `DashboardWithTicker` re-renders and reaches `<StaticBanner label="Sales Overview" />`.
3. `React.memo` compares previous `label` (`"Sales Overview"`) vs next `label`
   (`"Sales Overview"`) -> identical! React skips calling `StaticBanner`!

H. COMMON MISTAKES
- Mistake 1: Passing a fresh inline object or function to a `React.memo` child:
    <MemoChild style={{ color: "red" }} onClick={() => doWork()} />
  On every Parent render, `{}` and `() =>` get brand-new memory references, so
  `React.memo`'s shallow check sees "different props" and re-renders anyway!
  (Fix with `useMemo` / `useCallback`, or define constants outside the component.)
- Mistake 2: Wrapping EVERY tiny component in `React.memo` prematurely (adds
  comparison overhead when normal re-renders are already microseconds fast!).

I. WHEN SHOULD I USE IT?
ONLY when a child component is genuinely expensive to render AND re-renders often
with the exact same props (like large lists, charts, or heavy cards).

J. IMPORTANT INTERVIEW POINTS
1. How does `React.memo` compare props? Shallow equality (`Object.is` on each prop).
2. Why does `React.memo` fail if you pass `onClick={() => handleClick()}` from Parent?
   Because a new function reference is created on every Parent render (`prevFn !== nextFn`)!
3. Often you don't even need `React.memo` if you move state down into the child or
   use `children` composition!
4. **React 19 Compiler note (`babel-plugin-react-compiler`)**: When enabled in modern
   React 19 / Next 16 apps, the compiler automatically memoizes components and hooks
   at build time—reducing manual `React.memo`/`useMemo`/`useCallback` boilerplate,
   though interviews still test how manual memoization and reference equality work!

K. QUICK REVISION
- `React.memo` skips child re-renders when props are shallowly unchanged.
- Inline objects `{}` or arrow functions `() => {}` break `React.memo` unless memoized.
- Don't wrap everything—profile first, optimize heavy components only.

L. PRACTICE QUESTIONS
1. Why does `<MemoList items={items.filter(...)} />` still re-render every time Parent updates?
   (Answer: `.filter()` returns a new array reference every render—wrap it in `useMemo`!)
2. What is a simpler alternative to `React.memo` when only a small counter ticks in Parent?
   (Move the counter state down into its own `<Ticker />` child component!)
*/
