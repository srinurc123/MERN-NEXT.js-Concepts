/*
================================================================================
A. CONCEPT NAME
================================================================================
Callback Functions (Synchronous vs Asynchronous Callbacks)

================================================================================
B. WHAT IS IT?
================================================================================
A callback function is simply a function passed as an argument into another
function, which is then invoked ("called back") inside that outer function to
complete some action.

Key terms explained simply:
- First-class functions: In JavaScript, functions are values—just like numbers,
  strings, or objects. You can store a function in a variable, pass it into
  another function, or return it from a function.
- Synchronous callback: Runs immediately and sequentially before the outer
  function finishes (for example, callbacks passed to `Array.prototype.map` or
  `Array.prototype.filter`).
- Asynchronous callback: Registered now, but executed later after an async
  operation finishes or a timer expires (for example, `setTimeout`, DOM event
  listeners, or Node.js `fs.readFile`).

================================================================================
C. WHY DO WE NEED IT?
================================================================================
1. Problem solved:
   Often a function knows *when* or *how* to iterate or wait, while the caller
   knows *what* specific work should happen for each item or when the task ends.
   Callbacks separate reusable mechanics (looping, waiting, fetching) from
   custom behavior.

2. Real project usage:
   - React / Next.js: Event handlers like `onClick={() => handleSave(id)}`,
     state updaters `setCount((prev) => prev + 1)`, and `useEffect` cleanup.
   - JavaScript Arrays: `.map()`, `.filter()`, `.reduce()`, `.sort()`.
   - Node.js / Express: Route handlers `app.get("/users", (req, res) => ...)`
     and legacy error-first callbacks `(err, data) => { ... }`.

================================================================================
D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
================================================================================
Imagine dropping your clothes off at a laundry shop:
- You do NOT stand at the counter staring at the washing machine for 2 hours.
- Instead, you give the clerk your phone number ("call me back when it's done").
- Giving your phone number = passing a callback function.
- The clerk calling you later = invoking the callback when the task finishes.

By contrast, a synchronous callback is like a cashier scanning your items one
by one right in front of you: every item is processed before you leave the
counter.

================================================================================
E. SYNTAX
================================================================================
// 1. Defining a function that accepts a callback:
function doWork(data, callback) {
  // ... perform work with data ...
  callback(result); // invoke the callback
}

// 2. Passing a named callback:
function handleResult(res) {
  console.log(res);
}
doWork("input", handleResult); // Notice: NO parentheses on handleResult!

// 3. Passing an inline anonymous / arrow callback:
doWork("input", (res) => {
  console.log(res);
});
*/

// ============================================================================
// F. EXAMPLES
// ============================================================================

// ----------------------------------------------------------------------------
// Example 1: Beginner-Friendly — Synchronous Callback (Custom + Array Methods)
// ----------------------------------------------------------------------------
function runSimpleCallbackExample() {
  console.log("=== Example 1: Synchronous Callbacks ===");

  // Outer function accepts a name and a formatting callback function.
  function greetUser(name, formatterCallback) {
    // Call the passed-in function synchronously right here.
    const formattedName = formatterCallback(name);
    console.log("Hello,", formattedName);
  }

  // Callback 1: converts text to uppercase
  function toUpperCaseName(str) {
    return str.trim().toUpperCase();
  }

  // Callback 2: adds a title prefix
  function addDevTitle(str) {
    return "Dev " + str.trim();
  }

  // Pass function references (no `()`) so greetUser decides when to call them.
  greetUser("  ananya ", toUpperCaseName);
  greetUser("  rohan ", addDevTitle);

  // Built-in synchronous callbacks with Array methods:
  const prices = [100, 250, 400];
  // `.filter()` and `.map()` run their callbacks immediately for every item.
  const discountedPremiumPrices = prices
    .filter((price) => price >= 200)
    .map((price) => price * 0.9);

  console.log("Discounted premium prices:", discountedPremiumPrices);
  console.log("Finished Example 1 synchronously.\n");
}

// ----------------------------------------------------------------------------
// Example 2: Practical Real-World — Asynchronous Callback (API/Order Pipeline)
// ----------------------------------------------------------------------------
function runPracticalAsyncCallbackExample() {
  console.log("=== Example 2: Asynchronous Callbacks ===");

  // Simulated async API call using Node's error-first callback convention:
  // callback(error, data)
  function fetchUserProfile(userId, callback) {
    console.log(`[API] Requesting profile for userId=${userId}...`);

    // setTimeout schedules the callback in the Task Queue after 50ms.
    // fetchUserProfile itself returns immediately!
    setTimeout(() => {
      if (!userId || userId <= 0) {
        // First argument is Error when something fails.
        callback(new Error("Invalid userId provided"), null);
        return;
      }

      const mockUser = { id: userId, name: "Priya Sharma", role: "Frontend" };
      // First argument is null (no error), second is the data.
      callback(null, mockUser);
    }, 50);
  }

  // Usage:
  fetchUserProfile(101, (err, user) => {
    if (err) {
      console.log("[Async Callback] Failed:", err.message);
      return;
    }
    console.log("[Async Callback] Profile loaded:", user.name, "-", user.role);
  });

  fetchUserProfile(-1, (err, user) => {
    if (err) {
      console.log("[Async Callback] Handled error cleanly:", err.message);
      return;
    }
    console.log("[Async Callback] Profile loaded:", user);
  });

  console.log(
    "Note: fetchUserProfile returned immediately; callbacks run later!\n"
  );
}

/*
================================================================================
G. STEP-BY-STEP EXECUTION
================================================================================
Tracing how JavaScript executes Example 1 and Example 2 when this file runs:

1. `runSimpleCallbackExample()` is pushed onto the Call Stack:
   - `greetUser("  ananya ", toUpperCaseName)` runs.
   - Inside `greetUser`, `formatterCallback` points to `toUpperCaseName`.
   - `toUpperCaseName("  ananya ")` runs synchronously -> returns `"ANANYA"`.
   - Logs: `Hello, ANANYA`.
   - Same happens for `addDevTitle` -> logs: `Hello, Dev rohan`.
   - `.filter(...)` loops synchronously over `[100, 250, 400]` -> `[250, 400]`.
   - `.map(...)` loops synchronously over `[250, 400]` -> `[225, 360]`.
   - Logs: `Discounted premium prices: [ 225, 360 ]`.
   - Logs: `Finished Example 1 synchronously.`.

2. `runPracticalAsyncCallbackExample()` is pushed onto the Call Stack:
   - Logs: `[API] Requesting profile for userId=101...`.
   - `setTimeout(..., 50)` hands off timer #1 to Node's timer system and returns.
   - Logs: `[API] Requesting profile for userId=-1...`.
   - `setTimeout(..., 50)` hands off timer #2 and returns.
   - Logs: `Note: fetchUserProfile returned immediately; callbacks run later!`.

3. `runCommonMistakes()` runs synchronously right after Example 2 starts its timers.

4. Once the Call Stack is empty and 50ms passes, the Event Loop moves the two
   timer callbacks from the Callback Queue onto the Call Stack one by one:
   - Timer #1 runs -> `callback(null, mockUser)` -> logs Priya Sharma's profile.
   - Timer #2 runs -> `callback(new Error(...), null)` -> logs handled error.

Expected Output when running `node callback-functions.js`:
=== Example 1: Synchronous Callbacks ===
Hello, ANANYA
Hello, Dev rohan
Discounted premium prices: [ 225, 360 ]
Finished Example 1 synchronously.

=== Example 2: Asynchronous Callbacks ===
[API] Requesting profile for userId=101...
[API] Requesting profile for userId=-1...
Note: fetchUserProfile returned immediately; callbacks run later!

=== Common Mistakes ===
Error: TypeError - callback is not a function
Correct call result: 20
Bound greeting: Welcome, Kabir!
[Async Callback] Profile loaded: Priya Sharma - Frontend
[Async Callback] Handled error cleanly: Invalid userId provided
*/

// ============================================================================
// H. COMMON MISTAKES
// ============================================================================
function runCommonMistakes() {
  console.log("=== Common Mistakes ===");

  function computeWithCallback(num, callback) {
    return callback(num);
  }

  function double(n) {
    return n * 2;
  }

  // MISTAKE 1: Calling the callback with `()` when passing it!
  // `double(10)` runs immediately and passes the number `20` instead of a function.
  try {
    computeWithCallback(10, double(10));
  } catch (err) {
    console.log("Error:", err.name, "-", err.message);
  }

  // CORRECT 1: Pass the function reference without parentheses.
  const result = computeWithCallback(10, double);
  console.log("Correct call result:", result);

  // MISTAKE 2: Passing an object method directly loses `this` context.
  const greeter = {
    prefix: "Welcome",
    greet(name) {
      return `${this.prefix}, ${name}!`;
    },
  };

  function runGreeting(cb) {
    return cb("Kabir");
  }

  // `runGreeting(greeter.greet)` would have `this === undefined` in strict mode
  // (or global object in sloppy mode -> "undefined, Kabir!").
  // CORRECT 2: Wrap in an arrow function or use `.bind(greeter)`.
  console.log("Bound greeting:", runGreeting(greeter.greet.bind(greeter)));
}

/*
================================================================================
I. WHEN SHOULD I USE IT?
================================================================================
Use callbacks when:
- You want customizable behavior inside synchronous utilities (`.map`, `.filter`,
  `.sort`, custom validators).
- You are working with event-driven APIs (`addEventListener`, Node `EventEmitter`,
  streams) where events fire multiple times over time (Promises only resolve once!).
- You are interfacing with legacy Node.js libraries that use `(err, data)` style.

Prefer `async/await` + Promises over nested callbacks when:
- Chaining multiple sequential async steps (avoids "Callback Hell" / Pyramid of Doom).

================================================================================
J. IMPORTANT INTERVIEW POINTS
================================================================================
1. Sync vs Async callbacks: Not all callbacks are asynchronous! `arr.map(fn)`
   is synchronous; `setTimeout(fn, 0)` is asynchronous.
2. Inversion of Control (IoC): When you pass a callback to a third-party
   function, you trust it to call your callback once, with right arguments, at
   the right time. Promises solve many IoC risks (guaranteed single settlement).
3. Callback Hell: Deeply nested async callbacks hurt readability and error
   handling. Solved by Promises, `async/await`, or extracting named functions.
4. Error-first callback pattern: Standard Node.js convention where parameter 1
   is `err` (or `null` on success) and parameter 2 is `result`.
5. `setTimeout(fn, 0)` does NOT run immediately—it waits for the current
   Call Stack (and all Microtasks like `Promise.then`) to finish first.

================================================================================
K. QUICK REVISION
================================================================================
- A callback is a function passed as an argument to another function.
- Pass `myFn` (reference), NOT `myFn()` (invocation), unless `myFn()` returns a function.
- Array methods (`.map`, `.filter`, `.forEach`) execute callbacks synchronously.
- Timers, events, and legacy async I/O execute callbacks asynchronously via the Event Loop.
- Always use `return` after invoking an error callback so the success path doesn't also run.

================================================================================
L. PRACTICE QUESTIONS
================================================================================
1. Exercise 1 (Easy):
   Write your own `myFilter(array, callback)` function from scratch (without
   using `.filter()`). It should return a new array containing only items for
   which `callback(item, index)` returns truthy.
   Hint: Loop through `array`, call `callback(array[i], i)`, push if truthy.
   Expected behavior: `myFilter([1, 2, 3, 4], (n) => n % 2 === 0)` -> `[2, 4]`.

2. Exercise 2 (Interview):
   Write `retryTask(taskFn, maxRetries, onComplete)` where `taskFn(cb)` uses
   error-first style `(err, data) => ...`. If `taskFn` fails, retry up to
   `maxRetries` times before calling `onComplete(err, null)`.
   Hint: Use a recursive helper function `attempt(remaining)` inside `retryTask`.
*/

// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
runSimpleCallbackExample();
runPracticalAsyncCallbackExample();
runCommonMistakes();
