"use client";

// ============================================================
// 1. CONCEPT NAME: Hydration & Common Hydration Errors
// ============================================================

/*
2. WHAT IS IT?
**Hydration** is the step where React in the browser attaches event listeners
(`onClick`, `onChange`) and state to the HTML that Next.js already rendered on
the server—turning static preview HTML into a fully interactive React app!

A **Hydration Mismatch Error** happens when the HTML generated on the server
does NOT match the very first JSX rendered in the browser!

3. WHY DO WE NEED IT?
Without hydration, SSR pages would be dead static HTML with non-working buttons.
Understanding hydration fixes one of the most frequent Next.js error overlays!

4. WHAT PROBLEM DOES IT SOLVE?
Gives instant visible HTML from SSR PLUS full React interactivity once JS loads.

5. SIMPLE REAL-LIFE ANALOGY
Server sends a pre-built house (`HTML`) so guests see it immediately; Hydration
is the electrician walking in right after and plugging in the switches (`onClick`)
without rebuilding the walls! If the blueprint changed mid-way, alarms ring (Hydration Error)!

6. SYNTAX
// BAD (server time !== client time -> Hydration Mismatch!):
// <p>{new Date().toLocaleTimeString()}</p>
//
// GOOD: Defer browser-only / time-dependent values to `useEffect`!
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import React, { useEffect, useState } from "react";

// Example 1 & 2: Fixing Browser-Only / Time-Based Hydration Mismatches Cleanly
export function SafeClientClock() {
  // Initial render matches server (`""`), then updates cleanly after mount!
  const [clientTime, setClientTime] = useState("");

  useEffect(() => {
    setClientTime(new Date().toLocaleTimeString());
  }, []);

  return <p>Local time: {clientTime || "Loading..."}</p>;
}

/*
8. STEP-BY-STEP CODE EXPLANATION
1. On the server (and initial client hydration pass), `clientTime` is `""`, so
   both render `<p>Local time: Loading...</p>` -> **100% match, zero hydration error!**
2. Immediately after hydration, `useEffect` runs in the browser and fills `clientTime`.

9. EXPECTED OUTPUT
Renders `"Local time: Loading..."` cleanly on SSR/hydration, then shows exact browser time.

10. REAL-WORLD USAGE
Whenever reading `window.innerWidth`, `localStorage`, `Date.now()`, `Math.random()`,
or formatting locale dates inside a `"use client"` component.

11. COMMON MISTAKES
3 Top Causes of Hydration Mismatch Errors:
1. Using `new Date().toLocaleString()`, `Math.random()`, or `typeof window !== "undefined"`
   directly inside JSX render!
2. Invalid HTML nesting—like `<p><div>Hi</div></p>` or `<button><button /></button>`
   (browser auto-fixes invalid HTML before React hydrates, causing a mismatch!).
3. Browser extensions injecting attributes into `<body>` (using `suppressHydrationWarning`
   on `<html>`/`<body>` when needed for theme classes).

12. INTERVIEW POINTS
1. What is Hydration in Next.js? Attaching React event listeners and state in the
   browser onto server-rendered HTML.
2. Name 3 causes of Hydration Errors and how to fix them:
   Non-deterministic values (`Date`/`Math.random`), `typeof window` branching in JSX,
   and invalid HTML nesting (`<p>` containing `<div>`).

13. QUICK REVISION
- Hydration = making server HTML interactive in the browser.
- Initial render on Client Component MUST match what ran on the server.
- Put `window`/`localStorage`/`Date.now()` reads inside `useEffect`!

14. PRACTICE EXERCISES
1. Fix `<p>Random: {Math.random()}</p>` inside a Client Component so it never throws hydration errors.
2. Explain why `typeof window !== "undefined" ? localStorage.getItem("x") : ""` in JSX causes a hydration mismatch.
*/
