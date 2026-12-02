/*
================================================================================
A. CONCEPT NAME
================================================================================
Higher-Order Functions (HOFs)

================================================================================
B. WHAT IS IT?
================================================================================
A Higher-Order Function (HOF) is a function that does at least ONE of these:
1. Accepts one or more functions as arguments (callbacks).
2. Returns a new function as its result.

Key terms explained simply:
- First-class citizens: Functions in JS behave like regular values (numbers,
  objects), which makes Higher-Order Functions possible.
- Closure: When an HOF returns an inner function, that inner function
  "remembers" the outer function's variables even after the outer function has
  finished running.
- Function Factory: An HOF that creates and returns customized functions based
  on configuration parameters.

================================================================================
C. WHY DO WE NEED IT?
================================================================================
1. Problem solved:
   Without HOFs, we repeat boilerplate logic (loops, auth checks, logging,
   caching, error handling) across dozens of functions. HOFs let us wrap or
   generate behavior dynamically without duplicating code (DRY principle).

2. Real project usage:
   - Array pipelines: `.map()`, `.filter()`, `.reduce()`, `.find()`, `.some()`.
   - React / Next.js: Higher-Order Components (HOCs like `withAuth(Dashboard)`),
     event handler factories `handleFieldChange("email")`, and debouncing/throttling
     utilities (`debounce(searchAPI, 300)`).
   - Node.js / Express / Next.js API routes: Middleware wrappers such as
     `withErrorHandling(handler)` or `requireRole("admin")(routeHandler)`.

================================================================================
D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
================================================================================
Think of a coffee vending machine factory:
- You don't manually grind beans and steam milk from scratch every time.
- Instead, you have a machine configurator (`createDrinkMaker(type)`):
  - `createDrinkMaker("espresso")` builds a specialized Espresso button.
  - `createDrinkMaker("latte")` builds a specialized Latte button.
- The configurator is a Higher-Order Function: you give it settings, and it
  gives you back a ready-to-press button (a new function)!

================================================================================
E. SYNTAX
================================================================================
// Pattern 1: HOF accepting a function
function repeatAction(times, actionFn) {
  for (let i = 0; i < times; i++) {
    actionFn(i);
  }
}

// Pattern 2: HOF returning a function (Function Factory)
function createMultiplier(factor) {
  return function (number) {
    return number * factor; // `factor` is remembered via closure
  };
}

// Pattern 3: Arrow-function curried HOF (common in modern React/Redux)
const createMultiplierArrow = (factor) => (number) => number * factor;
*/

// ============================================================================
// F. EXAMPLES
// ============================================================================

// ----------------------------------------------------------------------------
// Example 1: Beginner-Friendly — Function Factory + Array HOFs
// ----------------------------------------------------------------------------
function runSimpleHOFExample() {
  console.log("=== Example 1: Function Factory & Array HOFs ===");

  // HOF that returns a customized tax-calculator function.
  function createTaxCalculator(taxRate) {
    // Inner function closes over `taxRate`.
    return function calculateTotal(amount) {
      const tax = amount * taxRate;
      return Number((amount + tax).toFixed(2));
    };
  }

  // Create two specialized calculators from one HOF.
  const addIndiaGST = createTaxCalculator(0.18);
  const addReducedGST = createTaxCalculator(0.05);

  console.log("Laptop (18% GST):", addIndiaGST(50000));
  console.log("Book (5% GST):", addReducedGST(400));

  // Built-in Array HOFs chaining: filter -> map -> reduce
  const orders = [
    { id: 1, status: "paid", amount: 1200 },
    { id: 2, status: "cancelled", amount: 800 },
    { id: 3, status: "paid", amount: 2500 },
  ];

  // Each method takes a function and returns a new value/array.
  const totalPaidRevenue = orders
    .filter((order) => order.status === "paid")
    .map((order) => order.amount)
    .reduce((sum, amt) => sum + amt, 0);

  console.log("Total paid revenue:", totalPaidRevenue);
  console.log("");
}

// ----------------------------------------------------------------------------
// Example 2: Practical Real-World — Middleware / Wrapper HOF (Auth & Logging)
// ----------------------------------------------------------------------------
function runPracticalHOFExample() {
  console.log("=== Example 2: Middleware / Route Wrapper HOF ===");

  // HOF that takes a route handler function AND returns a protected handler.
  // Similar to wrapping Next.js App Router / Express handlers with auth checks.
  function requireRole(allowedRole, handlerFn) {
    return function protectedHandler(request) {
      console.log(
        `[AuthMiddleware] Checking role "${request.user.role}" for ${request.path}`
      );

      if (request.user.role !== allowedRole) {
        return {
          status: 403,
          body: { error: `Forbidden: requires ${allowedRole} role` },
        };
      }

      // Authorized -> forward request to the original handler.
      return handlerFn(request);
    };
  }

  // HOF that wraps any handler to measure/log execution consistently.
  function withAuditLog(handlerFn) {
    return function loggedHandler(request) {
      console.log(`[Audit] Start -> ${request.path}`);
      const response = handlerFn(request);
      console.log(`[Audit] Done  -> status ${response.status}`);
      return response;
    };
  }

  // Pure business-logic handler
  function deleteUserHandler(request) {
    return {
      status: 200,
      body: { message: `Deleted user ${request.targetUserId}` },
    };
  }

  // Compose HOFs: audit log wraps role protection, which wraps the handler.
  const safeDeleteUser = withAuditLog(requireRole("admin", deleteUserHandler));

  const guestResponse = safeDeleteUser({
    path: "/api/users/42",
    targetUserId: 42,
    user: { id: 9, role: "viewer" },
  });
  console.log("Guest response:", guestResponse);

  const adminResponse = safeDeleteUser({
    path: "/api/users/42",
    targetUserId: 42,
    user: { id: 1, role: "admin" },
  });
  console.log("Admin response:", adminResponse);
  console.log("");
}

/*
================================================================================
G. STEP-BY-STEP EXECUTION
================================================================================
1. `runSimpleHOFExample()` executes:
   - `createTaxCalculator(0.18)` runs, creates `taxRate = 0.18`, and returns
     `calculateTotal` (which remembers `0.18`).
   - `createTaxCalculator(0.05)` returns another `calculateTotal` remembering `0.05`.
   - `addIndiaGST(50000)` computes `50000 + 9000` -> `59000`.
   - `addReducedGST(400)` computes `400 + 20` -> `420`.
   - `orders.filter(...)` keeps orders 1 and 3.
   - `.map(...)` transforms them to `[1200, 2500]`.
   - `.reduce(...)` sums them to `3700`.

2. `runPracticalHOFExample()` executes:
   - `requireRole("admin", deleteUserHandler)` returns `protectedHandler`.
   - `withAuditLog(protectedHandler)` returns `loggedHandler`.
   - Calling `safeDeleteUser` with a `"viewer"` runs `loggedHandler`:
     - Logs `[Audit] Start -> /api/users/42`.
     - Calls `protectedHandler` -> role mismatch -> returns `403` object.
     - Logs `[Audit] Done  -> status 403`.
   - Calling `safeDeleteUser` with an `"admin"` passes the role check, calls
     `deleteUserHandler`, and returns `200`.

3. `runCommonMistakes()` runs and prints the mistake demonstrations.

Expected Output when running `node higher-order-functions.js`:
=== Example 1: Function Factory & Array HOFs ===
Laptop (18% GST): 59000
Book (5% GST): 420
Total paid revenue: 3700

=== Example 2: Middleware / Route Wrapper HOF ===
[Audit] Start -> /api/users/42
[AuthMiddleware] Checking role "viewer" for /api/users/42
[Audit] Done  -> status 403
Guest response: { status: 403, body: { error: 'Forbidden: requires admin role' } }
[Audit] Start -> /api/users/42
[AuthMiddleware] Checking role "admin" for /api/users/42
[Audit] Done  -> status 200
Admin response: { status: 200, body: { message: 'Deleted user 42' } }

=== Common Mistakes ===
Forgot second call (type): function
Called returned function properly: Hello, Aarav!
Missing return in map: [ undefined, undefined ]
Proper return in map: [ 2, 4 ]
Error: TypeError - transformer is not a function
*/

// ============================================================================
// H. COMMON MISTAKES
// ============================================================================
function runCommonMistakes() {
  console.log("=== Common Mistakes ===");

  // MISTAKE 1: Forgetting to invoke the function returned by an HOF
  const makeGreeter = (greeting) => (name) => `${greeting}, ${name}!`;
  const sayHello = makeGreeter("Hello"); // returns a function, NOT a string
  console.log("Forgot second call (type):", typeof sayHello);
  // CORRECT 1: Invoke the returned function with its argument
  console.log("Called returned function properly:", sayHello("Aarav"));

  // MISTAKE 2: Forgetting `return` inside `.map()` when using `{}` braces
  const nums = [1, 2];
  const brokenDoubled = nums.map((n) => {
    n * 2; // missing `return` -> returns `undefined` for every element!
  });
  console.log("Missing return in map:", brokenDoubled);
  // CORRECT 2: Either use `return` inside `{}` or implicit arrow return
  console.log(
    "Proper return in map:",
    nums.map((n) => n * 2)
  );

  // MISTAKE 3: Passing a non-function to an HOF without validation
  function applyTwice(value, transformer) {
    return transformer(transformer(value));
  }

  try {
    applyTwice(5, "not-a-function");
  } catch (err) {
    console.log("Error:", err.name, "-", err.message);
  }
}

/*
================================================================================
I. WHEN SHOULD I USE IT?
================================================================================
Use Higher-Order Functions when:
- Transforming, filtering, or aggregating collections (`.map`, `.filter`, `.reduce`).
- Sharing cross-cutting concerns across many functions (auth, logging, retries,
  rate limiting, memoization, debouncing).
- Creating pre-configured functions (e.g., `handleChange("email")` in forms).

Avoid overusing nested HOFs when:
- You have 4+ layers of curried arrow functions (`a => b => c => d => ...`) that
  hurt readability for teammates; prefer a single options object instead.

================================================================================
J. IMPORTANT INTERVIEW POINTS
================================================================================
1. Definition: An HOF takes a function as an argument OR returns a function (or
   both). A callback is the function *passed into* the HOF.
2. Why `.map()` vs `.forEach()`? `.map()` is an HOF that returns a NEW array of
   the same length; `.forEach()` always returns `undefined` and is used for side
   effects.
3. Closures + HOFs: Returning a function relies on closures to retain access to
   outer configuration variables (`taxRate`, `allowedRole`, `waitMs`).
4. Currying vs HOF: Currying transforms `f(a, b)` into `f(a)(b)` using HOFs.
5. Function composition: Combining HOFs like `withAuditLog(requireRole(...))` is
   the foundation of middleware pipelines and Redux `compose`.

================================================================================
K. QUICK REVISION
================================================================================
- HOF = takes a function and/or returns a function.
- `map`, `filter`, `reduce`, `sort`, `debounce`, `memoize`, and middleware are all HOFs.
- Returning functions lets you build customizable "function factories" using closures.
- Always `return` inside `.map()` / `.filter()` block bodies (`{ ... }`).
- Validate `typeof fn === "function"` when writing reusable library HOFs.

================================================================================
L. PRACTICE QUESTIONS
================================================================================
1. Exercise 1 (Easy):
   Write `createLogger(prefix)` that returns a new function accepting `message`
   and printing `"[PREFIX] message"`.
   Hint: Return `(msg) => console.log(...)` closing over `prefix`.
   Expected behavior: `const authLog = createLogger("AUTH"); authLog("Login ok");`
   prints `"[AUTH] Login ok"`.

2. Exercise 2 (Interview):
   Write a `once(fn)` HOF that ensures `fn` can only be executed ONE time. On
   subsequent calls, it should return the cached result from the first call
   without calling `fn` again.
   Hint: Keep `let called = false;` and `let cachedResult;` inside `once`.
*/

// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
runSimpleHOFExample();
runPracticalHOFExample();
runCommonMistakes();
