// ============================================================
// A. CONCEPT NAME: Parameters, Default Values, and Rest (...args)
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
- Parameter: The variable name listed in a function's definition (`function hi(name)`).
- Argument: The actual value passed when calling the function (`hi("Maya")`).
- Default Parameter (ES6): Fallback value used ONLY when the argument is `undefined`
  (`function hi(name = "Guest")`).
- Rest Parameter (ES6): `...rest` collects all remaining arguments into a REAL Array.
- `arguments` object: Legacy array-like object in regular functions (NOT in arrows).
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Default parameters prevent `undefined` bugs in API helpers and React props.
- Rest parameters replace clunky `arguments` slicing for variadic functions
  like `sumAll(1, 2, 3, 4)` or logger wrappers.
- Destructured parameters (`{ page = 1, limit = 10 } = {}`) make options clean and self-documenting.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
Ordering coffee:
- Default parameter: "If you don't specify size, you get `Medium`."
- Rest parameter (`...toppings`): "Give me sugar, and put ALL extra toppings into
  one bag (`toppings` array)."
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
function greet(name = "Guest", role = "Member") { ... }

function sum(label, ...numbers) {
  // `numbers` is a real Array; `...numbers` MUST be the LAST parameter!
}

// Options object with defaults (notice `= {}` at the end!):
function fetchUsers({ page = 1, limit = 10 } = {}) { ... }
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Default parameters + `undefined` vs `null`
console.log("--- Example 1 ---");
function createGreeting(name = "Guest", greeting = "Hello") {
  return `${greeting}, ${name}!`;
}
console.log(createGreeting());                   // "Hello, Guest!"
console.log(createGreeting(undefined, "Hi"));    // "Hi, Guest!" (`undefined` triggers default)
console.log(createGreeting(null, "Hi"));         // "Hi, null!" (`null` does NOT trigger default!)

// Example 2 (Practical): Rest parameter `...nums` + Options destructuring with `= {}`
function calculateBill(taxRate = 0.1, ...prices) {
  const subtotal = prices.reduce((total, p) => total + p, 0);
  return Number((subtotal * (1 + taxRate)).toFixed(2));
}

function getUsersQuery({ page = 1, limit = 20 } = {}) {
  return `SELECT * LIMIT ${limit} OFFSET ${(page - 1) * limit}`;
}

console.log("\n--- Example 2 ---");
console.log("Total bill:", calculateBill(0.18, 100, 200, 50)); // 413
console.log("Query (default):", getUsersQuery());              // works with 0 args!
console.log("Query (page 3):", getUsersQuery({ page: 3 }));

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (calculateBill(0.18, 100, 200, 50))
// ============================================================
1. `taxRate` receives `0.18` (default `0.1` is skipped).
2. `...prices` collects remaining arguments into `[100, 200, 50]`.
3. `prices.reduce(...)` computes `350`.
4. `350 * 1.18 = 413` -> returns `413`.

Expected Output:
--- Example 1 ---
Hello, Guest!
Hi, Guest!
Hi, null!

--- Example 2 ---
Total bill: 413
Query (default): SELECT * LIMIT 20 OFFSET 0
Query (page 3): SELECT * LIMIT 20 OFFSET 40
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Forgetting `= {}` when destructuring an optional config object
function brokenQuery({ page = 1 }) { return page; }
try {
  brokenQuery(); // crashes: Cannot destructure property 'page' of 'undefined'
} catch (err) {
  console.log("Mistake 1 (missing = {}):", err.message);
}

// 2. Placing rest parameter before the last position -> SyntaxError
// function bad(...a, b) {} // SyntaxError: Rest parameter must be last formal parameter

// 3. Confusing `...` Rest (collects args into array) vs Spread (expands array into args)
const arr = [5, 10, 2];
console.log("Mistake 3 (Spread into Math.max):", Math.max(...arr)); // 10

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Use default parameters instead of `x = x || 10` (because `0 || 10` wrongly becomes `10`!).
- Use `...rest` instead of the legacy `arguments` object (works in arrow functions & gives a real Array).
- Use `({ opt1 = 1 } = {})` whenever a function accepts an optional configuration object.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. Default parameters ONLY trigger on `undefined` (including omitted args), NOT on `null`, `0`, `""`, or `false`.
2. Rest `...args` is a real `Array` (has `.map`, `.reduce`) and works in arrow functions;
   `arguments` is array-like (no `.map`) and does NOT exist in arrow functions.
3. `fn.length` counts parameters BEFORE the first parameter with a default value (and excludes `...rest`).
   Example: `((a, b = 1, c) => {}).length` is `1`!
4. Default parameters are evaluated fresh on EVERY call (so `fn(arr = [])` creates a new array each time, unlike Python!).
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- Defaults trigger ONLY for `undefined`, not `null` or `0`.
- `...rest` must be the LAST parameter and creates a real Array.
- Always add `= {}` on destructured options parameters: `function f({ a = 1 } = {})`.
- `...` in function definition = Rest; `...` in function call = Spread.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. What does `((a, b = 2, ...c) => {}).length` evaluate to?
    Hint: `fn.length` stops counting at the first default parameter (`b = 2`). Answer: `1`.

Q2. Write `joinWith(separator = "-", ...words)` so `joinWith("|", "a", "b", "c")` returns `"a|b|c"`.
    Hint: Simply return `words.join(separator)`.
*/
