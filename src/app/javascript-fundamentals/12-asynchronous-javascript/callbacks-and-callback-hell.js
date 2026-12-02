// ============================================================
// A. CONCEPT NAME: Asynchronous Callbacks and Callback Hell
// ============================================================

/*
B. WHAT IS IT?
- Async Callback: A function passed into an async task so it runs when the task
  finishes (often using Node's error-first `(err, data)` style).
- Callback Hell ("Pyramid of Doom"): Deeply nested callbacks inside callbacks when
  multiple async steps depend on each other, making code hard to read and debug.

C. WHY DO WE NEED IT?
Before Promises (ES6), callbacks were the only way to handle async tasks. Knowing
callback hell explains WHY Promises and `async/await` were invented—and you still
see callbacks in Node.js libraries and event listeners.

D. REAL-LIFE EXAMPLE
Ordering food step by step by phone: "Call me when dough is ready -> then I'll
tell you to call me when baked -> then call me when boxed -> then call driver."
Nested instructions quickly become messy!

E. SYNTAX
readUser(id, (err, user) => {
  if (err) return handleError(err);
  readOrders(user.id, (err2, orders) => { ... });
});
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Node-Style Error-First Callback `(err, result)`
function divideAsync(a, b, callback) {
  setTimeout(() => {
    if (b === 0) {
      callback(new Error("Cannot divide by zero"), null);
      return;
    }
    callback(null, a / b); // First arg `null` means no error
  }, 10);
}

divideAsync(10, 2, (err, result) => {
  if (err) return console.log("Error:", err.message);
  console.log("10 / 2 =", result);
});

// Example 2 (Real-World): Callback Hell (Nested Dependent Steps)
function getUser(id, cb) {
  setTimeout(() => cb(null, { id, name: "Ananya" }), 10);
}
function getOrders(userId, cb) {
  setTimeout(() => cb(null, ["Order-101", "Order-102"]), 10);
}
function getOrderStatus(orderId, cb) {
  setTimeout(() => cb(null, `${orderId}: Shipped`), 10);
}

// Pyramid of Doom: hard to handle errors cleanly at each level!
getUser(1, (err, user) => {
  if (err) return console.error(err);
  getOrders(user.id, (err2, orders) => {
    if (err2) return console.error(err2);
    getOrderStatus(orders[0], (err3, status) => {
      if (err3) return console.error(err3);
      console.log("Final status for", user.name, "->", status);
    });
  });
});

/*
G. STEP-BY-STEP EXECUTION
1. `divideAsync(10, 2, cb)` waits 10ms, sees `b !== 0`, calls `cb(null, 5)`.
2. In Example 2, `getUser` finishes -> triggers `getOrders` -> triggers `getOrderStatus`.
3. Every nested step indents further right and needs its own `if (err)` check.

Expected Output:
10 / 2 = 5
Final status for Ananya -> Order-101: Shipped
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake: Forgetting `return` after `if (err) callback(err);` -> causes the callback
// to run TWICE (once with error, once with success)!

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Use callbacks for simple events (`addEventListener`) and array methods.
// - For sequential async operations, prefer **Promises** or **`async/await`** instead!

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Two problems with callbacks: (a) Callback Hell / poor readability & error handling,
//    (b) Inversion of Control (trusting third-party code to call your callback once).
// 2. What is the Error-First Callback convention? First argument is `err` (or `null`),
//    second argument is the data.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Error-first pattern: `callback(err, data)`.
// - Callback hell happens when sequential async steps are deeply nested.
// - Promises & `async/await` solve callback hell and inversion of control.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. Call `divideAsync(10, 0, ...)` and observe how the error branch handles it.
// 2. Why is `return callback(err)` safer than `callback(err)` without `return`?
