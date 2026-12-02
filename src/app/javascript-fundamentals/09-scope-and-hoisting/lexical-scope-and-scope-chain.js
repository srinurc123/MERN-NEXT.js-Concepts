// ============================================================
// A. CONCEPT NAME: Lexical Scope and Scope Chain
// ============================================================

/*
B. WHAT IS IT?
- Lexical Scope: A function's access to outer variables is decided by WHERE the
  function is WRITTEN in the code, NOT where it is called.
- Scope Chain: When JS looks for a variable, it checks the current scope first.
  If not found, it walks UP to the parent scope, and so on up to global scope.

C. WHY DO WE NEED IT?
Lexical scope makes code predictable: just by reading a function and its enclosing
blocks, you immediately know which outer variables it can see.

D. REAL-LIFE EXAMPLE
A child sitting inside a glass room inside an office can see out into the office
and the building lobby (parent scopes), but people in the lobby cannot see inside
the private room (outer scopes cannot access inner variables).

E. SYNTAX
function outer() {
  const secret = "123";
  function inner() {
    console.log(secret); // Looks up scope chain -> finds `secret` in outer
  }
  inner();
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Scope Chain Lookup
const level = "Global";

function parent() {
  const parentMsg = "From Parent";

  function child() {
    const childMsg = "From Child";
    // Checks child -> parent -> global
    console.log(childMsg, "|", parentMsg, "|", level);
  }

  child();
}

parent();

// Example 2 (Real-World / Interview Trap): Where Written vs Where Called
const taxRate = 0.05;

function calculatePrice(amount) {
  // Written in global scope -> its parent scope is GLOBAL, not `checkout()`!
  return amount + amount * taxRate;
}

function checkout() {
  const taxRate = 0.2; // Shadows global `taxRate` only inside `checkout`
  console.log("Total price:", calculatePrice(100));
}

checkout(); // Prints 105 (uses 0.05, NOT 0.20!)

/*
G. STEP-BY-STEP EXECUTION
1. `child()` looks for `childMsg` (found locally), `parentMsg` (found in `parent`),
   and `level` (found in global).
2. In Example 2, `checkout()` sets local `taxRate = 0.2`, then calls `calculatePrice(100)`.
3. Because `calculatePrice` was WRITTEN at the top level, its lexical parent is
   Global Scope (`taxRate = 0.05`), NOT `checkout()`. So result is `105`.

Expected Output:
From Child | From Parent | Global
Total price: 105
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake: Thinking a called function can read local variables of the caller.
// Remember: Scope looks outward where the function was DEFINED, not called!

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// Always used implicitly—especially when writing helper functions inside React
// components that read component state/props, or Express route handlers.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. JavaScript uses lexical (static) scope, NOT dynamic scope.
// 2. Scope chain goes ONE WAY: inner -> outer -> global (never outer -> inner).
// 3. Variable shadowing: an inner variable with the same name hides the outer one.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Lexical scope depends on where code is written.
// - Scope chain searches from innermost scope outward until found (or ReferenceError).
// - Outer functions cannot read inner function variables.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. If `a()` defines `let x = 1` and calls `b()` (defined outside `a`), can `b()`
//    read `x`? (Answer: No, throws ReferenceError.)
// 2. What happens if a variable isn't found anywhere in the scope chain?
//    (Answer: ReferenceError.)
