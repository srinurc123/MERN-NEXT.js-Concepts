// ============================================================
// A. CONCEPT NAME: Function Declarations vs Function Expressions
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
Functions are reusable blocks of code. In JavaScript, they are "first-class
citizens" — meaning you can store them in variables, pass them as arguments,
and return them from other functions.

1. Function Declaration: `function greet() {}` — named, hoisted completely
   (can be called BEFORE its line in the file).
2. Function Expression: `const greet = function() {}` — stored in a variable,
   NOT hoisted as a ready function (follows `const`/`let` TDZ or `var` undefined rules).
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Organize repeated logic into clean, testable units.
- Declarations are great for top-level helper utilities readable anywhere in a file.
- Expressions are great for callbacks, conditional assignment, and keeping functions
  scoped inside `const` so they can't be accidentally reassigned.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
- Function Declaration = A recipe pinned on the kitchen wall before you start
  cooking — you can read it anytime, even before reaching that page in your notes.
- Function Expression = Writing a recipe into a sticky note (`const cook = ...`)
  during prep — you can only use it AFTER you write that sticky note.
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
// 1. Function Declaration
function add(a, b) {
  return a + b;
}

// 2. Anonymous Function Expression
const multiply = function (a, b) {
  return a * b;
};

// 3. Named Function Expression (helpful name in stack traces / recursion)
const factorial = function calc(n) {
  return n <= 1 ? 1 : n * calc(n - 1);
};
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Hoisting difference between declaration and expression
console.log("--- Example 1 ---");
console.log("Calling declaration before definition:", sayHi("Asha")); // works!

function sayHi(name) {
  return `Hi, ${name}!`;
}

// Function expression must be defined BEFORE calling it:
const sayBye = function (name) {
  return `Bye, ${name}!`;
};
console.log("Calling expression after definition:", sayBye("Asha"));

// Example 2 (Practical): Conditional function expression + Named expression recursion
console.log("\n--- Example 2 ---");
const isProd = true;
const logEvent = isProd
  ? function (msg) { return `[PROD] ${msg}`; }
  : function (msg) { return `[DEV] ${msg}`; };

console.log(logEvent("User signed in"));

// Named function expression: `fact` is only visible INSIDE itself (great for recursion)
const getFactorial = function fact(n) {
  if (n <= 1) return 1;
  return n * fact(n - 1);
};
console.log("Factorial(5):", getFactorial(5)); // 120

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Example 1)
// ============================================================
1. Creation phase: JS hoists `function sayHi` completely into memory before line 1 runs.
   `sayBye` is in the Temporal Dead Zone (TDZ) until its `const` line executes.
2. Execution phase:
   - `sayHi("Asha")` succeeds immediately -> `"Hi, Asha!"`.
   - `const sayBye = function...` initializes `sayBye`.
   - `sayBye("Asha")` runs -> `"Bye, Asha!"`.

Expected Output:
--- Example 1 ---
Calling declaration before definition: Hi, Asha!
Calling expression after definition: Bye, Asha!

--- Example 2 ---
[PROD] User signed in
Factorial(5): 120
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Calling a function expression before initialization
try {
  notReadyYet();
} catch (err) {
  console.log("Mistake 1 (expression before init):", err.name, "-", err.message);
}
const notReadyYet = function () { return "hi"; };

// 2. Forgetting `return` inside a function (returns `undefined` silently)
function sumBroken(a, b) {
  a + b; // missing `return`!
}
console.log("Mistake 2 (missing return):", sumBroken(2, 3)); // undefined

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Declaration: Top-level functions, React components (`export default function Page()`),
  and mutually recursive functions.
- Expression (`const fn = ...`): Callbacks, conditional functions, or when you want
  to enforce "define before use" and prevent accidental overwriting (`const`).
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. Declarations are hoisted with their body; `const`/`let` expressions hit TDZ (`ReferenceError`),
   while `var` expressions are hoisted as `undefined` (`TypeError: fn is not a function`).
2. Functions are first-class values: they can have properties (`fn.tag = "v1"`), be stored
   in arrays/objects, passed as arguments, and returned from functions.
3. Named function expressions (`const f = function myFn() {}`) keep `myFn` scoped ONLY
   inside the function body (cleaner stack traces + safe self-recursion).
4. A function without a `return` statement (or bare `return;`) returns `undefined`.
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- Function declaration = `function name() {}` -> fully hoisted.
- Function expression = `const name = function() {}` -> NOT hoisted as callable.
- Every JS function without an explicit `return value` returns `undefined`.
- Prefer `const` for function expressions to prevent accidental reassignment.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Predict the error type if you call `run()` before `var run = function () {};`.
    Hint: `var run` is hoisted as `undefined`, and calling `undefined()` throws `TypeError`.

Q2. Write a named function expression `countdown` that returns an array `[3, 2, 1]`
    recursively without referencing the outer `const` variable name.
    Hint: `const countdown = function step(n) { ... step(n - 1) ... };`.
*/
