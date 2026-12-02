// ============================================================
// A. CONCEPT NAME: Error Handling with async/await
// ============================================================

/*
B. WHAT IS IT?
Inside an `async` function, you catch rejected Promises using standard
`try { ... } catch (err) { ... } finally { ... }` blocks—just like synchronous
errors!

C. WHY DO WE NEED IT?
An unhandled rejected Promise crashes Node.js processes or leaves React UIs stuck
in an infinite "Loading..." spinner. Proper `try/catch/finally` ensures clean
error messages and guaranteed cleanup.

D. REAL-LIFE EXAMPLE
Trying to pay online: `try` charging the card, `catch` declines cleanly ("Card
declined, try again"), and `finally` unlocks the "Pay Now" button either way.

E. SYNTAX
async function saveData() {
  try {
    const res = await submitApi();
    return res;
  } catch (err) {
    console.error("Failed:", err.message);
  } finally {
    console.log("Done loading");
  }
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

function mockApiCall(shouldSucceed) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldSucceed) resolve({ user: "Neha" });
      else reject(new Error("503 Service Unavailable"));
    }, 10);
  });
}

// Example 1 (Beginner): Basic try / catch / finally
async function loadUserSafely(shouldSucceed) {
  let isLoading = true;
  try {
    const data = await mockApiCall(shouldSucceed);
    console.log("Loaded:", data.user);
  } catch (err) {
    console.log("Caught error:", err.message);
  } finally {
    isLoading = false;
    console.log("isLoading is now:", isLoading);
  }
}

loadUserSafely(false);

// Example 2 (Real-World): `return await` Trap & React-Style Safe Wrapper
async function getUserOrFallback() {
  try {
    // IMPORTANT: Inside `try/catch`, ALWAYS write `return await` (not bare `return`)!
    // Without `await`, the rejected Promise escapes BEFORE `catch` can catch it!
    return await mockApiCall(false);
  } catch (err) {
    console.log("Fallback triggered because:", err.message);
    return { user: "Guest" };
  }
}

getUserOrFallback().then((res) => console.log("Returned user:", res));

/*
G. STEP-BY-STEP EXECUTION
1. `loadUserSafely(false)` awaits `mockApiCall(false)`.
2. When `mockApiCall(false)` rejects, execution jumps to `catch (err)`.
3. `finally` ALWAYS executes afterward, resetting `isLoading = false`.
4. In `getUserOrFallback()`, `return await` settles the Promise inside `try`, so
   `catch` catches the rejection and returns `{ user: "Guest" }`.

Expected Output:
Caught error: 503 Service Unavailable
isLoading is now: false
Fallback triggered because: 503 Service Unavailable
Returned user: { user: 'Guest' }
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Writing `try { return asyncFn(); } catch (e) {}` (missing `await`!).
//   The rejection skips `catch` completely! Use `return await asyncFn()` inside `try`.
// Mistake 2: Catching an error and doing `catch (err) {}` silently (hides bugs!).

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// Wrap every `await` network/database operation in `try/catch/finally` (or handle
// errors in a global Express error middleware / React Error Boundary).

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Difference between `return promise` vs `return await promise` inside `try/catch`:
//    Only `return await` catches rejections in the local `catch` block!
// 2. What happens if an `async` function throws an error without `try/catch`?
//    It returns a REJECTED Promise (can be caught with `.catch()`).

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Use `try/catch/finally` around `await` calls.
// - `finally` always runs—perfect for hiding loading spinners.
// - Inside `try`, use `return await`, not bare `return`.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. What does `async function f() { throw new Error("Boom"); }` return? (A rejected Promise)
// 2. Why doesn't `try { setTimeout(() => { throw new Error("x"); }, 0); } catch (e) {}` catch the error?
//    (Because `try/catch` finishes synchronously before `setTimeout` runs later!)
