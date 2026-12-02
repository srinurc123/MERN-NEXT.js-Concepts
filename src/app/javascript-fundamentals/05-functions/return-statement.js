/*
===============================================================================
  A. CONCEPT NAME: The return Statement
===============================================================================
*/

/*
===============================================================================
  B. WHAT IS IT?
===============================================================================
The `return` statement ends a function's execution immediately and sends a value
back to the place where the function was called.

Key terms made simple:
- "Return Value": The output handed back by the function to its caller (stored in
  a variable or passed to another expression).
- "Early Return (Guard Clause)": Using `return` near the top of a function to
  exit right away when an invalid input or simple edge case is met, avoiding
  deeply nested `if/else` pyramids.
- "Implicit `undefined`": If a function finishes without hitting a `return`, OR
  uses bare `return;`, it automatically returns `undefined`.
- "ASI (Automatic Semicolon Insertion)": JavaScript's parser rule that secretly
  inserts a semicolon after `return` if there is a newline right after it!
*/

/*
===============================================================================
  C. WHY DO WE NEED IT?
===============================================================================
1. Producing Data Instead of Only Printing:
   `console.log()` only shows text in the terminal—it gives `undefined` to your
   program. `return` lets functions feed results into variables, UI components,
   or API responses.
2. Cleaner Control Flow (Early Returns):
   Guard clauses check error conditions first and `return` early, keeping the
   main "happy path" flat and easy to read.
3. Real Project Usage (React / Next.js / Node.js):
   - React components: `if (isLoading) return <Spinner />; return <Dashboard />;`
   - Next.js / Express handlers: `if (!user) return res.status(401).json({ error: "Unauthorized" });`
   - Pure helper functions: `calculateDiscount()`, `validateEmail()`.
*/

/*
===============================================================================
  D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
===============================================================================
Think of an ATM machine:
- You insert your card and enter a PIN (calling the function).
- If the PIN is wrong, the ATM immediately ejects your card and stops ("early
  return" — it does NOT continue to check your balance or dispense cash!).
- If everything checks out, the ATM hands you cash (`return cash`) and the
  transaction ends immediately. Any instructions written after the cash is
  handed out are never reached!
*/

/*
===============================================================================
  E. SYNTAX
===============================================================================
  function fn(x) {
    if (!x) return null;   // Early return (exits immediately)
    return x * 2;          // Returns value to caller
    console.log("never");  // Unreachable code (never executes!)
  }

  function noReturn() {
    const a = 1 + 1;
    // No return statement -> implicitly returns `undefined`
  }

  // ASI Trap: NEVER put a newline right between `return` and `{ ... }`!
  //   return      <-- JS inserts `;` here!
  //   { ok: true }
*/

/*
===============================================================================
  F. EXAMPLES
===============================================================================
*/

// --- Example 1: Beginner-Friendly (`return` vs `console.log` & Implicit `undefined`) ---
function runBeginnerExample() {
  console.log("--- Example 1: Beginner-Friendly ---");

  // Good: returns the computed value so the caller can use it
  function add(a, b) {
    return a + b;
  }

  // Side-effect only: logs to console, forgets `return` -> gives `undefined`
  function logSumOnly(a, b) {
    console.log("(Inside logSumOnly) sum is:", a + b);
  }

  const total = add(10, 15);
  console.log("Returned total * 2:", total * 2);

  const missingResult = logSumOnly(10, 15);
  console.log("Return value of logSumOnly:", missingResult);
}

// --- Example 2: Practical Real-World Developer Example (Early Return Guard Clauses) ---
function runRealWorldExample() {
  console.log("\n--- Example 2: Real-World Early Returns (Guard Clauses) ---");

  function processWithdrawal(account, amount) {
    // Guard 1: missing or inactive account -> exit early
    if (!account || !account.isActive) {
      return { ok: false, reason: "Account is inactive or missing." };
    }

    // Guard 2: invalid amount -> exit early
    if (typeof amount !== "number" || amount <= 0) {
      return { ok: false, reason: "Amount must be a positive number." };
    }

    // Guard 3: insufficient funds -> exit early
    if (amount > account.balance) {
      return { ok: false, reason: "Insufficient balance." };
    }

    // Happy path stays completely flat (no nested `else` blocks!)
    account.balance -= amount;
    return { ok: true, newBalance: account.balance };
  }

  const wallet = { isActive: true, balance: 500 };
  console.log("Attempt 1 (-50):", processWithdrawal(wallet, -50));
  console.log("Attempt 2 (900):", processWithdrawal(wallet, 900));
  console.log("Attempt 3 (200):", processWithdrawal(wallet, 200));
}

/*
===============================================================================
  G. STEP-BY-STEP EXECUTION
===============================================================================
Let's trace `processWithdrawal(wallet, -50)` and `processWithdrawal(wallet, 200)`:

1. `processWithdrawal({ isActive: true, balance: 500 }, -50)`:
   - Guard 1: `!account || !account.isActive` is `false`. Moves on.
   - Guard 2: `amount <= 0` (`-50 <= 0`) is `true`!
   - Executes `return { ok: false, reason: "Amount must be a positive number." }`.
   - The function exits IMMEDIATELY. Guard 3 and `account.balance -= amount` NEVER run.
2. `processWithdrawal({ isActive: true, balance: 500 }, 200)`:
   - Guards 1, 2, and 3 are all `false`.
   - Reaches happy path: `account.balance` becomes `300`.
   - Returns `{ ok: true, newBalance: 300 }`.

Expected Output (when running `node return-statement.js`):
--- Example 1: Beginner-Friendly ---
Returned total * 2: 50
(Inside logSumOnly) sum is: 25
Return value of logSumOnly: undefined

--- Example 2: Real-World Early Returns (Guard Clauses) ---
Attempt 1 (-50): { ok: false, reason: 'Amount must be a positive number.' }
Attempt 2 (900): { ok: false, reason: 'Insufficient balance.' }
Attempt 3 (200): { ok: true, newBalance: 300 }

--- Common Mistakes Demo ---
1. ASI trap (`return\n{}`): undefined
2. Fixed (`return { ... }`): { status: 'ok' }
3. `return` inside `.forEach()` only skips current callback, loops finish -> visited: [ 1, 2, 3 ]
===============================================================================
*/

/*
===============================================================================
  H. COMMON MISTAKES
===============================================================================
*/
function runCommonMistakes() {
  console.log("\n--- Common Mistakes Demo ---");

  // MISTAKE 1: The ASI (Automatic Semicolon Insertion) Trap!
  // Putting a newline right after `return` causes JS to insert `;` -> `return;`!
  function asiTrap() {
    return
    {
      status: "ok";
    }
  }
  console.log("1. ASI trap (`return\\n{}`):", asiTrap());

  // Correct: Always put the opening `{` or `(` on the SAME line as `return`!
  function asiFixed() {
    return {
      status: "ok",
    };
  }
  console.log("2. Fixed (`return { ... }`):", asiFixed());

  // MISTAKE 2: Expecting `return` inside `.forEach()` to exit the outer function or stop the loop
  // `return` only exits the inner callback for that single iteration!
  function findTwo(nums) {
    const visited = [];
    nums.forEach((n) => {
      visited.push(n);
      if (n === 2) return "found 2"; // Only exits THIS callback, NOT `findTwo` or `.forEach`!
    });
    return visited;
  }
  console.log(
    "3. `return` inside `.forEach()` only skips current callback, loops finish -> visited:",
    findTwo([1, 2, 3])
  );
  // Correct: use a standard `for...of` loop (or `.find()`) when you need to break/return early.
}

/*
===============================================================================
  I. WHEN SHOULD I USE IT?
===============================================================================
1. Always `return` a value from pure helper/calculation functions instead of
   mutating external variables or only logging to console.
2. Use early `return` guard clauses at the top of functions (and React components)
   to handle invalid/loading/empty states cleanly without deep `if/else` nesting.
3. Keep `{` or `(` on the same line as `return` when returning multi-line objects
   or JSX (`return (`).
*/

/*
===============================================================================
  J. IMPORTANT INTERVIEW POINTS
===============================================================================
1. ASI Trap (Very Common Interview Question):
   `return\n{ a: 1 }` returns `undefined` because JS inserts a semicolon right
   after `return`. If returning a multi-line object or JSX, put `{` or `(` on
   the same line as `return`.
2. `return` vs `break` vs `.forEach()`:
   Using `return` inside `.forEach(item => { if (...) return; })` behaves like
   `continue` (skips only that iteration)—it does NOT break the loop or return
   from the enclosing function! Use `for...of` if you need `return` to exit early.
3. `return` Inside `try / finally`:
   If a `finally` block ALSO has a `return` statement, the `finally` block's
   `return` OVERWRITES the `return` value from the `try` or `catch` block!
4. Constructors (`new Foo()`):
   If a constructor explicitly returns an object, `new Foo()` returns that object;
   if it returns a primitive (like `return 42`), `new Foo()` ignores it and returns `this`.
*/

/*
===============================================================================
  K. QUICK REVISION
===============================================================================
- `return` immediately stops the function and hands a value back to the caller.
- Omitting `return` (or writing bare `return;`) implicitly returns `undefined`.
- Use early returns (guard clauses) to avoid deeply nested `if/else` blocks.
- Watch out for the ASI trap: never put a newline directly after `return` before `{}` or `()`.
- `return` inside `.forEach()` does NOT exit the outer function—use `for...of` instead.
*/

/*
===============================================================================
  L. PRACTICE QUESTIONS
===============================================================================
Question 1:
What does `getConfig()` return?
  function getConfig() {
    return
    {
      port: 3000
    };
  }
Hint: Think about Automatic Semicolon Insertion (ASI).
Expected Behavior: Returns `undefined` because JS parses it as `return;` followed
by an unreachable block `{ port: 3000 }`.

Question 2:
What does `check()` return?
  function check() {
    try {
      return "from try";
    } finally {
      return "from finally";
    }
  }
Hint: `finally` always runs before the function finishes returning.
Expected Behavior: Returns `"from finally"` because a `return` inside `finally`
overrides any pending `return` from `try` or `catch`.
*/

// === RUN ALL EXAMPLES ===
runBeginnerExample();
runRealWorldExample();
runCommonMistakes();
