// ============================================================
// A. CONCEPT NAME: Callbacks & Higher-Order Functions (HOFs)
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
Because JavaScript functions are values:
1. Callback function: A function passed as an argument into another function to be
   called later (e.g., `setTimeout(cb, 1000)` or `arr.map(cb)`).
2. Higher-Order Function (HOF): Any function that DOES at least one of these:
   - Accepts one or more functions as arguments (like `map`, `filter`, `sort`), OR
   - Returns a new function (like a factory/middleware creator).
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Separates "what to loop/do" from "custom rule per item" (`arr.filter(isAdult)`).
- Powers React event handlers (`onClick={handleClick}`), Express middleware,
  and functional utilities (`once`, `debounce`, `memoize`).
- Eliminates duplicate boilerplate code across an entire codebase.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
Ordering pizza delivery:
- You give the restaurant your phone number ("call me back when it arrives") -> **Callback**.
- A chef-training academy that produces specialized chefs (`makeChef("Italian")`)
  is a **Higher-Order Function** — a function that creates functions!
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
// 1. HOF taking a callback
function processUser(user, onSuccess) {
  onSuccess(user);
}

// 2. HOF returning a function
function createMultiplier(factor) {
  return (num) => num * factor;
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): HOF taking a callback + HOF returning a function
console.log("--- Example 1 ---");

function formatPrices(prices, formatter) {
  const out = [];
  for (const p of prices) out.push(formatter(p));
  return out;
}
const toINR = (amount) => `₹${amount}`;
console.log("Formatted:", formatPrices([100, 250], toINR));

// HOF returning a specialized function
const makeTaxCalculator = (rate) => (price) => Number((price * (1 + rate)).toFixed(2));
const calcGST18 = makeTaxCalculator(0.18);
console.log("Price with 18% GST:", calcGST18(1000)); // 1180

// Example 2 (Practical): Writing a custom `once(fn)` HOF (classic interview task!)
function once(fn) {
  let called = false;
  let result;
  return function (...args) {
    if (!called) {
      called = true;
      result = fn.apply(this, args);
    }
    return result;
  };
}

console.log("\n--- Example 2 ---");
const initDatabase = once(() => {
  console.log("  Connecting to DB (runs ONLY once)...");
  return "DB_CONNECTED";
});
console.log("Call 1:", initDatabase());
console.log("Call 2:", initDatabase()); // does NOT print "Connecting..." again!

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Example 2: once)
// ============================================================
1. `once(fn)` initializes `called = false` and returns an inner wrapper function.
2. First `initDatabase()`: `called` is false -> sets `called = true`, runs `fn`,
   caches `"DB_CONNECTED"` in `result`, returns it.
3. Second `initDatabase()`: `called` is true -> skips `fn`, returns cached `"DB_CONNECTED"`.

Expected Output:
--- Example 1 ---
Formatted: [ '₹100', '₹250' ]
Price with 18% GST: 1180

--- Example 2 ---
  Connecting to DB (runs ONLY once)...
Call 1: DB_CONNECTED
Call 2: DB_CONNECTED
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Calling the callback immediately instead of passing the function reference!
function runTask(cb) {
  console.log("Mistake 1:", typeof cb === "function" ? cb() : "cb is NOT a function!");
}
const sayDone = () => "Task Done";
// Wrong: `runTask(sayDone())` passes the string `"Task Done"` instead of the function!
runTask(sayDone); // Right: pass `sayDone` without `()`

// 2. Callback hell (deeply nested async callbacks) -> solve with Promises / async-await!

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Built-in HOFs (`map`, `filter`, `reduce`, `sort`) for array transformations.
- Custom HOFs returning functions for currying, rate limiters, `once`, or React/Express wrappers.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. Synchronous vs Asynchronous callbacks:
   `arr.map(cb)` runs callbacks **synchronously** right away; `setTimeout(cb, 0)` runs **asynchronously** via the event loop.
2. "What is a Higher-Order Function?" -> Takes a function OR returns a function.
3. Passing `fn` vs calling `fn()`: in React `onClick={handleClick}` passes the function; `onClick={handleClick()}` calls it during render!
4. HOFs returning functions rely on **closures** to remember outer variables (like `called` in `once`).
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- Callback = function passed as an argument.
- HOF = function that accepts a function or returns a function.
- Always pass the function reference (`cb`), NOT the invocation (`cb()`), unless creating a wrapper.
- HOFs + closures power `once`, `debounce`, `memoize`, and middleware.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Implement your own `myFilter(arr, predicate)` without using `Array.prototype.filter`.
    Hint: Loop with `for...of`, push `item` if `predicate(item)` is truthy.

Q2. Write an HOF `withLogging(fn)` that logs `"Calling..."` before running `fn(...args)` and returns its result.
    Hint: `return (...args) => { console.log("Calling..."); return fn(...args); };`.
*/
