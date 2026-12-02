// ============================================================
// A. CONCEPT NAME: Block Scope
// ============================================================

/*
B. WHAT IS IT?
A block is any code wrapped inside curly braces `{ ... }`, such as `if`, `else`,
`for`, or `while`.
- `let` and `const` are BLOCK-SCOPED: they live only inside that `{ ... }`.
- `var` is NOT block-scoped: it ignores `{ ... }` and leaks to the nearest function.

C. WHY DO WE NEED IT?
In real apps, temporary variables inside `if` checks or `for` loops should not
stay alive outside the block and accidentally overwrite other variables.

D. REAL-LIFE EXAMPLE
Think of a hotel room (`{ ... }`): `let` and `const` are room keys that only work
inside that room. `var` is a master key that leaks out into the whole hallway.

E. SYNTAX
if (true) {
  let a = 1;    // stays inside block
  const b = 2;  // stays inside block
  var c = 3;    // leaks outside block!
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): `let`/`const` vs `var` inside an `if` block
function testBlockScope() {
  if (true) {
    const role = "admin";
    let attempts = 1;
    var leaked = "I escaped the if block!";
    console.log("Inside block:", role, attempts);
  }

  console.log("Outside block (var):", leaked); // Works (dangerous!)

  try {
    console.log(role);
  } catch (err) {
    console.log("Outside block (const):", err.name, "-", err.message);
  }
}

testBlockScope();

// Example 2 (Real-World): Classic `for` Loop Bug (`var` vs `let`) with Async Callbacks
function testLoopTimers() {
  // With `var`, there is ONE shared `i` for all iterations -> prints 3, 3, 3
  for (var i = 0; i < 3; i++) {
    setTimeout(() => console.log("var loop i =", i), 10);
  }

  // With `let`, EACH iteration gets its own block-scoped `j` -> prints 0, 1, 2
  for (let j = 0; j < 3; j++) {
    setTimeout(() => console.log("let loop j =", j), 15);
  }
}

testLoopTimers();

/*
G. STEP-BY-STEP EXECUTION
1. Inside `if (true)`, `role` and `attempts` belong to the `if` block; `leaked`
   belongs to `testBlockScope`.
2. After `if` ends, `role` and `attempts` are gone -> `ReferenceError`.
3. In the `var` loop, all 3 callbacks finish after the loop ends, when `i` is `3`.
4. In the `let` loop, each iteration creates a fresh `j` (0, then 1, then 2).

Expected Output:
Inside block: admin 1
Outside block (var): I escaped the if block!
Outside block (const): ReferenceError - role is not defined
var loop i = 3 (x3)
let loop j = 0, 1, 2
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Incorrect: Using `var` inside `for` loops with `setTimeout` or event listeners.
// Correct: Always use `let` for loop counters and `const` inside blocks.

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// Always declare variables with `const` or `let` inside the smallest block where
// they are needed (`if`, `for`, `try/catch`).

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. The `for (var i = 0; i < 3; i++)` + `setTimeout` question is one of the most
//    frequently asked 1-year JS interview questions!
// 2. Does `switch` create one block for all `case`s? YES — wrap a `case` in
//    `{ ... }` if you declare the same `const` name in multiple cases.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - `let` and `const` stay inside `{ ... }` blocks.
// - `var` ignores blocks and leaks to the enclosing function/global scope.
// - `for (let i = ...)` gives each iteration its own copy of `i`.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. What will `for (var i = 0; i < 2; i++) {} console.log(i);` print? (Answer: 2)
// 2. What happens if you replace `var` with `let` above? (Answer: ReferenceError)
