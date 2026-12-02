// ============================================================
// A. CONCEPT NAME: Closures
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
A **Closure** is formed when an inner function remembers and keeps access to
variables from its outer lexical scope — **even after the outer function has
finished executing and returned**.

In JS, every function carries a hidden link to the scope where it was created.
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Data privacy / encapsulation: hide private state (like a balance or cache) so
  external code can only interact through exposed methods.
- Function factories: create pre-configured helpers (`createLogger("[AUTH]")`).
- Performance: memoization (caching expensive results across calls).
- Powers React Hooks (`useState` / `useEffect`), event handlers, and `debounce`/`once`.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
Think of a backpack:
When an inner function leaves its parent function ("graduates from school"), it
packs the variables it needs from that parent into a **backpack** (the closure).
Even after the school closes (outer function finishes), the inner function still
carries and updates those variables inside its backpack!
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
function outer() {
  let count = 0; // preserved in closure!
  return function inner() {
    count++;
    return count;
  };
}
const counter = outer(); // `outer` finished, yet `counter` still updates `count`!
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Private Bank Account using Closure
function createBankAccount(initialBalance) {
  let balance = initialBalance; // truly private — unreachable from outside!

  return {
    deposit(amount) {
      if (amount > 0) balance += amount;
      return balance;
    },
    getBalance() {
      return balance;
    },
  };
}

console.log("--- Example 1 ---");
const myAcc = createBankAccount(100);
console.log("After deposit 50:", myAcc.deposit(50)); // 150
console.log("Direct acc.balance:", myAcc.balance);   // undefined (private!)
console.log("getBalance():", myAcc.getBalance());    // 150

// Example 2 (Practical): Memoization Cache using Closure
function memoize(fn) {
  const cache = new Map(); // persists across all returned function calls
  return function (arg) {
    if (cache.has(arg)) {
      return `${cache.get(arg)} (from cache)`;
    }
    const result = fn(arg);
    cache.set(arg, result);
    return `${result} (computed)`;
  };
}

console.log("\n--- Example 2: Memoize ---");
const fastSquare = memoize((n) => n * n);
console.log("square(5):", fastSquare(5)); // computed
console.log("square(5):", fastSquare(5)); // from cache!
console.log("square(6):", fastSquare(6)); // computed

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Example 1)
// ============================================================
1. `createBankAccount(100)` creates local `balance = 100` and returns an object
   with `deposit` and `getBalance`.
2. `createBankAccount` finishes — normally `balance` would be garbage-collected,
   BUT `deposit` and `getBalance` still reference `balance`, so JS keeps it alive.
3. Calling `myAcc.deposit(50)` updates that closed-over `balance` from `100` -> `150`.
4. `myAcc.getBalance()` reads the same shared `balance` -> `150`.

Expected Output:
--- Example 1 ---
After deposit 50: 150
Direct acc.balance: undefined
getBalance(): 150

--- Example 2: Memoize ---
square(5): 25 (computed)
square(5): 25 (from cache)
square(6): 36 (computed)
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Stale closure / Loop `var` bug
const brokenFns = [];
for (var i = 0; i < 3; i++) {
  brokenFns.push(() => i); // all 3 closures share the SAME `var i`!
}
console.log("Mistake 1 (var closure):", brokenFns.map((f) => f())); // [3, 3, 3]

// Fix: Use `let` (creates a new binding per loop iteration)
const fixedFns = [];
for (let j = 0; j < 3; j++) {
  fixedFns.push(() => j);
}
console.log("Mistake 1 (let closure):", fixedFns.map((f) => f())); // [0, 1, 2]

// 2. Independent calls create SEPARATE closures (they don't share state unless same call)
const accA = createBankAccount(10);
const accB = createBankAccount(500);
accA.deposit(5);
console.log("Mistake 2 (separate instances):", accA.getBalance(), accB.getBalance()); // 15, 500

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Encapsulating private state without ES classes (`createStore`, `createCounter`).
- Memoization, `once`, `debounce`, `throttle`, currying, and middleware factories.
- Watch out for **memory leaks**: if a long-lived closure references a huge array/DOM node
  you no longer need, set it to `null` or avoid capturing large objects unnecessarily.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. "What is a closure?" -> Function + its lexical environment (ability to access outer
   variables even after the outer function has returned).
2. Does a closure copy the value or hold a **live reference**? -> A **live reference**!
   Mutating `balance` inside `deposit` updates what `getBalance` sees.
3. React stale closure bug: an old `useEffect` / `setInterval` callback captures old
   `count` state; fix with functional update `setCount(c => c + 1)` or dependency array.
4. Classic interview tasks built on closures: `createCounter()`, `once(fn)`, `memoize(fn)`, `debounce(fn, ms)`.
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- Closure = inner function remembering outer variables after outer function returns.
- Closures store **live references**, not static snapshots.
- Each call to `outer()` creates a brand-new independent closure.
- Use `let` (not `var`) in loops to avoid shared-variable closure bugs.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Write `createSecret(initial)` returning `{ get(), set(val) }` where `initial`
    cannot be read or mutated directly on the returned object.
    Hint: Store `let secret = initial;` inside `createSecret`.

Q2. Implement curried `add(a)` so `add(2)(3)` returns `5`.
    Hint: `const add = (a) => (b) => a + b;`.
*/
