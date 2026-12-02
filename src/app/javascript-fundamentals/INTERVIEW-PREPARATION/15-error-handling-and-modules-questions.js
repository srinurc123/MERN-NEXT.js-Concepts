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
- Speakable Answer: "`dependencies` are required for the app to run in production (like `react` or `next`), while `devDependencies` are only used during development, linting, or testing (like `eslint`, `typescript`, or `jest`)."
*/
