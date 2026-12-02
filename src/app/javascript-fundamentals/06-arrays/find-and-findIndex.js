/*
================================================================================
A. CONCEPT NAME: Array.prototype.find() and Array.prototype.findIndex()
================================================================================

B. WHAT IS IT?
--------------------------------------------------------------------------------
`find()` and `findIndex()` are built-in JavaScript array methods used to search
for the FIRST element in an array that matches a condition you define.

Technical terms explained simply:
- Callback function (predicate): A function you pass into `find` or `findIndex`.
  JavaScript runs it once for each element and expects `true` (match) or `false`.
- Short-circuiting: Stopping a loop early as soon as the answer is found,
  instead of checking the remaining items in the array.

Key difference between the two:
- `find()` returns the MATCHING ELEMENT itself (or `undefined` if nothing matches).
- `findIndex()` returns the INDEX (position, starting at `0`) of the matching
  element (or `-1` if nothing matches).

C. WHY DO WE NEED IT?
--------------------------------------------------------------------------------
Before ES6 (2015), developers had to write manual `for` loops with `if` checks
and `break` statements just to locate one object in an array.

Why `filter()` is often the wrong tool for finding one item:
- `filter()` checks EVERY element in the array and always builds a new array.
- If you only need one item (like one user by ID), `find()` stops immediately
  on the first match (better performance) and gives you the item directly.

Real project usage:
- React / Next.js: Finding a selected product, modal item, or active tab by `id`
  from state, or finding an item's index before updating/removing it immutably.
- Node.js / Express: Looking up a record in an in-memory list or validating
  whether an item exists at a specific index before modifying it.

D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
--------------------------------------------------------------------------------
Imagine you lost your house keys in one of 10 boxes lined up in a hallway:
- `find()` is opening boxes one by one and handing you the keys the moment
  you open the right box. You stop checking the rest of the boxes! If none of
  the boxes have the keys, you walk away empty-handed (`undefined`).
- `findIndex()` is doing the same search, except instead of handing you the
  keys, it tells you WHICH box number had them (e.g., box `3`). If none of the
  boxes have them, it reports `-1` ("not found").
- `filter()` would be opening ALL 10 boxes even after finding your keys in box 1.

E. SYNTAX
--------------------------------------------------------------------------------
// element: current item being checked
// index:   current position (0, 1, 2, ...)
// array:   the original array being searched

const foundItem = array.find((element, index, array) => {
  return condition; // return truthy for a match, falsy otherwise
});

const foundIndex = array.findIndex((element, index, array) => {
  return condition; // returns 0, 1, 2... on match, or -1 if not found
});
*/

// ============================================================================
// F. EXAMPLES
// ============================================================================

// Example 1: Beginner-friendly example (Short-circuiting + undefined vs -1)
function beginnerFindExample() {
  console.log("--- Example 1: Beginner find() and findIndex() ---");

  const scores = [45, 58, 72, 90, 64];
  let checksCount = 0;

  // Find the first passing score (>= 60).
  // Notice how JavaScript stops as soon as it hits 72 at index 2!
  const firstPassingScore = scores.find((score) => {
    checksCount++;
    console.log("  Checking score:", score);
    return score >= 60;
  });

  console.log("First passing score:", firstPassingScore);
  console.log("Total elements checked:", checksCount, "out of", scores.length);

  // Find the index of the first passing score
  const firstPassingIndex = scores.findIndex((score) => score >= 60);
  console.log("First passing index:", firstPassingIndex);

  // What happens when NO element matches?
  const perfectScore = scores.find((score) => score === 100);
  const perfectIndex = scores.findIndex((score) => score === 100);

  console.log("Missing score (find):", perfectScore); // undefined
  console.log("Missing index (findIndex):", perfectIndex); // -1
}

// Example 2: Practical real-world developer example (React state / API lookup)
function realWorldUserLookupExample() {
  console.log("\n--- Example 2: Real-world User Lookup & Comparison ---");

  const users = [
    { id: 101, name: "Aarav", role: "viewer" },
    { id: 102, name: "Sara", role: "editor" },
    { id: 103, name: "Liam", role: "editor" },
  ];

  // 1. Lookup a single user by unique ID (like handling /users/102)
  const targetId = 102;
  const user = users.find((u) => u.id === targetId);
  console.log("Found user:", JSON.stringify(user));

  // 2. Compare `find()` vs `filter()`:
  // `find()` returns the FIRST matching object directly.
  // `filter()` returns an ARRAY of ALL matching objects.
  const firstEditor = users.find((u) => u.role === "editor");
  const allEditors = users.filter((u) => u.role === "editor");

  console.log("find('editor'):", JSON.stringify(firstEditor));
  console.log("filter('editor'):", JSON.stringify(allEditors));

  // 3. Using `findIndex()` to safely update an item without mutating original state
  const indexToUpdate = users.findIndex((u) => u.id === 103);

  if (indexToUpdate !== -1) {
    // Create a shallow copy of the array and update only the matched object
    const updatedUsers = users.map((u, idx) =>
      idx === indexToUpdate ? { ...u, role: "admin" } : u
    );
    console.log("Updated user at index", indexToUpdate + ":", JSON.stringify(updatedUsers[indexToUpdate]));
  } else {
    console.log("User not found for update.");
  }
}

/*
// ============================================================================
// G. STEP-BY-STEP EXECUTION (Tracing Example 1)
// ============================================================================
1. `scores` is initialized to `[45, 58, 72, 90, 64]`, and `checksCount` is `0`.
2. `scores.find(...)` starts at index `0`:
   - Iteration 0: `score = 45`. `checksCount` becomes `1`. Logs `Checking score: 45`.
     `45 >= 60` is `false`. Continues.
   - Iteration 1: `score = 58`. `checksCount` becomes `2`. Logs `Checking score: 58`.
     `58 >= 60` is `false`. Continues.
   - Iteration 2: `score = 72`. `checksCount` becomes `3`. Logs `Checking score: 72`.
     `72 >= 60` is `true`. SHORT-CIRCUITS! `90` and `64` are never visited.
     `firstPassingScore` receives `72`.
3. `scores.findIndex(...)` runs similarly and returns `2` (the index of `72`).
4. For `score === 100`, every element returns `false`:
   - `find()` finishes the array and returns `undefined`.
   - `findIndex()` finishes the array and returns `-1`.

Expected Output (when running `node find-and-findIndex.js`):
--- Example 1: Beginner find() and findIndex() ---
  Checking score: 45
  Checking score: 58
  Checking score: 72
First passing score: 72
Total elements checked: 3 out of 5
First passing index: 2
Missing score (find): undefined
Missing index (findIndex): -1

--- Example 2: Real-world User Lookup & Comparison ---
Found user: {"id":102,"name":"Sara","role":"editor"}
find('editor'): {"id":102,"name":"Sara","role":"editor"}
filter('editor'): [{"id":102,"name":"Sara","role":"editor"},{"id":103,"name":"Liam","role":"editor"}]
Updated user at index 2: {"id":103,"name":"Liam","role":"admin"}
*/

// ============================================================================
// H. COMMON MISTAKES
// ============================================================================
function commonMistakesExample() {
  console.log("\n--- Common Mistakes ---");

  const products = [
    { id: "p1", title: "Keyboard" },
    { id: "p2", title: "Mouse" },
  ];

  // Mistake 1: Checking `if (index)` instead of `if (index !== -1)`
  // Why it fails: Index `0` is FALSY in JavaScript!
  const firstIndex = products.findIndex((p) => p.id === "p1"); // 0
  if (firstIndex) {
    console.log("Wrong check passed");
  } else {
    console.log("Mistake 1 (if (index)) wrongly treated index 0 as missing!");
  }

  // Correct approach:
  if (firstIndex !== -1) {
    console.log("Correct check (index !== -1) found item at index:", firstIndex);
  }

  // Mistake 2: Accessing a property on `find()` without checking for `undefined`
  const missingProduct = products.find((p) => p.id === "p999");
  try {
    console.log(missingProduct.title); // Throws TypeError!
  } catch (err) {
    console.log("Error:", err.name, "-", err.message);
  }

  // Correct approach: Use optional chaining (`?.`) or an `if` guard
  console.log("Safe title:", missingProduct?.title ?? "Product not found");

  // Mistake 3: Using `filter(...)[0]` when you only want one item
  // `products.filter(p => p.id === "p1")[0]` scans the ENTIRE array unnecessarily.
  // Use `products.find(p => p.id === "p1")` so it stops as soon as it matches.
}

/*
// ============================================================================
// I. WHEN SHOULD I USE IT?
// ============================================================================
Use `find()` when:
- You want ONE matching item (especially an object by unique ID).
- You want better performance on large arrays because it short-circuits.

Use `findIndex()` when:
- You need the position of the matching object/item (e.g., for `splice`,
  replacement, or checking position order).

Do NOT use `find()` when:
- You want ALL matching items -> use `filter()`.
- You only need a true/false answer -> use `some()`.
- You are checking for a simple primitive (string/number) -> `includes()` or
  `indexOf()` is shorter and clearer.

// ============================================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================================
1. Return values on failure:
   `find()` returns `undefined`; `findIndex()` returns `-1`. (Never `null`!)
2. What if the array actually contains `undefined`?
   `[undefined, 1].find(x => x === undefined)` returns `undefined`, so you
   cannot tell from `find()` alone whether `undefined` was found or missing.
   Use `findIndex(...) !== -1` when `undefined` can be a valid element!
3. Short-circuiting:
   Unlike `forEach`, `map`, and `filter`, both `find` and `findIndex` stop
   iterating immediately once the callback returns a truthy value.
4. Sparse arrays & `findLast` / `findLastIndex`:
   - `find` visits empty slots in sparse arrays as `undefined` (unlike `filter`).
   - Modern JS (ES2023 / Node 18+) also has `findLast()` and `findLastIndex()`
     to search from the end of the array backward.
5. Does `find()` mutate the original array?
   No, it does not mutate the array itself (unless your callback manually modifies
   the objects inside).

// ============================================================================
// K. QUICK REVISION
// ============================================================================
- `find(fn)` returns the FIRST matching element, or `undefined`.
- `findIndex(fn)` returns the FIRST matching index, or `-1`.
- Both short-circuit (stop early) on the first truthy callback return.
- Always guard `find()` results against `undefined` (`?.` or `if`), and always
  check `findIndex() !== -1` (never `if (index)`, because `0` is falsy!).
- Prefer `find()` over `filter()[0]` when looking for a single match.

// ============================================================================
// L. PRACTICE QUESTIONS
// ============================================================================
1. Given `const tasks = [{ id: 1, done: true }, { id: 2, done: false }, { id: 3, done: false }]`:
   Write code using `find()` to get the first incomplete task, and `findIndex()`
   to get its index.
   - Hint: Check `!task.done`.
   - Expected behavior: `find()` returns `{ id: 2, done: false }`, `findIndex()` returns `1`.

2. Suppose you have `const nums = [0, 5, 10]` and search for `0` using `findIndex`.
   Why does `if (idx)` fail, and how do you fix it? Also, what happens if an array
   is `[undefined, "hello"]` and you want to verify if `undefined` exists in it?
   - Hint: Compare `0` falsiness and `find()` vs `findIndex()`.
   - Expected behavior: `idx !== -1` works for index `0`, and `findIndex(x => x === undefined) !== -1`
     accurately detects an `undefined` element.
*/

// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
function main() {
  beginnerFindExample();
  realWorldUserLookupExample();
  commonMistakesExample();
}

main();
