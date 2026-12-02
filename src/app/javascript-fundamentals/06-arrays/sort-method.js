/*
================================================================================
A. CONCEPT NAME: The sort() Method (and Non-Mutating toSorted())
================================================================================

B. WHAT IS IT?
--------------------------------------------------------------------------------
`Array.prototype.sort()` arranges the elements of an array IN PLACE (meaning it
changes the original array) and also returns a reference to that same array.

Technical terms explained simply:
- In-place mutation: Modifying the original array directly in memory instead of
  creating a new array.
- Lexicographical (dictionary) order: Comparing items as text strings character
  by character (UTF-16 code units), so `"10"` comes BEFORE `"2"` because `"1"` < `"2"`.
- Comparator function `(a, b) => number`: A helper function that tells `sort()`
  which item should come first:
  - Return a NEGATIVE number (< 0): `a` comes before `b`.
  - Return `0`: keep `a` and `b` in their current relative order.
  - Return a POSITIVE number (> 0): `b` comes before `a`.

C. WHY DO WE NEED IT?
--------------------------------------------------------------------------------
Sorting is essential in almost every application—ordering prices low-to-high,
sorting users alphabetically, ranking search results, or ordering dates.

Real project usage:
- React / Next.js: Sorting table columns (price, date, rating) when a user clicks
  a column header—using `[...items].sort(...)` or `items.toSorted(...)` so
  React state is NEVER mutated directly!
- Node.js / Backend: Sorting leaderboard scores, API pagination results, or
  prioritizing queued jobs by timestamp/priority.

D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
--------------------------------------------------------------------------------
Imagine organizing numbered folders (`#1`, `#2`, `#10`, `#25`) in a filing cabinet:
- Default `sort()` without a comparator is like a robot that reads only the
  FIRST digit alphabetically—so it files `#1`, then `#10`, then `#2`, then `#25`!
- Passing `(a, b) => a - b` is like telling the robot: "Subtract the actual
  numbers to see which is smaller!"
- Also, `sort()` rearranges the folders inside the SAME cabinet (mutates the
  original array). If you want to keep the original order untouched, copy the
  folders into a new box first (`[...folders].sort(...)` or `folders.toSorted()`).

E. SYNTAX
--------------------------------------------------------------------------------
// 1. Default sort (converts items to strings — dangerous for numbers!)
array.sort();

// 2. Numeric ascending & descending (mutates `array`)
array.sort((a, b) => a - b); // ascending: small -> large
array.sort((a, b) => b - a); // descending: large -> small

// 3. Safe non-mutating sort (recommended in React/Redux!)
const sortedCopy = [...array].sort((a, b) => a - b);
// Or in ES2023+ (Node 20+ / modern browsers):
const sortedModern = array.toSorted((a, b) => a - b);
*/

// ============================================================================
// F. EXAMPLES
// ============================================================================

// Example 1: Beginner-friendly example (String sort trap + mutation + numeric comparator)
function beginnerSortExample() {
  console.log("--- Example 1: Beginner sort() Trap & Numeric Comparator ---");

  // 1. The lexicographical string-sort trap on numbers
  const rawNumbers = [10, 2, 25, 1];
  rawNumbers.sort(); // Converts each number to "10", "2", "25", "1" and sorts!
  console.log("Default sort() on numbers (TRAP!):", JSON.stringify(rawNumbers));

  // Notice `rawNumbers` itself was MUTATED!
  // Let's fix it safely without mutating the original array:
  const originalScores = [10, 2, 25, 1];
  const ascending = [...originalScores].sort((a, b) => a - b);
  const descending = [...originalScores].sort((a, b) => b - a);

  console.log("Original scores untouched:", JSON.stringify(originalScores));
  console.log("Ascending (a - b):", JSON.stringify(ascending));
  console.log("Descending (b - a):", JSON.stringify(descending));
}

// Example 2: Practical real-world developer example (Sorting React state objects safely)
function realWorldProductSortExample() {
  console.log("\n--- Example 2: Real-world Safe Product Sorting ---");

  const products = [
    { id: 1, name: "Monitor", price: 300 },
    { id: 2, name: "cable", price: 15 },
    { id: 3, name: "Keyboard", price: 80 },
  ];

  // 1. Safe non-mutating sort by price (low to high)
  // Using `[...products].sort(...)` works in ALL Node/JS versions.
  const byPriceAsc = [...products].sort((a, b) => a.price - b.price);
  console.log("Sorted by price:", JSON.stringify(byPriceAsc.map((p) => p.name + " ($" + p.price + ")")));

  // 2. Sorting strings alphabetically (case-insensitive) using `localeCompare`
  const byNameAsc = [...products].sort((a, b) =>
    a.name.localeCompare(b.name)
  );
  console.log("Sorted by name (localeCompare):", JSON.stringify(byNameAsc.map((p) => p.name)));

  // 3. Using modern ES2023 `toSorted()` when available (Node 20+)
  const sortedPrices =
    typeof products.toSorted === "function"
      ? products.toSorted((a, b) => b.price - a.price)
      : [...products].sort((a, b) => b.price - a.price);

  console.log("Top-priced first:", JSON.stringify(sortedPrices.map((p) => p.name)));
  console.log("Original products first item still:", products[0].name);
}

/*
// ============================================================================
// G. STEP-BY-STEP EXECUTION (Tracing Example 1)
// ============================================================================
1. `rawNumbers` starts as `[10, 2, 25, 1]`.
2. `rawNumbers.sort()` has NO comparator, so JS converts elements to strings:
   `"10"`, `"2"`, `"25"`, `"1"`.
   Comparing UTF-16 characters from left to right: `"1"` < `"10"` < `"2"` < `"25"`.
   `rawNumbers` is mutated in place to `[1, 10, 2, 25]`.
3. `originalScores` is `[10, 2, 25, 1]`.
4. `[...originalScores]` creates a shallow copy first so `originalScores` stays `[10, 2, 25, 1]`.
5. Inside `.sort((a, b) => a - b)`:
   - When comparing `10` and `2`: `10 - 2 = 8` (positive) -> `2` goes before `10`.
   - When comparing `1` and `2`: `1 - 2 = -1` (negative) -> `1` stays before `2`.
   - Final ascending array: `[1, 2, 10, 25]`.
6. `.sort((a, b) => b - a)` reverses the sign, producing `[25, 10, 2, 1]`.

Expected Output (when running `node sort-method.js`):
--- Example 1: Beginner sort() Trap & Numeric Comparator ---
Default sort() on numbers (TRAP!): [1,10,2,25]
Original scores untouched: [10,2,25,1]
Ascending (a - b): [1,2,10,25]
Descending (b - a): [25,10,2,1]

--- Example 2: Real-world Safe Product Sorting ---
Sorted by price: ["cable ($15)","Keyboard ($80)","Monitor ($300)"]
Sorted by name (localeCompare): ["cable","Keyboard","Monitor"]
Top-priced first: ["Monitor","Keyboard","cable"]
Original products first item still: Monitor
*/

// ============================================================================
// H. COMMON MISTAKES
// ============================================================================
function commonMistakesExample() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Assuming `.sort()` returns a NEW array without mutating the original
  const original = [3, 1, 2];
  const result = original.sort((a, b) => a - b);
  console.log("Mistake 1 - result === original?", result === original); // true! Both point to the SAME array!

  // Correct approach: Clone before sorting (or use `toSorted()`)
  const safeOriginal = [3, 1, 2];
  const safeSorted = [...safeOriginal].sort((a, b) => a - b);
  console.log("Correct - safeOriginal:", JSON.stringify(safeOriginal), "| safeSorted:", JSON.stringify(safeSorted));

  // Mistake 2: Returning a boolean `(a, b) => a > b` instead of a number
  // Why it fails: `true` becomes `1`, `false` becomes `0` (NOT `-1`!). This violates
  // comparator symmetry and causes wrong/inconsistent ordering!
  const broken = [5, 1, 4, 2].sort((a, b) => a > b);
  console.log("Mistake 2 (boolean comparator):", JSON.stringify(broken));

  // Correct approach: Always return negative, zero, or positive number
  const fixed = [5, 1, 4, 2].sort((a, b) => a - b);
  console.log("Correct (numeric comparator a - b):", JSON.stringify(fixed));

  // Mistake 3: Sorting frozen/read-only state arrays in place (e.g., Redux/strict mode)
  const frozenList = Object.freeze([30, 10, 20]);
  try {
    frozenList.sort((a, b) => a - b); // Throws TypeError in strict mode / frozen array!
  } catch (err) {
    console.log("Error:", err.name, "-", err.message);
  }
  console.log("Safe clone of frozen list:", JSON.stringify([...frozenList].sort((a, b) => a - b)));
}

/*
// ============================================================================
// I. WHEN SHOULD I USE IT?
// ============================================================================
Use `[...arr].sort(comparator)` or `arr.toSorted(comparator)` when:
- You are sorting React state, props, or shared arrays where mutation causes bugs.

Use `arr.sort(comparator)` directly ONLY when:
- You just created a temporary local array and intentionally want to mutate it
  in place to save memory.

// ============================================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================================
1. Mutation trap:
   `sort()` mutates the original array AND returns the same array reference
   (`arr.sort() === arr` is `true`). In React, mutating state with `items.sort()`
   keeps the same array reference, so React may skip re-rendering!
2. Default sort trap:
   Without a comparator, `sort()` converts elements to strings and sorts by
   UTF-16 code units (`[10, 2].sort()` -> `[10, 2]`, `[10, 2, 1].sort()` -> `[1, 10, 2]`).
3. Comparator contract:
   Must return `< 0` (`a` first), `0` (equal), or `> 0` (`b` first).
   Never return a boolean (`a > b`).
4. Sort stability (ES2019+):
   Since ES2019, `Array.prototype.sort` is guaranteed to be STABLE—elements with
   equal sort keys preserve their original relative order.
5. Time complexity & algorithm:
   V8 (Chrome / Node.js) uses TimSort (a hybrid of Merge Sort and Insertion Sort),
   which has O(n log n) worst-case time complexity and is great on partially sorted data.
6. Non-mutating ES2023 alternative:
   `toSorted(comparator)` works just like `sort()` but returns a brand-new array.

// ============================================================================
// K. QUICK REVISION
// ============================================================================
- `sort()` MUTATES the original array in place; clone first with `[...arr].sort(...)` or use `toSorted()`.
- Default `.sort()` sorts as STRINGS (`[10, 2]` stays `[10, 2]` because `"10" < "2"`).
- Numeric ascending: `(a, b) => a - b`; descending: `(a, b) => b - a`.
- String alphabetical (case/locale-aware): `(a, b) => a.localeCompare(b)`.
- Since ES2019, JavaScript's `sort()` is guaranteed to be stable.

// ============================================================================
// L. PRACTICE QUESTIONS
// ============================================================================
1. Given `const nums = [100, 25, 3, 40]`, why does `nums.sort()` produce `[100, 25, 3, 40]`?
   Write a non-mutating expression that sorts them from largest to smallest.
   - Hint: Spread into a new array and use `(a, b) => b - a`.
   - Expected behavior: Original `nums` remains `[100, 25, 3, 40]`; new array is `[100, 40, 25, 3]`.

2. Given `const tasks = [{ title: "Write tests", priority: 2 }, { title: "Fix bug", priority: 1 }, { title: "Deploy", priority: 1 }]`:
   Sort by `priority` ascending, and if priorities tie, sort alphabetically by `title`.
   - Hint: `a.priority - b.priority || a.title.localeCompare(b.title)`.
   - Expected behavior: `"Deploy"` (priority 1), `"Fix bug"` (priority 1), `"Write tests"` (priority 2).
*/

// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
function main() {
  beginnerSortExample();
  realWorldProductSortExample();
  commonMistakesExample();
}

main();
