// ============================================================
// REACT INTERVIEW PREPARATION: 03 - useState & useEffect
// ============================================================

/*
Q1. Why should you use `setCount(prev => prev + 1)` instead of `setCount(count + 1)`?
- Difficulty: Easy / Medium
- What interviewer expects: Batching + stale state snapshot in current render closure.
- Speakable Answer: "`setState` schedules a re-render rather than mutating `count` immediately, so calling `setCount(count + 1)` multiple times in one handler uses the same stale `count` and only adds 1. Passing an updater function `prev => prev + 1` guarantees React computes each update from the latest queued state—essential in intervals and multi-step updates."
*/

/*
Q2. Explain `useEffect`'s dependency array options (`[]`, `[dep]`, omitted) and cleanup function.
- Difficulty: Easy / Medium
- What interviewer expects: Run timing + when cleanup runs (before re-run AND on unmount).
- Common Mistake: Saying cleanup ONLY runs on unmount (it also runs before every re-execution when `[dep]` changes!).
- Speakable Answer: "With `[]`, `useEffect` runs once after mount. With `[dep]`, it runs after mount and whenever `dep` changes (`Object.is`). Without an array, it runs after every render. Returning a cleanup function cleans up timers, listeners, or `AbortController` right before the effect re-runs and when the component unmounts."
*/

/*
Q3. Why do components & `useEffect` run twice on mount in development mode (React 18/19)?
- Difficulty: Medium
- What interviewer expects: `<React.StrictMode>` dev-only double invocation of render, state updaters, and effects.
- Speakable Answer: "In development, React Strict Mode intentionally double-invokes component render bodies, `useState` updaters/initializers, and `useEffect` mount/cleanup cycles to catch impure renders and missing cleanups (like unclosed timers or missing `AbortController`). It never happens in production builds."
*/

/*
Q4. Why shouldn't you use `useEffect` to compute derived state (like `fullName` or `filteredList`)?
- Difficulty: Medium
- What interviewer expects: Extra unnecessary render + syncing bugs vs computing during render.
- Speakable Answer: "Putting derived values into separate `useState` + `useEffect` causes a wasted extra render with stale UI in between. Instead, compute derived values directly during render (`const filtered = items.filter(...)`), wrapping in `useMemo` only if the calculation is genuinely expensive."
*/

/*
Q5. What are the two Rules of Hooks and why do they exist?
- Difficulty: Easy / Medium
- What interviewer expects: Top-level only + React functions/custom hooks only + call-order slot tracking.
- Speakable Answer: "Hooks must only be called at the top level (never inside `if`, `for`, or callbacks) and only inside React components or `use*` custom hooks. React matches hook states across re-renders strictly by their call order, so skipping a hook conditionally shifts slots and breaks state."
*/
