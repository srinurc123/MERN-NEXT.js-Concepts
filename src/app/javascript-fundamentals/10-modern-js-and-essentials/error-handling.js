// ============================================================
// A. CONCEPT NAME: Error Handling (try, catch, finally, Custom Errors)
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
Error handling lets your program catch runtime failures gracefully instead of crashing:
- `try`: Code that might throw an error.
- `catch (err)`: Runs ONLY if `try` throws; receives the `Error` object (`err.name`, `err.message`, `err.stack`).
- `finally`: Runs ALWAYS (whether `try` succeeded OR failed — even if `try`/`catch` has `return`!).
- `throw new Error("...")`: Manually raises an error when invalid state occurs.
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Prevents bad JSON (`JSON.parse`), network outages, or invalid user input from crashing
  a Node.js server or showing a blank white screen in React.
- Custom Error classes (`ValidationError`, `NotFoundError`) let Express/Next.js error
  handlers map errors cleanly to HTTP 400 vs 404 vs 500 status codes.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
- `try` = Performing a trapeze stunt.
- `catch` = Safety net underneath that catches you if you slip.
- `finally` = Turning off the stage lights at the end — happens whether the stunt
  succeeded OR you fell into the net!
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
try {
  riskyOperation();
} catch (err) {
  console.error(err.name, err.message);
} finally {
  cleanup(); // always runs
}

class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Safe JSON.parse + `finally` execution
function parseJsonSafely(raw) {
  try {
    return { ok: true, data: JSON.parse(raw) };
  } catch (err) {
    return { ok: false, error: `${err.name}: ${err.message}` };
  } finally {
    // Runs even though BOTH `try` and `catch` contain `return`!
    console.log("  [finally] parse attempt finished");
  }
}

console.log("--- Example 1 ---");
console.log("Valid JSON:", parseJsonSafely('{"id": 1}'));
console.log("Invalid JSON:", parseJsonSafely("{bad json}"));

// Example 2 (Practical): Custom Error class + Error type discrimination
class ValidationError extends Error {
  constructor(field, message) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}

function registerUser(email) {
  if (!email || !email.includes("@")) {
    throw new ValidationError("email", "Valid email is required");
  }
  return { registered: email };
}

console.log("\n--- Example 2 ---");
try {
  registerUser("not-an-email");
} catch (err) {
  if (err instanceof ValidationError) {
    console.log(`400 Bad Request (${err.field}): ${err.message}`);
  } else {
    throw err; // rethrow unexpected bugs!
  }
}

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (parseJsonSafely("{bad json}"))
// ============================================================
1. Enters `try` -> calls `JSON.parse("{bad json}")` -> throws `SyntaxError`.
2. Immediately jumps to `catch (err)`.
3. Prepares return value `{ ok: false, error: "SyntaxError: ..." }`.
4. Before returning, `finally` executes -> logs `"[finally] parse attempt finished"`.
5. Returns the error object cleanly without crashing Node.

Expected Output:
--- Example 1 ---
  [finally] parse attempt finished
Valid JSON: { ok: true, data: { id: 1 } }
  [finally] parse attempt finished
Invalid JSON: { ok: false, error: "SyntaxError: Expected property name or '}' in JSON at position 1" }

--- Example 2 ---
400 Bad Request (email): Valid email is required
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Synchronous `try/catch` does NOT catch errors inside `setTimeout` or un-awaited Promises!
//    Inside `async` functions, you MUST `await` the promise inside `try`!
// 2. Throwing raw strings (`throw "oops"`) loses the stack trace — ALWAYS `throw new Error("oops")`.
// 3. Swallowing errors silently (`catch (e) {}`) hides production bugs — always log or handle!

// 4. `return` inside `finally` OVERWRITES any return/throw from `try` or `catch`!
function finallyOverwriteDemo() {
  try { return "from try"; }
  finally { /* avoid putting `return` here — it overrides "from try"! */ }
}
console.log("Mistake 4 (no return in finally):", finallyOverwriteDemo());

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Wrap external/untrusted I/O (`JSON.parse`, `await fetch`, DB/file calls) in `try/catch`.
- Use `finally` to release resources (close DB connections, clear `isLoading` state).
- Don't wrap everything in `try/catch` for normal `if` validation — reserve `throw` for real errors.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. Does `finally` run if `try` or `catch` executes `return`? **YES!** Always before the function exits.
2. Why doesn't `try { setTimeout(() => { throw new Error(); }, 0); } catch (e) {}` catch the error?
   Because `try/catch` finishes synchronously BEFORE the timer callback runs later on the Event Loop!
3. Best practice in `catch`: check `err instanceof CustomError` and **rethrow** unknown errors (`throw err`)
   rather than swallowing real bugs.
4. `throw new Error("msg", { cause: originalErr })` (ES2022) preserves original root-cause errors when wrapping.
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- Always throw `new Error(...)` (not plain strings) to keep stack traces.
- `finally` ALWAYS runs — great for cleanup/loading flags (never `return` inside `finally`).
- `try/catch` only catches async errors if you `await` the Promise inside `try`.
- Use `class MyError extends Error` + `instanceof` for clean API error handling.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Predict what `function f() { try { return 1; } catch { return 2; } finally { return 3; } }` returns!
    Hint: `finally`'s `return` overrides `try`'s `return`! Answer: `3`.

Q2. Create `AuthError extends Error` with `this.status = 401` and test catching it with `instanceof`.
    Hint: Remember `super(message)` inside the constructor.
*/
