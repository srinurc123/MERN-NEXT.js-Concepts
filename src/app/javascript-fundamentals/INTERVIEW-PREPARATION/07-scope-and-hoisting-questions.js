// ============================================================
// INTERVIEW PREPARATION: 07 - Scope and Hoisting
// ============================================================

/*
Q1. What is Hoisting in JavaScript? Are `let` and `const` hoisted?
- Difficulty: Medium
- What interviewer expects: Memory creation phase + `var` (`undefined`) vs `let/const` (TDZ) vs function declarations.
- Approach: Clarify hoisting isn't physically moving lines—it's memory registration before execution -> compare all 3.
- Common Mistake: Saying "`let` and `const` are NOT hoisted." (They ARE hoisted into the TDZ!)
- Speakable Answer: "Hoisting means JS registers declarations in memory during the creation phase before running code line by line. Function declarations are hoisted completely and can be called early. `var` is hoisted and initialized to `undefined`. `let` and `const` ARE also hoisted, but remain uninitialized in the Temporal Dead Zone until their declaration line, throwing a ReferenceError if accessed early."
*/

/*
Q2. What is the Temporal Dead Zone (TDZ)?
- Difficulty: Medium
- What interviewer expects: Block start -> initialization line, `ReferenceError`, catches early-access bugs.
- Speakable Answer: "The TDZ is the time between entering a block scope and the line where a `let`, `const`, or `class` is initialized. Accessing the variable in that zone throws a `ReferenceError` instead of silently returning `undefined` like `var`."
*/

/*
Q3. Explain Lexical Scope and the Scope Chain.
- Difficulty: Medium
- What interviewer expects: Static scoping (where written, not where called) + upward lookup.
- Common Mistake: Thinking a helper function can read local variables of whichever function calls it.
- Speakable Answer: "Lexical scope means a function's outer variable access is decided by where the function is written in the source code, not where it is called. When resolving a variable, JS checks the local scope first and walks outward up the scope chain until it finds it or throws a ReferenceError."
*/
const x = "global";
function readX() { return x; }
function wrapper() { const x = "wrapper"; return readX(); }
console.log("Q3 lexical scope:", wrapper()); // "global"

/*
Q4. What is an Execution Context and the Call Stack?
- Difficulty: Medium
- What interviewer expects: Global + Function Execution Contexts, Creation/Execution phases, LIFO stack.
- Speakable Answer: "An Execution Context is the environment created for running the global script or a function call, containing its variables, scope reference, and `this`. The Call Stack tracks active Execution Contexts in Last-In, First-Out order—pushing on call and popping on return."
*/
