// ============================================================
// A. CONCEPT NAME: Promises (States, then/catch/finally, and Chaining)
// ============================================================

/*
B. WHAT IS IT?
A Promise is an object representing the eventual result (or failure) of an
asynchronous operation.
It has 3 states:
1. `pending`   - Still running (neither resolved nor rejected).
2. `fulfilled` - Completed successfully (`resolve(value)`).
3. `rejected`  - Failed (`reject(error)`).
Once settled (fulfilled or rejected), a Promise's state NEVER changes.

C. WHY DO WE NEED IT?
Promises replace nested Callback Hell with a flat `.then().then().catch()` chain
and centralized error handling.

D. REAL-LIFE EXAMPLE
An online food order receipt: right now the order is `pending`. Later it becomes
either `fulfilled` (food delivered) or `rejected` (out of stock / refunded).

E. SYNTAX
const p = new Promise((resolve, reject) => {
  if (ok) resolve("Done");
  else reject(new Error("Failed"));
});
p.then(val => ...).catch(err => ...).finally(() => ...);
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Creating and Consuming a Promise
function checkStock(quantity) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (quantity <= 5) {
        resolve(`Reserved ${quantity} items`);
      } else {
        reject(new Error("Not enough stock"));
      }
    }, 10);
  });
}

checkStock(3)
  .then((msg) => console.log("Success:", msg))
  .catch((err) => console.log("Error:", err.message))
  .finally(() => console.log("Cleanup: Loading spinner hidden"));

// Example 2 (Real-World): Promise Chaining (Flat Replacement for Callback Hell)
function getUser(id) {
  return Promise.resolve({ id, name: "Karthik" });
}
function getCart(userId) {
  return Promise.resolve([{ item: "Book", price: 300 }]);
}
function applyCoupon(cart) {
  return Promise.resolve({ total: cart[0].price - 50 });
}

getUser(1)
  .then((user) => {
    console.log("Loaded user:", user.name);
    return getCart(user.id); // Returning a Promise passes its result to the next .then!
  })
  .then((cart) => applyCoupon(cart))
  .then((bill) => console.log("Final payable:", bill.total))
  .catch((err) => console.log("Chain failed:", err.message));

/*
G. STEP-BY-STEP EXECUTION
1. `checkStock(3)` returns a `pending` Promise.
2. After 10ms, `resolve(...)` moves it to `fulfilled`, running `.then()`.
3. `.finally()` runs whether the Promise succeeded or failed (great for `setLoading(false)`).
4. In Example 2, each `.then()` returns the next Promise so the chain stays flat.
   If any step rejects, execution jumps straight to `.catch()`.

Expected Output:
Loaded user: Karthik
Final payable: 250
Success: Reserved 3 items
Cleanup: Loading spinner hidden
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake: Forgetting `return` inside `.then(...)`!
//   Incorrect: `.then(user => { getCart(user.id); })` -> next `.then` receives `undefined`!
//   Correct:   `.then(user => getCart(user.id))`

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Use `.then/.catch` when returning promises from utilities or writing quick chains.
// - Use `async/await` (built on Promises!) for most multi-step application code.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. What are the 3 states of a Promise? `pending`, `fulfilled`, `rejected`.
// 2. Can a Promise resolve AND then reject? No—the first call wins; later calls are ignored.
// 3. `.then()` and `.catch()` callbacks ALWAYS run asynchronously in the Microtask Queue.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Promises represent future values with 3 states: pending, fulfilled, rejected.
// - Always `return` inside `.then()` when chaining.
// - `.catch()` handles any rejection upstream; `.finally()` always runs for cleanup.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. Call `checkStock(10)` above—which blocks run? (`.catch()` and `.finally()`, NOT `.then()`)
// 2. What does `.then(() => 42).then(x => console.log(x))` print? (42)
