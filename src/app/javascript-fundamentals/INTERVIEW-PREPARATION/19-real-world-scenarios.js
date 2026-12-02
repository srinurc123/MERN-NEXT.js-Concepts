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
