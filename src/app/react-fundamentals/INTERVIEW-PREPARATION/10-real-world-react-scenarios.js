// ============================================================
// REACT INTERVIEW PREPARATION: 10 - Real-World React Scenarios
// ============================================================

/*
Scenario 1: Typing fast in a search input makes 10 API calls AND slow responses
sometimes overwrite faster newer ones! How do you architect this cleanly?
- Difficulty: Medium
- What interviewer expects: Immediate input state + `useDebounce` (300ms) + `AbortController` in `useEffect`.
- Speakable Answer: "I keep `query` for the controlled `<input>` so typing feels instant, derive a `debouncedQuery` via a `setTimeout` + `clearTimeout` cleanup (e.g., 300ms), and trigger `fetch` in an effect watching `debouncedQuery` with an `AbortController` so any older in-flight request is aborted when a new search starts."
*/

/*
Scenario 2: A React list doesn't re-render after you sort or add an item, OR
clicking "Delete" removes the last row's text instead of the clicked row!
- Difficulty: Easy / Medium
- What interviewer expects: Immutable state updates (`.toSorted()`, `[...prev, item]`) + stable ID `key` (not `index`).
- Speakable Answer: "If the list doesn't re-render, the code probably mutated the state array with `.push()` or `.sort()`, keeping the same reference so `Object.is` skipped the update—fixing it requires creating a new array via `[...prev, item]` or `.toSorted()`. If the wrong row's UI disappears, the list used `key={index}` instead of a stable unique ID like `key={item.id}`."
*/

/*
Scenario 3: Clicking a "Remove" button inside a clickable Product Card opens the
Product Detail page AND removes the item. How do you fix it?
- Difficulty: Easy
- What interviewer expects: Event bubbling + `e.stopPropagation()`.
- Speakable Answer: "The click bubbles from the Remove button up to the parent Card's `onClick`. Calling `e.stopPropagation()` inside the Remove button's click handler stops the parent handler from running."
*/

/*
Scenario 4: On page refresh, a logged-in user briefly flashes the `/login` page
or gets redirected to `/login` even though their session cookie is valid!
- Difficulty: Medium
- What interviewer expects: Auth `isCheckingAuth` loading state before redirecting in `<ProtectedRoute>`.
- Speakable Answer: "On initial load, `user` is `null` while `/api/me` verifies the session. If `<ProtectedRoute>` checks `if (!user) redirect('/login')` immediately, it kicks logged-in users out on refresh. Adding an `isCheckingAuth` loading state and waiting until auth verification completes before redirecting fixes both the flash and the false redirect."
*/

/*
Scenario 5: Toggling a checkbox inside a Parent component feels laggy because a
2,000-row table re-renders on every toggle! How do you optimize it step by step?
- Difficulty: Medium
- What interviewer expects: Move state down / `children` composition -> `React.memo` + `useMemo`/`useCallback` -> pagination/virtualization if needed.
- Speakable Answer: "First, I'd check if the checkbox state can live inside a smaller child component so the parent and 2,000-row table don't re-render at all. If it must stay in the parent, I'd wrap the table in `React.memo`, stabilize any filtered rows with `useMemo` and callbacks with `useCallback`, and consider pagination or list virtualization for thousands of DOM nodes."
*/
