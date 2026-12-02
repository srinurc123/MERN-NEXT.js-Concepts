/*
================================================================================
A. CONCEPT NAME: Object.keys, Object.values, Object.entries, and Object.fromEntries
================================================================================

B. WHAT IS IT?
Unlike Arrays, plain JavaScript Objects do NOT have built-in `.map()`,
`.filter()`, or `.reduce()` methods. To loop over or transform an object cleanly,
JavaScript provides four static methods on `Object`:
1. `Object.keys(obj)`
   Returns an array of the object's own enumerable string keys: `["a", "b"]`.
2. `Object.values(obj)`
   Returns an array of the object's own enumerable property values: `[1, 2]`.
3. `Object.entries(obj)`
   Returns an array of `[key, value]` pairs: `[["a", 1], ["b", 2]]`.
4. `Object.fromEntries(iterable)` (ES2019)
   Does the reverse of `Object.entries`: takes an array (or `Map`) of
   `[key, value]` pairs and builds a brand-new object `{ a: 1, b: 2 }`.

("Own" means directly on the object, not inherited; "enumerable" means visible
during normal property iteration, which is true for all regular `{}` properties.)

C. WHY DO WE NEED IT?
Almost every real application needs to iterate over or reshape objects:
- React: Rendering a dashboard card for every metric in an object:
  `Object.entries(metrics).map(([label, value]) => ...)`
- Next.js / Frontend API calls: Removing empty/null filter values from a search
  form before building query parameters.
- Node.js: Summing invoice line-item totals with `Object.values()`, validating
  required fields with `Object.keys()`, or indexing an array of DB records by
  `id` using `Object.fromEntries()`.

D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
Imagine a spice rack with labeled jars: `{ turmeric: 50, cumin: 30, chili: 40 }`.
- `Object.keys(rack)` -> Writes down just the jar labels on a checklist:
  `["turmeric", "cumin", "chili"]`.
- `Object.values(rack)` -> Weighs just the amounts inside the jars:
  `[50, 30, 40]`.
- `Object.entries(rack)` -> Creates pairs of `[label, weight]` cards:
  `[["turmeric", 50], ["cumin", 30], ["chili", 40]]`.
- `Object.fromEntries(cards)` -> Takes your edited/filtered cards and builds a
  brand-new spice rack from them!

E. SYNTAX
--------------------------------------------------------------------------------
const scores = { math: 90, english: 85, science: 95 };

Object.keys(scores);    // ["math", "english", "science"]
Object.values(scores);  // [90, 85, 95]
Object.entries(scores); // [["math", 90], ["english", 85], ["science", 95]]

// Transforming an object: entries -> array methods -> Object.fromEntries
const bonusScores = Object.fromEntries(
  Object.entries(scores).map(([subject, mark]) => [subject, mark + 5])
);
// { math: 95, english: 90, science: 100 }
--------------------------------------------------------------------------------
*/

// ============================================================================
// F. EXAMPLES
// ============================================================================

// Example 1 (Beginner-friendly): Calculating cart totals, iterating entries,
// and applying a discount using Object.keys / values / entries / fromEntries.
function basicKeysValuesEntriesExample() {
  console.log("--- Example 1: Basic Keys, Values, Entries & fromEntries ---");

  const groceryPrices = {
    milk: 60,
    bread: 45,
    eggs: 90,
  };

  // 1. Object.keys() -> list of item names
  const itemNames = Object.keys(groceryPrices);
  console.log("Item names:", itemNames, "| Count:", itemNames.length);

  // 2. Object.values() -> sum all prices with Array.prototype.reduce
  const totalBill = Object.values(groceryPrices).reduce((sum, price) => sum + price, 0);
  console.log("Total bill:", totalBill);

  // 3. Object.entries() -> loop cleanly with array destructuring `[item, price]`
  console.log("Receipt:");
  for (const [item, price] of Object.entries(groceryPrices)) {
    console.log(`  - ${item}: Rs.${price}`);
  }

  // 4. Object.entries() + .map() + Object.fromEntries() -> 10% discount on all items
  const discountedPrices = Object.fromEntries(
    Object.entries(groceryPrices).map(([item, price]) => [item, price * 0.9])
  );
  console.log("Discounted prices:", discountedPrices);
  console.log("Original milk price (unchanged):", groceryPrices.milk);
}

// Example 2 (Practical real-world): Cleaning API query filters, building a fast
// lookup map by ID, and converting a FormData/Map-like structure into an object.
function practicalTransformationsExample() {
  console.log("\n--- Example 2: Filtering API Params & Indexing Records ---");

  // Part A: Cleaning optional search filters in React / Next.js before calling an API
  const searchFilters = {
    query: "laptop",
    brand: "",          // empty string -> should be omitted
    minPrice: 30000,
    maxPrice: undefined,// undefined -> should be omitted
    inStock: true,
    category: null,     // null -> should be omitted
  };

  const cleanFilters = Object.fromEntries(
    Object.entries(searchFilters).filter(
      ([, value]) => value !== undefined && value !== null && value !== ""
    )
  );
  console.log("Clean API filters:", cleanFilters);

  // Part B: Turning an array of API user records into an ID-indexed dictionary
  // (Great for O(1) lookups instead of calling `.find()` repeatedly)
  const usersFromApi = [
    { id: "u1", name: "Riya", role: "admin" },
    { id: "u2", name: "Dev", role: "editor" },
    { id: "u3", name: "Zoya", role: "viewer" },
  ];

  const usersById = Object.fromEntries(
    usersFromApi.map((user) => [user.id, user])
  );
  console.log("Lookup u2 directly:", usersById["u2"]);

  // Part C: Converting a JavaScript `Map` into a plain JSON-friendly object
  const featureFlags = new Map([
    ["newCheckout", true],
    ["aiSearch", false],
  ]);
  const flagsObject = Object.fromEntries(featureFlags);
  console.log("Map converted to object:", flagsObject);
}

// ============================================================================
// G. STEP-BY-STEP EXECUTION (Tracing Example 1)
// ============================================================================
/*
Let's trace `basicKeysValuesEntriesExample()`:
1. `groceryPrices` is `{ milk: 60, bread: 45, eggs: 90 }`.
2. `Object.keys(groceryPrices)` collects all own enumerable string keys into a
   new array: `["milk", "bread", "eggs"]`. `.length` is `3`.
3. `Object.values(groceryPrices)` returns `[60, 45, 90]`. `.reduce(...)` adds
   `0 + 60 + 45 + 90` = `195`.
4. `Object.entries(groceryPrices)` returns `[["milk", 60], ["bread", 45], ["eggs", 90]]`.
   The `for...of` loop destructures each 2-element inner array into `item` and `price`.
5. For `discountedPrices`:
   - `Object.entries(groceryPrices)` produces the 3 `[item, price]` pairs.
   - `.map(([item, price]) => [item, price * 0.9])` transforms them to:
     `[["milk", 54], ["bread", 40.5], ["eggs", 81]]`.
   - `Object.fromEntries(...)` builds a NEW object `{ milk: 54, bread: 40.5, eggs: 81 }`.
   - `groceryPrices` itself is never modified (`groceryPrices.milk` stays `60`).

Expected Output (when running `node object-keys-values-entries.js`):
--------------------------------------------------------------------------------
--- Example 1: Basic Keys, Values, Entries & fromEntries ---
Item names: [ 'milk', 'bread', 'eggs' ] | Count: 3
Total bill: 195
Receipt:
  - milk: Rs.60
  - bread: Rs.45
  - eggs: Rs.90
Discounted prices: { milk: 54, bread: 40.5, eggs: 81 }
Original milk price (unchanged): 60

--- Example 2: Filtering API Params & Indexing Records ---
Clean API filters: { query: 'laptop', minPrice: 30000, inStock: true }
Lookup u2 directly: { id: 'u2', name: 'Dev', role: 'editor' }
Map converted to object: { newCheckout: true, aiSearch: false }
--------------------------------------------------------------------------------
*/

// ============================================================================
// H. COMMON MISTAKES
// ============================================================================
function commonMistakesObjectIteration() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Using `for...in` without `Object.hasOwn` (can leak prototype keys)
  const parent = { inheritedFlag: true };
  const child = Object.create(parent);
  child.ownName = "Sensor-1";

  const keysFromForIn = [];
  for (const key in child) {
    keysFromForIn.push(key); // Includes "inheritedFlag"!
  }
  console.log("Mistake 1 (`for...in` includes prototype):", keysFromForIn);
  console.log("Mistake 1 (CORRECT `Object.keys` own only):", Object.keys(child));

  // Mistake 2: Assuming key order is always insertion order for numeric-like keys
  const mixedKeys = {
    b: "second",
    10: "ten",
    2: "two",
    a: "first",
  };
  // JS sorts non-negative integer-index keys in ascending numeric order FIRST,
  // then string keys in insertion order!
  console.log("Mistake 2 (Key order with numbers):", Object.keys(mixedKeys));

  // Mistake 3: Passing invalid items (not [key, value] pairs) to Object.fromEntries
  try {
    // WRONG: Array of strings instead of array of [key, value] pairs
    Object.fromEntries(["a", "b"]);
  } catch (err) {
    console.log("Mistake 3 Error:", err.name, "-", err.message);
  }

  // Mistake 4: Calling `obj.keys()` instead of `Object.keys(obj)`
  const sample = { x: 1 };
  try {
    sample.keys(); // Plain objects do NOT have a `.keys()` method (Maps/Arrays do!)
  } catch (err) {
    console.log("Mistake 4 Error:", err.name, "-", err.message);
  }
}

// ============================================================================
// I. WHEN SHOULD I USE IT?
// ============================================================================
/*
- Use `Object.keys(obj)` when you only need property names (e.g., checking if an
  object is empty: `Object.keys(obj).length === 0`, or validating required keys).
- Use `Object.values(obj)` when you only need the values (e.g., summing scores,
  checking if all form fields are valid).
- Use `Object.entries(obj)` when you need BOTH keys and values (e.g., rendering
  key-value rows in React, building query strings, or transforming an object).
- Use `Object.fromEntries(entries)` to turn filtered/mapped `[key, value]` pairs,
  a `Map`, or `URLSearchParams` back into a plain object without mutation.
*/

// ============================================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================================
/*
1. `Object.keys(obj)` vs `for...in`:
   - `Object.keys(obj)` returns ONLY own enumerable string keys as an Array.
   - `for...in` loops over own AND inherited enumerable string keys from the
     prototype chain (unless guarded with `if (Object.hasOwn(obj, key))`).
2. What is excluded by `Object.keys/values/entries`?
   - Inherited prototype properties.
   - Non-enumerable properties (e.g., `array.length` or properties created with
     `Object.defineProperty(..., { enumerable: false })`).
   - `Symbol` keys (to get Symbols, use `Object.getOwnPropertySymbols(obj)`).
3. Property Ordering Rules in Modern JS (ES2015+):
   - 1st: Array-index keys (`"0"`, `"1"`, `"2"`, ...) sorted numerically ascending.
   - 2nd: Other string keys in insertion order.
   - 3rd: Symbol keys in insertion order (ignored by `Object.keys`).
4. How to check if an object is empty:
   - Standard answer: `Object.keys(obj).length === 0` (ensure `obj !== null && typeof obj === "object"`).
5. `Object.entries` + `Object.fromEntries` is the idiomatic way to implement
   `filterObject` or `mapObjectValues` immutably without third-party libraries
   like Lodash.
*/

// ============================================================================
// K. QUICK REVISION
// ============================================================================
/*
- `Object.keys(obj)` -> array of own enumerable keys.
- `Object.values(obj)` -> array of own enumerable values.
- `Object.entries(obj)` -> array of `[key, value]` pairs.
- `Object.fromEntries(pairs)` -> creates a new object from `[key, value]` pairs (or a `Map`).
- Combine `Object.entries` + `.filter`/`.map` + `Object.fromEntries` to
  transform objects immutably.
*/

// ============================================================================
// L. PRACTICE QUESTIONS
// ============================================================================
/*
Question 1:
Write a function `pickKeys(obj, allowedKeys)` that returns a new object
containing ONLY the properties whose keys are in `allowedKeys`.
Hint: Use `Object.entries(obj)`, `.filter(...)`, and `Object.fromEntries(...)`.
Expected behavior:
- `pickKeys({ a: 1, b: 2, c: 3 }, ["a", "c"])` -> `{ a: 1, c: 3 }`

Question 2:
Given `const salaries = { alice: 50000, bob: 75000, charlie: 60000 };`
1) Find the total salary budget using `Object.values`.
2) Find the name of the highest-paid employee using `Object.entries`.
Hint: Use `.reduce` on `Object.entries(salaries)`.
Expected behavior: Total is `185000`, highest-paid employee is `"bob"`.
*/

// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
basicKeysValuesEntriesExample();
practicalTransformationsExample();
commonMistakesObjectIteration();
