/*
================================================================================
06-ARRAYS: CREATING AND ACCESSING ARRAYS
================================================================================
*/

// ============================================================================
// A. CONCEPT NAME
// ============================================================================
// Creating and Accessing Arrays (Array Literals, 0-Based Indexing, .length,
// .at(-1), Array.isArray(), and Sparse Array Warnings)


// ============================================================================
// B. WHAT IS IT?
// ============================================================================
/*
An Array in JavaScript is an ordered, list-like collection used to store
multiple values inside a single variable.

Key terms explained simply:
- Element: An individual value stored inside an array (e.g., "Apple", 42, true).
- Index: The numeric position of an element in the list. JavaScript arrays use
  0-based indexing, meaning the first item is at index 0, the second at 1,
  and so on.
- Array Literal: The square-bracket syntax `[...]` used to create an array.
- Dynamic & Mixed-Type: Unlike arrays in languages like Java or C++, JS arrays
  can grow or shrink automatically and can hold different data types together
  (though in real apps we usually keep elements the same type).
- Reference Type: Under the hood, an array is a special kind of `object`.
  That is why `typeof []` returns `"object"` and why we use `Array.isArray()`.
*/


// ============================================================================
// C. WHY DO WE NEED IT?
// ============================================================================
/*
Imagine managing 50 product names with 50 separate variables (`product1`,
`product2`, ..., `product50`). You could not loop over them, sort them, or
dynamically add/remove items.

Arrays solve this by grouping ordered items under one name with fast position
lookup and built-in methods.

Real project usage:
- React / Next.js: Storing lists of posts, notifications, navbar links, or
  shopping cart items fetched from an API to render UI lists.
- Node.js / Express: Holding database query rows (`users`), middleware chains,
  or batches of records to process.
*/


// ============================================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================================
/*
Think of an array like a row of numbered lockers in a gym:
- The whole row of lockers is the array (`lockers`).
- Locker numbering starts at 0 instead of 1: Locker #0, Locker #1, Locker #2.
- If there are 5 lockers (`length === 5`), the last locker is Locker #4
  (`length - 1`).
- Checking the last locker from the back (`lockers.at(-1)`) is like saying:
  "Open the 1st locker from the right end."
- An empty locker left intentionally blank in the middle (skipping #2 and putting
  something directly in #5) creates awkward empty slots ("sparse array").
*/


// ============================================================================
// E. SYNTAX
// ============================================================================
/*
// 1. Creating arrays (prefer array literal `[]`)
const emptyList = [];
const fruits = ["Apple", "Banana", "Mango"];

// 2. Accessing elements (0-based)
fruits[0];              // First element -> "Apple"
fruits[fruits.length - 1]; // Last element (classic way) -> "Mango"

// 3. Modern negative indexing with .at() (ES2022+)
fruits.at(-1);          // Last element -> "Mango"
fruits.at(-2);          // Second-to-last element -> "Banana"

// 4. Length property
fruits.length;          // Number of slots -> 3

// 5. Checking if a value is truly an array
Array.isArray(fruits);  // true
typeof fruits;          // "object" (NOT reliable to detect arrays!)
*/


// ============================================================================
// F. EXAMPLES
// ============================================================================

// Example 1: Beginner-Friendly — Creating, Reading, Updating & Checking Arrays
function beginnerArrayBasicsExample() {
  console.log("--- Example 1: Beginner Array Basics ---");

  // Create an array using array literal syntax (recommended way)
  const languages = ["JavaScript", "TypeScript", "Python"];

  // Access items using 0-based index
  console.log("First language:", languages[0]); // Index 0 -> "JavaScript"
  console.log("Second language:", languages[1]); // Index 1 -> "TypeScript"

  // Check how many items exist using .length
  console.log("Total languages:", languages.length); // 3

  // Classic way vs modern .at(-1) way to read the last element
  const lastClassic = languages[languages.length - 1];
  const lastModern = languages.at(-1);
  console.log("Last (classic):", lastClassic); // "Python"
  console.log("Last (.at(-1)):", lastModern); // "Python"

  // Update an existing element by index (arrays are mutable even with `const`)
  languages[2] = "Go";
  console.log("After updating index 2:", languages); // ["JavaScript", "TypeScript", "Go"]

  // Out-of-bounds access returns undefined (does NOT throw an error)
  console.log("Index 99:", languages[99]); // undefined

  // Distinguish an array from a plain object
  const userObj = { 0: "JavaScript", length: 1 };
  console.log("typeof languages:", typeof languages); // "object"
  console.log("Array.isArray(languages):", Array.isArray(languages)); // true
  console.log("Array.isArray(userObj):", Array.isArray(userObj)); // false
}

// Example 2: Practical Developer Example — Handling API Pagination / Breadcrumbs
function realWorldPaginationExample() {
  console.log("\n--- Example 2: Practical API Response & Navigation ---");

  // Simulating a JSON payload returned from a Node.js backend API
  const apiResponse = {
    status: 200,
    breadcrumbs: ["Home", "Electronics", "Laptops", "MacBook Pro"],
    items: [
      { id: 101, name: "MacBook Pro 14", price: 1999 },
      { id: 102, name: "MacBook Pro 16", price: 2499 },
    ],
  };

  // Guard check: always verify an API field is actually an array before iterating
  if (!Array.isArray(apiResponse.items)) {
    console.log("Expected items to be an array!");
    return;
  }

  // Safely read the current page title (last item in breadcrumbs) using .at(-1)
  const currentCategory = apiResponse.breadcrumbs.at(-1);
  const parentCategory = apiResponse.breadcrumbs.at(-2);
  console.log("Current page:", currentCategory); // "MacBook Pro"
  console.log("Parent category:", parentCategory); // "Laptops"

  // Safely read first and last product prices if array is non-empty
  if (apiResponse.items.length > 0) {
    const cheapest = apiResponse.items.at(0);
    const mostExpensive = apiResponse.items.at(-1);
    console.log("First item:", cheapest.name, "- $" + cheapest.price);
    console.log("Last item:", mostExpensive.name, "- $" + mostExpensive.price);
  }
}

// Example 3: Sparse Array Warning (Why skipping indices or `new Array(n)` is tricky)
function sparseArrayWarningExample() {
  console.log("\n--- Example 3: Sparse Array Warning ---");

  // Pitfall A: Passing a single number to `new Array(3)` creates 3 empty slots, NOT [3]
  const emptySlots = new Array(3);
  console.log("new Array(3):", emptySlots); // [ <3 empty items> ]
  console.log("emptySlots.length:", emptySlots.length); // 3
  console.log("emptySlots[0]:", emptySlots[0]); // undefined

  // Pitfall B: Assigning far beyond current length creates "holes" (sparse array)
  const tasks = ["Setup repo", "Write tests"];
  tasks[4] = "Deploy"; // Indices 2 and 3 are empty holes, not real `undefined` values
  console.log("Sparse tasks:", tasks); // ["Setup repo", "Write tests", <2 empty items>, "Deploy"]
  console.log("tasks.length:", tasks.length); // 5

  // Why sparse arrays break expectations: methods like .map() / .forEach() SKIP empty holes!
  let visitedCount = 0;
  tasks.forEach(function () {
    visitedCount++;
  });
  console.log("forEach visited only:", visitedCount, "items out of length", tasks.length); // 3 out of 5

  // Safe alternative when you need a pre-filled array of size 3:
  const initialized = Array.from({ length: 3 }, function (_, index) {
    return "Slot-" + index;
  });
  console.log("Properly initialized:", initialized); // ["Slot-0", "Slot-1", "Slot-2"]
}


// ============================================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================================
/*
Let's trace `beginnerArrayBasicsExample()` line by line:
1. `const languages = ["JavaScript", "TypeScript", "Python"];`
   - JS allocates an Array object in heap memory with elements at keys `"0"`, `"1"`, `"2"`
     and sets `length` to `3`. `languages` holds the reference to that array.
2. `languages[0]` -> Looks up index 0 -> `"JavaScript"`.
3. `languages[1]` -> Looks up index 1 -> `"TypeScript"`.
4. `languages.length` -> Reads the maintained length property -> `3`.
5. `languages[languages.length - 1]` -> Evaluates `3 - 1 = 2`, reads `languages[2]` -> `"Python"`.
6. `languages.at(-1)` -> `.at()` adds negative index to `length`: `3 + (-1) = 2` -> `"Python"`.
7. `languages[2] = "Go";` -> `const` only freezes the variable binding, NOT the array contents.
   Slot 2 is mutated from `"Python"` to `"Go"`.
8. `languages[99]` -> Index 99 does not exist on the array, so JS returns `undefined`.
9. `typeof languages` -> Returns `"object"` because arrays are objects in JS.
10. `Array.isArray(languages)` -> Checks the internal `[[Array]]` exotic object tag -> `true`.
11. `Array.isArray(userObj)` -> `userObj` is a plain object even though it has `0` and `length` -> `false`.

Expected Output for `beginnerArrayBasicsExample()`:
--- Example 1: Beginner Array Basics ---
First language: JavaScript
Second language: TypeScript
Total languages: 3
Last (classic): Python
Last (.at(-1)): Python
After updating index 2: [ 'JavaScript', 'TypeScript', 'Go' ]
Index 99: undefined
typeof languages: object
Array.isArray(languages): true
Array.isArray(userObj): false
*/


// ============================================================================
// H. COMMON MISTAKES
// ============================================================================

function commonMistakesExample() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Using 1-based indexing or accessing arr[arr.length]
  const colors = ["red", "green", "blue"];
  // Incorrect:
  console.log("Mistake 1 (wrong last):", colors[colors.length]); // undefined (off-by-one!)
  // Correct:
  console.log("Mistake 1 (correct last):", colors.at(-1)); // "blue"

  // Mistake 2: Using `arr[-1]` like in Python
  // In JS, `-1` is treated as a string property name `"-1"`, NOT the last element!
  console.log("Mistake 2 (colors[-1]):", colors[-1]); // undefined
  console.log("Mistake 2 (colors.at(-1)):", colors.at(-1)); // "blue"

  // Mistake 3: Checking array type with `typeof`
  const data = [1, 2, 3];
  // Incorrect: `typeof data === "array"` is ALWAYS false!
  console.log("Mistake 3 (typeof === 'array'):", typeof data === "array"); // false
  // Correct:
  console.log("Mistake 3 (Array.isArray):", Array.isArray(data)); // true

  // Mistake 4: Truncating or clearing an array accidentally by mutating `.length`
  // or trying to reassign a `const` array variable
  const nums = [10, 20, 30];
  try {
    // Reassigning a `const` variable throws TypeError
    // eslint-disable-next-line no-const-assign
    eval("const fixed = [1, 2]; fixed = [3, 4];");
  } catch (err) {
    console.log("Error:", err.name, "-", err.message);
  }
  // Note: `nums.length = 1` WILL silently delete elements from index 1 onward!
  nums.length = 1;
  console.log("After setting nums.length = 1:", nums); // [10]
}


// ============================================================================
// I. WHEN SHOULD I USE IT?
// ============================================================================
/*
Use an Array whenever:
- Order matters (lists of search results, steps in a wizard, chat messages).
- You need to access items by numeric position (`items[0]`, `items.at(-1)`).
- You need to transform, filter, sort, or aggregate a collection of items.

Do NOT use an Array when:
- You look up items by a unique string/ID key -> Use an Object `{}` or `Map`
  instead (O(1) lookup by key vs O(n) scanning an array).
- You only want unique values with fast membership checks -> Use a `Set`.
*/


// ============================================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================================
/*
1. `typeof []` returns `"object"`. Always use `Array.isArray(val)` to check for
   arrays (it even works across iframes/realms, unlike `val instanceof Array`).
2. `const arr = [1, 2]` allows mutating contents (`arr[0] = 99`, `arr.push(3)`)
   because `const` protects the variable reference, not the heap object.
3. `.at(-1)` (ES2022) supports negative indices cleanly; `arr[-1]` returns
   `undefined` (unless someone literally added a `"-1"` property on the object).
4. `new Array(5)` creates a sparse array with 5 empty slots (`<5 empty items>`),
   whereas `new Array(5, 6)` creates `[5, 6]`. Prefer `Array.of(5)` or `[5]`
   or `Array.from({ length: 5 }, ...)` to avoid this trap.
5. Setting `arr.length = 0` mutates and empties the array in-place (affects all
   references pointing to that same array), whereas `arr = []` creates a new
   array reference.
6. Sparse arrays have holes (`[1, , 3]`). Higher-order methods like `forEach`,
   `map`, and `filter` skip holes, whereas `for...of` and `arr.join()` treat
   holes as `undefined` / empty string.
*/


// ============================================================================
// K. QUICK REVISION
// ============================================================================
/*
- Arrays are 0-indexed ordered lists; valid indices are `0` to `arr.length - 1`.
- Use `.at(-1)` for readable access to the last element (no `arr[-1]` in JS!).
- Use `Array.isArray(x)` — never `typeof x === "array"`.
- Prefer array literals `[]` over `new Array(n)` to avoid sparse-array traps.
- Avoid skipping indices (`arr[10] = x`); keep arrays dense so iteration behaves predictably.
*/


// ============================================================================
// L. PRACTICE QUESTIONS
// ============================================================================
/*
Question 1:
Write a function `getFirstAndLast(arr)` that returns an object `{ first, last }`.
If `arr` is not an array or is empty, return `null`.
Hint: Check `!Array.isArray(arr) || arr.length === 0`, and use `.at(0)` and `.at(-1)`.
Expected:
  getFirstAndLast([10, 20, 30]) -> { first: 10, last: 30 }
  getFirstAndLast([5])          -> { first: 5, last: 5 }
  getFirstAndLast([])           -> null
  getFirstAndLast("hello")      -> null

Question 2:
Create a dense array of 5 zeros without using a manual loop or creating a sparse array.
Hint: Try `new Array(5).fill(0)` or `Array.from({ length: 5 }, () => 0)`.
Expected:
  [0, 0, 0, 0, 0] (and `.map((_, i) => i)` on it produces `[0, 1, 2, 3, 4]`,
  proving it has no empty holes!).
*/


// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
beginnerArrayBasicsExample();
realWorldPaginationExample();
sparseArrayWarningExample();
commonMistakesExample();
