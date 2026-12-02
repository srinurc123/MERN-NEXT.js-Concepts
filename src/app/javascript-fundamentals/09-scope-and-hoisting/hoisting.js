// ============================================================
// A. CONCEPT NAME: Hoisting
// ============================================================

/*
B. WHAT IS IT?
Hoisting is JavaScript's behavior of registering variable and function
declarations in memory BEFORE running the code line by line.
- `function` declarations: Fully hoisted (can be called before their line).
- `var`: Hoisted and initialized to `undefined`.
- `let` / `const` / arrow functions: Hoisted, but NOT initialized (in TDZ).

C. WHY DO WE NEED IT?
Understanding hoisting explains why calling a `function greet() {}` above its
definition works, while calling `const greet = () => {}` above its line crashes.

D. REAL-LIFE EXAMPLE
Before reading a book (running code), JS scans the table of contents (declarations)
first so it knows what chapters (`function`s) and placeholders (`var`) exist.

E. SYNTAX
sayHi(); // Works! Function declaration is hoisted
function sayHi() { console.log("Hi"); }

console.log(score); // undefined (`var` is hoisted as undefined)
var score = 10;
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Declaration vs `var` vs Arrow Function
console.log("1. Function declaration:", add(2, 3)); // Works -> 5

function add(a, b) {
  return a + b;
}

console.log("2. var before assignment:", userRole); // undefined
var userRole = "editor";
console.log("3. var after assignment:", userRole); // "editor"

try {
  multiply(2, 3); // TypeError or ReferenceError!
} catch (err) {
  console.log("4. const arrow before line:", err.name, "-", err.message);
}
const multiply = (a, b) => a * b;

// Example 2 (Real-World): Clean Top-Down File Organization
// Developers often put the main logic at the top and helper declarations below:
function processOrder(price) {
  return applyTax(price); // Readable top-down flow thanks to hoisting
}
function applyTax(amount) {
  return +(amount * 1.18).toFixed(2);
}
console.log("Order total:", processOrder(100));

/*
G. STEP-BY-STEP EXECUTION
1. Memory Phase:
   - `add`, `processOrder`, `applyTax` are stored in full.
   - `userRole` (`var`) is created and set to `undefined`.
   - `multiply` (`const`) is reserved, left uninitialized (TDZ).
2. Execution Phase:
   - `add(2, 3)` runs and returns `5`.
   - `userRole` logs `undefined`, then gets `"editor"`.
   - Calling `multiply` before its `const` line throws `ReferenceError`.

Expected Output:
1. Function declaration: 5
2. var before assignment: undefined
3. var after assignment: editor
4. const arrow before line: ReferenceError - Cannot access 'multiply' before initialization
Order total: 118
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake: Calling `var fn = function() {}` before its line expecting function hoisting.
// Because `fn` is `var`, `fn` is `undefined` -> calling `fn()` throws `TypeError: fn is not a function`!

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Use function declarations for clean top-down helper functions.
// - Never rely on `var` hoisting—declare `const`/`let` before using them.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Are `let` and `const` hoisted? YES, they are hoisted into the TDZ (they just
//    cannot be accessed before initialization).
// 2. What error do you get calling `var fn = () => {}` early? `TypeError` (because `undefined()`).
//    What error with `const fn = () => {}`? `ReferenceError` (TDZ).

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Function declarations are hoisted with their body.
// - `var` is hoisted as `undefined`.
// - `let`, `const`, and `class` are hoisted into TDZ (`ReferenceError` if accessed early).

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. What does this output?
//    var x = 1;
//    function test() { console.log(x); var x = 2; }
//    test();
//    (Answer: `undefined`, because local `var x` shadows global `x` and is hoisted!)
// 2. Why does `fn()` throw TypeError when `var fn = function() {}` is below it?
