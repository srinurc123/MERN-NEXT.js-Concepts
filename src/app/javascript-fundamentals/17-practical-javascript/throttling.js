// ============================================================
// A. CONCEPT NAME: Throttling
// ============================================================

/*
B. WHAT IS IT?
Throttling ensures a function runs AT MOST ONCE during a fixed time window
(`limitMs`), no matter how many times an event fires during that window.

C. WHY DO WE NEED IT?
Events like `scroll`, `mousemove`, or `resize` can fire 60+ times per second!
Running heavy code on every pixel wastes CPU and lags the browser. Throttling
caps execution (e.g., once every 100ms).

D. REAL-LIFE EXAMPLE
A subway turnstile or cooldown timer in a video game: once you fire a skill,
it goes on a 2-second cooldown—spamming the button does nothing until 2 seconds pass.

E. SYNTAX
function throttle(fn, limitMs) {
  let inCooldown = false;
  return function (...args) {
    if (inCooldown) return;
    fn.apply(this, args);
    inCooldown = true;
    setTimeout(() => (inCooldown = false), limitMs);
  };
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

function throttle(fn, limitMs) {
  let lastRunTime = 0;

  return function (...args) {
    const now = Date.now();
    if (now - lastRunTime >= limitMs) {
      lastRunTime = now;
      fn.apply(this, args);
    }
  };
}

// Simulating rapid scroll / button-click bursts
let handledCount = 0;
const onScroll = throttle((scrollY) => {
  handledCount += 1;
  console.log(`Handled scroll #${handledCount} at Y=${scrollY}`);
}, 25);

onScroll(100); // Runs immediately (first call)
onScroll(150); // Ignored (within 25ms)
onScroll(200); // Ignored (within 25ms)

setTimeout(() => {
  onScroll(450); // Runs! (30ms >= 25ms cooldown passed)
}, 30);

/*
G. STEP-BY-STEP EXECUTION
1. First `onScroll(100)`: `now - 0 >= 25` -> runs immediately and records `lastRunTime`.
2. `onScroll(150)` and `onScroll(200)` happen ~0ms later -> skipped.
3. After 30ms, `onScroll(450)` passes the 25ms cooldown -> runs!

Expected Output:
Handled scroll #1 at Y=100
Handled scroll #2 at Y=450
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake: Using `throttle` for search autocomplete (misses the final keystroke
//   if typed during cooldown unless you add a trailing call!) -> use `debounce` for search!

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Scroll position / infinite-scroll checks, button double-submit protection,
//   mouse-move tracking, game loops, rate-limiting analytics events.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Compare Debounce vs Throttle with real UI examples (search box vs scroll/resize).
// 2. Timestamp approach (runs on leading edge) vs `setTimeout` flag approach.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Throttle guarantees max 1 execution per `limitMs` interval.
// - Great for continuous high-frequency events (`scroll`, `resize`, `mousemove`).
// - Debounce waits for pause; Throttle enforces steady intervals.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. If a user scrolls continuously for 1 second with a 200ms throttle, roughly how
//    many times does the handler run? (~5 times, vs ~1 time at the very end for debounce!)
// 2. Implement a throttle using `let isWaiting = false` + `setTimeout`.
