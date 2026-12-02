// ============================================================
// A. CONCEPT NAME: Scope & Scope Chain (Global, Function, Block, Lexical)
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
Scope decides WHERE a variable is visible and accessible in your code:
1. Global Scope: Outside all functions/blocks — accessible everywhere.
2. Function Scope: Created inside a function (`var`, `let`, `const` stay inside).
3. Block Scope (ES6): Created by `{ ... }` (`if`, `for`, `{}`). Applies to `let`/`const`,
   NOT `var`!
4. Lexical (Static) Scope: Scope is decided by WHERE a function is written in the
   source code — NOT where it is called from.
5. Scope Chain: When JS can't find a variable in the current scope, it looks outward
   parent-by-parent until Global Scope (throws `ReferenceError` if not found).
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Prevents variable name collisions across functions and modules.
- Keeps temporary variables (`i`, `temp`, `err`) safely contained inside blocks.
- Lexical scope is the foundation that makes **Closures** possible in JS & React hooks.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
One-way tinted glass rooms inside an office building:
- From inside a small meeting room (inner block), you can look OUT into the floor
  (function) and street (global).
- From the street (global), nobody can look IN to see what's inside the meeting room!
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
const globalVar = "everywhere";

function outer() {
  const fnVar = "inside outer + inner";
  if (true) {
    const blockVar = "ONLY inside this if block";
    var leakedVar = "function-scoped (leaks out of if block!)";
  }
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Block scope (`let`/`const`) vs Function scope (`var`) + Shadowing
console.log("--- Example 1 ---");
const appName = "ShopApp"; // Global

function checkScope() {
  const appName = "AdminApp"; // Shadowing: inner `appName` hides outer `appName`
  if (true) {
    let blockOnly = "hidden outside if";
    var fnScoped = "visible in whole function!";
    console.log("Inside block:", appName, "|", blockOnly);
  }
  console.log("Outside if, var leaked:", fnScoped);
}
checkScope();
console.log("Global unchanged:", appName);

// Example 2 (Practical): Lexical scope (written location wins over call location!)
console.log("\n--- Example 2: Lexical Scope ---");
const taxRate = 0.05; // Global

function printTax() {
  // Looks up `taxRate` where `printTax` was DEFINED (Global = 0.05), NOT where called!
  console.log("Lexical taxRate:", taxRate);
}

function checkout() {
  const taxRate = 0.25; // Local to checkout
  printTax();           // STILL prints 0.05, NOT 0.25!
}
checkout();

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Example 2)
// ============================================================
1. `printTax` is defined in Global Scope; its outer lexical link points to Global (`taxRate = 0.05`).
2. `checkout()` runs and creates its own local `taxRate = 0.25`.
3. `checkout()` calls `printTax()`.
4. `printTax` checks its own scope -> no `taxRate` -> follows its LEXICAL parent
   (Global) -> finds `0.05` (ignores `checkout`'s `0.25`).

Expected Output:
--- Example 1 ---
Inside block: AdminApp | hidden outside if
Outside if, var leaked: visible in whole function!
Global unchanged: ShopApp

--- Example 2: Lexical Scope ---
Lexical taxRate: 0.05
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Accessing a `let`/`const` variable outside its `{}` block
{
  const secret = 123;
}
try {
  console.log(secret);
} catch (err) {
  console.log("Mistake 1 (block scope):", err.name, "-", err.message);
}

// 2. Accidental global variable (forgetting `let`/`const` in non-strict mode)
// In strict mode / ES Modules, assigning `x = 10` without declaration throws `ReferenceError`!
// Always declare variables with `const` or `let`.

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Keep variables in the **smallest scope** possible (`const` inside `if`/`for`/functions).
- Avoid polluting Global Scope — use ES Modules (`import`/`export`) or functions.
- Avoid variable shadowing when it hurts readability (don't reuse the same name unnecessarily).
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. Lexical vs Dynamic scope: JS uses **Lexical Scope** (determined at write/compile time,
   not call time). (Only `this` behaves dynamically — except in arrow functions.)
2. `var` is NOT block-scoped (`if`/`for` blocks don't contain `var`; only functions & modules do).
3. Scope chain goes **upward only** — outer scopes can NEVER access inner variables.
4. Variable shadowing: an inner `let x` temporarily hides an outer `x` without mutating it.
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- `let`/`const` = block-scoped (`{}`); `var` = function-scoped (leaks out of `{}`).
- Scope chain searches inner -> outer -> global -> `ReferenceError`.
- JS is lexically scoped: a function's parent scope is where it was **written**, not called.
- Always declare variables with `const` (default) or `let` to avoid accidental globals.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Predict output:
    let a = 1;
    function f() { console.log(a); }
    function g() { let a = 2; f(); }
    g();
    Hint: Lexical scope! `f` was written in global scope, so it logs `1`, not `2`.

Q2. Fix this block-scope leak: `if (true) { var token = "abc"; } console.log(token);`
    Hint: Replace `var` with `const` inside the block so `token` cannot leak out.
*/
