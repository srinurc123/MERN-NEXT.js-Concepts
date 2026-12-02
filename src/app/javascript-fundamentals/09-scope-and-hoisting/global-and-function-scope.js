// ============================================================
// A. CONCEPT NAME: Global Scope and Function Scope
// ============================================================

/*
B. WHAT IS IT?
Scope means "where a variable is visible and can be used."
- Global Scope: Variables declared outside any function or block `{}`. They can
  be accessed from anywhere in the file.
- Function Scope: Variables declared inside a function (`var`, `let`, or `const`)
  exist ONLY inside that function and cannot be accessed from outside.

C. WHY DO WE NEED IT?
Without function scope, every variable in your app would share one giant space
and overwrite each other (`count`, `user`, `data`). Function scope keeps variables
local and private to each function.

D. REAL-LIFE EXAMPLE
- Global Scope = A shared office whiteboard in the lobby. Anyone can read or
  accidentally erase it.
- Function Scope = Your personal notebook at your desk. Only you (code inside
  that function) can read or write in it.

E. SYNTAX
const globalVar = "Visible everywhere";

function myTask() {
  const localVar = "Visible only inside myTask";
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Global vs Function Scope
const appName = "TaskTracker"; // Global scope

function showWelcome() {
  const greeting = "Welcome to"; // Function scope
  console.log(`${greeting} ${appName}`); // Can read both local & global
}

showWelcome();

try {
  console.log(greeting); // Not visible outside showWelcome
} catch (err) {
  console.log("Outside function:", err.name, "-", err.message);
}

// Example 2 (Real-World): Avoiding Global Pollution in API Handlers
const DEFAULT_LIMIT = 20; // Safe global config constant

function fetchOrdersPage(page) {
  // Local variables stay isolated even if another function also uses `offset`
  const offset = (page - 1) * DEFAULT_LIMIT;
  return { page, limit: DEFAULT_LIMIT, offset };
}

function fetchUsersPage(page) {
  const offset = (page - 1) * 10; // Same variable name, zero conflict!
  return { page, limit: 10, offset };
}

console.log("Orders:", fetchOrdersPage(2));
console.log("Users:", fetchUsersPage(2));

/*
G. STEP-BY-STEP EXECUTION
1. `appName` is stored in Global Scope.
2. `showWelcome()` creates its own Function Scope with `greeting`.
3. Inside `showWelcome()`, JS finds `greeting` locally and `appName` globally.
4. Once `showWelcome()` finishes, `greeting` is destroyed. Reading it outside
   throws `ReferenceError: greeting is not defined`.
5. `fetchOrdersPage` and `fetchUsersPage` each have their own `offset` variable.

Expected Output:
Welcome to TaskTracker
Outside function: ReferenceError - greeting is not defined
Orders: { page: 2, limit: 20, offset: 20 }
Users: { page: 2, limit: 10, offset: 10 }
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake: Forgetting `let`/`const` in non-strict mode creates an accidental global!
// Incorrect (in sloppy mode): function bad() { leaked = 10; }
// Correct: Always use `const` or `let` (and `"use strict"` or ES modules).

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Keep almost all variables inside functions or blocks.
// - Only put true read-only constants (like `API_BASE_URL`) at module/top level.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. In browsers, `var` at top level attaches to `window` (e.g. `window.x`),
//    while `let` and `const` do NOT.
// 2. `globalThis` works in both Browser (`window`) and Node.js (`global`).
// 3. ES Modules give every file its own module scope instead of true global scope.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Global scope = accessible everywhere; avoid mutable globals.
// - Function scope = `var`, `let`, `const` inside a function stay inside it.
// - Same variable name in two different functions never collides.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. What does this log?
//    let x = 10;
//    function test() { let x = 20; console.log(x); }
//    test(); console.log(x);
//    (Hint: Inner `x` shadows outer `x` only inside `test`.)
// 2. Why is `var a = 1` at browser global level risky?
//    (Hint: It attaches to `window.a` and can overwrite built-ins or other scripts.)
