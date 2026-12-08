/*
===============================================================================
  FILE: 17-objects-advanced.js
  TOPICS: Recursion, Circular References, WeakMap, Deep Structural Equality
  QUESTIONS:
   33. Deep clone an object
   34. Deep equality check of two objects
===============================================================================
*/

// ============================================================================
// QUESTION 33: Deep clone an object (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests understanding of object references vs shallow copy (`{...obj}`), recursion,
   built-in types (`Date`, `RegExp`, `Map`, `Set`), and circular references (`WeakMap`).

3. What problem it solves:
   Immutable state updates in Redux/React, snapshotting configuration objects
   before editing, and preventing accidental side effects across shared data.

4. Approach explained in simple English:
   - Primitives (`null`, `undefined`, numbers, strings, booleans, symbols) are immutable—return them directly.
   - Use a `WeakMap` (`seen`) mapping `originalObject -> clonedObject` so circular references
     (e.g., `a.self = a`) don't cause an infinite stack overflow!
   - Handle special built-in objects (`Date`, `RegExp`, `Array`, `Map`, `Set`).
   - For plain objects (or arrays), create the empty container, store it in `seen` BEFORE
     recursing on children, then recursively clone each own key (including symbols if desired).
*/

// 5. Brute-force / Naive solution (JSON trick — has major limitations!):
function deepCloneNaive(value) {
  // WARNING: Fails on undefined, functions, Symbols, circular refs, NaN/Infinity, and turns Dates into strings!
  return JSON.parse(JSON.stringify(value));
}

// 6. Optimized / Complete Recursive solution (handles Date, RegExp, Map, Set, Arrays, Circular Refs):
function deepClone(value, seen = new WeakMap()) {
  // Base case: primitives and functions (functions are normally shared by reference)
  if (value === null || typeof value !== "object") {
    return value;
  }
  // If we already started cloning this object, return the cached clone (breaks circular loops!)
  if (seen.has(value)) {
    return seen.get(value);
  }
  // Handle Date
  if (value instanceof Date) {
    return new Date(value.getTime());
  }
  // Handle RegExp
  if (value instanceof RegExp) {
    return new RegExp(value.source, value.flags);
  }
  // Handle Map
  if (value instanceof Map) {
    const clonedMap = new Map();
    seen.set(value, clonedMap);
    for (const [k, v] of value.entries()) {
      clonedMap.set(deepClone(k, seen), deepClone(v, seen));
    }
    return clonedMap;
  }
  // Handle Set
  if (value instanceof Set) {
    const clonedSet = new Set();
    seen.set(value, clonedSet);
    for (const item of value.values()) {
      clonedSet.add(deepClone(item, seen));
    }
    return clonedSet;
  }
  // Handle Arrays and plain/custom Objects (preserving prototype if desired)
  const clone = Array.isArray(value)
    ? []
    : Object.create(Object.getPrototypeOf(value));
  // Register clone BEFORE recursing so self-references resolve cleanly
  seen.set(value, clone);
  // Copy all own enumerable & symbol keys using Reflect.ownKeys (or Object.keys for enumerable only)
  for (const key of Reflect.ownKeys(value)) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (descriptor && descriptor.enumerable) {
      clone[key] = deepClone(value[key], seen);
    }
  }
  return clone;
}

/*
7. Dry run (deepClone on { a: 1, b: { c: 2 }, self: <circular> }):
   - Call deepClone(root): object, not in seen. Create clone = {}, seen.set(root, clone)
   - Key 'a': primitive 1 -> clone.a = 1
   - Key 'b': object { c: 2 } -> recurse -> create cloneB = {}, seen.set(b, cloneB) -> cloneB.c = 2 -> clone.b = cloneB
   - Key 'self': points to root -> seen.has(root) is TRUE! -> returns clone directly (no infinite loop!)
   Result: Independent deep copy where `clone.self === clone` and `clone.b !== root.b`!

8. Time and space complexity (where N = total nodes/properties, D = max nesting depth):
   - Naive JSON: Time O(N) serialize + parse; Space O(N) for intermediate JSON string (crashes on circular refs).
   - Recursive:  Time O(N) visiting every reachable property/element once; Space O(N) for the cloned structure + `WeakMap` + O(D) call stack.

9. Edge cases:
   - `null` or `undefined` or primitive `42` -> returned as-is (`typeof null === "object"`, so must check `value === null` first!).
   - Circular reference `obj.self = obj` -> does NOT crash; preserves circular topology in clone.
   - `Date`, `RegExp`, `Map`, `Set` -> cloned as real instances, not empty `{}`!
   - `undefined` property values `{ a: undefined }` -> preserved (unlike `JSON.stringify` which drops them!).
*/

// 10. Test calls:
console.log("--- Q33: Deep Clone an Object ---");
const original = {
  name: "JS",
  meta: { tags: ["es6", "async"], created: new Date("2026-01-01") },
  extra: undefined,
};
original.self = original; // Circular reference!
const cloned = deepClone(original);
cloned.meta.tags.push("closures");
console.log("Original tags:", original.meta.tags);                 // Expected: ["es6", "async"]
console.log("Cloned tags:", cloned.meta.tags);                     // Expected: ["es6", "async", "closures"]
console.log("Circular preserved:", cloned.self === cloned && cloned !== original); // Expected: true
console.log("Date cloned:", cloned.meta.created instanceof Date && cloned.meta.created !== original.meta.created); // Expected: true
console.log("Naive JSON clone:", deepCloneNaive({ x: 1, y: [2, 3] })); // Expected: { x: 1, y: [2, 3] }

/*
11. Common follow-up questions:
   - Q: What built-in JS API now does deep cloning natively?
     A: `structuredClone(obj)` (available in Node 17+ and all modern browsers). It handles circular refs, Date, Map, Set, ArrayBuffer, etc., though it throws on functions and Symbols.
   - Q: Why use `WeakMap` instead of `Map` for `seen`?
     A: `WeakMap` holds weak references to keys, allowing garbage collection cleanly, though either works during the synchronous call.
   - Q: Why is `{ ...obj }` or `Object.assign({}, obj)` NOT enough?
     A: They only perform a shallow copy—nested objects/arrays still share the same memory references.

12. Mistakes to avoid:
   - Forgetting `if (value === null)` before `typeof value !== "object"` (`typeof null === "object"` in JS!).
   - Recommending `JSON.parse(JSON.stringify(obj))` without mentioning it breaks circular refs, drops `undefined`/functions/Symbols, turns `NaN` into `null`, and turns `Date` into a string.
   - Inserting into `seen` AFTER recursing on children (too late—circular child triggers infinite recursion before `seen.set` runs!).
*/


// ============================================================================
// QUESTION 34: Deep equality check of two objects (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests recursive structural comparison, distinguishing object references (`===`)
   from value equality, `NaN` / `Date` / `Array` edge cases, and circular cycle detection.

3. What problem it solves:
   Unit test assertion libraries (`expect(a).toEqual(b)`), React memoization / prop
   diffing, and cache-key / API payload comparison.

4. Approach explained in simple English:
   - First check `Object.is(a, b)` -> handles identical references AND `NaN === NaN` (`true`) and `+0` vs `-0`.
   - If either is `null` or not an `"object"`, return `false` (they weren't identical via `Object.is`).
   - Check `Array.isArray(a) !== Array.isArray(b)` (an array `[1]` must NEVER equal `{ 0: 1 }`!).
   - Handle special built-ins like `Date` (compare `.getTime()`) and `RegExp` (compare `.source` and `.flags`).
   - Track `(a, b)` pairs in a `WeakMap` to safely break circular reference loops.
   - Compare key counts: if `keysA.length !== keysB.length`, return `false`.
   - For every key in `keysA`, verify `Object.hasOwn(b, key)` AND `deepEqual(a[key], b[key])`.
*/

// 5. Brute-force / Naive solution (JSON.stringify — fails on key order!):
function deepEqualNaive(a, b) {
  // WARNING: { a: 1, b: 2 } vs { b: 2, a: 1 } produces DIFFERENT JSON strings and falsely returns false!
  return JSON.stringify(a) === JSON.stringify(b);
}

// 6. Optimized / Complete Recursive solution:
function deepEqual(a, b, seen = new WeakMap()) {
  // Fast path: identical reference, identical primitives, or NaN vs NaN
  if (Object.is(a, b)) return true;
  // If either is null or primitive (and didn't match Object.is above), they are not equal
  if (a === null || b === null || typeof a !== "object" || typeof b !== "object") {
    return false;
  }
  // Ensure Array vs plain Object don't falsely compare equal
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  // Handle Date comparison by timestamp
  if (a instanceof Date || b instanceof Date) {
    return a instanceof Date && b instanceof Date && Object.is(a.getTime(), b.getTime());
  }
  // Handle RegExp comparison
  if (a instanceof RegExp || b instanceof RegExp) {
    return a instanceof RegExp && b instanceof RegExp && a.source === b.source && a.flags === b.flags;
  }
  // Handle circular references safely: check if pair (a, b) is already being compared
  let visitedWithA = seen.get(a);
  if (visitedWithA && visitedWithA.has(b)) return true;
  if (!visitedWithA) {
    visitedWithA = new Set();
    seen.set(a, visitedWithA);
  }
  visitedWithA.add(b);
  // Compare arrays element-by-element
  if (Array.isArray(a)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i], seen)) return false;
    }
    return true;
  }
  // Compare own enumerable keys of plain objects (independent of key order!)
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (const key of keysA) {
    if (!Object.prototype.hasOwnProperty.call(b, key)) return false;
    if (!deepEqual(a[key], b[key], seen)) return false;
  }
  return true;
}

/*
7. Dry run (deepEqual({ x: 1, y: [2, 3] }, { y: [2, 3], x: 1 })):
   - Object.is(a, b) -> false (different objects)
   - Both non-null objects, neither Array/Date/RegExp
   - keysA = ['x', 'y'], keysB = ['y', 'x'] -> lengths 2 === 2
   - key 'x': in b? yes -> deepEqual(1, 1) -> true
   - key 'y': in b? yes -> deepEqual([2, 3], [2, 3]) -> length 2 === 2 -> 2===2, 3===3 -> true
   Result: true!

8. Time and space complexity (where N = total nodes compared, D = max nesting depth):
   - Naive JSON: Time O(N) (and WRONG when key order differs!); Space O(N).
   - Recursive:  Time O(N) visiting each node once; Space O(D) recursion stack + O(N) only if circular tracking visits objects.

9. Edge cases:
   - Key order differences `{ a: 1, b: 2 }` vs `{ b: 2, a: 1 }` -> `true`.
   - `{ a: undefined }` vs `{}` -> `false` (must check `hasOwnProperty` on `b`, not just `b[key] === undefined`!).
   - Array vs Object `[1]` vs `{ 0: 1 }` -> `false`.
   - `NaN` vs `NaN` -> `true` (via `Object.is`).
   - Circular objects `c1.self = c1`, `c2.self = c2` -> `true` without infinite recursion.
*/

// 10. Test calls:
console.log("\n--- Q34: Deep Equality Check ---");
console.log(deepEqual({ a: 1, b: { c: [2, 3] } }, { b: { c: [2, 3] }, a: 1 })); // Expected: true
console.log(deepEqual({ a: undefined }, {}));                                   // Expected: false
console.log(deepEqual([1, 2], { 0: 1, 1: 2 }));                                 // Expected: false
console.log(deepEqual({ n: NaN }, { n: NaN }));                                 // Expected: true
console.log(deepEqual(new Date("2026-05-01"), new Date("2026-05-01")));         // Expected: true
const c1 = { val: 1 }; c1.self = c1;
const c2 = { val: 1 }; c2.self = c2;
console.log("Circular equal:", deepEqual(c1, c2));                              // Expected: true
console.log("Naive JSON key-order bug:", deepEqualNaive({ a: 1, b: 2 }, { b: 2, a: 1 })); // Expected: false (BUG in naive!)

/*
11. Common follow-up questions:
   - Q: Why check `Object.hasOwn(b, key)` before comparing `a[key]` and `b[key]`?
     A: For `{ a: undefined }` vs `{}`, `keysA` and `keysB` differ in length anyway; for `{ a: undefined }` vs `{ b: undefined }`, `keysA.length === keysB.length === 1` and `b['a']` is `undefined`, so without `hasOwn` it would falsely return `true`!
   - Q: How does React's `React.memo` compare props by default?
     A: React uses **shallow equality** (`Object.is` on top-level keys only), NOT deep equality, because deep equality on huge trees on every render can be too expensive.
   - Q: How would you support `Map` and `Set` in `deepEqual`?
     A: Check `a instanceof Map`, compare `.size`, and check each `[k, v]` pair; for `Set`, compare `.size` and verify membership.

12. Mistakes to avoid:
   - Using `JSON.stringify(a) === JSON.stringify(b)` (breaks on key order, `NaN`, `undefined`, circular refs).
   - Checking `a[key] === b[key]` without `hasOwnProperty` (fails `{ a: undefined }` vs `{ b: undefined }`).
   - Treating `[]` and `{}` identically by only checking `typeof x === "object"`.
*/
