/*
================================================================================
06-ARRAYS: THE reduce METHOD
================================================================================
*/

// ============================================================================
// A. CONCEPT NAME
// ============================================================================
// The reduce Method (Accumulator + Current Value, Importance of `initialValue`,
// Summing Cart Totals, Grouping Items, and `map` vs `filter` vs `reduce`)


// ============================================================================
// B. WHAT IS IT?
// ============================================================================
/*
`Array.prototype.reduce()` executes a "reducer" callback function on every
element of an array, carrying forward a single running result called the
`accumulator`, and finally returns that single reduced value.

Key terms explained simply:
- Accumulator (`acc`): The running total / snowball carried from one iteration
  to the next. Whatever your callback RETURNS becomes the `acc` for the next step!
- Current Value (`curr`): The current element being processed.
- Initial Value (`initialValue`): The starting value of `acc` before the first
  element is processed (e.g., `0` for sums, `{}` for grouping, `[]` for flattening).

Unlike `map` (same-length array) or `filter` (subset array), `reduce` can produce
ANYTHING: a number, a string, an object, a Map, or another array!
*/


// ============================================================================
// C. WHY DO WE NEED IT?
// ============================================================================
/*
Often we need to combine an entire list into a single summary value or reshape
an array into an object/lookup table:
- Summing prices, quantities, or scores.
- Grouping records by category or status (like SQL `GROUP BY`).
- Counting word/tag frequencies.
- Flattening nested arrays or building a lookup map `{ [id]: item }`.

Real project usage:
- E-commerce (React / Next.js): Calculating shopping cart subtotal, tax, and
  total item count from `cartItems`.
- Node.js / Analytics: Grouping order logs by `status` or summing daily revenue
  by `currency`.
- State Management: Normalizing an array of API entities into an `{ id: entity }`
  dictionary for O(1) lookups.
*/


// ============================================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================================
/*
Think of scanning groceries at a supermarket checkout:
- Before scanning the first item, the register screen starts at `$0.00`
  (`initialValue = 0`).
- Each item on the conveyor belt (`currentValue`) is scanned and added to the
  running total on the screen (`accumulator`).
- When the belt is empty, the cashier hands you ONE final receipt total
  (the single returned value from `reduce`).

And if you are sorting laundry into baskets (`{ whites: [], colors: [] }`),
your `initialValue` is an empty object `{}` and each piece of clothing gets
placed into its matching basket!
*/


// ============================================================================
// E. SYNTAX
// ============================================================================
/*
const result = array.reduce(function (accumulator, currentValue, index, array) {
  // Compute and RETURN the updated accumulator
  return nextAccumulator;
}, initialValue); // <--- Always pass initialValue!

// Classic sum example:
const total = [10, 20, 30].reduce((sum, price) => sum + price, 0); // 60
*/


// ============================================================================
// F. EXAMPLES
// ============================================================================

// Example 1: Beginner-Friendly — Summing Numbers & Finding Max
function beginnerReduceExample() {
  console.log("--- Example 1: Beginner reduce Basics ---");

  const expenses = [15, 30, 5, 50];

  // Summing all numbers starting from initialValue = 0
  const totalSpent = expenses.reduce(function (acc, curr) {
    return acc + curr;
  }, 0);
  console.log("Total spent:", totalSpent); // 100

  // Finding the largest number with reduce
  const highestExpense = expenses.reduce(function (maxSoFar, curr) {
    return curr > maxSoFar ? curr : maxSoFar;
  }, -Infinity);
  console.log("Highest expense:", highestExpense); // 50
}

// Example 2: Practical Developer Example — Shopping Cart Total & Grouping Items
function practicalCartAndGroupingExample() {
  console.log("\n--- Example 2: Cart Totals & Grouping Items ---");

  const cart = [
    { id: 1, name: "Laptop Stand", category: "accessories", price: 40, qty: 2 },
    { id: 2, name: "Wireless Mouse", category: "accessories", price: 25, qty: 1 },
    { id: 3, name: "TypeScript Book", category: "books", price: 35, qty: 2 },
    { id: 4, name: "JS Patterns Book", category: "books", price: 30, qty: 1 },
  ];

  // Use Case A: Calculate total price AND total quantity in ONE pass
  const cartSummary = cart.reduce(
    function (summary, item) {
      summary.totalPrice += item.price * item.qty;
      summary.totalItems += item.qty;
      return summary; // Crucial: always return the accumulator!
    },
    { totalPrice: 0, totalItems: 0 } // Initial accumulator object
  );
  console.log("Cart Summary:", cartSummary); // { totalPrice: 205, totalItems: 6 }

  // Use Case B: Grouping items by `category` into an object { accessories: [...], books: [...] }
  const groupedByCategory = cart.reduce(function (groups, item) {
    const key = item.category;
    if (!groups[key]) {
      groups[key] = []; // Initialize bucket array the first time we see this category
    }
    groups[key].push(item.name);
    return groups;
  }, {}); // Initial value is an empty object `{}`

  console.log("Grouped by category:", groupedByCategory);
}

// Example 3: Why `initialValue` Matters (Empty Arrays & Object Arrays)
function initialValueImportanceExample() {
  console.log("\n--- Example 3: Importance of initialValue ---");

  // 1) Empty array WITH initialValue -> safely returns initialValue (0)
  const emptyCart = [];
  const safeTotal = emptyCart.reduce(function (acc, item) {
    return acc + item.price;
  }, 0);
  console.log("Empty cart total (with initialValue 0):", safeTotal); // 0

  // 2) Object array WITHOUT initialValue -> BUG! `acc` becomes the first OBJECT!
  const items = [{ price: 10 }, { price: 20 }];
  const buggySum = items.reduce(function (acc, item) {
    return acc + item.price; // On 1st step: ({ price: 10 }) + 20 -> "[object Object]20"!
  });
  console.log("Buggy sum (no initialValue on objects):", buggySum);

  // Correct: pass `0` as initialValue so `acc` starts as a number!
  const correctSum = items.reduce(function (acc, item) {
    return acc + item.price;
  }, 0);
  console.log("Correct sum (with initialValue 0):", correctSum); // 30
}


// ============================================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================================
/*
Let's trace `totalSpent` in `beginnerReduceExample()`:
`const expenses = [15, 30, 5, 50];`
`expenses.reduce((acc, curr) => acc + curr, 0)`

Because `initialValue` (`0`) IS provided, JS starts at index `0`:
- Start: `acc = 0`
- Step 1 (index 0, `curr = 15`): `0 + 15` -> returns `15` -> `acc` becomes `15`
- Step 2 (index 1, `curr = 30`): `15 + 30` -> returns `45` -> `acc` becomes `45`
- Step 3 (index 2, `curr = 5`):  `45 + 5`  -> returns `50` -> `acc` becomes `50`
- Step 4 (index 3, `curr = 50`): `50 + 50` -> returns `100` -> `acc` becomes `100`
- Loop ends -> `reduce` returns `100`.

Note what happens if `initialValue` is OMITTED on `[15, 30, 5, 50]`:
- `acc` defaults to `expenses[0]` (`15`) and the callback runs starting at index `1` (`curr = 30`)!
- That's 3 iterations instead of 4 — and crashes on `[]` or breaks on objects!

Expected Output for `beginnerReduceExample()`:
--- Example 1: Beginner reduce Basics ---
Total spent: 100
Highest expense: 50
*/


// ============================================================================
// H. COMMON MISTAKES
// ============================================================================

function commonMistakesExample() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Calling reduce() on an empty array WITHOUT initialValue -> TypeError!
  const emptyList = [];
  try {
    emptyList.reduce(function (acc, n) {
      return acc + n;
    }); // No initialValue!
  } catch (err) {
    console.log("Error:", err.name, "-", err.message);
  }

  // Mistake 2: Forgetting to `return` the accumulator inside the reducer!
  const nums = [1, 2, 3];
  const forgotReturn = nums.reduce(function (acc, n) {
    acc + n; // Forgot `return`! Next `acc` becomes `undefined`!
  }, 0);
  console.log("Mistake 2 (forgot return):", forgotReturn); // undefined

  // Mistake 3: Forgetting `return groups` after `groups[key].push(...)`!
  // `Array.prototype.push()` returns the NEW LENGTH (a number), NOT the array/object!
  // Doing `return groups[key].push(item)` turns `acc` into a number on iteration 2 -> TypeError!
  try {
    [{ k: "a" }, { k: "b" }].reduce(function (acc, item) {
      if (!acc[item.k]) acc[item.k] = [];
      return acc[item.k].push(item); // BUG: returns 1 instead of `acc`!
    }, {});
  } catch (err) {
    console.log("Error:", err.name, "-", err.message);
  }
}


// ============================================================================
// I. WHEN SHOULD I USE IT?
// ============================================================================
/*
`map` vs `filter` vs `reduce` — quick decision guide:
- Use `.map()` when:    You have N items and want N transformed items (`[A, B] -> [A', B']`).
- Use `.filter()` when: You have N items and want <= N matching items (`[A, B, C] -> [A, C]`).
- Use `.reduce()` when: You have N items and want 1 combined value — a sum, a
  frequency counter, a grouped object, or a lookup dictionary (`[A, B, C] -> X`).

Readability note:
Don't force `reduce` when a simple `for...of` loop or `.filter().map()` is much
easier for your teammates to read! Use `reduce` where accumulation/grouping is clear.
*/


// ============================================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================================
/*
1. Always pass `initialValue`! Why?
   - Without `initialValue`, `acc` defaults to `arr[0]` and iteration starts at index 1.
   - On an empty array `[]`, omitting `initialValue` throws a `TypeError: Reduce of
     empty array with no initial value`.
   - On an array of objects, omitting `initialValue` makes `acc` an object instead
     of a number/object bucket, causing bugs like `"[object Object]20"`.
2. Every branch of your reducer MUST `return` the accumulator (otherwise `acc`
   becomes `undefined` on the next iteration).
3. You can implement BOTH `.map()` and `.filter()` using `.reduce()`, which is a
   popular live-coding interview question!
4. Time complexity is O(n) — single pass. Avoid copying the accumulator with
   `{ ...acc }` or `[...acc]` on every iteration inside huge arrays (10,000+ items),
   because spreading inside `reduce` turns an O(n) loop into O(n^2)! Mutating the
   freshly created local `initialValue` accumulator is standard and O(n).
5. `reduceRight()` works identically from the last index down to index 0 (useful
   for right-to-left function composition `compose(f, g, h)`).
*/


// ============================================================================
// K. QUICK REVISION
// ============================================================================
/*
- `reduce((acc, curr) => ..., initialValue)` folds an array into a single result.
- Whatever the callback returns becomes `acc` for the next element.
- ALWAYS provide `initialValue` (`0`, `{}`, `[]`) to handle empty arrays & object arrays safely.
- `map` = transform 1-to-1; `filter` = keep subset; `reduce` = combine into any single value.
*/


// ============================================================================
// L. PRACTICE QUESTIONS
// ============================================================================
/*
Question 1:
Use `.reduce()` to count how many times each word appears in:
  const words = ["js", "react", "js", "node", "react", "js"];
Expected:
  { js: 3, react: 2, node: 1 }
Hint: Start with `{}`, and do `counts[word] = (counts[word] || 0) + 1; return counts;`.

Question 2 (Classic Interview Question):
Implement `myMap(arr, fn)` using `.reduce()` (without calling `.map()`).
Hint: Start with `[]`, push `fn(item, index, arr)` into `acc`, and return `acc`.
Expected:
  myMap([1, 2, 3], (x) => x * 10) -> [10, 20, 30]
*/


// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
beginnerReduceExample();
practicalCartAndGroupingExample();
initialValueImportanceExample();
commonMistakesExample();
