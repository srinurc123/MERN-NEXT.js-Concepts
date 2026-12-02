// ============================================================
// INTERVIEW PREPARATION: 15 - Error Handling and Modules
// ============================================================

/*
Q1. What is the difference between `ReferenceError`, `TypeError`, and `SyntaxError`?
- Difficulty: Easy
- Speakable Answer: "`SyntaxError` means invalid grammar (or invalid `JSON.parse` input). `ReferenceError` happens when accessing a variable that doesn't exist or is in the TDZ. `TypeError` happens when a value exists but you perform an invalid operation on its type—like `undefined.map()` or calling a non-function."
*/

/*
Q2. Why doesn't `try/catch` catch errors thrown inside `setTimeout`?
- Difficulty: Medium
- What interviewer expects: Sync execution stack completes before async callback runs.
- Speakable Answer: "`try/catch` only catches synchronous errors on the current Call Stack (or rejected Promises when using `await`). A `setTimeout` callback executes later in a fresh Call Stack tick after `try/catch` has already finished, so the error must be handled inside the callback or wrapped in a Promise."
*/

/*
Q3. Compare ES Modules (`import/export`) vs CommonJS (`require/module.exports`).
- Difficulty: Easy / Medium
- Speakable Answer: "ES Modules (`import/export`) are the modern standard used in React, Next.js, and modern Node—they are statically analyzed before execution, enabling tree-shaking and top-level `await`, and run in strict mode automatically. CommonJS (`require/module.exports`) is classic Node.js syntax that loads modules synchronously at runtime."
*/

/*
Q4. What is the difference between `dependencies` and `devDependencies` in `package.json`?
- Difficulty: Easy
- What interviewer expects: Production runtime packages vs build/dev tooling.
- Common Mistake: Installing runtime UI/API packages with `-D` or test tools without `-D`.
- Speakable Answer: "`dependencies` are required for the app to run in production (like `react` or `next`), while `devDependencies` are only used during development, linting, or testing (like `eslint`, `typescript`, or `jest`)."
*/

/*
Q5. Compare Named Exports vs Default Exports in ES Modules.
- Difficulty: Easy
- What interviewer expects: Multiple named exports imported with `{}` vs 1 default export imported with any identifier.
- Common Mistake: Importing a named export without `{}` or forgetting a file can only have ONE `export default`.
- Speakable Answer: "A module can have multiple named exports (`export const a = 1`), imported by exact name inside braces (`import { a } from './x'`), which also helps tree-shaking and refactoring. A module can have at most one `export default`, imported without braces under any local name."
*/

/*
Q6. What happens when `try/catch/finally` has `return` statements, and why does `return await` matter inside `try/catch`?
- Difficulty: Medium
- What interviewer expects: `finally` always runs; `return promise` without `await` skips the `catch` block!
- Speakable Answer: "`finally` ALWAYS runs whether `try` succeeds or throws—and a `return` inside `finally` overrides any earlier `return`. Also, inside an `async` function, `return asyncCall()` returns the Promise BEFORE it rejects, bypassing the `catch` block; writing `return await asyncCall()` awaits settlement so `catch` catches rejections!"
*/
async function testReturnAwait() {
  try {
    return await Promise.reject(new Error("Caught!"));
  } catch (e) {
    return e.message;
  }
}
testReturnAwait().then((res) => console.log("Q6 return await result:", res));
