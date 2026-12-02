// ============================================================
// A. CONCEPT NAME: async and await
// ============================================================

/*
B. WHAT IS IT?
- `async`: Keyword placed before a function so it ALWAYS returns a Promise.
- `await`: Keyword used inside an `async` function that pauses THAT function until
  a Promise settles and unwraps its resolved value.

C. WHY DO WE NEED IT?
`async/await` is clean syntactic sugar over `.then()` chains, letting you write
asynchronous code that reads like clear, top-to-bottom synchronous code.

D. REAL-LIFE EXAMPLE
Instead of writing `.then()` instructions on sticky notes, `await` lets you write
a clean recipe: "1. Wait for user -> 2. Wait for orders -> 3. Show page."
Meanwhile, the rest of the app (other users/clicks) keeps running!

E. SYNTAX
async function loadProfile(id) {
  const user = await fetchUser(id);
  return user.name; // Automatically wrapped in a Promise!
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

function delayValue(value, ms) {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

// Example 1 (Beginner): Clean Top-to-Bottom `async/await`
async function getGreeting() {
  const name = await delayValue("Vikram", 10);
  return `Welcome back, ${name}!`;
}

// An `async` function ALWAYS returns a Promise
getGreeting().then((msg) => console.log("Example 1:", msg));

// Example 2 (Real-World Performance Trap): Sequential vs Parallel `await`
async function compareSequentialVsParallel() {
  const startSeq = Date.now();
  // SLOW: Waits 20ms, THEN starts the next 20ms (~40ms total)
  const a = await delayValue("Users", 20);
  const b = await delayValue("Posts", 20);
  console.log(`Sequential (${Date.now() - startSeq}ms):`, a, b);

  const startPar = Date.now();
  // FAST: Start BOTH independent requests together, then `await Promise.all` (~20ms total)
  const [users, posts] = await Promise.all([
    delayValue("Users", 20),
    delayValue("Posts", 20),
  ]);
  console.log(`Parallel (${Date.now() - startPar}ms):`, users, posts);
}

compareSequentialVsParallel();

/*
G. STEP-BY-STEP EXECUTION
1. `getGreeting()` pauses at `await delayValue("Vikram", 10)` while other JS code runs.
2. Once resolved, `name = "Vikram"`, and returning the string resolves the outer Promise.
3. In Example 2, sequential `await` runs one after another (~40ms), whereas
   `Promise.all` runs both concurrently (~20ms).

Expected Output:
Example 1: Welcome back, Vikram!
Sequential (~40ms): Users Posts
Parallel (~20ms): Users Posts
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Using `await` inside `.forEach()`! `forEach` does NOT wait for `await`.
//   Use `for...of` (for sequential) or `Promise.all(arr.map(...))` (for parallel).
// Mistake 2: Putting `await` sequentially on independent API calls (doubles load time!).

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// Use `async/await` as your default way to consume Promises in React event handlers,
// Next.js Server Components/Route Handlers, and Node.js backend routes.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Does `await` block the entire JavaScript thread? NO! It only pauses that
//    `async` function; the rest of the program continues via the Event Loop.
// 2. What does `async function f() { return 5; }` return? A Promise resolving to `5`.
// 3. Why doesn't `arr.forEach(async item => await ...)` wait? Because `forEach`
//    ignores the Promises returned by its callback!

// ============================================================
// K. QUICK REVISION
// ============================================================
// - `async` functions always return a Promise.
// - `await` pauses only the current async function, not the main thread.
// - Use `Promise.all` for independent async tasks instead of back-to-back `await`s.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. Rewrite `fetchUser().then(u => fetchOrders(u.id)).then(console.log)` using `async/await`.
// 2. Why should you prefer `Promise.all(ids.map(fetchById))` over `await` inside a loop?
