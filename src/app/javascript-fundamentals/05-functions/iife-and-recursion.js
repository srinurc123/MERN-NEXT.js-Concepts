// ============================================================
// A. CONCEPT NAME: IIFE and Recursion
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
1. IIFE (Immediately Invoked Function Expression): A function defined and called
   immediately (`(() => { ... })()`). Creates an isolated scope so variables don't
   leak globally.
2. Recursion: A function that calls ITSELF until it reaches a stopping condition:
   - Base case: Condition where the function returns directly (prevents infinite calls).
   - Recursive case: Calls itself on a smaller sub-problem.
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- IIFE: Isolates setup code or runs top-level `async` code in CommonJS scripts
  (`(async () => { await connectDB(); })()`).
- Recursion: Essential for tree/nested data — comment threads, folder trees,
  nested JSON flattening, DOM traversal, and binary search / DFS in interviews.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
- IIFE = A pop-up food stall that sets up, serves once, and packs up cleanly without
  leaving anything behind on the street (global scope).
- Recursion = Opening Russian nesting dolls: open a doll -> if there's a smaller doll
  inside, open it too -> stop when you reach the solid tiny doll (base case)!
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
// 1. IIFE
(function () {
  const secret = "isolated";
})();

// Async IIFE (very common in Node.js scripts)
(async () => {
  // await something();
})();

// 2. Recursion
function solve(n) {
  if (n <= 0) return 0;      // Base case (MUST come first!)
  return n + solve(n - 1);   // Recursive case (moves closer to base case)
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): IIFE isolation + Basic recursion (sum 1..n)
console.log("--- Example 1 ---");

const appConfig = (() => {
  const secretKey = "xyz-123"; // private inside IIFE, cannot leak globally
  return { env: "prod", hasKey: Boolean(secretKey) };
})();
console.log("IIFE config:", appConfig);

function sumUpTo(n) {
  if (n <= 1) return n;       // base case
  return n + sumUpTo(n - 1);  // recursive step
}
console.log("sumUpTo(4):", sumUpTo(4)); // 4 + 3 + 2 + 1 = 10

// Example 2 (Practical): Recursively flattening a nested category tree
function collectCategoryNames(nodes, result = []) {
  for (const node of nodes) {
    result.push(node.name);
    if (Array.isArray(node.children) && node.children.length > 0) {
      collectCategoryNames(node.children, result); // recurse on children
    }
  }
  return result;
}

console.log("\n--- Example 2 ---");
const categories = [
  {
    name: "Electronics",
    children: [{ name: "Laptops", children: [{ name: "Ultrabooks", children: [] }] }],
  },
  { name: "Books", children: [] },
];
console.log("All categories:", collectCategoryNames(categories));

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (sumUpTo(4))
// ============================================================
1. `sumUpTo(4)` pauses waiting for `4 + sumUpTo(3)`.
2. `sumUpTo(3)` pauses waiting for `3 + sumUpTo(2)`.
3. `sumUpTo(2)` pauses waiting for `2 + sumUpTo(1)`.
4. `sumUpTo(1)` hits base case -> returns `1`.
5. Call stack unwinds: `2 + 1 = 3` -> `3 + 3 = 6` -> `4 + 6 = 10`.

Expected Output:
--- Example 1 ---
IIFE config: { env: 'prod', hasKey: true }
sumUpTo(4): 10

--- Example 2 ---
All categories: [ 'Electronics', 'Laptops', 'Ultrabooks', 'Books' ]
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Missing or unreachable base case -> Maximum call stack size exceeded!
function brokenRecurse(n) {
  if (n === 0) return 0; // catches 0, wait: what if n starts negative? -> infinite!
  return brokenRecurse(n - 1);
}
try {
  brokenRecurse(-1);
} catch (err) {
  console.log("Mistake 1 (Stack Overflow):", err.name, "-", err.message);
}

// 2. Forgetting `()` or `;` before an IIFE when the previous line has no semicolon
// Note: Always put `;` before `(function(){})()` if semicolons are omitted in your project!

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- IIFE: Running `async` startup logic in non-module Node scripts, or isolating legacy `var` code.
  (In modern ES Modules, top-level variables are already file-scoped!)
- Recursion: Arbitrary-depth trees, nested menus/comments, deep cloning, backtracking.
  (For simple flat loops, prefer `for` / `while` — recursion uses extra call stack memory.)
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. Why is a base case mandatory in recursion? Without it, every call adds a frame to
   the Call Stack until JS throws `RangeError: Maximum call stack size exceeded`.
2. Recursion vs Iteration: Recursion is cleaner for trees/graphs; iteration uses O(1)
   stack space and won't stack-overflow on 100,000 items.
3. Why did ES5 developers use IIFEs so much? Before `let`/`const` and ES Modules,
   IIFEs were the only way to create private scope and avoid polluting `window`.
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- IIFE = `(() => { ... })()` -> runs immediately and keeps variables private.
- Recursion needs a **base case** (stop) and a **recursive case** (shrink problem).
- Use recursion for nested trees/JSON; use loops for flat linear iteration.
- Missing base case = Stack Overflow (`RangeError`).
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Write a recursive function `deepSum(arr)` that sums numbers in a nested array
    like `[1, [2, [3, 4]], 5]`.
    Hint: Check `Array.isArray(item) ? deepSum(item) : item`. Expected: `15`.

Q2. Write an IIFE that logs `"Initialized"` and returns the current year (`new Date().getFullYear()`).
    Hint: `const year = (() => { console.log("Initialized"); return new Date().getFullYear(); })();`.
*/
