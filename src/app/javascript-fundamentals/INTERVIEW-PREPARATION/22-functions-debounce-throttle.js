/*
===============================================================================
  FILE: 22-functions-debounce-throttle.js
  TOPICS: Closures, Timers (`setTimeout`), Rate Limiting, `this` & Arguments Preservation
  QUESTIONS:
   43. Debounce
   44. Throttle
===============================================================================
*/

// ============================================================================
// QUESTION 43: Debounce (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests real-world frontend performance optimization using closures, `setTimeout` /
   `clearTimeout`, and preserving `this` context + arguments in wrapper functions.

3. What problem it solves:
   Preventing an API search request on every single keystroke in a search box—instead
   waiting until the user stops typing for `delay` milliseconds (also resize/auto-save).

4. Approach explained in simple English:
   - `debounce(fn, delay)` returns a new wrapper function.
   - Keep a `timerId = null` inside the closure (persists across calls).
   - Every time the debounced wrapper is called:
     1) Cancel any previous pending timer (`clearTimeout(timerId)`).
     2) Capture current `this` and `args`.
     3) Start a brand-new timer for `delay` ms that invokes `fn.apply(this, args)`.
   - Only when calls pause for at least `delay` ms does `fn` actually execute!
*/

// 5. Brute-force / Basic Debounce (trailing edge only):
function debounceBasic(fn, delay) {
  if (typeof fn !== "function") {
    throw new TypeError("Expected a function");
  }
  let timerId = null;
  return function (...args) {
    // Capture `this` from the call site (e.g., an object method or DOM element)
    const context = this;
    // Reset the countdown if called again before delay expires
    clearTimeout(timerId);
    timerId = setTimeout(() => {
      fn.apply(context, args);
    }, delay);
  };
}

// 6. Optimized / Production-ready Debounce (supports `leading` option + `.cancel()`):
function debounce(fn, delay = 300, { leading = false } = {}) {
  if (typeof fn !== "function") {
    throw new TypeError("Expected a function");
  }
  let timerId = null;

  function debounced(...args) {
    const context = this;
    // Invoke immediately on the leading edge if requested and no timer is active
    const shouldCallNow = leading && timerId === null;
    clearTimeout(timerId);
    timerId = setTimeout(() => {
      timerId = null;
      // Only fire on trailing edge when not in leading mode
      if (!leading) {
        fn.apply(context, args);
      }
    }, delay);
    if (shouldCallNow) {
      fn.apply(context, args);
    }
  }

  // Allow callers (e.g., React useEffect cleanup) to cancel pending execution
  debounced.cancel = function () {
    clearTimeout(timerId);
    timerId = null;
  };

  return debounced;
}

/*
7. Dry run (`debounceBasic(search, 50)` called at t=0("r"), t=15("re"), t=30("rea")):
   - t = 0ms:  call("r")   -> timerId = T1 (scheduled for t=50)
   - t = 15ms: call("re")  -> clearTimeout(T1), timerId = T2 (scheduled for t=65)
   - t = 30ms: call("rea") -> clearTimeout(T2), timerId = T3 (scheduled for t=80)
   - t = 80ms: T3 fires!   -> search("rea") executes ONCE with latest arguments!

8. Time and space complexity:
   - Per call: Time O(1) to clear/schedule a timer; Space O(1) closure state (holds latest `args` and `timerId`).

9. Edge cases:
   - Single call -> fires once after `delay` ms.
   - Burst of 100 calls 5ms apart with `delay = 50` -> fires ONLY ONCE after the 100th call.
   - Called as an object method `obj.search()` -> `fn.apply(context, args)` preserves `this === obj`.
   - Component unmount before timer fires -> `.cancel()` prevents memory leaks / stale state updates.
   - `delay = 0` -> batches synchronous burst calls into the next macrotask tick.
*/

// 10. Test calls (short 25ms delay so script finishes fast):
console.log("--- Q43: Debounce ---");
const debouncedLog = debounce((query) => {
  console.log("Debounced search fired with:", query); // Expected once: "react"
}, 25);

debouncedLog("r");
debouncedLog("re");
debouncedLog("rea");
debouncedLog("react");

const cancellable = debounce(() => console.log("SHOULD NOT PRINT"), 20);
cancellable();
cancellable.cancel(); // Canceled before 20ms

/*
11. Common follow-up questions:
   - Q: What is the difference between `debounce` and `throttle`?
     A: Debounce waits for a quiet period after the LAST call ("wait until user stops typing"). Throttle guarantees at most ONE execution per interval during continuous activity ("fire every 200ms while scrolling").
   - Q: Why use a regular `function (...args)` for the returned wrapper instead of an arrow function?
     A: An arrow wrapper would lock `this` lexically instead of capturing dynamic `this` when attached to an object or DOM element!
   - Q: How do you flush or return a value from a debounced function?
     A: Return a Promise resolved when the timer runs, or add a `.flush()` method that immediately invokes and clears the timer.

12. Mistakes to avoid:
   - Returning an arrow function `(...args) => ...` and losing dynamic `this`.
   - Forgetting `clearTimeout(timerId)`, which just delays every call instead of debouncing!
   - Using `debounce` for scroll-position tracking when the UI needs periodic updates (`throttle` is better there).
*/


// ============================================================================
// QUESTION 44: Throttle (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests rate-limiting continuous event streams using timestamps vs timers,
   and optionally handling the trailing call so the final state isn't dropped.

3. What problem it solves:
   Scroll/mousemove listeners, infinite-scroll checks, analytics heartbeat events,
   and preventing double-clicks on "Submit Payment" buttons.

4. Approach explained in simple English:
   - **Timestamp approach** (leading edge):
     Keep `lastRun = 0`. When called, compute `now = Date.now()`.
     If `now - lastRun >= limit`: update `lastRun = now` and execute `fn.apply(this, args)`.
   - **Timer + Trailing approach** (used in production libraries like Lodash):
     Tracks `inThrottle` / `lastArgs` so BOTH the immediate leading call fires AND
     if extra calls arrived during the cooldown window, one final trailing call runs with the latest args!
*/

// 5. Brute-force / Timestamp-only Throttle (leading edge; drops trailing burst call):
function throttleTimestamp(fn, limit) {
  if (typeof fn !== "function") {
    throw new TypeError("Expected a function");
  }
  let lastRun = 0;
  return function (...args) {
    const now = Date.now();
    // Execute only if enough time has elapsed since the previous run
    if (now - lastRun >= limit) {
      lastRun = now;
      return fn.apply(this, args);
    }
  };
}

// 6. Optimized / Complete Throttle (Timer-based with trailing latest-args support):
function throttle(fn, limit = 300) {
  if (typeof fn !== "function") {
    throw new TypeError("Expected a function");
  }
  let inCooldown = false;
  let lastArgs = null;
  let lastContext = null;

  return function (...args) {
    if (!inCooldown) {
      // Leading edge: run immediately and enter cooldown window
      fn.apply(this, args);
      inCooldown = true;

      const startCooldown = () => {
        setTimeout(() => {
          if (lastArgs !== null) {
            // Trailing edge: run once with the most recent args captured during cooldown
            fn.apply(lastContext, lastArgs);
            lastArgs = null;
            lastContext = null;
            // Start another cooldown window after the trailing execution
            startCooldown();
          } else {
            inCooldown = false;
          }
        }, limit);
      };

      startCooldown();
    } else {
      // Save latest call details while throttled so the final event isn't lost
      lastArgs = args;
      lastContext = this;
    }
  };
}

/*
7. Dry run (`throttle(onScroll, 50)` called at t=0(10), t=10(20), t=25(30)):
   - t = 0ms  call(10): !inCooldown -> runs onScroll(10) immediately! inCooldown = true, timer set for 50ms
   - t = 10ms call(20): inCooldown -> saved lastArgs = [20]
   - t = 25ms call(30): inCooldown -> overwrites lastArgs = [30]
   - t = 50ms timer fires: lastArgs is [30] -> runs onScroll(30)! Starts another 50ms cooldown
   - t = 100ms timer fires: lastArgs is null -> inCooldown = false
   Result: Ran at t=0 (10) and t=50 (30) — never exceeded 1 call per 50ms and captured final value 30!

8. Time and space complexity:
   - Timestamp-only: Time O(1) per call; Space O(1) storing one number.
   - Leading+Trailing: Time O(1) per call; Space O(1) holding only the latest pending `lastArgs`.

9. Edge cases:
   - Single call -> runs immediately (leading edge) and exits cooldown cleanly.
   - Rapid burst within `limit` -> runs first call immediately, then at most once per `limit` ms, ending with final args.
   - Object method binding `obj.handler()` -> `lastContext` preserves `this === obj`.
   - `limit = 0` -> runs on leading call and schedules trailing on next macrotask.
*/

// 10. Test calls:
console.log("\n--- Q44: Throttle ---");
const throttledScroll = throttle((pos) => {
  console.log("Throttled scroll position:", pos);
}, 30);

throttledScroll(100); // Fires immediately: 100
throttledScroll(150); // Stored as trailing
throttledScroll(200); // Overwrites trailing: fires at ~30ms with 200
// Expected output:
// Throttled scroll position: 100
// Throttled scroll position: 200 (after ~30ms)

const fastStamp = throttleTimestamp((x) => console.log("Timestamp throttle:", x), 30);
fastStamp("A"); // Fires immediately
fastStamp("B"); // Dropped within 30ms window

/*
11. Common follow-up questions:
   - Q: When is timestamp-only throttle better vs timer+trailing throttle?
     A: Timestamp-only is great for button click guards (you WANT clicks during cooldown ignored). Timer+trailing is essential for scroll/resize so the UI never gets stuck showing an outdated intermediate value!
   - Q: How can you add `.cancel()` to `throttle`?
     A: Store the `setTimeout` ID in the closure, clear it inside `throttled.cancel()`, and reset `inCooldown = false; lastArgs = null;`.
   - Q: What if `Date.now()` is used on `lastRun = 0` and someone's system clock jumps?
     A: `performance.now()` is monotonic and immune to wall-clock adjustments!

12. Mistakes to avoid:
   - Dropping the final trailing call in a scroll/resize throttle, leaving the UI stuck at `scrollY = 150` when the user actually scrolled to `200`.
   - Returning `fn.apply` inside `setTimeout` without storing `lastContext` (losing `this`!).
   - Calling `startCooldown` only once instead of chaining cooldown after the trailing call runs (which would allow two calls back-to-back!).
*/
