/*
================================================================================
A. CONCEPT NAME: Array.prototype.includes() and Array.prototype.indexOf()
================================================================================

B. WHAT IS IT?
--------------------------------------------------------------------------------
`includes()` and `indexOf()` are built-in array methods for checking whether a
specific value exists in an array WITHOUT writing a callback function.

Technical terms explained simply:
- Primitive values: Basic values stored directly by value, such as strings,
  numbers, booleans, `undefined`, `null`, `symbol`, and `bigint`.
- Strict equality (`===`): Compares both value and type without converting types,
  and treats `NaN === NaN` as `false`.
- SameValueZero: The comparison algorithm `includes()` uses. It works like `===`,
  EXCEPT it treats `NaN` as equal to `NaN`.
- Reference equality: Objects and arrays are compared by their memory address,
  NOT by whether their keys and values look identical.

Quick summary:
- `includes(value)` -> returns `true` or `false` (handles `NaN` properly).
- `indexOf(value)` -> returns the FIRST matching index (`0, 1, ...`) or `-1`
  (uses `===`, so `indexOf(NaN)` always returns `-1`).

C. WHY DO WE NEED IT?
--------------------------------------------------------------------------------
Before ES2016 introduced `includes()`, developers had to write:
`if (arr.indexOf("admin") !== -1)` just to check if a value existed. That was
noisy and caused bugs when people forgot `!== -1` (since index `0` is falsy!).

Real project usage:
- React / Next.js: Checking if a selected tag or ID is in `selectedIds`
  (`selectedIds.includes(id)`) to toggle checkboxes or CSS active classes.
- Node.js / Express: Checking allowed HTTP methods, file extensions, or user
  roles (`["ADMIN", "STAFF"].includes(req.user.role)`).

D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
--------------------------------------------------------------------------------
Imagine checking a guest list clipboard at a party:
- `includes("Priya")` is asking the bouncer: "Is Priya on the list?"
  Answer: "Yes (`true`)" or "No (`false`)".
- `indexOf("Priya")` is asking: "Which line number on the list is Priya's name?"
  Answer: "Line `4`" (or `-1` if she is not on the list).

E. SYNTAX
--------------------------------------------------------------------------------
// fromIndex (optional): index to start searching from (defaults to 0)
const exists = array.includes(searchValue, fromIndex);
const position = array.indexOf(searchValue, fromIndex);
*/

// ============================================================================
// F. EXAMPLES
// ============================================================================

// Example 1: Beginner-friendly example (Primitives, fromIndex, and the NaN difference)
function beginnerIncludesAndIndexOfExample() {
  console.log("--- Example 1: Beginner includes() and indexOf() ---");

  const fruits = ["apple", "banana", "mango", "banana"];

  // Membership check
  console.log("Has 'mango'?", fruits.includes("mango")); // true
  console.log("Has 'grape'?", fruits.includes("grape")); // false

  // Position check (returns FIRST occurrence)
  console.log("First index of 'banana':", fruits.indexOf("banana")); // 1
  console.log("Index of 'grape':", fruits.indexOf("grape")); // -1

  // Using `fromIndex` to start searching after index 2
  console.log("Index of 'banana' from index 2:", fruits.indexOf("banana", 2)); // 3

  // Crucial difference: handling `NaN`
  const measurements = [10, NaN, 30];
  console.log("measurements.includes(NaN):", measurements.includes(NaN)); // true (SameValueZero)
  console.log("measurements.indexOf(NaN):", measurements.indexOf(NaN)); // -1 (strict === fails on NaN)
}

// Example 2: Practical real-world developer example (Allowlist + Object Reference Trap)
function realWorldAllowlistAndReferenceTrapExample() {
  console.log("\n--- Example 2: Real-world Allowlist & Object Reference Trap ---");

  // 1. File upload validation in Node.js / React
  const allowedExtensions = [".png", ".jpg", ".webp"];
  const uploadedExt = ".jpg";

  if (allowedExtensions.includes(uploadedExt)) {
    console.log("Upload allowed for extension:", uploadedExt);
  }

  // 2. Reference equality trap with objects!
  const activeUsers = [
    { id: 1, name: "Riya" },
    { id: 2, name: "Kabir" },
  ];

  // Even though `{ id: 1, name: "Riya" }` looks identical, it is a BRAND NEW
  // object at a different memory address!
  console.log("includes(new object literal):", activeUsers.includes({ id: 1, name: "Riya" })); // false
  console.log("indexOf(new object literal):", activeUsers.indexOf({ id: 1, name: "Riya" })); // -1

  // If you hold the EXACT SAME object reference, both work:
  const firstUserRef = activeUsers[0];
  console.log("includes(same reference):", activeUsers.includes(firstUserRef)); // true
  console.log("indexOf(same reference):", activeUsers.indexOf(firstUserRef)); // 0

  // For comparing objects by property value (like `id`), use `some()` or `findIndex()`:
  const existsById = activeUsers.some((user) => user.id === 1);
  console.log("some(user.id === 1):", existsById); // true
}

/*
// ============================================================================
// G. STEP-BY-STEP EXECUTION (Tracing Example 1 & Reference Trap)
// ============================================================================
1. `fruits` is `["apple", "banana", "mango", "banana"]`.
2. `fruits.includes("mango")` checks index `0` ("apple"), `1` ("banana"), `2` ("mango") -> match!
   Returns `true` immediately.
3. `fruits.indexOf("banana")` finds `"banana"` at index `1` and returns `1`.
4. `fruits.indexOf("banana", 2)` starts at index `2` ("mango"), moves to `3` ("banana") -> returns `3`.
5. `measurements` is `[10, NaN, 30]`:
   - `includes(NaN)` uses SameValueZero, where `NaN` equals `NaN` -> returns `true`.
   - `indexOf(NaN)` uses `===`, and in JS `NaN === NaN` is `false` -> returns `-1`.
6. In Example 2, `{ id: 1, name: "Riya" }` creates a new object reference in memory,
   which is not `===` to `activeUsers[0]`, so `includes` returns `false` and `indexOf` returns `-1`.

Expected Output (when running `node includes-and-indexOf.js`):
--- Example 1: Beginner includes() and indexOf() ---
Has 'mango'? true
Has 'grape'? false
First index of 'banana': 1
Index of 'grape': -1
Index of 'banana' from index 2: 3
measurements.includes(NaN): true
measurements.indexOf(NaN): -1

--- Example 2: Real-world Allowlist & Object Reference Trap ---
Upload allowed for extension: .jpg
includes(new object literal): false
indexOf(new object literal): -1
includes(same reference): true
indexOf(same reference): 0
some(user.id === 1): true
*/

// ============================================================================
// H. COMMON MISTAKES
// ============================================================================
function commonMistakesExample() {
  console.log("\n--- Common Mistakes ---");

  const roles = ["admin", "editor", "viewer"];

  // Mistake 1: Using `if (arr.indexOf(x))` without `!== -1`
  // `"admin"` is at index `0`, and `0` is FALSY!
  if (roles.indexOf("admin")) {
    console.log("Granted access");
  } else {
    console.log("Mistake 1: 'admin' at index 0 was treated as falsy!");
  }

  // Correct approach: Use `includes()` for boolean checks, or `!== -1`
  if (roles.includes("admin")) {
    console.log("Correct: roles.includes('admin') is true!");
  }

  // Mistake 2: Using `indexOf` to detect `NaN`
  const values = [5, NaN, 15];
  console.log("Mistake 2 (indexOf(NaN) !== -1):", values.indexOf(NaN) !== -1); // false!
  console.log("Correct (includes(NaN)):", values.includes(NaN)); // true

  // Mistake 3: Calling `includes()` on `undefined` (e.g., missing API field)
  const apiResponse = { tags: undefined };
  try {
    apiResponse.tags.includes("js");
  } catch (err) {
    console.log("Error:", err.name, "-", err.message);
  }
}

/*
// ============================================================================
// I. WHEN SHOULD I USE IT?
// ============================================================================
Use `includes()` when:
- You want a simple `true`/`false` check for a primitive value (string, number, boolean).
- Your array might contain `NaN`.

Use `indexOf()` (or `lastIndexOf()`) when:
- You need the actual index number of a primitive value (for example, to remove
  it with `splice()` or check order).

Do NOT use `includes()` / `indexOf()` when:
- You are searching an array of objects by a property (like `id` or `email`) ->
  use `some()`, `find()`, or `findIndex()`.
- You need a condition like `score > 90` -> use `some()` or `find()`.

// ============================================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================================
1. `includes` vs `indexOf` equality rules:
   - `includes()` uses `SameValueZero`: `NaN` matches `NaN`, and `+0` equals `-0`.
   - `indexOf()` uses Strict Equality (`===`): `NaN` NEVER matches `NaN` (returns `-1`).
2. `0` is falsy trap:
   `if (arr.indexOf("firstItem"))` evaluates to `false` because `indexOf` returns `0`.
   Always compare `!== -1` or prefer `includes()`.
3. Reference equality for objects/arrays:
   `[{ a: 1 }].includes({ a: 1 })` is `false` because two separate object literals
   have different references in memory.
4. `lastIndexOf(value)`:
   Searches backward from the end of the array and returns the last matching index,
   or `-1` if not found.
5. Time complexity:
   Both `includes()` and `indexOf()` are O(n) linear scans. If you do thousands of
   lookups on a static list, convert it to a `new Set(arr)` for O(1) `.has()` lookups!

// ============================================================================
// K. QUICK REVISION
// ============================================================================
- `includes(val)` returns `true`/`false`; `indexOf(val)` returns index or `-1`.
- Both work cleanly on primitives (strings, numbers, booleans), NOT object literals.
- `includes(NaN)` returns `true`, while `indexOf(NaN)` returns `-1`.
- Never write `if (arr.indexOf(x))`; use `!== -1` or `arr.includes(x)`.
- For object property searches, use `some()`, `find()`, or `findIndex()` instead.

// ============================================================================
// L. PRACTICE QUESTIONS
// ============================================================================
1. What does `[10, 20, NaN, 40].indexOf(NaN)` return vs `[10, 20, NaN, 40].includes(NaN)`,
   and why?
   - Hint: Think about `===` vs `SameValueZero`.
   - Expected behavior: `indexOf(NaN)` returns `-1`; `includes(NaN)` returns `true`.

2. Given `const items = [{ sku: "A1" }, { sku: "B2" }]`, why does
   `items.includes({ sku: "B2" })` return `false`? Write the proper check to get `true`.
   - Hint: Objects are compared by memory reference; use a callback-based method.
   - Expected behavior: `items.some(item => item.sku === "B2")` returns `true`.
*/

// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
function main() {
  beginnerIncludesAndIndexOfExample();
  realWorldAllowlistAndReferenceTrapExample();
  commonMistakesExample();
}

main();
