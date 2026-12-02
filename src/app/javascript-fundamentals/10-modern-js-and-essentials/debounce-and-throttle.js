// ============================================================
// A. CONCEPT NAME: Debounce and Throttle (Interview Essentials)
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
Both are rate-limiting techniques (built using **Closures + `setTimeout`**) to control
how often an expensive function runs during rapid events:
1. **Debounce**: Waits until events **STOP** firing for `delay` ms, then runs ONCE.
   (Every new event resets the timer!)
2. **Throttle**: Guarantees the function runs **AT MOST ONCE** every `interval` ms
   while events keep firing continuously.
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- **Debounce**: Search-bar autocomplete API calls (wait until user stops typing for
  300ms instead of firing an API request on every keystroke!), window resize end.
- **Throttle**: Scroll position listeners, mouse-move tracking, preventing double-click
  button spam on payment submit.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
- **Debounce** = Elevator door: Every time someone walks in, the "close door" timer
  resets to 3 seconds. The door closes ONLY 3 seconds after the LAST person enters.
- **Throttle** = Bus departing every 10 minutes: No matter how many passengers show up
  at the stop, the bus leaves once every 10 minutes on a steady schedule.
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
function debounce(fn, delay) {
  let timerId;
  return function (...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn.apply(this, args), delay);
  };
}

function throttle(fn, limit) {
  let inCooldown = false;
  return function (...args) {
    if (inCooldown) return;
    fn.apply(this, args);
    inCooldown = true;
    setTimeout(() => (inCooldown = false), limit);
  };
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Debounce implementation & simulation
function debounce(fn, delayMs) {
  let timerId; // remembered via closure!
  return function (...args) {
    clearTimeout(timerId); // cancel previous pending call
    timerId = setTimeout(() => {
      fn.apply(this, args);
    }, delayMs);
  };
}

// Example 2 (Practical): Throttle implementation & simulation
function throttle(fn, limitMs) {
  let lastRun = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastRun >= limitMs) {
      lastRun = now;
      fn.apply(this, args);
    }
  };
}

console.log("--- Example 1 & 2 (Simulating rapid calls) ---");
const searchLogs = [];
const debouncedSearch = debounce((query) => {
  searchLogs.push(query);
  console.log("Debounced API search fired for:", query);
}, 30);

// Simulate typing "r" -> "re" -> "rea" -> "react" rapidly
debouncedSearch("r");
debouncedSearch("re");
debouncedSearch("rea");
debouncedSearch("react"); // ONLY this final call fires after 30ms!

const scrollLogs = [];
const throttledScroll = throttle((y) => {
  scrollLogs.push(y);
  console.log("Throttled scroll handled at y =", y);
}, 40);

// Immediate burst: first fires immediately, subsequent calls within 40ms are ignored
throttledScroll(100);
throttledScroll(200);
throttledScroll(300);

setTimeout(() => {
  throttledScroll(500); // >40ms later -> allowed again!
  console.log("Final scrollLogs:", scrollLogs); // [100, 500]
}, 50);

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Debounce in Example 1)
// ============================================================
1. `debouncedSearch("r")` sets timer #1 for 30ms.
2. `debouncedSearch("re")` calls `clearTimeout(timer #1)` and sets timer #2.
3. `debouncedSearch("rea")` cancels timer #2, sets timer #3.
4. `debouncedSearch("react")` cancels timer #3, sets timer #4.
5. No more calls for 30ms -> timer #4 fires ONCE with `"react"`.

Expected Output:
--- Example 1 & 2 (Simulating rapid calls) ---
Throttled scroll handled at y = 100
Debounced API search fired for: react
Throttled scroll handled at y = 500
Final scrollLogs: [ 100, 500 ]
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// 1. Calling `debounce(fn, 300)` INSIDE a React render body without `useMemo`/`useCallback`:
//    Creates a brand-new `timerId` on every re-render, breaking debouncing completely!
// 2. Forgetting `fn.apply(this, args)`: loses `this` context and arguments on object methods.
// 3. Not clearing a debounce timer on React component unmount (`timer.cancel()`).

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- **Debounce**: Search input, form auto-save, resize-end recalculations.
- **Throttle**: Infinite scroll, drag/mousemove handlers, button rate-limiting.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. Core difference:
   - Debounce = "wait until quiet for X ms, then run once."
   - Throttle = "run at most once every X ms during continuous activity."
2. Both rely on **Closures** (`timerId` or `lastRun` persists between calls) + `apply(this, args)`.
3. Follow-up interview question: "How do you add `.cancel()` to `debounce`?" ->
   Attach `debounced.cancel = () => clearTimeout(timerId);` before returning `debounced`.
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- Debounce resets the timer on every call -> runs after user stops.
- Throttle enforces a cooldown window -> runs at regular intervals.
- Both use closures + `fn.apply(this, args)`.
- In React, wrap debounced functions in `useMemo` or debounce the state value via `useEffect`.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Add a `.cancel()` method to `debounce(fn, delay)` so pending timers can be aborted on unmount.
    Hint: Store `const debounced = function (...args) { ... }; debounced.cancel = () => clearTimeout(timerId); return debounced;`.

Q2. Which should you use for (a) an autocomplete search box and (b) a scroll-progress bar?
    Hint: (a) Debounce, (b) Throttle.
*/
