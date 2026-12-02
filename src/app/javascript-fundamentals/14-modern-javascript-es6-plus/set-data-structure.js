// ============================================================
// A. CONCEPT NAME: Set Data Structure (and WeakSet Note)
// ============================================================

/*
B. WHAT IS IT?
`Set` is a built-in ES6 collection that stores ONLY UNIQUE values (no duplicates).
Main methods: `.add(val)`, `.has(val)`, `.delete(val)`, `.clear()`, and `.size`.
(Note: `WeakSet` is a special Set holding only objects weakly so GC can clean them
up—rarely used directly in daily app code.)

C. WHY DO WE NEED IT?
1. Instantly remove duplicates from an array (`[...new Set(arr)]`).
2. Ultra-fast `O(1)` membership lookup (`set.has(id)`) compared to `array.includes(id)` `O(n)`.

D. REAL-LIFE EXAMPLE
A guest list at a VIP event: even if someone submits their name twice, they only
appear ONCE on the list, and checking if a name is on the list is instant.

E. SYNTAX
const tags = new Set(["js", "react", "js"]);
tags.add("node");
tags.has("react"); // true
const uniqueArr = [...tags]; // ["js", "react", "node"]
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Deduplicating an Array & Fast `.has()` Check
const rawIds = [101, 102, 101, 103, 102, 104];
const uniqueIds = [...new Set(rawIds)];
console.log("Unique IDs:", uniqueIds); // [101, 102, 103, 104]

const allowedRoles = new Set(["admin", "editor"]);
console.log("Is editor allowed?", allowedRoles.has("editor")); // true
console.log("Size:", allowedRoles.size); // 2

// Example 2 (Real-World): Tracking Selected Items & Fast Array Intersection
const selectedIds = new Set(["p1", "p3"]);
const products = [
  { id: "p1", name: "Laptop" },
  { id: "p2", name: "Mouse" },
  { id: "p3", name: "Keyboard" },
];

// O(1) lookup per product instead of nested array.includes()!
const selectedProducts = products.filter((p) => selectedIds.has(p.id));
console.log("Selected products:", selectedProducts);

// 3. `WeakSet`: track object references weakly (e.g., visited objects during cloning)
const visited = new WeakSet();
const node = { name: "root" };
visited.add(node);
console.log("WeakSet tracks node?", visited.has(node));

/*
G. STEP-BY-STEP EXECUTION
1. `new Set(rawIds)` drops duplicate `101` and `102`, preserving insertion order.
2. `[...new Set(rawIds)]` spreads the Set back into a regular Array.
3. `products.filter((p) => selectedIds.has(p.id))` checks membership in `O(1)` time.

Expected Output:
Unique IDs: [ 101, 102, 103, 104 ]
Is editor allowed? true
Size: 2
Selected products: [ { id: 'p1', name: 'Laptop' }, { id: 'p3', name: 'Keyboard' } ]
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Using `.length` instead of `.size` (`set.length` is `undefined`!).
// Mistake 2: Expecting `new Set([{ a: 1 }, { a: 1 }])` to deduplicate objects—
//   two separate `{ a: 1 }` objects have different memory references, so BOTH stay!

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Removing duplicates from arrays of primitives (IDs, tags, emails).
// - Replacing `arr.includes()` inside loops when checking thousands of items.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Does `Set` preserve insertion order? YES.
// 2. How does `Set` treat `NaN`? Unlike `===`, `Set` treats `NaN` as equal to `NaN`
//    (only stored once!).
// 3. `Set` vs `WeakSet`: `WeakSet` accepts ONLY objects, isn't iterable, and allows GC.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - `Set` stores unique values in insertion order.
// - `[...new Set(arr)]` is the cleanest way to deduplicate primitives.
// - Use `.size` (not `.length`) and `.has()` for fast `O(1)` lookups.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. Write a one-liner to check if an array has any duplicate numbers using `Set`.
//    (Hint: `new Set(arr).size !== arr.length`)
// 2. What is the `.size` of `new Set([NaN, NaN, 1])`? (Answer: 2)
