// ============================================================
// A. CONCEPT NAME: Types of Errors in JavaScript
// ============================================================

/*
B. WHAT IS IT?
Errors in JavaScript fall into 3 broad categories:
1. SyntaxError: Invalid grammar/typos (`const x = ;`). Code fails before running.
2. Runtime Errors: Valid syntax that crashes while executing:
   - `ReferenceError`: Using a variable that doesn't exist or is in TDZ.
   - `TypeError`: Wrong type operation (`null.name`, calling non-function `num()`).
   - `RangeError`: Value out of allowed range (infinite recursion, `new Array(-1)`).
   - `SyntaxError` at runtime: `JSON.parse("bad json")`.
3. Logical Errors: Code runs with NO crash, but produces the WRONG answer (`a - b` instead of `a + b`).

C. WHY DO WE NEED IT?
Recognizing the error name instantly tells you WHERE to look (missing import,
`undefined` API response, bad JSON, or infinite recursion).

D. REAL-LIFE EXAMPLE
- SyntaxError: Misspelling words so the recipe can't even be read.
- RuntimeError: Recipe says "open the fridge" (`null.open()`), and there is no fridge!
- LogicalError: Recipe runs smoothly, but you added salt instead of sugar.

E. SYNTAX
// ReferenceError -> console.log(notDefined);
// TypeError      -> undefined.map(...);
// RangeError     -> new Array(-5);
*/

// ============================================================
// F. EXAMPLES
// ============================================================

function inspectRuntimeErrors() {
  // 1. ReferenceError
  try {
    console.log(unknownVariable);
  } catch (err) {
    console.log("1.", err.name, "->", err.message);
  }

  // 2. TypeError (Most common bug in React/API apps!)
  try {
    const apiUser = null;
    console.log(apiUser.name);
  } catch (err) {
    console.log("2.", err.name, "->", err.message);
  }

  // 3. RangeError
  try {
    const arr = new Array(-1);
    console.log(arr);
  } catch (err) {
    console.log("3.", err.name, "->", err.message);
  }
}

inspectRuntimeErrors();

// Logical Error example (hardest to spot because no error is thrown!)
function calculateAverage(a, b) {
  return a + b / 2; // BUG: operator precedence! Should be (a + b) / 2
}
console.log("Logical bug result (avg of 10 & 20):", calculateAverage(10, 20)); // 20 instead of 15!

/*
G. STEP-BY-STEP EXECUTION
1. Accessing `unknownVariable` throws `ReferenceError`.
2. Reading `.name` on `null` throws `TypeError`.
3. `new Array(-1)` throws `RangeError`.
4. `calculateAverage(10, 20)` runs `10 + (20 / 2) = 20` silently—a logical bug.

Expected Output:
1. ReferenceError -> unknownVariable is not defined
2. TypeError -> Cannot read properties of null (reading 'name')
3. RangeError -> Invalid array length
Logical bug result (avg of 10 & 20): 20
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake: Ignoring `TypeError: Cannot read properties of undefined` instead of
// using optional chaining (`user?.name`) or checking API responses first.

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// Read `err.name` and the first 2 lines of `err.stack` every time a bug happens!

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. What is the difference between `ReferenceError` and `TypeError`?
//    `ReferenceError` = identifier doesn't exist / TDZ; `TypeError` = value exists
//    but isn't the expected type (e.g., `null.prop` or calling `123()`).
// 2. Which error type is hardest to detect? Logical errors (no crash—caught via tests!).

// ============================================================
// K. QUICK REVISION
// ============================================================
// - SyntaxError = invalid code; RuntimeError = crash during run; LogicalError = wrong output.
// - Most common frontend crash: `TypeError` on `undefined`/`null`.
// - Write unit tests & `console.log` assertions to catch logical errors.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. What error does `const x = 5; x();` throw? (`TypeError: x is not a function`)
// 2. What error does infinite recursion throw? (`RangeError: Maximum call stack size exceeded`)
