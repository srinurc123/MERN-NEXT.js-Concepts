// ============================================================
// INTERVIEW PREPARATION: 19 - Real-World Developer Scenarios
// ============================================================

/*
Scenario 1: Search bar fires an API call on every keystroke, AND older slow
responses sometimes overwrite newer ones! How do you fix both issues?
- Difficulty: Medium
- What interviewer expects: Debouncing + `AbortController` (or request cancellation).
- Speakable Answer: "First, I debounce the input (e.g., 300ms) so we only send a request after the user pauses typing. Second, to prevent race conditions where an older slow request arrives after a newer one, I pass an `AbortController` signal to `fetch` and abort the previous request in the `useEffect` cleanup or before starting the new search."
*/

/*
Scenario 2: In a React app, clicking a "Delete" button inside a clickable Card
opens the Card details modal AND deletes the item! Why, and how do you fix it?
- Difficulty: Easy / Medium
- What interviewer expects: Event Bubbling + `event.stopPropagation()`.
- Speakable Answer: "Because of Event Bubbling, clicking the child Delete button bubbles the click up to the parent Card's `onClick` handler. Calling `e.stopPropagation()` inside the Delete button's click handler stops it from triggering the parent Card."
*/

/*
Scenario 3: A dashboard needs Profile, Notifications, and Analytics from 3 endpoints.
Profile is required, but Analytics fails sometimes. How do you load them fast
without Analytics crashing the whole page?
- Difficulty: Medium
- What interviewer expects: `Promise.allSettled` (or individual `.catch` fallback inside `Promise.all`).
- Speakable Answer: "I'd run all 3 in parallel instead of sequential `await`s. Using `Promise.allSettled` (or giving optional requests a `.catch(() => null)` fallback inside `Promise.all`) ensures Profile still renders fast even if Analytics fails."
*/

/*
Scenario 4: A user reports `TypeError: Cannot read properties of undefined (reading 'map')`
after a backend update, or a React state list doesn't re-render after `.push()` / `.sort()`.
- Difficulty: Easy / Medium
- What interviewer expects: Defensive API checks (`Array.isArray`, `?.`, `??`) + React immutability.
- Speakable Answer: "For API safety, I validate with `Array.isArray(res?.items)` and use optional chaining `?.` with `?? []` defaults. For React state not updating after `.push()` or `.sort()`, those methods mutate the array in place with the same reference, so React skips re-rendering—we must create a new array via `[...arr, newItem]`, `.filter()`, `.map()`, or `.toSorted()`."
*/

// Quick runnable demo of Scenario 3 & 4:
async function loadDashboardSafe(fetchProfile, fetchAnalytics) {
  const [profileRes, analyticsRes] = await Promise.allSettled([
    fetchProfile(),
    fetchAnalytics(),
  ]);
  return {
    profile: profileRes.status === "fulfilled" ? profileRes.value : null,
    analytics: analyticsRes.status === "fulfilled" ? analyticsRes.value : { views: 0 },
  };
}

loadDashboardSafe(
  async () => ({ name: "Asha" }),
  async () => { throw new Error("Analytics timeout"); }
).then((uiState) => console.log("Scenario 3 safe state:", uiState));

/*
Scenario 5: Where should you store JWT/session tokens in a browser app—`localStorage`
or `HttpOnly` Cookie—and what attacks does each expose?
- Difficulty: Medium
- What interviewer expects: XSS (`localStorage` readable by injected JS) vs CSRF (`HttpOnly` cookies sent automatically -> mitigate with `SameSite=Lax/Strict`).
- Speakable Answer: "Storing auth tokens in `localStorage` lets any XSS script steal them via `localStorage.getItem()`. Putting session tokens in an `HttpOnly; Secure; SameSite=Lax` cookie keeps JavaScript from reading the token (protecting against XSS token theft), while `SameSite` and CSRF checks prevent cross-site forged requests."
*/

/*
Scenario 6: A React component updates state inside an async `fetch` or `setInterval`
inside `useEffect`, causing stale values or memory leaks after unmount. How do you fix it?
- Difficulty: Medium
- What interviewer expects: Functional updater (`setCount(c => c + 1)`) + `useEffect` cleanup (`clearInterval` / `controller.abort()`).
- Speakable Answer: "For stale interval values caused by closures capturing the initial state, I switch to a functional state updater (`setCount(c => c + 1)`). And I always return a cleanup function from `useEffect` to clear timers, remove window event listeners, or call `AbortController.abort()` so unmounted components don't leak memory or set stale state."
*/
