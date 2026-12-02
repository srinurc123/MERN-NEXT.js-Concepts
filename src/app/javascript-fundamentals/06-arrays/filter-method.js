/*
================================================================================
06-ARRAYS: THE filter METHOD
================================================================================
*/

// ============================================================================
// A. CONCEPT NAME
// ============================================================================
// The filter Method (Selecting Elements Passing a Predicate, Always Returns an
// Array, and Chaining `filter` + `map`)


// ============================================================================
// B. WHAT IS IT?
// ============================================================================
/*
`Array.prototype.filter()` creates and returns a NEW array containing only the
elements from the original array that pass a test (a "predicate" function).

Key terms & behavior:
- Predicate Function: A callback function that returns a truthy (`true`) or
  falsy (`false`) value for each element.
  - Return truthy -> element is KEPT in the new array.
  - Return falsy  -> element is EXCLUDED from the new array.
- Always Returns an Array: Even if 0 elements match, `filter()` returns `[]`
  (an empty array) — never `null` or `undefined`!
- Non-Mutating: Leaves the original array intact.
- Length: Output array length is between `0` and `originalArray.length`.
*/


// ============================================================================
// C. WHY DO WE NEED IT?
// ============================================================================
/*
In real applications, you almost never display or process every raw item — you
need subsets based on conditions (search queries, active flags, permissions).

Real project usage:
- React / Next.js:
  - Search bar filtering (`products.filter(p => p.name.includes(query))`).
  - Removing an item from state immutably (`todos.filter(t => t.id !== idToDelete)`).
  - Showing only unread notifications or active tabs.
- Node.js / Backend:
  - Filtering out expired tokens, soft-deleted rows (`!user.deletedAt`), or
    invalid CSV records before bulk insert.
*/


// ============================================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================================
/*
Think of airport security screening:
- Every passenger (element) walks through the scanner (the predicate function).
- If the scanner gives a green light (`true`), the passenger moves into the
  boarding area (the new filtered array).
- If the scanner gives a red light (`false`), they do not enter.
- Notice: The scanner does NOT change who the passengers are (unlike `map`), it
  only decides WHO gets through. If nobody passes, the boarding area is simply
  an empty room (`[]`).
*/


// ============================================================================
// E. SYNTAX
// ============================================================================
/*
const filtered = array.filter(function (element, index, fullArray) {
  return condition; // truthy keeps element, falsy drops it
});

// Concise arrow function:
const evens = [1, 2, 3, 4].filter((n) => n % 2 === 0); // [2, 4]

// Common shorthand to remove all falsy values (0, "", null, undefined, false, NaN):
const clean = values.filter(Boolean);
*/


// ============================================================================
// F. EXAMPLES
// ============================================================================

// Example 1: Beginner-Friendly — Filtering Numbers & Empty Match Behavior
function beginnerFilterExample() {
  console.log("--- Example 1: Beginner filter Basics ---");

  const scores = [45, 82, 91, 60, 38, 75];

  // Keep only passing scores (>= 60)
  const passingScores = scores.filter(function (score) {
    return score >= 60;
  });

  console.log("Passing scores (>= 60):", passingScores); // [82, 91, 60, 75]
  console.log("Original scores unchanged:", scores); // [45, 82, 91, 60, 38, 75]

  // Even when NO elements match, filter() safely returns an empty array []
  const perfectScores = scores.filter(function (score) {
    return score === 100;
  });
  console.log("Perfect scores (none match):", perfectScores); // []
  console.log("Is still an array?", Array.isArray(perfectScores)); // true
}

// Example 2: Practical Developer Example — Chaining `filter` + `map` & Deleting State Item
function practicalChainingAndDeleteExample() {
  console.log("\n--- Example 2: Chaining filter + map & Immutable Delete ---");

  const products = [
    { id: 1, name: "Mechanical Keyboard", price: 120, inStock: true },
    { id: 2, name: "USB-C Hub", price: 35, inStock: false },
    { id: 3, name: "4K Monitor", price: 450, inStock: true },
    { id: 4, name: "Desk Mat", price: 25, inStock: true },
  ];

  // Goal: Get uppercase names of IN-STOCK products costing $50 or more
  // Step 1: filter() narrows down the matching items
  // Step 2: map() transforms ONLY those matching items into formatted strings
  const premiumAvailableLabels = products
    .filter(function (item) {
      return item.inStock && item.price >= 50;
    })
    .map(function (item) {
      return item.name.toUpperCase() + " ($" + item.price + ")";
    });

  console.log("Premium in-stock labels:", premiumAvailableLabels);

  // Practical React pattern: Deleting an item by ID without mutating `products`
  const idToDelete = 3;
  const remainingProducts = products.filter(function (item) {
    return item.id !== idToDelete;
  });

  console.log(
    "After deleting id 3, remaining IDs:",
    remainingProducts.map((p) => p.id)
  ); // [1, 2, 4]
  console.log("Original products length still:", products.length); // 4

  // Practical cleanup: Removing null/undefined/empty values with filter(Boolean)
  const rawTags = ["javascript", "", null, "react", undefined, "nodejs"];
  const validTags = rawTags.filter(Boolean);
  console.log("Cleaned tags:", validTags); // ["javascript", "react", "nodejs"]
}


// ============================================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================================
/*
Let's trace `beginnerFilterExample()` line by line:
1. `const scores = [45, 82, 91, 60, 38, 75];` -> Array of 6 numbers.
2. `scores.filter(callback)` creates a new empty array `result = []` and checks each item:
   - `45 >= 60` -> `false` -> skipped.
   - `82 >= 60` -> `true`  -> `82` pushed to `result`.
   - `91 >= 60` -> `true`  -> `91` pushed to `result`.
   - `60 >= 60` -> `true`  -> `60` pushed to `result`.
   - `38 >= 60` -> `false` -> skipped.
   - `75 >= 60` -> `true`  -> `75` pushed to `result`.
3. `passingScores` receives `[82, 91, 60, 75]`. `scores` is unchanged.
4. `scores.filter((score) => score === 100)`:
   - Predicate returns `false` for all 6 items.
   - Returns `[]` (never `undefined` or `null`).

Expected Output for `beginnerFilterExample()`:
--- Example 1: Beginner filter Basics ---
Passing scores (>= 60): [ 82, 91, 60, 75 ]
Original scores unchanged: [ 45, 82, 91, 60, 38, 75 ]
Perfect scores (none match): []
Is still an array? true
*/


// ============================================================================
// H. COMMON MISTAKES
// ============================================================================

function commonMistakesExample() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Trying to transform values inside .filter()!
  // Returning `n * 2` just returns a truthy number, so filter keeps ORIGINAL `n`!
  const nums = [1, 2, 3];
  const wrongTransform = nums.filter((n) => n * 2);
  console.log("Mistake 1 (filter cannot transform):", wrongTransform); // [1, 2, 3], NOT [2, 4, 6]!

  // Mistake 2: Using `filter(Boolean)` when `0` or `""` is actually VALID data!
  const quantities = [0, 5, null, 2, undefined];
  console.log("Mistake 2 (filter(Boolean) drops valid 0!):", quantities.filter(Boolean)); // [5, 2]
  // Correct when `0` is valid: check `q !== null && q !== undefined` (or `q != null`)
  const validQuantities = quantities.filter((q) => q != null);
  console.log("Mistake 2 (correct keeps 0):", validQuantities); // [0, 5, 2]

  // Mistake 3: Using .filter()[0] to find a single unique item on huge arrays
  // `.filter()` ALWAYS scans the entire array even after finding a match!
  const users = [
    { id: 1, name: "Alice" },
    { id: 2, name: "Bob" },
    { id: 3, name: "Charlie" },
  ];
  // Less efficient: scans all items, builds temp array, takes index 0
  const viaFilter = users.filter((u) => u.id === 1)[0];
  // Better: `.find()` stops immediately on the first match and returns the item (or undefined)
  const viaFind = users.find((u) => u.id === 1);
  console.log("Mistake 3 (prefer .find() for 1 item):", viaFind, "| same as filter[0]:", viaFilter.id === viaFind.id);

  // Mistake 4: Checking `if (arr.filter(...))` expecting `false` when nothing matches!
  const matches = [1, 2, 3].filter((n) => n > 100); // []
  // In JS, an empty array `[]` is TRUTHY!
  if (matches) {
    console.log("Mistake 4 warning: [] is truthy! Always check matches.length > 0. Length is:", matches.length);
  }
}


// ============================================================================
// I. WHEN SHOULD I USE IT?
// ============================================================================
/*
Use `.filter()` when:
- You want a NEW array containing 0 to N items matching a condition.
- You want to delete item(s) immutably in React/Redux state (`items.filter(x => x.id !== id)`).
- You want to narrow down data before `.map()` or `.reduce()`.

Do NOT use `.filter()` when:
- You only need the FIRST matching element -> Use `.find()` (stops early!).
- You only want a boolean (`true`/`false`) if any/all match -> Use `.some()` or `.every()`.
- You want to transform every element without removing any -> Use `.map()`.
*/


// ============================================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================================
/*
1. `filter()` ALWAYS returns a new array (even `[]` when nothing matches).
   Remember: `[]` is TRUTHY in JS, so check `result.length > 0`, not `if (result)`.
2. `filter()` uses the return value's truthiness — it keeps the ORIGINAL element
   (same reference for objects), NOT the value returned by the callback.
3. `filter()` vs `find()`:
   - `filter()` returns an array of ALL matches (scans entire array).
   - `find()` returns the FIRST matching element (or `undefined`) and short-circuits.
4. `filter(Boolean)` is a neat idiom to strip falsy values, but beware it also
   removes `0`, `""`, and `false`! Use `(x) => x != null` if `0` is valid.
5. `filter` + `map` chaining is readable, though for very large arrays (100k+ items)
   it iterates twice (once for filter, once for map); a single `reduce` or `for...of`
   can merge them into one pass when performance is critical.
6. Deduplicating primitives cleanly with `filter` + `indexOf`:
   `arr.filter((item, idx) => arr.indexOf(item) === idx)` (though `[...new Set(arr)]`
   is faster at O(n) vs O(n^2)).
*/


// ============================================================================
// K. QUICK REVISION
// ============================================================================
/*
- `filter()` keeps elements whose predicate returns truthy; drops the rest.
- Always returns a NEW array (`[]` if 0 matches), never mutates the original array.
- Check `.length > 0` (since `[]` is truthy!).
- Chain `.filter(...).map(...)` to select first, then reshape.
- Use `.find()` instead of `.filter()[0]` when you only want one item.
*/


// ============================================================================
// L. PRACTICE QUESTIONS
// ============================================================================
/*
Question 1:
Given:
  const users = [
    { name: "Sam", active: true, age: 17 },
    { name: "Priya", active: true, age: 24 },
    { name: "Leo", active: false, age: 30 },
    { name: "Nina", active: true, age: 21 },
  ];
Use `.filter()` + `.map()` to get an array of names of active adults (`age >= 18`).
Expected:
  ["Priya", "Nina"]

Question 2:
Write a function `removeDuplicates(arr)` using `.filter()` (or `Set`) and explain
the time complexity difference between the two approaches.
Hint: `arr.filter((v, i) => arr.indexOf(v) === i)` is O(n^2); `[...new Set(arr)]` is O(n).
Expected:
  removeDuplicates([1, 2, 2, 3, 1]) -> [1, 2, 3]
*/


// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
beginnerFilterExample();
practicalChainingAndDeleteExample();
commonMistakesExample();
