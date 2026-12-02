// ============================================================
// A. CONCEPT NAME: ES6+ Daily Essentials Overview
// ============================================================

/*
B. WHAT IS IT?
ES6 (ES2015) and later updates modernized JavaScript. Most core features have
their own dedicated files in folders 02–12; this file brings the top daily-use
ES6+ features together in one clean cheat-sheet example.

Features covered in detail across other folders:
- `let` & `const` -> 02-variables-and-data-types/var-let-const.js
- Arrow functions -> 05-functions/arrow-functions.js
- Default & Rest params -> 05-functions/
- Template literals -> 07-strings/template-literals-and-interpolation.js
- Destructuring & Spread -> 06-arrays/ & 08-objects/
- Optional chaining (`?.`) & Nullish coalescing (`??`) -> 08-objects/
- Promises & `async/await` -> 12-asynchronous-javascript/

C. WHY DO WE NEED IT?
Modern React, Next.js, and Node.js codebases rely on these ES6+ syntax shortcuts
in nearly every file—making code shorter, safer, and immutable by default.

D. REAL-LIFE EXAMPLE
Think of ES6+ like upgrading from a manual typewriter to a modern laptop with
auto-formatting shortcuts: same job, far fewer errors and boilerplate.

E. SYNTAX
const { name = "Guest", role } = user ?? {};
const updated = { ...user, active: true };
const city = user?.address?.city ?? "Unknown";
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Practical React/Node-style API payload processing using ES6+ features together
function formatUserSummary(apiResponse) {
  const {
    id,
    profile: { fullName = "Anonymous", email } = {},
    tags = [],
  } = apiResponse ?? {};

  const primaryTag = tags[0] ?? "member";
  const city = apiResponse?.address?.city ?? "Remote";

  return {
    id,
    display: `${fullName} (${primaryTag}) - ${city}`,
    email: email ?? "N/A",
    allTags: ["verified", ...tags],
  };
}

console.log(formatUserSummary({
  id: 101,
  profile: { fullName: "Aarav Rao", email: "aarav@dev.io" },
  tags: ["react", "node"],
  address: { city: "Hyderabad" },
}));

console.log(formatUserSummary({ id: 102 })); // Safe even with missing nested fields!

/*
G. STEP-BY-STEP EXECUTION
1. Destructuring unpacks `id`, nested `fullName`/`email` (defaulting to `{}` if
   `profile` is missing), and `tags`.
2. `?.` safely reads `address.city` without throwing if `address` is `undefined`.
3. `??` supplies `"Remote"` only when `city` is `null`/`undefined` (not empty string).
4. Spread `...tags` builds a new array without mutating `apiResponse.tags`.

Expected Output:
{ id: 101, display: 'Aarav Rao (react) - Hyderabad', email: 'aarav@dev.io', allTags: [ 'verified', 'react', 'node' ] }
{ id: 102, display: 'Anonymous (member) - Remote', email: 'N/A', allTags: [ 'verified' ] }
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake: Destructuring a nested property when parent might be `undefined`:
//   const { profile: { fullName } } = {}; -> TypeError!
//   Fix: Add `= {}` fallback: `const { profile: { fullName } = {} } = {};`

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// Daily—every React component props destructuring, state spread update, and API check.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. `||` vs `??`: `0 || 10` gives `10`, while `0 ?? 10` preserves `0`!
// 2. Rest (`...args`) collects items into an array; Spread (`...arr`) expands items out.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Use `const` + destructuring + `?.` + `??` for safe API data reading.
// - Use spread `{ ...obj }` and `[...arr]` for clean immutable updates.
// - Always guard nested destructuring with `= {}`.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. What does `const { a = 5 } = { a: 0 };` set `a` to? (Answer: `0`, defaults only trigger on `undefined`!)
// 2. Safely read `res?.items?.[0]?.title ?? "Empty"` when `res` is `null`.
