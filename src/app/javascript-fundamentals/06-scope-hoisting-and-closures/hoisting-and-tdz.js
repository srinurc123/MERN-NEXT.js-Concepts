// ============================================================
// A. CONCEPT NAME: Hoisting and Temporal Dead Zone (TDZ)
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
Before running a single line of code, the JS engine scans the scope (Creation Phase)
and registers declarations in memory — this behavior is called **Hoisting**:
1. `function fn() {}`: Hoisted COMPLETELY (name + body) -> callable before its line.
2. `var x`: Hoisted and initialized to `undefined` -> reading before its line gives `undefined`.
3. `let` / `const` / `class`: Hoisted into memory, BUT **uninitialized** until execution
   reaches their declaration line! The gap before initialization is the **TDZ**
   (Temporal Dead Zone) — accessing them there throws `ReferenceError`.
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Explains why helper functions at the bottom of a file can be called at the top.
- Understanding TDZ explains why `let`/`const` catch bugs early (`ReferenceError`)
  instead of failing silently with `undefined` like `var`.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
Hotel room reservations:
- `var` room: The desk puts your name on the board AND leaves the room empty
  (`undefined`) — if you walk in early, you find an empty unready room.
- `let`/`const` room: Your name is on the reservation list (hoisted), but the
  door stays LOCKED (TDZ) until check-in time (the declaration line). Trying to
  enter early triggers an alarm (`ReferenceError`)!
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
// 1. Function declaration -> works before line
greet();
function greet() {}

// 2. var -> `undefined` before line
console.log(a); // undefined
var a = 5;

// 3. let / const -> ReferenceError in TDZ before line
// console.log(b); // TDZ! ReferenceError
let b = 10;
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): `var` vs `let`/`const` vs `function` hoisting
console.log("--- Example 1 ---");
console.log("Function hoisted:", add(2, 3)); // 5
console.log("var hoisted as:", legacyCount); // undefined

var legacyCount = 10;
function add(x, y) { return x + y; }

try {
  console.log(modernCount); // inside TDZ!
} catch (err) {
  console.log("let in TDZ:", err.name, "-", err.message);
}
let modernCount = 20;

// Example 2 (Practical): TDZ shadowing trap inside a function!
console.log("\n--- Example 2: TDZ Shadowing Trap ---");
const mode = "dark";

function renderTheme() {
  try {
    // Even though `mode` exists globally, the local `let mode` below is hoisted
    // to the top of `renderTheme`, putting `mode` in TDZ here!
    console.log(mode);
  } catch (err) {
    console.log("TDZ caught even with outer variable:", err.message);
  }
  let mode = "light";
  return mode;
}
console.log("Returned theme:", renderTheme());

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Example 2: renderTheme)
// ============================================================
1. JS enters `renderTheme()` -> Creation Phase sees `let mode = "light"` inside it.
2. It registers a local `mode` binding (uninitialized -> TDZ starts at `{`).
3. Line `console.log(mode)` checks local scope -> finds local `mode` (in TDZ!) ->
   does NOT fall back to global `"dark"`, throws `ReferenceError` immediately!
4. Line `let mode = "light"` initializes `mode` -> TDZ ends -> returns `"light"`.

Expected Output:
--- Example 1 ---
Function hoisted: 5
var hoisted as: undefined
let in TDZ: ReferenceError - Cannot access 'modernCount' before initialization

--- Example 2: TDZ Shadowing Trap ---
TDZ caught even with outer variable: Cannot access 'mode' before initialization
Returned theme: light
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Calling a `var` function expression before assignment
try {
  loadData(); // `loadData` is `undefined`, NOT a function!
} catch (err) {
  console.log("Mistake 1 (var fn expression):", err.name, "-", err.message);
}
var loadData = () => "loaded";

// 2. Assuming `typeof x` is safe in TDZ (`typeof` only avoids error for UNDECLARED vars!)
try {
  console.log(typeof tdzVar);
  const tdzVar = 1;
} catch (err) {
  console.log("Mistake 2 (typeof in TDZ):", err.name); // ReferenceError!
}

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Declare all `const`/`let` variables at the **top** of their scope before using them.
- Never rely on `var` hoisting — always use `const` or `let`.
- Placing helper `function` declarations below the main exported function is fine and keeps files clean.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. "Are `let` and `const` hoisted?" -> **YES!** They are hoisted in the Creation Phase,
   just left uninitialized in the TDZ (proved by Example 2 shadowing!).
2. Difference between `ReferenceError: x is not defined` (undeclared) vs
   `ReferenceError: Cannot access 'x' before initialization` (declared in TDZ).
3. `class` declarations are ALSO hoisted into the TDZ (cannot `new User()` before `class User {}`).
4. Only the declaration is hoisted, NEVER the `= value` assignment (`var x = 5` hoists `var x`, not `= 5`).
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- `function f() {}` -> hoisted with body (works before declaration).
- `var` -> hoisted as `undefined`.
- `let` / `const` / `class` -> hoisted into **TDZ** (`ReferenceError` before their line).
- Always declare variables before using them; avoid `var`.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Predict output:
    var x = 1;
    function test() { console.log(x); var x = 2; }
    test();
    Hint: Local `var x` is hoisted as `undefined` inside `test`, shadowing global `1`. Output: `undefined`.

Q2. Same snippet, but replace `var x = 2` with `let x = 2`. What happens?
    Hint: Local `let x` puts `x` in TDZ from top of `test()`. Output: `ReferenceError`.
*/
