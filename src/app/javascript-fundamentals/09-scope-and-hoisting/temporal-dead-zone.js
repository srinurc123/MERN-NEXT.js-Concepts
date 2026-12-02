// ============================================================
// A. CONCEPT NAME: Temporal Dead Zone (TDZ)
// ============================================================

/*
B. WHAT IS IT?
The Temporal Dead Zone (TDZ) is the period between entering a block scope (`{}`)
and the exact line where a `let`, `const`, or `class` variable is declared.
Touching the variable inside its TDZ throws a `ReferenceError`.

C. WHY DO WE NEED IT?
With `var`, reading a variable before its declaration silently returned `undefined`,
hiding bugs. TDZ forces your code to fail loudly if you use a variable too early.

D. REAL-LIFE EXAMPLE
A restaurant reserves a table with your name at 7:00 PM (block starts), but the
table isn't ready until 7:15 PM (declaration line). Trying to sit at 7:05 PM
gets you stopped at the door (`ReferenceError`).

E. SYNTAX
{
  // <-- TDZ for `token` starts here
  // console.log(token); // ReferenceError!
  const token = "abc123"; // <-- TDZ ends here
  console.log(token);     // Works!
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Accessing `let` before its declaration line
function demoTDZ() {
  // TDZ for `status` starts at the top of `demoTDZ`
  try {
    console.log(status);
  } catch (err) {
    console.log("Inside TDZ:", err.name, "-", err.message);
  }

  const status = "ready"; // TDZ ends here
  console.log("After declaration:", status);
}

demoTDZ();

// Example 2 (Real-World Trap): Inner `let` Shadowing Outer Variable in TDZ
const theme = "light";

function applyTheme() {
  // Even though global `theme` exists, local `let theme` below puts `theme`
  // in the TDZ for the top part of `applyTheme`!
  try {
    console.log("Current theme:", theme);
  } catch (err) {
    console.log("Shadowed TDZ trap:", err.name, "-", err.message);
  }

  let theme = "dark";
  console.log("Updated theme:", theme);
}

applyTheme();

/*
G. STEP-BY-STEP EXECUTION
1. Entering `demoTDZ`, JS knows `status` exists in this block, uninitialized.
2. Reading `status` before `const status = "ready"` throws `ReferenceError`.
3. In `applyTheme`, JS sees `let theme` inside the function, so `theme` inside
   `applyTheme` refers to the local one (not global `"light"`), causing a TDZ error!

Expected Output:
Inside TDZ: ReferenceError - Cannot access 'status' before initialization
After declaration: ready
Shadowed TDZ trap: ReferenceError - Cannot access 'theme' before initialization
Updated theme: dark
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake: Thinking `typeof myLet` is safe before declaration.
// For an undeclared variable, `typeof neverDeclared` returns `"undefined"`.
// For a variable in TDZ, `typeof myLet` STILL throws `ReferenceError`!

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// You don't "use" TDZ directly—just declare all `const` and `let` variables at
// the top of their block/function before using them.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. TDZ proves `let` and `const` ARE hoisted—if they weren't, Example 2 would log
//    `"light"` from global scope instead of throwing `ReferenceError`!
// 2. `class` declarations also have a TDZ (cannot instantiate before `class` line).

// ============================================================
// K. QUICK REVISION
// ============================================================
// - TDZ = from start of block until the `let`/`const`/`class` initialization line.
// - Accessing a variable in TDZ throws `ReferenceError`.
// - It catches bugs early instead of silently returning `undefined`.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. What does `{ console.log(typeof a); let a = 1; }` do? (ReferenceError!)
// 2. What about `function f(a = b, b = 2) {} f();`? (ReferenceError: `b` is in TDZ!)
