// ============================================================
// A. CONCEPT NAME: try, catch, finally, and throw
// ============================================================

/*
B. WHAT IS IT?
- `try { ... }`: Code block where an error might happen.
- `catch (err) { ... }`: Runs ONLY if an error is thrown inside `try`. Gives `err.name`,
  `err.message`, and `err.stack`.
- `finally { ... }`: ALWAYS runs afterward (whether `try` succeeded or `catch` ran).
- `throw`: Manually creates and raises an error (`throw new Error("Invalid ID")`).

C. WHY DO WE NEED IT?
Without `try/catch`, one bad `JSON.parse()` or invalid input crashes your whole
app. Throwing clear errors prevents bad data from silently continuing.

D. REAL-LIFE EXAMPLE
A safety net under a trapeze artist: `try` the stunt, `catch` handles a fall safely,
and `finally` turns off the spotlight when the act ends either way.

E. SYNTAX
try {
  if (!input) throw new Error("Input required");
  return JSON.parse(input);
} catch (err) {
  console.error(err.message);
} finally {
  // Always runs (cleanup)
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Safe JSON Parsing with `try / catch / finally`
function safeJsonParse(rawText) {
  try {
    return JSON.parse(rawText);
  } catch (err) {
    console.log("Parse failed:", err.name, "-", err.message);
    return null;
  } finally {
    console.log("Finished parse attempt");
  }
}

console.log("Valid JSON:", safeJsonParse('{"role":"dev"}'));
console.log("Invalid JSON:", safeJsonParse("{bad json}"));

// Example 2 (Real-World): Validating Input with `throw new Error(...)`
function withdrawMoney(balance, amount) {
  if (typeof amount !== "number" || amount <= 0) {
    throw new Error("Withdrawal amount must be a positive number");
  }
  if (amount > balance) {
    throw new Error("Insufficient balance");
  }
  return balance - amount;
}

try {
  console.log("New balance:", withdrawMoney(500, 800));
} catch (err) {
  console.log("Transaction declined:", err.message);
}

/*
G. STEP-BY-STEP EXECUTION
1. `safeJsonParse('{"role":"dev"}')` parses cleanly, skips `catch`, runs `finally`, returns object.
2. `safeJsonParse('{bad json}')` throws `SyntaxError`, runs `catch`, runs `finally`, returns `null`.
3. `withdrawMoney(500, 800)` hits `amount > balance`, throws `Error`, and `catch` displays message.

Expected Output:
Finished parse attempt
Valid JSON: { role: 'dev' }
Parse failed: SyntaxError - Expected property name or '}' in JSON at position 1
Finished parse attempt
Invalid JSON: null
Transaction declined: Insufficient balance
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Throwing a plain string (`throw "error"`) instead of `throw new Error("error")`
//   -> loses `err.stack` and `err.name`!
// Mistake 2: Using `try/catch` around asynchronous `setTimeout` callbacks—`try/catch`
//   only catches synchronous errors (or `await`ed promises inside `async` functions!).

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Wrap `JSON.parse`, `await fetch(...)`, file I/O, and risky external inputs.
// - Use `throw new Error(...)` when validating function inputs or preconditions.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. If `try` has `return "A"` AND `finally` has `return "B"`, which wins?
//    `finally` overrides `try` and returns `"B"` (so avoid `return` inside `finally`!).
// 2. In modern JS (ES2019+), `catch { ... }` can omit `(err)` if you don't need it.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Always throw `new Error("...")`, never raw strings.
// - `finally` runs whether `try` succeeded or threw.
// - `try/catch` catches sync errors and `await` rejections—not `setTimeout` callbacks.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. What does `function f(){ try { return 1; } finally { console.log(2); } } f();` log & return?
//    (Logs `2` first, then returns `1`!)
// 2. Why should you wrap `JSON.parse(localStorage.getItem("data"))` in `try/catch`?
