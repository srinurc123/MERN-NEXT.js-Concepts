// ============================================================
// REACT INTERVIEW PREPARATION: 05 - Performance (memo, useMemo, useCallback)
// ============================================================

/*
Q1. Compare `React.memo`, `useMemo`, and `useCallback`.
- Difficulty: Medium
- What interviewer expects: Component memoization vs cached value vs cached function reference.
- Common Mistake: Thinking `useCallback` stops a child from re-rendering even without `React.memo`.
- Speakable Answer: "`React.memo` wraps a component so it skips re-rendering when its props haven't shallowly changed. `useMemo` caches the computed *result* of an expensive calculation between renders. `useCallback` caches a *function reference* itself so passing callbacks to `React.memo` children or `useEffect` dependencies doesn't break equality checks."
*/

/*
Q2. Why might `React.memo(Child)` still re-render when the Parent updates?
- Difficulty: Medium
- What interviewer expects: Fresh `{}` / `[]` / `() => {}` prop references or `children` JSX prop.
- Speakable Answer: "`React.memo` performs a shallow `Object.is` comparison on props. If the parent passes an inline object `style={{ color: 'red' }}`, an inline array `.filter()`, or an un-memoized arrow function `() => handleClick()`, those get brand-new memory references on every parent render—defeating `React.memo` unless stabilized with `useMemo` or `useCallback`."
*/

/*
Q3. Should we wrap every component in `React.memo` and every variable in `useMemo`?
- Difficulty: Easy / Medium
- What interviewer expects: Premature optimization awareness + comparison overhead.
- Speakable Answer: "No—normal React re-renders are very fast, and `React.memo`/`useMemo` add memory and comparison overhead on every render. I apply them selectively when profiling shows a slow component, heavy list transform, or when stabilizing references for `useEffect` / `React.memo` children."
*/

/*
Q4. What is Code Splitting (`React.lazy` + `Suspense`)?
- Difficulty: Easy / Medium
- What interviewer expects: Smaller initial JS bundle + on-demand chunk loading + fallback UI.
- Speakable Answer: "Code splitting breaks a large bundle into smaller chunks loaded on demand via `React.lazy(() => import('./HeavyChart'))`, wrapped in `<Suspense fallback={<Spinner />}>` to show a loading UI until that chunk downloads—speeding up initial page load."
*/
