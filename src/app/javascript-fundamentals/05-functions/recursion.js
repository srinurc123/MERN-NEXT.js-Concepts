/*
================================================================================
A. CONCEPT NAME
================================================================================
Recursion (Base Case, Recursive Case, Call Stack & Tree Flattening)

================================================================================
B. WHAT IS IT?
================================================================================
Recursion is a programming technique where a function calls ITSELF to break a
big problem down into smaller, identical subproblems until it hits a simple
stopping condition.

Every valid recursive function has TWO essential parts:
1. Base Case: The simplest condition where the function stops calling itself
   and returns a direct answer (prevents infinite loops).
2. Recursive Case: The step where the function calls itself with a *smaller* or
   *simpler* input that moves closer to the base case.

Key term explained simply:
- Call Stack: JavaScript's internal "to-do stack" of active function calls. Each
  recursive call pushes a new frame onto the Call Stack until the base case
  returns and frames pop back off. If recursion never stops, the stack runs out
  of memory and throws a Stack Overflow (`RangeError`).

================================================================================
C. WHY DO WE NEED IT?
================================================================================
1. Problem solved:
   Flat `for` loops work great when you know how deep data is (e.g., 1 array or
   2 nested loops). But real-world data like folder trees, nested comments,
   organization charts, and JSON configs can be nested 2, 10, or 50 levels
   deep—and you don't know the depth ahead of time! Recursion handles arbitrary
   depth cleanly.

2. Real project usage:
   - Next.js / Build tools: Scanning nested `src/app/` folders to discover all
     `page.js` route files.
   - React UI: Recursive `<CommentThread />` or `<SidebarFolder />` components
     rendering nested replies or menus.
   - Utilities: Deep cloning (`deepClone`), deep object equality, flattening
     nested categories/trees, and DOM traversal.

================================================================================
D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
================================================================================
Imagine opening a Russian Matryoshka (nesting) doll to find a tiny golden coin
at the center:
- Open the doll -> Is it the smallest doll (Base Case)?
  - If YES: grab the coin and stop!
  - If NO (Recursive Case): take out the smaller doll inside and repeat the
    exact same "open doll" step.
- Once you find the coin, you close each doll back up in reverse order—just
  like the Call Stack unwinding after hitting the base case!

================================================================================
E. SYNTAX
================================================================================
function recursiveFn(input) {
  // 1. Base Case (STOP condition)
  if (isSimplestCase(input)) {
    return baseAnswer;
  }

  // 2. Recursive Case (move closer to base case & return the combined result)
  const smallerInput = shrink(input);
  return combine(input, recursiveFn(smallerInput));
}
*/

// ============================================================================
// F. EXAMPLES
// ============================================================================

// ----------------------------------------------------------------------------
// Example 1: Beginner-Friendly — Factorial (`n!`)
// ----------------------------------------------------------------------------
function runSimpleRecursionExample() {
  console.log("=== Example 1: Factorial Using Recursion ===");

  // 5! = 5 * 4 * 3 * 2 * 1 = 120
  // 0! = 1, 1! = 1
  function factorial(n) {
    if (n < 0) {
      throw new Error("Factorial is not defined for negative numbers");
    }

    // Base Case: stop recursing when n is 0 or 1
    if (n <= 1) {
      return 1;
    }

    // Recursive Case: multiply n by factorial of (n - 1)
    return n * factorial(n - 1);
  }

  console.log("factorial(0):", factorial(0));
  console.log("factorial(1):", factorial(1));
  console.log("factorial(5):", factorial(5));
  console.log("");
}

// ----------------------------------------------------------------------------
// Example 2: Practical Real-World — Flattening a Nested Folder / Route Tree
// ----------------------------------------------------------------------------
function runPracticalTreeFlatteningExample() {
  console.log("=== Example 2: Flattening a Nested Folder Tree ===");

  // Simulated Next.js project folder tree of arbitrary nesting depth
  const projectTree = {
    name: "src",
    type: "folder",
    children: [
      { name: "index.js", type: "file" },
      {
        name: "app",
        type: "folder",
        children: [
          { name: "layout.js", type: "file" },
          {
            name: "dashboard",
            type: "folder",
            children: [
              { name: "page.js", type: "file" },
              {
                name: "settings",
                type: "folder",
                children: [{ name: "page.js", type: "file" }],
              },
            ],
          },
        ],
      },
      {
        name: "utils",
        type: "folder",
        children: [{ name: "formatDate.js", type: "file" }],
      },
    ],
  };

  // Pure recursive function: collects all full file paths without mutating input
  function collectFilePaths(node, parentPath = "") {
    const currentPath = parentPath ? `${parentPath}/${node.name}` : node.name;

    // Base Case: leaf file node (no children to descend into)
    if (node.type === "file") {
      return [currentPath];
    }

    // Recursive Case: folder node -> flatten results from every child
    const children = node.children || [];
    return children.flatMap((child) => collectFilePaths(child, currentPath));
  }

  const allFiles = collectFilePaths(projectTree);
  console.log("Flattened file paths:");
  allFiles.forEach((filePath) => console.log(" -", filePath));
  console.log("");
}

/*
================================================================================
G. STEP-BY-STEP EXECUTION
================================================================================
1. Tracing `factorial(4)` on the Call Stack:
   - Push `factorial(4)` -> needs `4 * factorial(3)` (waits)
   - Push `factorial(3)` -> needs `3 * factorial(2)` (waits)
   - Push `factorial(2)` -> needs `2 * factorial(1)` (waits)
   - Push `factorial(1)` -> hits Base Case `n <= 1` -> returns `1`!
   Now the Call Stack unwinds from top to bottom:
   - `factorial(2)` receives `1` -> returns `2 * 1 = 2`
   - `factorial(3)` receives `2` -> returns `3 * 2 = 6`
   - `factorial(4)` receives `6` -> returns `4 * 6 = 24`

2. Tracing `collectFilePaths(projectTree)`:
   - Starts at `"src"` (folder) -> maps over 3 children: `"index.js"`, `"app"`,
     and `"utils"`.
   - `"index.js"` hits Base Case (`type === "file"`) -> returns `["src/index.js"]`.
   - `"app"` descends into `"layout.js"` (Base Case) and `"dashboard"`, which
     descends into `"page.js"` and `"settings/page.js"`.
   - `.flatMap()` automatically merges the nested arrays into one flat array of
     5 file path strings.

3. `runCommonMistakes()` runs:
   - Demonstrates infinite recursion hitting V8's Call Stack limit
     (`RangeError: Maximum call stack size exceeded`), caught safely.
   - Demonstrates forgetting `return` on the recursive call (`undefined`) vs
     proper `return` (`120`).

Expected Output when running `node recursion.js`:
=== Example 1: Factorial Using Recursion ===
factorial(0): 1
factorial(1): 1
factorial(5): 120

=== Example 2: Flattening a Nested Folder Tree ===
Flattened file paths:
 - src/index.js
 - src/app/layout.js
 - src/app/dashboard/page.js
 - src/app/dashboard/settings/page.js
 - src/utils/formatDate.js

=== Common Mistakes ===
Error: RangeError - Maximum call stack size exceeded
Forgot `return` in recursive call: undefined
Fixed `return` in recursive call: 120
*/

// ============================================================================
// H. COMMON MISTAKES
// ============================================================================
function runCommonMistakes() {
  console.log("=== Common Mistakes ===");

  // MISTAKE 1: Missing (or unreachable) base case -> Stack Overflow!
  // Every call adds a new stack frame until JS runs out of call stack space
  // (~10,000+ frames depending on engine and frame size).
  function infiniteCountUp(n) {
    // No base case to stop!
    return infiniteCountUp(n + 1);
  }

  try {
    infiniteCountUp(1);
  } catch (err) {
    console.log("Error:", err.name, "-", err.message);
  }

  // MISTAKE 2: Forgetting the `return` keyword before the recursive call
  function brokenFactorial(n) {
    if (n <= 1) return 1;
    n * brokenFactorial(n - 1); // Missing `return` -> returns `undefined`!
  }
  console.log("Forgot `return` in recursive call:", brokenFactorial(5));

  // CORRECT 2: Always `return` the recursive step
  function fixedFactorial(n) {
    if (n <= 1) return 1;
    return n * fixedFactorial(n - 1);
  }
  console.log("Fixed `return` in recursive call:", fixedFactorial(5));
}

/*
================================================================================
I. WHEN SHOULD I USE IT?
================================================================================
Use Recursion when:
- Working with tree or graph structures of unknown depth (nested folders, DOM
  trees, comment threads, org charts, JSON schemas).
- Implementing divide-and-conquer algorithms (merge sort, quick sort, binary
  search) where recursive code is dramatically clearer.

Avoid Recursion (prefer a `for`/`while` loop) when:
- A simple flat array or fixed number of steps can be looped iteratively.
- Depth could exceed ~10,000 levels (e.g., processing a linked list with 100,000
  nodes); use an explicit `while` loop with a manual stack/queue array to avoid
  `RangeError: Maximum call stack size exceeded`.

================================================================================
J. IMPORTANT INTERVIEW POINTS
================================================================================
1. Base case + progress toward base case: Every recursive function MUST have at
   least one base case AND every recursive call must move closer to it.
2. Call Stack & Space Complexity: Even without creating arrays, a recursive
   function of depth `d` uses `O(d)` stack memory!
3. Tail Call Optimization (TCO): ES6 specified proper tail calls, but V8 (Node
   and Chrome) does NOT enable TCO by default—so deep recursion in JS can still
   overflow the stack.
4. Overlapping subproblems & Memoization: Naive recursive `fib(n)` takes `O(2^n)`
   exponential time; adding a memo cache reduces it to `O(n)`.
5. Iterative conversion: Any recursion can be rewritten using a `while` loop
   and an explicit array stack (`stack.push(...)`, `stack.pop()`).

================================================================================
K. QUICK REVISION
================================================================================
- Recursion = a function calling itself on smaller subproblems.
- Always define a Base Case (when to stop) and a Recursive Case (how to shrink).
- Missing or unreachable base cases cause `RangeError: Maximum call stack size exceeded`.
- Always `return` the recursive call's result when computing a value.
- Ideal for arbitrarily nested trees, JSON objects, and divide-and-conquer logic.

================================================================================
L. PRACTICE QUESTIONS
================================================================================
1. Exercise 1 (Easy):
   Write a recursive function `sumNestedArray(arr)` that sums all numbers in an
   arbitrarily nested array like `[1, [2, [3, 4]], 5]`.
   Hint: Base case: if `Array.isArray(item)` is false, add the number; otherwise
   recurse on `item`.
   Expected output: `sumNestedArray([1, [2, [3, 4]], 5])` -> `15`.

2. Exercise 2 (Interview):
   Write `deepClone(value)` using recursion that handles primitives, arrays, and
   plain objects without sharing nested references.
   Hint: Base case: if `value === null || typeof value !== "object"`, return `value`.
*/

// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
runSimpleRecursionExample();
runPracticalTreeFlatteningExample();
runCommonMistakes();
