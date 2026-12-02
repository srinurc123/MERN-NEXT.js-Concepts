/*
===============================================================================
  A. CONCEPT NAME: Default Parameters
===============================================================================
*/

/*
===============================================================================
  B. WHAT IS IT?
===============================================================================
Default Parameters (introduced in ES6 / ES2015) let you assign a fallback value
directly in a function's parameter list using `= defaultValue`. If the caller
omits that argument or explicitly passes `undefined`, JavaScript automatically
uses the default value.

Key terms made simple:
- "Fallback Value": A backup value used only when no real value was provided.
- "Strict `undefined` Trigger": Default parameters ONLY activate when the argument
  is missing or `undefined`. Passing `null`, `0`, `false`, `""`, or `NaN` will
  NOT trigger the default—those values are kept as-is!
- "Lazy Evaluation": Default parameter expressions are evaluated fresh EVERY TIME
  the function is called (not once at definition time).
*/

/*
===============================================================================
  C. WHY DO WE NEED IT?
===============================================================================
1. Replaces Buggy `||` Fallbacks from Old JS:
   In ES5, developers wrote `limit = limit || 10`. That had a nasty bug: if a
   caller intentionally passed `0` or `""` or `false`, `||` treated it as falsy
   and replaced it with `10`! Default parameters fix this by checking ONLY for
   `undefined`.
2. Cleaner, Self-Documenting Signatures:
   Callers immediately see the default configuration right in the function header
   (`function fetchPage(page = 1, limit = 20)`).
3. Real Project Usage (React / Next.js / Node.js):
   - React component props: `function Alert({ variant = "info", dismissible = true })`
   - API helpers: `async function request(url, { method = "GET", retries = 3 } = {})`
   - Pagination & sorting utilities: `getProducts(page = 1, sortBy = "newest")`.
*/

/*
===============================================================================
  D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
===============================================================================
Think of ordering a burger at a kiosk with pre-selected defaults:
- "Cheese = Cheddar" is pre-selected.
- If you say nothing about cheese (`undefined`), you get Cheddar.
- If you explicitly say "NO cheese!" (`null` or `0` or `false`), the kiosk
  respects your choice and gives you ZERO cheese—it does NOT force Cheddar on you!
*/

/*
===============================================================================
  E. SYNTAX
===============================================================================
1. Simple default values:
   function greet(name = "Guest", greeting = "Welcome") {
     return `${greeting}, ${name}!`;
   }

2. Expressions & referencing EARLIER parameters (left-to-right evaluation):
   function createBooking(price, tax = price * 0.1, total = price + tax) {
     return { price, tax, total };
   }

3. Default function call (evaluated fresh per invocation):
   function logEvent(msg, timestamp = new Date().toISOString()) { ... }
*/

/*
===============================================================================
  F. EXAMPLES
===============================================================================
*/

// --- Example 1: Beginner-Friendly (`undefined` vs `null` / `0` / `''`) ---
function runBeginnerExample() {
  console.log("--- Example 1: Beginner-Friendly ---");

  function configureRetry(maxRetries = 3, label = "API Call") {
    return `${label}: maxRetries=${maxRetries}`;
  }

  // Omitted arguments -> defaults used
  console.log("1. Both omitted:", configureRetry());

  // Explicit `undefined` -> default IS triggered!
  console.log("2. Explicit undefined:", configureRetry(undefined, "Auth"));

  // `0`, `""`, `null`, `false` -> defaults are NOT triggered!
  console.log("3. Passing 0 and '':", configureRetry(0, ""));
  console.log("4. Passing null:", configureRetry(null, "Upload"));
}

// --- Example 2: Practical Real-World Developer Example (Expressions & Earlier Params) ---
function runRealWorldExample() {
  console.log("\n--- Example 2: Real-World Invoice & Default Expressions ---");

  let nextId = 100;
  function generateId() {
    nextId += 1;
    return `ORD-${nextId}`;
  }

  // Notice:
  // 1) `id = generateId()` runs fresh ONLY when `id` is omitted/undefined.
  // 2) `discountAmount` references earlier param `subtotal`.
  // 3) `finalTotal` references both `subtotal` and `discountAmount`.
  function createOrder(
    subtotal,
    discountRate = 0.1,
    discountAmount = subtotal * discountRate,
    finalTotal = subtotal - discountAmount,
    id = generateId()
  ) {
    return { id, subtotal, discountRate, discountAmount, finalTotal };
  }

  // Uses default 10% discount and generates ORD-101
  console.log("Order A (defaults):", createOrder(200));

  // Custom 0% discount -> `discountRate` is 0 (NOT replaced by 0.1!), generates ORD-102
  console.log("Order B (0% discount):", createOrder(200, 0));

  // Explicit ID provided -> `generateId()` is NOT even called! (`nextId` stays 102)
  console.log(
    "Order C (custom ID):",
    createOrder(150, 0.2, undefined, undefined, "CUSTOM-99")
  );
  console.log("Next auto ID counter is still:", nextId);
}

/*
===============================================================================
  G. STEP-BY-STEP EXECUTION
===============================================================================
Let's trace `createOrder(200, 0)` step by step (left-to-right evaluation):

1. `subtotal` receives `200`.
2. `discountRate` receives `0`. Since `0 !== undefined`, the default `0.1` is NOT used.
3. `discountAmount` was omitted (`undefined`), so its default expression runs:
   `subtotal * discountRate` -> `200 * 0` -> `0`.
4. `finalTotal` was omitted (`undefined`), so its default expression runs:
   `subtotal - discountAmount` -> `200 - 0` -> `200`.
5. `id` was omitted (`undefined`), so `generateId()` is called now, incrementing
   `nextId` to `102` and returning `"ORD-102"`.
6. Returns `{ id: 'ORD-102', subtotal: 200, discountRate: 0, discountAmount: 0, finalTotal: 200 }`.

Expected Output (when running `node default-parameters.js`):
--- Example 1: Beginner-Friendly ---
1. Both omitted: API Call: maxRetries=3
2. Explicit undefined: Auth: maxRetries=3
3. Passing 0 and '': : maxRetries=0
4. Passing null: Upload: maxRetries=null

--- Example 2: Real-World Invoice & Default Expressions ---
Order A (defaults): {
  id: 'ORD-101',
  subtotal: 200,
  discountRate: 0.1,
  discountAmount: 20,
  finalTotal: 180
}
Order B (0% discount): {
  id: 'ORD-102',
  subtotal: 200,
  discountRate: 0,
  discountAmount: 0,
  finalTotal: 200
}
Order C (custom ID): {
  id: 'CUSTOM-99',
  subtotal: 150,
  discountRate: 0.2,
  discountAmount: 30,
  finalTotal: 120
}
Next auto ID counter is still: 102

--- Common Mistakes Demo ---
1. Using a later parameter in an earlier default -> Error: ReferenceError - Cannot access 'b' before initialization
2. Passing default `[]` creates a fresh array per call -> list1: [ 'milk' ] list2: [ 'bread' ]
3. Destructuring without `= {}` crashes on empty call -> Error: TypeError - Cannot destructure property 'theme' of 'undefined' as it is undefined.
===============================================================================
*/

/*
===============================================================================
  H. COMMON MISTAKES
===============================================================================
*/
function runCommonMistakes() {
  console.log("\n--- Common Mistakes Demo ---");

  // MISTAKE 1: Referencing a LATER parameter in an EARLIER parameter's default
  // Parameters are initialized left-to-right; later ones are in the TDZ!
  function brokenOrder(a = b, b = 10) {
    return a + b;
  }
  try {
    brokenOrder(); // Incorrect: `b` is not initialized yet when `a = b` runs!
  } catch (err) {
    console.log(
      "1. Using a later parameter in an earlier default -> Error:",
      err.name,
      "-",
      err.message
    );
  }

  // MISTAKE 2: Thinking a default array/object `items = []` is shared across calls
  // (This is a famous Python pitfall, NOT a JavaScript pitfall!)
  // In JS, `items = []` creates a brand-new array on every call where `items` is undefined.
  function addItem(item, list = []) {
    list.push(item);
    return list;
  }
  const list1 = addItem("milk");
  const list2 = addItem("bread");
  console.log(
    "2. Passing default `[]` creates a fresh array per call -> list1:",
    list1,
    "list2:",
    list2
  );

  // MISTAKE 3: Destructuring an options parameter without `= {}`
  function initBroken({ theme = "light" }) {
    return theme;
  }
  try {
    initBroken(); // Incorrect: tries to destructure `undefined`!
  } catch (err) {
    console.log(
      "3. Destructuring without `= {}` crashes on empty call -> Error:",
      err.name,
      "-",
      err.message
    );
  }
  // Correct: add `= {}` at the end -> `function initFixed({ theme = "light" } = {}) {}`
}

/*
===============================================================================
  I. WHEN SHOULD I USE IT?
===============================================================================
Use Default Parameters when:
1. A parameter is optional and has a sensible fallback (e.g., `page = 1`, `tax = 0.18`).
2. Values like `0`, `false`, or `""` are VALID inputs that must NOT be overwritten
   (unlike `x || default`).
3. Destructuring an optional configuration object: `function setup({ debug = false } = {})`.
4. Passing explicit `undefined` to "skip" a middle parameter so the default applies.
*/

/*
===============================================================================
  J. IMPORTANT INTERVIEW POINTS
===============================================================================
1. `undefined` Only (Never `null` or Falsy Values):
   Default parameters use strict equality with `undefined` (`arg === undefined`).
   Passing `null` keeps `null`! (If you want to guard against both `null` and
   `undefined`, use nullish coalescing `??` inside the body.)
2. Left-to-Right TDZ in Parameter Scope:
   Earlier parameters can be referenced by later defaults (`(a, b = a * 2)`),
   but referencing a later parameter (`(a = b, b = 1)`) throws `ReferenceError`.
3. Function `.length` Property:
   Default parameters STOP counting toward `fn.length`. For `function f(a, b = 2, c) {}`,
   `f.length` is `1` (only counts parameters before the first default).
4. Fresh Evaluation Per Call:
   Default expressions (like `arr = []` or `id = nextId()`) are evaluated at call
   time, NOT when the function is defined.
5. Scope Isolation of Defaults:
   Default parameters live in their own intermediate parameter scope—they CANNOT
   access `const`/`let` variables declared inside the function body!
*/

/*
===============================================================================
  K. QUICK REVISION
===============================================================================
- Syntax: `function fn(param = defaultValue) {}`.
- Triggered ONLY when argument is omitted or explicitly `undefined` (NOT `null`, `0`, `""`, `false`).
- Evaluated fresh on every call (so `items = []` gives a new array each time).
- Evaluated left-to-right: later parameters can reference earlier ones, not vice versa.
- Remember `= {}` when destructuring an optional options object: `({ a = 1 } = {})`.
*/

/*
===============================================================================
  L. PRACTICE QUESTIONS
===============================================================================
Question 1:
What does `greet(null)` and `greet(undefined)` return for:
  function greet(name = "Stranger") { return `Hi, ${name}`; }
Hint: Which falsy/empty values trigger ES6 default parameters?
Expected Behavior:
- `greet(null)` returns `"Hi, null"` (`null` does NOT trigger the default).
- `greet(undefined)` returns `"Hi, Stranger"` (`undefined` triggers the default).

Question 2:
What is the value of `calc.length` for `function calc(a, b = 10, c = 20, d) {}`?
Hint: `.length` stops counting at the first parameter with a default value.
Expected Behavior: `1` (only `a` is counted before `b = 10`).
*/

// === RUN ALL EXAMPLES ===
runBeginnerExample();
runRealWorldExample();
runCommonMistakes();
