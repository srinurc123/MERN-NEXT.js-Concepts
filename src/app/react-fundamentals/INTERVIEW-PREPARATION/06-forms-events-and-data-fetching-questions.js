// ============================================================
// REACT INTERVIEW PREPARATION: 06 - Forms, Events & Data Fetching
// ============================================================

/*
Q1. Compare Controlled vs Uncontrolled components in React forms.
- Difficulty: Easy
- What interviewer expects: React state (`value` + `onChange`) vs DOM/Ref (`defaultValue` + `useRef` / `FormData`).
- Speakable Answer: "In a controlled component, React state is the single source of truth via `value` and `onChange`, making live validation, formatting, and disabled submit states easy. In an uncontrolled component, the DOM holds the value and we read it on submit via `useRef` or `FormData`—great for simple forms or `<input type='file' />`."
*/

/*
Q2. Why can't you pass an `async` function directly to `useEffect(async () => ...)`?
- Difficulty: Medium
- What interviewer expects: `useEffect` return value expects `undefined` or cleanup function, NOT a `Promise`.
- Speakable Answer: "`useEffect` expects either nothing or a synchronous cleanup function as its return value. Marking the effect callback `async` makes it return a `Promise`, which React cannot invoke as cleanup. Instead, define an `async` helper function inside `useEffect` and call it."
*/

/*
Q3. How do you prevent race conditions when fetching data on prop/search changes in `useEffect`?
- Difficulty: Medium
- What interviewer expects: `AbortController` cleanup or `ignore` boolean flag.
- Speakable Answer: "I create an `AbortController` inside `useEffect`, pass `signal: controller.signal` to `fetch`, and call `controller.abort()` in the cleanup function—ignoring `AbortError` in `catch`. That cancels older in-flight requests so stale responses never overwrite newer UI."
*/

/*
Q4. Why do production React apps often use TanStack Query (React Query) or SWR instead of raw `useEffect`?
- Difficulty: Medium
- What interviewer expects: Caching, deduplication, stale-while-revalidate, retries, mutations.
- Speakable Answer: "Raw `useEffect` fetching lacks caching, request deduplication, automatic retries, and background revalidation. Libraries like TanStack Query or SWR manage server state cleanly—sharing cached responses across components and keeping UI fresh automatically."
*/
