// ============================================================
// A. CONCEPT NAME: Practical Closure Examples
// ============================================================

/*
B. WHAT IS IT?
Real-world ways developers use closures every day: data privacy (encapsulation),
memoization (caching results), once-only functions, and React hooks/event handlers.

C. WHY DO WE NEED IT?
In production apps, you often need state that external code cannot tamper with
directly, or functions that remember past calls (like caching expensive lookups).

D. REAL-LIFE EXAMPLE
An ATM machine: you cannot open the cash vault directly (`balance`), you can only
use the buttons (`deposit`, `getBalance`) that check rules first.

E. SYNTAX
function createWallet(initial) {
  let balance = initial;
  return {
    deposit(amt) { if (amt > 0) balance += amt; },
    getBalance() { return balance; }
  };
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Private Bank Account (Encapsulation)
function createBankAccount(initialBalance) {
  let balance = initialBalance; // Hidden from outside code

  return {
    deposit(amount) {
      if (amount <= 0) return "Invalid amount";
      balance += amount;
      return balance;
    },
    withdraw(amount) {
      if (amount > balance) return "Insufficient funds";
      balance -= amount;
      return balance;
    },
    getBalance() {
      return balance;
    },
  };
}

const account = createBankAccount(500);
console.log("Deposit 200:", account.deposit(200));   // 700
console.log("Withdraw 100:", account.withdraw(100)); // 600
console.log("Direct balance prop:", account.balance); // undefined (private!)

// Example 2 (Real-World): Simple Memoization Cache & `once()` Utility
function memoizeSquare() {
  const cache = {}; // Closure keeps cache alive across calls

  return function (n) {
    if (n in cache) {
      return `${cache[n]} (from cache)`;
    }
    const result = n * n;
    cache[n] = result;
    return `${result} (computed)`;
  };
}

const fastSquare = memoizeSquare();
console.log("Square 5:", fastSquare(5)); // 25 (computed)
console.log("Square 5:", fastSquare(5)); // 25 (from cache)

function once(fn) {
  let called = false;
  return function (...args) {
    if (called) return;
    called = true;
    return fn(...args);
  };
}

const initPayment = once(() => console.log("Payment gateway initialized!"));
initPayment(); // Runs
initPayment(); // Ignored!

/*
G. STEP-BY-STEP EXECUTION
1. `createBankAccount(500)` hides `balance` inside its scope and returns 3 methods.
2. Reading `account.balance` gives `undefined` because `balance` is not on the
   returned object—only the methods can access it via closure.
3. `fastSquare(5)` computes `25` and stores `cache[5] = 25`; second call reads cache.
4. `initPayment` runs once, flips `called = true`, and skips future calls.

Expected Output:
Deposit 200: 700
Withdraw 100: 600
Direct balance prop: undefined
Square 5: 25 (computed)
Square 5: 25 (from cache)
Payment gateway initialized!
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake: React Stale Closure Trap!
// If a `useEffect(..., [])` or `setInterval` captures `count` from the first render,
// it keeps reading the old `count` forever unless you pass the dependency or use
// functional updates: `setCount(prev => prev + 1)`.

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Hiding internal state (`createStore`, `createRateLimiter`, `once`).
// - Caching/memoizing expensive calculations.
// - Implementing `debounce` and `throttle` (see 17-practical-javascript).

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. How do closures enable encapsulation before `#private` class fields? By keeping
//    variables inside a factory function and returning only public methods.
// 2. What is a stale closure in React? A callback/effect holding an old state value
//    from an earlier render because dependencies were omitted.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Closures hide private state cleanly.
// - Memoization uses a closure-scoped cache object/Map.
// - Watch out for stale closures in `setInterval` / React `useEffect`.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. Build a `createRateLimiter(maxCalls)` closure that allows only `maxCalls` runs.
// 2. Why does `setCount(prev => prev + 1)` fix stale closures in React?
