// ============================================================
// A. CONCEPT NAME: Execution Context and Call Stack
// ============================================================

/*
B. WHAT IS IT?
- Execution Context: The environment JavaScript creates whenever it runs a script
  (Global Execution Context) or calls a function (Function Execution Context).
  It holds variables, `this`, and the reference to outer scope.
- Call Stack: A LIFO (Last-In, First-Out) stack that tracks which function is
  currently running. Calling a function pushes it onto the stack; returning pops it off.

C. WHY DO WE NEED IT?
Because JavaScript is single-threaded (one call stack), understanding the Call Stack
helps you read error stack traces, trace recursion, and understand the Event Loop.

D. REAL-LIFE EXAMPLE
Think of a stack of plates in a cafeteria:
You place Plate 1 (main script), then Plate 2 (`login()`), then Plate 3 (`validate()`).
You must finish and remove Plate 3 first, then Plate 2, then Plate 1.

E. SYNTAX
function first() { second(); }
function second() { console.log("Done"); }
first();
// Call Stack order: [Global] -> [Global, first] -> [Global, first, second] -> pops back
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Watching the Call Stack Push and Pop
function stepThree() {
  console.log("3. Inside stepThree (top of stack)");
}

function stepTwo() {
  console.log("2. Inside stepTwo -> calling stepThree");
  stepThree();
  console.log("4. Back in stepTwo");
}

function stepOne() {
  console.log("1. Inside stepOne -> calling stepTwo");
  stepTwo();
  console.log("5. Back in stepOne");
}

stepOne();

// Example 2 (Real-World): Reading a Stack Trace & Catching Stack Overflow
function validateInput(val) {
  if (!val) {
    throw new Error("Input missing");
  }
}

function submitForm() {
  validateInput("");
}

try {
  submitForm();
} catch (err) {
  // Stack trace shows exact Call Stack: validateInput -> submitForm -> top-level
  const topFrames = err.stack.split("\n").slice(0, 3).join("\n");
  console.log("\nStack trace preview:\n" + topFrames);
}

/*
G. STEP-BY-STEP EXECUTION
1. Global Execution Context (GEC) sits at the bottom of the Call Stack.
2. `stepOne()` pushes onto stack -> calls `stepTwo()` -> pushes -> calls `stepThree()`.
3. `stepThree()` finishes and pops off; control resumes inside `stepTwo()`.
4. `stepTwo()` pops -> `stepOne()` pops -> back to Global.
5. In Example 2, `Error.stack` prints the stack frames from top to bottom.

Expected Output:
1. Inside stepOne -> calling stepTwo
2. Inside stepTwo -> calling stepThree
3. Inside stepThree (top of stack)
4. Back in stepTwo
5. Back in stepOne
Stack trace preview: Error: Input missing at validateInput ... at submitForm ...
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake: Infinite recursion without a base case fills the Call Stack and throws
// `RangeError: Maximum call stack size exceeded` (Stack Overflow).

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// Every time you debug a bug in Chrome DevTools / VS Code or read an error stack
// trace in Node.js logs.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. JS has ONE Call Stack (single-threaded) — only one line runs at a time.
// 2. Every Execution Context has 2 phases: Creation Phase (hoisting) and Execution Phase.
// 3. Asynchronous callbacks (`setTimeout`, Promises) wait until the Call Stack is empty.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Call Stack = LIFO tracker of running functions.
// - Each function call creates a new Function Execution Context and pops on `return`.
// - Infinite recursion causes Stack Overflow (`RangeError`).

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. If `a()` calls `b()` and `b()` calls `c()`, what is at the bottom and top of
//    the Call Stack when `c()` is running? (Bottom: Global, Top: `c`)
// 2. Why does a synchronous `while(true){}` freeze the browser tab?
//    (Because it blocks the single Call Stack forever.)
