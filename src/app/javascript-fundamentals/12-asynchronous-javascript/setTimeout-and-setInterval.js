// ============================================================
// A. CONCEPT NAME: setTimeout and setInterval
// ============================================================

/*
B. WHAT IS IT?
- `setTimeout(fn, delayMs)`: Runs `fn` ONCE after AT LEAST `delayMs` milliseconds.
- `setInterval(fn, intervalMs)`: Runs `fn` REPEATEDLY every `intervalMs` ms.
- `clearTimeout(id)` / `clearInterval(id)`: Cancels the scheduled timer.

C. WHY DO WE NEED IT?
Used for delayed notifications/toasts, debouncing search inputs, polling an API,
countdown timers, and request timeouts.

D. REAL-LIFE EXAMPLE
- `setTimeout`: Setting a kitchen timer for 10 minutes—it rings once.
- `setInterval`: Setting a recurring alarm every 1 hour until you turn it off
  (`clearInterval`).

E. SYNTAX
const tId = setTimeout((name) => console.log("Hi", name), 500, "Riya");
clearTimeout(tId);

const iId = setInterval(() => console.log("Tick"), 1000);
clearInterval(iId);
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Countdown with `setInterval` + Cleanup
let count = 3;
const countdownId = setInterval(() => {
  console.log("Countdown:", count);
  count -= 1;
  if (count === 0) {
    clearInterval(countdownId); // MUST clear so it doesn't run forever!
    console.log("Countdown finished!");
  }
}, 10);

// Example 2 (Real-World): Auto-Dismiss Notification Toast (Cancelling on Manual Close)
function showToast(message) {
  console.log("Toast shown:", message);

  const autoCloseTimer = setTimeout(() => {
    console.log("Toast auto-closed after timeout");
  }, 30);

  // Return cancel function if user clicks "X" early
  return () => {
    clearTimeout(autoCloseTimer);
    console.log("Toast manually closed -> timer cancelled");
  };
}

const closeToast = showToast("Profile saved!");
setTimeout(closeToast, 15); // User closes early at 15ms, cancelling the 30ms timer

/*
G. STEP-BY-STEP EXECUTION
1. `setInterval` fires every ~10ms, logging 3, 2, 1, then calls `clearInterval`.
2. `showToast` logs `"Toast shown: Profile saved!"` and schedules a 30ms timer.
3. At 15ms, `closeToast()` calls `clearTimeout(autoCloseTimer)`, so the 30ms
   auto-close callback never executes.

Expected Output:
Toast shown: Profile saved!
Countdown: 3
Toast manually closed -> timer cancelled
Countdown: 2
Countdown: 1
Countdown finished!
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Calling the function immediately instead of passing a reference:
//   Incorrect: setTimeout(sayHi(), 1000); // Runs right now, passes `undefined`!
//   Correct:   setTimeout(sayHi, 1000);   // Or `setTimeout(() => sayHi(), 1000)`
// Mistake 2: Forgetting `clearInterval` in React `useEffect` cleanup (causes memory leaks!).

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - `setTimeout`: One-time delays, debouncing, retry backoff.
// - `setInterval`: Live clocks, polling (though recursive `setTimeout` is safer for async APIs).

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Is `setTimeout(fn, 1000)` guaranteed to run at EXACTLY 1000ms? No! 1000ms is
//    the MINIMUM wait time—it runs only after the Call Stack is clear.
// 2. Why can recursive `setTimeout` be better than `setInterval` for API polling?
//    `setInterval` fires blindly even if the previous API call hasn't finished yet!

// ============================================================
// K. QUICK REVISION
// ============================================================
// - `setTimeout` runs once; `setInterval` repeats until `clearInterval`.
// - Always pass a function reference, NOT `fn()`.
// - Delay is a minimum wait, not an exact guarantee.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. Why does `setTimeout(() => console.log("Hi"), 0)` run after `console.log("Bye")`?
// 2. What happens if you forget `clearInterval` when a React component unmounts?
