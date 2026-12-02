// ============================================================
// A. CONCEPT NAME: Array Iteration Methods (map, filter, reduce, find, some, every)
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
Declarative, non-mutating array methods that take a callback `(item, index, arr)`:
- `map`: Transforms every item -> returns NEW array of the **same length**.
- `filter`: Keeps items passing a true/false test -> returns NEW array (<= length).
- `reduce`: Combines all items into ONE value (number, object, array) using an accumulator.
- `find` / `findIndex`: Returns the FIRST matching item (or `undefined`) / its index (`-1`).
- `some` / `every`: Returns boolean (`some` = at least one true; `every` = all true). Both short-circuit!
- `flatMap`: `map` + flatten 1 level (`flat(1)`).
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Replaces manual `for` + `push` boilerplate with readable intent.
- `map` is the #1 pattern for rendering lists in React JSX (`items.map(item => <Card key={item.id} />)`).
- `reduce` builds totals, frequency maps, and `groupBy` dictionaries cleanly.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
Factory assembly line on a box of apples:
- `map`: Wash and sticker EVERY apple (same count out).
- `filter`: Keep ONLY ripe apples (fewer out).
- `find`: Grab the FIRST bruised apple and stop looking.
- `some`: "Is AT LEAST ONE apple rotten?" (stops at first rotten one).
- `every`: "Are ALL apples fresh?" (stops at first rotten one).
- `reduce`: Juice ALL apples into ONE bottle!
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
const doubled = nums.map((n) => n * 2);
const evens   = nums.filter((n) => n % 2 === 0);
const first   = nums.find((n) => n > 10);
const hasNeg  = nums.some((n) => n < 0);
const allPos  = nums.every((n) => n > 0);
const sum     = nums.reduce((acc, cur) => acc + cur, 0); // always pass initialValue `0`!
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): map, filter, find, some, every
console.log("--- Example 1 ---");
const users = [
  { id: 1, name: "Asha", active: true, age: 24 },
  { id: 2, name: "Ravi", active: false, age: 17 },
  { id: 3, name: "Neha", active: true, age: 29 },
];

const activeNames = users.filter((u) => u.active).map((u) => u.name);
const firstMinor = users.find((u) => u.age < 18);
const hasInactive = users.some((u) => !u.active);
const allAdults = users.every((u) => u.age >= 18);

console.log("Active names:", activeNames); // ["Asha", "Neha"]
console.log("First minor:", firstMinor?.name); // "Ravi"
console.log("hasInactive:", hasInactive, "| allAdults:", allAdults); // true | false

// Example 2 (Practical): `reduce` to compute total + group items by category
console.log("\n--- Example 2: reduce ---");
const orders = [
  { category: "books", amount: 300 },
  { category: "tech", amount: 1200 },
  { category: "books", amount: 200 },
];

const totalRevenue = orders.reduce((sum, o) => sum + o.amount, 0);

const byCategory = orders.reduce((acc, o) => {
  acc[o.category] = (acc[o.category] || 0) + o.amount;
  return acc; // MUST return accumulator on every step!
}, {});

console.log("Total revenue:", totalRevenue); // 1700
console.log("By category:", byCategory);     // { books: 500, tech: 1200 }

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (totalRevenue reduce in Example 2)
// ============================================================
1. Initial `sum = 0` (passed as 2nd argument to `.reduce`).
2. Item 1 (`amount: 300`): `0 + 300` -> returns `300`.
3. Item 2 (`amount: 1200`): `300 + 1200` -> returns `1500`.
4. Item 3 (`amount: 200`): `1500 + 200` -> returns `1700`.

Expected Output:
--- Example 1 ---
Active names: [ 'Asha', 'Neha' ]
First minor: Ravi
hasInactive: true | allAdults: false

--- Example 2: reduce ---
Total revenue: 1700
By category: { books: 500, tech: 1200 }
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Calling `.reduce()` on an empty array WITHOUT an initialValue -> TypeError!
try {
  [].reduce((a, b) => a + b);
} catch (err) {
  console.log("Mistake 1 (empty reduce no init):", err.message);
}
console.log("Mistake 1 Fixed:", [].reduce((a, b) => a + b, 0)); // 0

// 2. Forgetting `return` inside `.map` or `.reduce` when using `{}`!
const badMap = [1, 2].map((n) => { n * 2; }); // missing `return`!
console.log("Mistake 2 (missing return in map):", badMap); // [undefined, undefined]

// 3. Using `.map()` just for side effects (`console.log`) -> use `.forEach()` or `for...of` instead!

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- `map`: Transform every element (1-to-1).
- `filter`: Remove unwanted elements.
- `find`: Need just ONE matching element (stops early!).
- `some` / `every`: Need boolean check across items (stops early!).
- `reduce`: Aggregate into a number, object, or flattened structure.
- `for...of`: When you need `break` or `await` sequentially.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. `map` vs `forEach`: `map` returns a NEW array (chainable); `forEach` returns `undefined` (for side effects).
2. `filter` vs `find`: `filter` scans the whole array and returns an `Array`; `find` stops on the first match and returns the item (or `undefined`).
3. Always pass `initialValue` to `reduce`: prevents `TypeError` on `[]` and ensures accumulator has the right type on item 0.
4. `[].every(fn)` returns `true` (vacuous truth!), while `[].some(fn)` returns `false`.
5. `flatMap` maps and flattens 1 level in a single pass (`["a b", "c"].flatMap(s => s.split(" "))` -> `["a", "b", "c"]`).
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- `map` = transform all; `filter` = keep matching; `find` = first match.
- `some` = any match (boolean); `every` = all match (boolean).
- `reduce(fn, init)` = fold into one value; ALWAYS pass `init` and `return acc`.
- None of these mutate the original array (unless your callback mutates objects inside it).
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Use `reduce` to count occurrences in `["a", "b", "a", "c", "b", "a"]`.
    Hint: `acc[item] = (acc[item] || 0) + 1; return acc;` with `{}`. Expected: `{ a: 3, b: 2, c: 1 }`.

Q2. Implement `myMap(arr, cb)` from scratch using a `for` loop.
    Hint: Create `const out = []`, loop `i`, push `cb(arr[i], i, arr)`, return `out`.
*/
