"use client";

// ============================================================
// A. CONCEPT NAME: Common React Bugs & How to Debug Them
// ============================================================

/*
B. WHAT IS IT?
The 4 most common bugs 1-year React developers hit in real projects and interviews:
1. Stale Closure in `setInterval` / `useEffect(..., [])`.
2. Infinite Re-render Loop in `useEffect` or render body.
3. Direct State Mutation (`arr.push`, `obj.x = 1`).
4. Missing `key` / using `index` as `key` on dynamic lists.

C. WHY DO WE NEED IT?
Recognizing these 4 bug patterns lets you spot and fix 80% of everyday React bugs
in seconds—and nail "Find the bug in this React code" interview rounds!

D. REAL-LIFE EXAMPLE
A pilot's pre-flight checklist: instead of guessing why the dashboard blinked,
you check the 4 known culprits systematically.

E. SYNTAX
// Bug 1 (Stale closure): setInterval(() => setCount(count + 1), 1000) with []
// Fix 1:                 setInterval(() => setCount(c => c + 1), 1000)
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useEffect, useState } from "react";

// Bug #1 Fix: Stale Closure inside `setInterval`
export function FixedTimer() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    // BAD: `setSeconds(seconds + 1)` captures `seconds = 0` forever -> stuck at 1!
    // GOOD: Functional updater always receives the latest state value:
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return <p>Seconds: {seconds}</p>;
}

// Bug #2 Fix: Infinite Loop from Object/Array Dependency in `useEffect`
export function FixedFilterFetcher({ category }) {
  const [items, setItems] = useState([]);

  // BAD: `const options = { category };` created new object EVERY render ->
  //      `useEffect(..., [options])` runs forever if `setItems` triggers re-render!
  // GOOD: Depend on primitive values (`category`), NOT freshly created `{}` objects!
  useEffect(() => {
    let ignore = false;
    Promise.resolve([{ id: 1, category }]).then((data) => {
      if (!ignore) setItems(data);
    });
    return () => { ignore = true; };
  }, [category]);

  return <p>Loaded {items.length} items for {category}</p>;
}

/*
G. STEP-BY-STEP EXECUTION
1. In `FixedTimer`, `useEffect(..., [])` runs once; `s => s + 1` reads the live
   internal queue value (`0 -> 1 -> 2 -> 3`), never stale `0`.
2. In `FixedFilterFetcher`, `category` is a string primitive (`"books" === "books"`),
   so `useEffect` runs ONLY when `category` actually changes.

H. COMMON MISTAKES
Summary Checklist of "Why didn't my component behave right?":
1. UI didn't update after `setState`: Did you mutate an array/object in place?
2. "Too many re-renders" crash: Did you write `onClick={fn()}` or `setState(...)` in render?
3. `useEffect` runs infinitely: Did you put a fresh `{}`/`[]`/`() => {}` in `[deps]` or update a dep unconditionally?
4. Timer/listener stuck at `0`: Stale closure—use `prev => ...` or add missing dep!

I. WHEN SHOULD I USE IT?
Use React DevTools (Components & Profiler tabs) + ESLint `react-hooks/exhaustive-deps`
to catch these bugs before they ever ship.

J. IMPORTANT INTERVIEW POINTS
1. Why does `useEffect(() => { fetch(...).then(setData); }, [config])` loop infinitely
   when `const config = { limit: 10 }` is inside the component?
   Because `setData` re-renders -> new `config` object reference -> `Object.is(old, new)` is `false` -> effect runs again!
2. Why does React DevTools / ESLint warn on missing `useEffect` dependencies? To
   prevent stale closures reading outdated props/state!

K. QUICK REVISION
- Use `prev => ...` in timers/listeners to avoid stale closures.
- Depend on primitives (`id`, `category`) or memoized objects (`useMemo`) in `useEffect`.
- Never mutate state or call `setState` directly during render.

L. PRACTICE QUESTIONS
1. Spot the bug: `function App() { const [n, setN] = useState(0); setN(1); return <p>{n}</p>; }`
   (Answer: Unconditional `setN(1)` in render body triggers infinite re-renders!)
2. Spot the bug: `useEffect(() => { window.addEventListener("scroll", onScroll); }, []);`
   (Missing cleanup `return () => window.removeEventListener("scroll", onScroll);`!)
*/
