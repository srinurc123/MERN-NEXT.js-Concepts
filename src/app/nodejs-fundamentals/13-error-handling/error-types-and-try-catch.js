// ============================================================
// 1. CONCEPT NAME: Error Types, `try/catch/finally`, `throw`, and Custom Errors
// ============================================================

/*
2. WHAT IS IT?
Node.js programs encounter 3 categories of errors:
1. **Syntax Errors**: Broken JS grammar (`const x = ;`) or invalid `JSON.parse("{")`.
2. **Runtime Errors**: Crashes while running (`ReferenceError`, `TypeError`, `ENOENT`).
3. **Logical Errors**: Runs with NO crash, but produces wrong answers (e.g. `a - b` vs `a + b`).

Tools to handle them: `try`, `catch`, `finally`, `throw new Error(...)`, and
Custom Error subclasses (`class AppError extends Error`).

3. WHY DO WE NEED IT?
Structured error handling lets servers return clear HTTP 400/404 statuses instead
of crashing on invalid input.

4. WHAT PROBLEM DOES IT SOLVE?
Distinguishes expected operational errors (bad input, missing file) from real bugs.

5. SIMPLE REAL-LIFE ANALOGY
A hospital triage desk: tagging problems as `ValidationError` (400) or
`NotFoundError` (404) so each gets the right response instead of shutting the hospital down!

6. BASIC SYNTAX
class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
  }
}
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1 (Simple): `try / catch / finally` with `JSON.parse`
function parseJsonSafe(raw) {
  try {
    return JSON.parse(raw);
  } catch (err) {
    console.log("1. Caught", err.name + ":", err.message);
    return null;
  } finally {
    console.log("2. Parse cleanup done");
  }
}
parseJsonSafe("{bad}");

// Example 2 (Real Node.js Usage): Custom Error Subclass with `throw` & `instanceof`
class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
    this.statusCode = 400;
  }
}

function createTask(title) {
  if (typeof title !== "string" || title.trim().length < 3) {
    throw new ValidationError("Title must be at least 3 characters", "title");
  }
  return { id: 1, title: title.trim() };
}

try {
  createTask("Hi");
} catch (err) {
  if (err instanceof ValidationError) {
    console.log(`3. HTTP ${err.statusCode} (${err.field}): ${err.message}`);
  } else {
    throw err;
  }
}

/*
8. LINE-BY-LINE EXPLANATION
- `parseJsonSafe` catches `SyntaxError` from `JSON.parse`, returns `null`, and runs `finally`.
- `ValidationError` extends `Error`, calls `super(message)` for stack trace, and
  attaches `statusCode` and `field` metadata.

9. EXPECTED OUTPUT
1. Caught SyntaxError: Expected property name or '}' in JSON at position 1
2. Parse cleanup done
3. HTTP 400 (title): Title must be at least 3 characters

10. HOW NODE.JS EXECUTES THIS
`throw` unwinds the current Call Stack until the nearest enclosing `try/catch` catches it.

11. COMMON MISTAKES
- Mistake 1: Throwing plain strings (`throw "bad input"`) instead of `new Error(...)`
  (loses stack traces and `err.message`!).
- Mistake 2: Leaving empty `catch (err) {}` blocks—swallows bugs silently!

12. WHEN TO USE IT IN REAL PROJECTS
Wrap `JSON.parse`, input validation, and service operations with custom `Error` classes.

13. IMPORTANT INTERVIEW POINTS
1. Why always `throw new Error("...")` instead of `throw "msg"`? `Error` captures
   the `.stack` trace and `.name` needed for debugging!
2. What are the 3 error types? Syntax, Runtime, and Logical errors.

14. QUICK REVISION NOTES
- Always throw `Error` instances (or custom subclasses extending `Error`).
- `finally` runs whether `try` succeeded or threw.
- Never swallow errors silently in `catch`.

15. PRACTICE EXERCISES
1. Create a `NotFoundError extends Error` with `statusCode = 404`.
2. Write a logical bug example (`average(a, b) => a + b / 2`) and fix it.
*/
