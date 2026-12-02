/*
================================================================================
A. CONCEPT NAME: Array.prototype.flat() and Array.prototype.flatMap()
================================================================================

B. WHAT IS IT?
--------------------------------------------------------------------------------
`flat()` and `flatMap()` are ES2019 array methods used to unwrap nested arrays
(arrays inside arrays) into a flatter, single-level array.

Technical terms explained simply:
- Nested array: An array that contains other arrays inside it, like `[1, [2, 3]]`.
- Depth: How many levels deep the inner arrays are nested.
  - `[1, [2, 3]]` has depth `1`.
  - `[1, [2, [3, 4]]]` has depth `2`.
- `flat(depth)`: Creates a NEW array with sub-arrays unwrapped up to `depth` levels
  (default `depth` is `1`). Pass `Infinity` to flatten ANY depth completely.
- `flatMap(fn)`: Runs `map(fn)` first, and then immediately flattens the result
  by ONE level (`depth = 1`). It is faster and cleaner than `.map().flat(1)`.

C. WHY DO WE NEED IT?
--------------------------------------------------------------------------------
Real-world data from APIs, databases, and UI selections is frequently nested—for
example, a list of users where each user has an array of `tags`, or paginated
API responses where each page returns an array of items (`pages.flat()`).

Why `flatMap()` is extra special:
- With `map()`, 1 input item always produces 1 output item.
- With `flatMap()`, 1 input item can produce:
  - `0` items (return `[]` -> acts like `filter`!)
  - `1` item (return `[newValue]` -> acts like `map`!)
  - `2+` items (return `[a, b]` -> expands 1 item into multiple!)

Real project usage:
- React / Next.js: Flattening grouped categories into a single dropdown list, or
  combining all items from multiple order objects (`orders.flatMap(o => o.items)`).
- Node.js / Data processing: Parsing sentences into words, expanding date ranges
  or permission groups, or filtering + mapping an array in a single pass.

D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
--------------------------------------------------------------------------------
Imagine unpacking shipping boxes:
- `flat(1)` opens the main outer box and pulls out any small boxes directly
  inside—but leaves boxes-inside-boxes closed.
- `flat(Infinity)` keeps opening every box inside a box until only individual
  items remain on the table.
- `flatMap()` is like checking each box on a conveyor belt: you open the box,
  optionally transform or split its contents (or throw away empty/broken items
  as `[]`), and put everything directly onto one flat tray.

E. SYNTAX
--------------------------------------------------------------------------------
// Flattens 1 level by default
const flattenedOne = nestedArray.flat();

// Flattens `depth` levels (or use `Infinity` for arbitrary depth)
const flattenedCustom = nestedArray.flat(2);
const flattenedAll = nestedArray.flat(Infinity);

// Maps each element, then flattens the result by 1 level (depth = 1 only!)
const mappedAndFlat = array.flatMap((element, index, array) => {
  return []; // 0, 1, or many items
});
*/

// ============================================================================
// F. EXAMPLES
// ============================================================================

// Example 1: Beginner-friendly example (Depth levels, Infinity, and sparse arrays)
function beginnerFlatExample() {
  console.log("--- Example 1: Beginner flat() Depths ---");

  const deeplyNested = [1, [2, 3], [4, [5, [6]]]];

  // Default depth is 1: only unwraps one level
  console.log("flat() (depth 1):", JSON.stringify(deeplyNested.flat()));

  // Depth 2: unwraps two levels
  console.log("flat(2):", JSON.stringify(deeplyNested.flat(2)));

  // Infinity: unwraps ALL nested levels regardless of depth
  console.log("flat(Infinity):", JSON.stringify(deeplyNested.flat(Infinity)));

  // Bonus behavior: `flat()` also removes empty slots in sparse arrays!
  const sparse = [10, , 30, [40, , 50]];
  console.log("Sparse array cleaned by flat():", JSON.stringify(sparse.flat()));
}

// Example 2: Practical real-world developer example (flatMap expanding & filtering)
function realWorldFlatMapExample() {
  console.log("\n--- Example 2: Real-world flatMap() Expanding & Filtering ---");

  // Use case A: Expanding order line items across multiple orders
  const orders = [
    { orderId: "ORD-1", items: ["Laptop", "Mouse"] },
    { orderId: "ORD-2", items: ["Desk"] },
    { orderId: "ORD-3", items: ["Monitor", "HDMI Cable"] },
  ];

  // Instead of `orders.map(o => o.items).flat()`, use a single `flatMap()` pass:
  const allPurchasedItems = orders.flatMap((order) => order.items);
  console.log("All purchased items:", JSON.stringify(allPurchasedItems));

  // Use case B: Filtering AND transforming in ONE pass (no intermediate array!)
  // Goal: Keep only numbers > 0, and return both the number and its double.
  const inputs = [-3, 2, 0, 5];
  const expandedPositives = inputs.flatMap((n) => {
    if (n <= 0) return []; // Return empty array to DROP the item
    return [n, n * 2]; // Return multiple items to EXPAND 1 -> 2
  });
  console.log("Filtered & expanded positives:", JSON.stringify(expandedPositives));
}

/*
// ============================================================================
// G. STEP-BY-STEP EXECUTION (Tracing Example 1 & Example 2B)
// ============================================================================
1. `deeplyNested` is `[1, [2, 3], [4, [5, [6]]]]`:
   - `flat()` (depth 1): unwraps `[2, 3]` -> `2, 3`, and unwraps `[4, [5, [6]]]` -> `4, [5, [6]]`.
     Result: `[1, 2, 3, 4, [5, [6]]]`.
   - `flat(2)`: unwraps one more level (`[5, [6]]` -> `5, [6]`).
     Result: `[1, 2, 3, 4, 5, [6]]`.
   - `flat(Infinity)`: keeps unwrapping until no sub-arrays remain: `[1, 2, 3, 4, 5, 6]`.
2. In Example 2B (`inputs = [-3, 2, 0, 5]`):
   - `-3`: `n <= 0` -> returns `[]` -> flattened away (0 items added).
   - `2`: returns `[2, 4]` -> flattened by 1 level -> adds `2, 4`.
   - `0`: `n <= 0` -> returns `[]` -> flattened away (0 items added).
   - `5`: returns `[5, 10]` -> flattened by 1 level -> adds `5, 10`.
   - Final result: `[2, 4, 5, 10]`.

Expected Output (when running `node flat-and-flatMap.js`):
--- Example 1: Beginner flat() Depths ---
flat() (depth 1): [1,2,3,4,[5,[6]]]
flat(2): [1,2,3,4,5,[6]]
flat(Infinity): [1,2,3,4,5,6]
Sparse array cleaned by flat(): [10,30,40,50]

--- Example 2: Real-world flatMap() Expanding & Filtering ---
All purchased items: ["Laptop","Mouse","Desk","Monitor","HDMI Cable"]
Filtered & expanded positives: [2,4,5,10]
*/

// ============================================================================
// H. COMMON MISTAKES
// ============================================================================
function commonMistakesExample() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Assuming `flat()` with no argument flattens EVERYTHING
  const matrix = [[1, [2]], [3, [4]]];
  console.log("Mistake 1 - matrix.flat() only goes 1 level:", JSON.stringify(matrix.flat()));
  console.log("Correct - matrix.flat(Infinity):", JSON.stringify(matrix.flat(Infinity)));

  // Mistake 2: Expecting `flatMap()` to flatten more than 1 level
  const users = [
    { name: "Sam", nestedTags: [["js", "ts"], ["react"]] },
  ];
  // `users.map(u => u.nestedTags)` creates depth-3 nesting: `[[["js", "ts"], ["react"]]]`.
  // `flatMap` only unwraps ONE level, leaving `[["js", "ts"], ["react"]]` still nested!
  const oneLevelOnly = users.flatMap((u) => u.nestedTags);
  console.log("Mistake 2 - flatMap() only flattens 1 level:", JSON.stringify(oneLevelOnly));
  console.log("Correct (if deep flatten needed):", JSON.stringify(oneLevelOnly.flat()));

  // Mistake 3: Returning `undefined` or `null` in `flatMap` to skip an item
  // Unlike `[]`, returning `undefined` puts `undefined` INTO the result array!
  const nums = [1, 2, 3];
  const wrongSkip = nums.flatMap((n) => (n === 2 ? undefined : n));
  const rightSkip = nums.flatMap((n) => (n === 2 ? [] : [n]));
  console.log("Mistake 3 (returning undefined):", JSON.stringify(wrongSkip)); // [1, null(undefined), 3]
  console.log("Correct (returning []):", JSON.stringify(rightSkip)); // [1, 3]

  // Mistake 4: Calling `flat()` on a non-array value (e.g., null API response)
  const apiData = null;
  try {
    apiData.flat();
  } catch (err) {
    console.log("Error:", err.name, "-", err.message);
  }
}

/*
// ============================================================================
// I. WHEN SHOULD I USE IT?
// ============================================================================
Use `flat(depth)` when:
- You already have a nested array (e.g., array of arrays from `Promise.all`
  or grouped API chunks) and want to merge them into one flat array.

Use `flatMap(fn)` when:
- You are mapping each element to an array (1-to-many expansion) and want a
  flat 1-level result without chaining `.map().flat()`.
- You want to filter and transform an array in one clean pass (`return []` to
  skip, `[newVal]` to transform).

Do NOT use `flatMap()` when:
- You need to flatten deeper than 1 level -> use `.map(...).flat(depth)`.

// ============================================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================================
1. Immutability:
   Both `flat()` and `flatMap()` return a NEW array and do NOT mutate the
   original array (though object elements inside are still shallow references).
2. Exact equivalence:
   `arr.flatMap(fn)` produces the same result as `arr.map(fn).flat(1)`,
   but `flatMap` is slightly more efficient because it avoids creating an
   intermediate array before flattening.
3. Depth limitation of `flatMap`:
   `flatMap` ALWAYS flattens by depth `1`—you cannot pass a depth argument to it.
4. Sparse arrays:
   `flat()` removes empty slots in sparse arrays (`[1, , 2].flat()` -> `[1, 2]`).
5. How to implement `flat()` manually (classic interview coding question!):
   Either recursively (`reduce` + `Array.isArray` + depth countdown) or
   iteratively with a stack while tracking depth.

// ============================================================================
// K. QUICK REVISION
// ============================================================================
- `flat(depth)` unwraps nested arrays into a new array; default depth is `1`.
- `flat(Infinity)` flattens arrays of any depth.
- `flatMap(fn)` = `map(fn)` + `flat(1)` in a single pass.
- In `flatMap()`, return `[]` to filter out an item, `[val]` to keep/transform
  it, or `[a, b]` to expand one item into multiple items.
- Neither `flat()` nor `flatMap()` mutates the original array.

// ============================================================================
// L. PRACTICE QUESTIONS
// ============================================================================
1. Given `const sentences = ["hello world", "js arrays rock"]`, use `flatMap()`
   to get a single flat array of all words: `["hello", "world", "js", "arrays", "rock"]`.
   - Hint: Use `sentence.split(" ")` inside `flatMap`.
   - Expected behavior: Returns `["hello", "world", "js", "arrays", "rock"]`.

2. Given `const mixed = [1, [2, [3, [4]]]]`, what is the difference between
   `mixed.flat()`, `mixed.flat(2)`, and `mixed.flat(Infinity)`?
   - Hint: Count how many brackets get unwrapped at each depth.
   - Expected behavior: `[1, 2, [3, [4]]]`, `[1, 2, 3, [4]]`, and `[1, 2, 3, 4]`.
*/

// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
function main() {
  beginnerFlatExample();
  realWorldFlatMapExample();
  commonMistakesExample();
}

main();
