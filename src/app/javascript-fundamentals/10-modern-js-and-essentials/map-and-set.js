// ============================================================
// A. CONCEPT NAME: Map, Set, WeakMap, and WeakSet
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
ES6 collections built for specific lookup and uniqueness tasks:
1. `Set`: Stores **unique** values only (duplicates ignored automatically). Fast O(1) `.has()`.
2. `Map`: Key-value store where **keys can be ANY type** (objects, functions, numbers, strings),
   preserves insertion order, and has `.size`.
3. `WeakMap` / `WeakSet`: Keys (`WeakMap`) or values (`WeakSet`) MUST be objects, held
   **weakly** — if no other reference exists, garbage collector frees them (no memory leak!).
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- `Set`: Instant array deduplication (`[...new Set(arr)]`) and fast O(1) membership checks
  (`allowedIds.has(id)` vs slow O(n) `arr.includes(id)`).
- `Map`: Cleaner & safer than `{}` for dynamic hash maps (no prototype key collisions like
  `"toString"` or `"constructor"`!) and caching metadata per object.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
- `Set` = A VIP guest list where each name can appear only once.
- `Map` = Coat-check tags where ANY item (not just a string label) can be used as a key.
- `WeakMap` = Sticky notes attached to laptops: once a laptop is thrown away,
  the sticky note disappears automatically (garbage collected)!
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
const s = new Set([1, 2, 2]);  // {1, 2} -> s.add(3), s.has(2), s.delete(1), s.size
const m = new Map();           // m.set(key, val), m.get(key), m.has(key), m.size
const wm = new WeakMap();      // object keys only; NOT iterable, no `.size`
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Deduplicating arrays with Set + Object keys in Map
console.log("--- Example 1 ---");
const rawIds = [10, 20, 10, 30, 20];
const uniqueIds = [...new Set(rawIds)]; // instant dedupe!
console.log("Unique IDs:", uniqueIds);

const userMeta = new Map();
const userObj = { id: 1 };
userMeta.set(userObj, { lastLogin: "Today" }); // Object used as key!
console.log("Map lookup by object:", userMeta.get(userObj), "| size:", userMeta.size);

// Example 2 (Practical): O(n) Two-Sum using Set + WeakMap private cache
function hasPairSum(nums, target) {
  const seen = new Set(); // O(1) lookup beats O(n) nested loop!
  for (const n of nums) {
    if (seen.has(target - n)) return true;
    seen.add(n);
  }
  return false;
}

const requestCounts = new WeakMap();
function trackObject(obj) {
  requestCounts.set(obj, (requestCounts.get(obj) || 0) + 1);
  return requestCounts.get(obj);
}

console.log("\n--- Example 2 ---");
console.log("hasPairSum([2, 7, 11], 9):", hasPairSum([2, 7, 11], 9)); // true
const req = { path: "/api" };
console.log("WeakMap track count:", trackObject(req), trackObject(req)); // 1, 2

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (hasPairSum([2, 7, 11], 9))
// ============================================================
1. `seen = Set {}`.
2. `n = 2`: `seen.has(9 - 2 = 7)` is false -> `seen.add(2)` -> `{2}`.
3. `n = 7`: `seen.has(9 - 7 = 2)` is TRUE -> returns `true` immediately!

Expected Output:
--- Example 1 ---
Unique IDs: [ 10, 20, 30 ]
Map lookup by object: { lastLogin: 'Today' } | size: 1

--- Example 2 ---
hasPairSum([2, 7, 11], 9): true
WeakMap track count: 1 2
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Using bracket notation `map["a"] = 1` on a `Map`!
//    That adds a plain object property instead of using `.set("a", 1)` (`.get("a")` stays `undefined`!).
const m = new Map();
m["a"] = 1; // WRONG!
console.log("Mistake 1 (m.get('a') after m['a']=1):", m.get("a"), "| m.size:", m.size); // undefined | 0

// 2. Expecting `Set` to deduplicate two separate `{ id: 1 }` objects -> objects compare by reference!
console.log("Mistake 2 (two {id:1} in Set):", new Set([{ id: 1 }, { id: 1 }]).size); // 2!

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- `Set`: Remove duplicate primitives, fast `.has()` lookups, DSA algorithms.
- `Map`: Frequent add/delete, non-string keys, guaranteed key order, or avoiding prototype keys.
- `WeakMap`: Caching/attaching metadata to objects/DOM nodes without causing memory leaks.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. `Map` vs `{}` Object:
   - `Map` allows ANY key type; `{}` coerces keys to strings/Symbols.
   - `Map` has `.size` directly; `{}` needs `Object.keys(obj).length`.
   - `Map` has zero prototype pollution (`toString` is never already in a `Map`).
2. `Set` uses `SameValueZero` equality: `NaN` equals `NaN` (only ONE `NaN` stored in a `Set`!).
3. Why aren't `WeakMap`/`WeakSet` iterable (no `.size`, no `for...of`)?
   Because garbage collection timing is non-deterministic, so contents could vanish mid-loop.
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- `[...new Set(arr)]` deduplicates primitive arrays cleanly.
- Always use `.set()`/`.get()`/`.has()` on `Map` (NEVER `map[key]`).
- `Set`/`Map` compare objects by **reference** (`{}` !== `{}`).
- `WeakMap`/`WeakSet` hold object keys weakly so GC prevents memory leaks.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Find common elements between `[1, 2, 3, 4]` and `[3, 4, 5]` in O(n) using `Set`.
    Hint: Put first array in `const s = new Set(a)` and return `b.filter(x => s.has(x))`.

Q2. Count word frequencies in `["js", "react", "js"]` using a `Map`.
    Hint: `map.set(w, (map.get(w) || 0) + 1)`.
*/
