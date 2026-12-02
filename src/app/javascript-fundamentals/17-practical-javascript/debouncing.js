// ============================================================
// A. CONCEPT NAME: Debouncing
// ============================================================

/*
B. WHAT IS IT?
Debouncing delays running a function until a certain amount of time (`delay`) has
passed WITHOUT any new calls. If the function is triggered again before the timer
expires, the old timer is cancelled and restarted.

C. WHY DO WE NEED IT?
If a user types `"javascript"` (10 keystrokes) in a search bar, you don't want to
fire 10 API calls! Debouncing waits until the user pauses typing (e.g., 300ms),
firing only 1 API call for `"javascript"`.

D. REAL-LIFE EXAMPLE
An elevator door sensor: the door waits 3 seconds after the LAST person walks in
before closing. Every time someone new steps in, the 3-second countdown resets.

E. SYNTAX
function debounce(fn, delay) {
  let timerId;
  return function (...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn.apply(this, args), delay);
  };
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

function debounce(fn, delayMs) {
  let timerId; // Remembered via closure!

  return function (...args) {
    clearTimeout(timerId); // Cancel previous pending call
    timerId = setTimeout(() => {
      fn.apply(this, args); // Preserve `this` and latest arguments
    }, delayMs);
  };
}

// Example 1 & 2: Debounced Search Input Simulation
let apiCallsCount = 0;
function searchProducts(query) {
  apiCallsCount += 1;
  console.log(`API Call #${apiCallsCount} -> Searching for: "${query}"`);
}

const debouncedSearch = debounce(searchProducts, 30);

// Simulate rapid typing: "r" -> "re" -> "rea" -> "react" within 10ms
debouncedSearch("r");
debouncedSearch("re");
debouncedSearch("rea");
debouncedSearch("react"); // Only THIS final call runs after 30ms!

/*
G. STEP-BY-STEP EXECUTION
1. `debouncedSearch("r")` sets a 30ms timer.
2. `debouncedSearch("re")` clears that timer and starts a new 30ms timer.
3. Same for `"rea"` and `"react"`.
4. After 30ms of silence, `searchProducts("react")` runs ONCE instead of 4 times!

Expected Output:
API Call #1 -> Searching for: "react"
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Creating the debounced function INSIDE a React component body without
//   `useMemo` / `useCallback` (creates a brand-new `timerId` on every render, breaking debounce!).
// Mistake 2: Forgetting `fn.apply(this, args)` so object method context `this` is lost.

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Search input autocomplete, username availability checks, window resize final layout,
//   auto-saving form drafts.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Debounce vs Throttle:
//    - Debounce: Runs ONCE after user STOPS triggering for `delay` ms.
//    - Throttle: Runs AT MOST ONCE every `limit` ms while events continue.
// 2. Which JS features make `debounce` work? Closures (`timerId`) + `setTimeout`/`clearTimeout` + `apply`.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Resets the timer on every call; executes only after quiet period.
// - Uses a closure around `timerId`.
// - Essential for search boxes and React `useEffect` / `useMemo` input handlers.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. Implement `debounce` from memory and explain each line.
// 2. How would you add a `.cancel()` method to the returned debounced function?
