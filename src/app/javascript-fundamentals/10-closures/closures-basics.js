// ============================================================
// A. CONCEPT NAME: Closures Basics
// ============================================================

/*
B. WHAT IS IT?
A closure is formed when an inner function "remembers" and keeps access to
variables from its outer function EVEN AFTER the outer function has finished running.

C. WHY DO WE NEED IT?
Normally, a function's local variables disappear when it returns. Closures let a
returned function carry private state with it—powering counters, data hiding,
React hooks, debouncing, and callbacks.

D. REAL-LIFE EXAMPLE
Think of a backpack: when a student (inner function) leaves the classroom (outer
function), they pack their notes (outer variables) inside their backpack (closure)
so they can still read and update them anywhere later.

E. SYNTAX
function outer() {
  let count = 0;
  return function inner() {
    count++;
    return count;
  };
}
const counter = outer(); // outer() finished, but `count` stays alive for `counter`!
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Simple Counter Remembering `count`
function createCounter() {
  let count = 0; // Private variable inside createCounter

  return function increment() {
    count += 1;
    return count;
  };
}

const counterA = createCounter();
const counterB = createCounter(); // Independent closure with its own `count`

console.log("counterA:", counterA()); // 1
console.log("counterA:", counterA()); // 2
console.log("counterB:", counterB()); // 1 (does not affect counterA)

// Example 2 (Real-World): Greeter / API Prefix Factory
function createApiUrlBuilder(baseUrl) {
  // `baseUrl` is remembered by the returned function
  return function buildEndpoint(path) {
    return `${baseUrl}${path}`;
  };
}

const v1Api = createApiUrlBuilder("https://api.example.com/v1");
console.log("Users URL:", v1Api("/users"));
console.log("Orders URL:", v1Api("/orders"));

/*
G. STEP-BY-STEP EXECUTION
1. `createCounter()` creates `count = 0` and returns `increment`.
2. Even though `createCounter()` pops off the Call Stack, JS sees `increment`
   still references `count`, so `count` stays alive in the heap (closure).
3. Calling `counterA()` increments its own `count` to 1, then 2.
4. Calling `createCounter()` again creates a brand-new `count` for `counterB`.

Expected Output:
counterA: 1
counterA: 2
counterB: 1
Users URL: https://api.example.com/v1/users
Orders URL: https://api.example.com/v1/orders
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake: Thinking closures copy a snapshot of primitive values.
// Reality: Closures keep a LIVE reference to the variable! If `count` changes,
// the closure sees the updated value.

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Creating private state without exposing variables globally.
// - Event handlers, callbacks, `debounce`/`throttle`, and function factories.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Definition in one sentence: A closure is a function bundled together with its
//    lexical environment.
// 2. Does calling the outer function twice share the same closure? No, each call
//    creates a separate lexical environment.
// 3. Closures store references, not frozen values (why `var` in loops failed!).

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Inner function retains access to outer variables even after outer returns.
// - Every outer function call creates an independent closure.
// - Closures keep live variable references, not snapshots.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. Write `makeAdder(x)` that returns a function taking `y` and returning `x + y`.
// 2. If `counterA()` is called 3 times and `counterB()` 1 time, what do they return?
