"use client";

// ============================================================
// A. CONCEPT NAME: useEffect Hook (Dependencies & Cleanup)
// ============================================================

/*
B. WHAT IS IT?
`useEffect(setupFn, [dependencies])` lets a component synchronize with external
systems AFTER React renders the UI—such as fetching API data, setting timers,
subscribing to `window` events, or reading `localStorage`.

Dependency Array Rules:
- `[]` (empty array): Runs ONCE after the initial mount (+ cleanup on unmount).
- `[a, b]`: Runs on mount AND whenever `a` or `b` changes (+ cleanup before each re-run).
- Omitted (no 2nd arg): Runs after EVERY single render (rarely wanted!).

C. WHY DO WE NEED IT?
Rendering should stay pure (no network calls or timers directly in component body).
`useEffect` runs side effects safely AFTER paint, and its cleanup function prevents
memory leaks.

D. REAL-LIFE EXAMPLE
A smart thermostat: when you enter a room (`mount`), it turns on (`setup`); when
you change the target temp (`[targetTemp]`), it resets; when you leave (`unmount`),
it turns off (`return () => cleanup()`).

E. SYNTAX
useEffect(() => {
  const id = setInterval(() => {}, 1000);
  return () => clearInterval(id); // Cleanup runs before re-run & on unmount!
}, [dependency]);
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useEffect, useState } from "react";

// Example 1 (Beginner): Document Title Sync + Timer Cleanup
export function LiveClock({ label }) {
  const [seconds, setSeconds] = useState(0);

  // Syncs browser tab title whenever `seconds` or `label` changes
  useEffect(() => {
    document.title = `${label}: ${seconds}s`;
  }, [label, seconds]);

  // Runs timer once on mount, clears interval on unmount (prevents memory leak!)
  useEffect(() => {
    const timerId = setInterval(() => {
      setSeconds((prev) => prev + 1); // Functional update avoids stale `seconds`!
    }, 1000);

    return () => clearInterval(timerId);
  }, []);

  return <p>{label}: {seconds}s</p>;
}

// Example 2 (Real-World): Window Event Listener with Cleanup
export function WindowWidthTracker() {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);
    handleResize(); // Set initial width safely on client

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return <p>Viewport width: {width}px</p>;
}

/*
G. STEP-BY-STEP EXECUTION
1. React renders JSX first -> updates DOM -> THEN runs `useEffect`.
2. In React Strict Mode (dev only), React mounts -> runs cleanup -> mounts again
   intentionally to verify your cleanup (`clearInterval`, `removeEventListener`) works!
3. When `LiveClock` unmounts, React calls `() => clearInterval(timerId)`.

H. COMMON MISTAKES
- Mistake 1: Updating a dependency inside the effect without a condition -> **Infinite Loop**:
    useEffect(() => { setCount(count + 1); }, [count]); // Crashes browser!
- Mistake 2: Omitting dependencies (`[]` when reading `userId`) -> reads stale old `userId`!
- Mistake 3: Using `useEffect` for derived state (`useEffect(() => setFullName(first + last), [first, last])`)!
  Don't! Just compute `const fullName = first + " " + last;` directly during render!

I. WHEN SHOULD I USE IT?
ONLY for syncing with external systems (API fetches, timers, `window` listeners,
third-party libraries, `localStorage`). NOT for transforming props/state!

J. IMPORTANT INTERVIEW POINTS
1. When does the cleanup function run? Before the effect re-runs on dependency change,
   AND when the component unmounts.
2. Why shouldn't you use `useEffect` to compute `filteredItems` from `items` and `search`?
   Causes an unnecessary extra render—derive values directly during render (or `useMemo`).
3. Why does `useEffect` (and renders) run twice in development? React 18/19 StrictMode
   intentionally double-invokes component render bodies, `useState` updaters/initializers,
   `useMemo`, and `useEffect` mount/cleanup in dev to expose impure mutations & missing cleanups.

K. QUICK REVISION
- `[]` = once on mount; `[dep]` = on mount + when `dep` changes; no array = every render.
- Always return a cleanup function for timers, listeners, and subscriptions.
- Never put derived state inside `useEffect`—compute it directly during render.

L. PRACTICE QUESTIONS
1. Why is `setSeconds(seconds + 1)` inside `useEffect(..., [])` a bug? How does `prev => prev + 1` fix it?
2. When does `return () => console.log("clean")` execute if dependency `[id]` changes from `1` to `2`?
*/
