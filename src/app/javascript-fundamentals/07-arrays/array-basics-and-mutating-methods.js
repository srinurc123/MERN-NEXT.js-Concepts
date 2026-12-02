// ============================================================
// A. CONCEPT NAME: Array Basics & Mutating vs Non-Mutating Methods
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
An `Array` is an ordered, zero-indexed list of values (`[10, 20, 30]`).
Array methods fall into two critical groups:
1. **Mutating** (change the original array in place):
   `push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`.
2. **Non-Mutating** (return a NEW array/value, leaving the original untouched):
   `slice`, `concat`, `toSorted`, `toReversed`, `toSpliced` (ES2023), `includes`, `indexOf`, `join`.
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Storing ordered lists (users, cart items, API records, history stacks).
- Knowing mutating vs non-mutating is CRITICAL in React/Redux: mutating state directly
  (`items.push(x)`) causes React to skip re-renders! Always return a new array.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
- `push` / `pop` = Stack of plates: fast to add/remove from the **top** (end of array, O(1)).
- `unshift` / `shift` = Line at a counter: adding/removing at the **front** forces
  everyone behind to shift seats (slower, O(n)).
- `slice` = Photocopying pages 2–4 (original book untouched).
- `splice` = Cutting/inserting pages directly into the original book (mutates!).
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
// End (O(1)) & Start (O(n))
arr.push(x);    arr.pop();       // add/remove at end
arr.unshift(x); arr.shift();     // add/remove at start

// Non-mutating copy of part:
arr.slice(startIndex, endExclusive);

// Mutating remove/insert:
arr.splice(startIndex, deleteCount, ...itemsToInsert);

// Safe numeric sort (non-mutating copy first):
const sorted = [...nums].sort((a, b) => a - b);
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): push/pop/shift/unshift + slice vs splice
console.log("--- Example 1 ---");
const queue = ["A", "B"];
queue.push("C");          // ["A", "B", "C"]
const first = queue.shift(); // removes "A" -> ["B", "C"]
console.log("Removed first:", first, "| Remaining:", queue);

const letters = ["a", "b", "c", "d"];
const part = letters.slice(1, 3); // non-mutating: ["b", "c"]
console.log("slice(1,3):", part, "| original:", letters);

letters.splice(1, 2, "X");        // mutating: removes 2 items at index 1, inserts "X"
console.log("After splice(1, 2, 'X'):", letters); // ["a", "X", "d"]

// Example 2 (Practical): React-safe immutable update + Numeric sorting
console.log("\n--- Example 2 ---");
const scores = [40, 100, 5, 25];

// Non-mutating numeric sort (remember `.sort()` mutates AND sorts alphabetically by default!)
const ascending = [...scores].sort((a, b) => a - b);
console.log("Original scores:", scores);
console.log("Sorted ascending:", ascending);

// Immutable remove item by index (like removing a cart item in React state)
const cart = ["Book", "Pen", "Bag"];
const removeIndex = 1;
const updatedCart = [...cart.slice(0, removeIndex), ...cart.slice(removeIndex + 1)];
console.log("Cart without index 1:", updatedCart, "| Old cart intact:", cart);

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Numeric sort in Example 2)
// ============================================================
1. `[...scores]` creates a shallow copy `[40, 100, 5, 25]` so `scores` is safe.
2. `.sort((a, b) => a - b)` compares pairs:
   - Negative result (`a < b`): `a` comes before `b`.
   - Positive result (`a > b`): `b` comes before `a`.
   - `0`: keep relative order.
3. Result: `[5, 25, 40, 100]`.

Expected Output:
--- Example 1 ---
Removed first: A | Remaining: [ 'B', 'C' ]
slice(1,3): [ 'b', 'c' ] | original: [ 'a', 'b', 'c', 'd' ]
After splice(1, 2, 'X'): [ 'a', 'X', 'd' ]

--- Example 2 ---
Original scores: [ 40, 100, 5, 25 ]
Sorted ascending: [ 5, 25, 40, 100 ]
Cart without index 1: [ 'Book', 'Bag' ] | Old cart intact: [ 'Book', 'Pen', 'Bag' ]
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Calling `.sort()` on numbers without a comparator!
const nums = [10, 2, 1, 20];
console.log("Mistake 1 (default string sort):", [...nums].sort()); // [1, 10, 2, 20]!!
console.log("Mistake 1 (numeric sort):       ", [...nums].sort((a, b) => a - b));

// 2. Checking `indexOf(NaN)` instead of `includes(NaN)`
const vals = [1, NaN, 3];
console.log("Mistake 2 (indexOf NaN):", vals.indexOf(NaN));   // -1 (uses ===)
console.log("Mistake 2 (includes NaN):", vals.includes(NaN)); // true (uses SameValueZero!)

// 3. Using `typeof arr` expecting `"array"` -> returns `"object"`! Use `Array.isArray(arr)`.
console.log("Mistake 3 (Array.isArray):", Array.isArray(vals)); // true

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- In React/Redux state: ALWAYS use non-mutating patterns (`slice`, `filter`, `[...arr]`, `toSorted`).
- In algorithms / performance loops: `push`/`pop` are O(1); `shift`/`unshift`/`splice` are O(n).
- Use `.at(-1)` (ES2022) to cleanly read the last element instead of `arr[arr.length - 1]`.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. Why does `[10, 2, 1].sort()` return `[1, 10, 2]`?
   Because default `.sort()` converts elements to **strings** and compares UTF-16 code units (`"10" < "2"`).
2. `slice` vs `splice`: `slice` is non-mutating (copies a range); `splice` mutates (removes/inserts in place).
3. `includes` vs `indexOf`: `includes` returns boolean and correctly finds `NaN`; `indexOf` returns index/-1 and fails on `NaN`.
4. `arr.length = 0` empties an array in place; `const arr = []` protects reassignment, NOT mutation (`arr.push()` still works!).
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- `const` on an array allows `.push()`/`.pop()`, only blocks `arr = ...` reassignment.
- Mutating: `push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`.
- Non-mutating: `slice`, `concat`, `includes`, `toSorted`, `toReversed`.
- Always pass `(a, b) => a - b` when sorting numbers, and copy `[...arr]` first if needed.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Sort `[{ name: "A", price: 300 }, { name: "B", price: 100 }]` by `price` descending
    without mutating the original array.
    Hint: `[...items].sort((a, b) => b.price - a.price)`.

Q2. What does `const a = [1, 2, 3]; console.log(a.slice(-2), a.at(-1));` print?
    Hint: Negative indices count from the end! Answer: `[2, 3]` and `3`.
*/
