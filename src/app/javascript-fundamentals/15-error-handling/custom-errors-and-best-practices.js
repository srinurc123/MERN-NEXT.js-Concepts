// ============================================================
// A. CONCEPT NAME: Custom Errors and Error Handling Best Practices
// ============================================================

/*
B. WHAT IS IT?
- Custom Error: Extending built-in `Error` (`class ValidationError extends Error`)
  so your `catch` block can tell DIFFERENT failures apart (`400` validation vs
  `404` not found vs unexpected crash).
- Best Practices: Fail fast, log useful context, never swallow errors silently,
  and show friendly messages to users while keeping technical details in server logs.

C. WHY DO WE NEED IT?
In Express/Next.js APIs, knowing WHY something failed decides whether to return
HTTP 400 (bad input), 401 (unauthorized), or 500 (server bug).

D. REAL-LIFE EXAMPLE
A hospital triage desk: instead of labeling every problem "Sick", you classify
"Minor Sprain" vs "Emergency" so each gets the right treatment.

E. SYNTAX
class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
    this.statusCode = 400;
  }
}

class NotFoundError extends Error {
  constructor(resource) {
    super(`${resource} not found`);
    this.name = "NotFoundError";
    this.statusCode = 404;
  }
}

function updateProfile(userId, email) {
  if (!email.includes("@")) {
    throw new ValidationError("Please enter a valid email", "email");
  }
  if (userId !== 1) {
    throw new NotFoundError("User");
  }
  return { ok: true };
}

function handleApiRequest(userId, email) {
  try {
    return updateProfile(userId, email);
  } catch (err) {
    if (err instanceof ValidationError) {
      return { status: err.statusCode, field: err.field, error: err.message };
    }
    if (err instanceof NotFoundError) {
      return { status: err.statusCode, error: err.message };
    }
    // Unexpected bug -> log internally, send generic message to user
    console.error("Unexpected bug:", err);
    return { status: 500, error: "Something went wrong" };
  }
}

console.log(handleApiRequest(1, "bad-email"));
console.log(handleApiRequest(99, "a@b.com"));

/*
G. STEP-BY-STEP EXECUTION
1. `handleApiRequest(1, "bad-email")` throws `ValidationError` -> `instanceof` matches
   -> returns `{ status: 400, field: "email", error: ... }`.
2. `handleApiRequest(99, "a@b.com")` throws `NotFoundError` -> returns `{ status: 404, ... }`.

Expected Output:
{ status: 400, field: 'email', error: 'Please enter a valid email' }
{ status: 404, error: 'User not found' }
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Empty catch block `catch (err) {}` (swallowing errors silently—impossible to debug!).
// Mistake 2: Sending raw `err.stack` or database errors directly to frontend users (security leak!).

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// Use custom Error subclasses in backend APIs, shared SDKs, and form/service layers.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Always call `super(message)` and set `this.name = "YourErrorName"`.
// 2. Why check `err instanceof CustomError`? So you only recover from expected
//    operational errors and don't accidentally hide real bugs (`TypeError`)!

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Extend `Error` to carry `statusCode` or `field` metadata cleanly.
// - Handle known errors with `instanceof`; log unknown errors and return safe messages.
// - Never leave an empty `catch (err) {}`.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. Create an `AuthError extends Error` with `statusCode = 401`.
// 2. Why shouldn't an API return `err.stack` in production JSON responses?
