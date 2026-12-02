/*
 * ============================================================================
 * A. CONCEPT NAME: Shallow Copy vs Deep Copy
 * ============================================================================
 */

/*
 * ============================================================================
 * B. WHAT IS IT?
 * ============================================================================
 * When you duplicate an object in JavaScript, there are two levels of copying:
 *
 * 1. Shallow Copy (`{ ...obj }`, `Object.assign({}, obj)`, `Array.prototype.slice()`):
 *    Creates a new top-level object and copies ONLY the first level of properties.
 *    - Top-level primitives (`number`, `string`, `boolean`) are truly independent.
 *    - Nested objects/arrays are NOT duplicated — only their MEMORY REFERENCES
 *      are copied! So the original and the shallow copy STILL SHARE nested objects.
 *
 * 2. Deep Copy (`structuredClone(obj)`, JSON trick, or custom recursive clone):
 *    Creates a completely independent clone at ALL levels of nesting. Every nested
 *    object and array is duplicated into new memory locations, so mutating any
 *    nested field in the copy NEVER affects the original.
 */

/*
 * ============================================================================
 * C. WHY DO WE NEED IT?
 * ============================================================================
 * - Problem Solved:
 *   Developers often write `const copy = { ...original };` thinking it is a
 *   100% safe, independent copy — and then accidentally corrupt `original` when
 *   they modify `copy.address.city` or `copy.items.push(...)`!
 *
 * - Real Project Usage (React / Next.js / Node.js):
 *   - React / Redux State: When updating nested state (e.g., `user.preferences.theme`),
 *     a top-level spread `{ ...user }` is NOT enough if you mutate `preferences`
 *     directly. You must either spread every modified level OR deep-clone.
 *   - Forms with "Reset / Cancel" button: Cloning initial form data before editing
 *     so clicking "Cancel" cleanly restores the untouched original nested data.
 *   - Node.js Config / Caching: Giving each request a safe deep clone of a shared
 *     default template object so requests don't leak mutations into each other.
 */

/*
 * ============================================================================
 * D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
 * ============================================================================
 * Imagine a house blueprint folder (`original`) that contains:
 * - Page 1: Owner Name (`"Aarav"`) — written directly on the folder cover.
 * - Inside Pocket: A shared key to a storage locker (`nestedObject`).
 *
 * - Shallow Copy: You buy a NEW folder (`copy`), copy `"Aarav"` onto the new cover,
 *   and make a DUPLICATE KEY to the SAME storage locker!
 *   If you change the name on the new cover to `"Riya"`, the old cover stays `"Aarav"`.
 *   But if you open the storage locker with the duplicate key and paint the bike
 *   inside red, the original folder's key opens the SAME locker and sees a red bike!
 *
 * - Deep Copy: You buy a new folder, copy the cover, AND rent a BRAND-NEW storage
 *   locker with brand-new copies of everything inside. Now both folders are 100%
 *   isolated.
 */

/*
 * ============================================================================
 * E. SYNTAX
 * ============================================================================
 *
 * // 1. Shallow Copy
 * const shallow1 = { ...original };
 * const shallow2 = Object.assign({}, original);
 *
 * // 2. Deep Copy (Modern Built-in — Node 17+ & all modern browsers)
 * const deep1 = structuredClone(original);
 *
 * // 3. Deep Copy (JSON Trick — has big limitations! See Section H)
 * const deep2 = JSON.parse(JSON.stringify(original));
 *
 * // 4. Deep Copy (Custom Recursive Clone — full control, handles functions/Maps/etc.)
 * function deepClone(value, seen = new WeakMap()) { ... }
 */

/*
 * ============================================================================
 * F. EXAMPLES
 * ============================================================================
 */

// Example 1: Beginner-Friendly — Shallow Copy Pitfall vs structuredClone
function exampleShallowVsDeepBasic() {
  console.log("--- Example 1: Shallow Copy ({...}) vs structuredClone ---");

  const originalUser = {
    name: "Ananya",
    skills: ["JavaScript", "React"],
    address: { city: "Bengaluru", pin: 560001 },
  };

  // Shallow copy using spread syntax
  const shallowCopy = { ...originalUser };
  shallowCopy.name = "Dev"; // Top-level primitive -> safe, does NOT affect original
  shallowCopy.address.city = "Pune"; // Nested object -> MUTATES originalUser.address.city!
  shallowCopy.skills.push("Next.js"); // Nested array -> MUTATES originalUser.skills!

  console.log("Original AFTER mutating shallowCopy:", originalUser);
  console.log("Are nested addresses the same reference?", originalUser.address === shallowCopy.address); // true

  // Reset city back for clean deep copy demo
  originalUser.address.city = "Bengaluru";

  // Deep copy using built-in `structuredClone`
  const deepCopy = structuredClone(originalUser);
  deepCopy.address.city = "Hyderabad";
  deepCopy.skills.push("Node.js");

  console.log("Original AFTER mutating deepCopy:", originalUser);
  console.log("DeepCopy:", deepCopy);
  console.log("Are nested addresses the same reference?", originalUser.address === deepCopy.address); // false
}

// Example 2: Practical Real-World — Comparing structuredClone, JSON Trick & Custom Recursive Clone
function exampleDeepCopyApproaches() {
  console.log("\n--- Example 2: structuredClone vs JSON Trick vs Recursive Clone ---");

  // Custom recursive deepClone that also handles Date, RegExp, Array, and circular references
  function recursiveDeepClone(value, seen = new WeakMap()) {
    // Primitives and functions are returned directly (functions can't be meaningfully cloned)
    if (value === null || typeof value !== "object") {
      return value;
    }

    // Handle circular references so we don't hit Maximum call stack size exceeded
    if (seen.has(value)) {
      return seen.get(value);
    }

    if (value instanceof Date) return new Date(value.getTime());
    if (value instanceof RegExp) return new RegExp(value.source, value.flags);

    const clone = Array.isArray(value) ? [] : {};
    seen.set(value, clone); // Register BEFORE recursing into children

    for (const key of Object.keys(value)) {
      clone[key] = recursiveDeepClone(value[key], seen);
    }
    return clone;
  }

  const orderTemplate = {
    orderId: "ORD-900",
    createdAt: new Date("2026-01-15T10:00:00Z"),
    discount: undefined,
    items: [{ sku: "KB-1", qty: 1 }],
  };

  // 1. JSON trick: drops `undefined` and turns Date into a string!
  const jsonClone = JSON.parse(JSON.stringify(orderTemplate));
  console.log("JSON clone createdAt type:", typeof jsonClone.createdAt); // "string" (lost Date!)
  console.log("JSON clone has 'discount' key?", "discount" in jsonClone); // false (dropped!)

  // 2. structuredClone: keeps Date as Date AND keeps `undefined`!
  const structured = structuredClone(orderTemplate);
  console.log("structuredClone createdAt instanceof Date:", structured.createdAt instanceof Date); // true
  console.log("structuredClone has 'discount' key?", "discount" in structured); // true

  // 3. Recursive clone: handles Date, undefined, AND circular references
  const circularNode = { name: "root" };
  circularNode.self = circularNode;
  const recursiveCircularCopy = recursiveDeepClone(circularNode);
  console.log(
    "Recursive clone circular check (copy !== orig && copy.self === copy):",
    recursiveCircularCopy !== circularNode && recursiveCircularCopy.self === recursiveCircularCopy
  );
}

/*
 * ============================================================================
 * G. STEP-BY-STEP EXECUTION (Tracing Example 1)
 * ============================================================================
 * 1. `originalUser` creates:
 *    - top-level object (`#0x10`) with `name: "Ananya"`
 *    - nested array `skills` (`#0x20`)
 *    - nested object `address` (`#0x30`)
 * 2. `const shallowCopy = { ...originalUser };`
 *    - Creates a NEW top-level object (`#0x40`).
 *    - Copies `name: "Ananya"` (primitive value).
 *    - Copies `skills` -> reference `#0x20` (SAME array!).
 *    - Copies `address` -> reference `#0x30` (SAME object!).
 * 3. `shallowCopy.name = "Dev"` updates only `#0x40.name`.
 * 4. `shallowCopy.address.city = "Pune"` follows `#0x30` and overwrites `city`
 *    on the shared object, so `originalUser.address.city` also becomes `"Pune"`.
 * 5. `const deepCopy = structuredClone(originalUser);`
 *    - Recursively allocates brand-new copies (`#0x50` for user, `#0x60` for skills,
 *      `#0x70` for address).
 * 6. Mutating `deepCopy.address.city = "Hyderabad"` modifies `#0x70`, leaving
 *    `originalUser` completely untouched.
 *
 * Expected Output when running `node shallow-vs-deep-copy.js`:
 * --- Example 1: Shallow Copy ({...}) vs structuredClone ---
 * Original AFTER mutating shallowCopy: {
 *   name: 'Ananya',
 *   skills: [ 'JavaScript', 'React', 'Next.js' ],
 *   address: { city: 'Pune', pin: 560001 }
 * }
 * Are nested addresses the same reference? true
 * Original AFTER mutating deepCopy: {
 *   name: 'Ananya',
 *   skills: [ 'JavaScript', 'React', 'Next.js' ],
 *   address: { city: 'Bengaluru', pin: 560001 }
 * }
 * DeepCopy: {
 *   name: 'Ananya',
 *   skills: [ 'JavaScript', 'React', 'Next.js', 'Node.js' ],
 *   address: { city: 'Hyderabad', pin: 560001 }
 * }
 * Are nested addresses the same reference? false
 *
 * --- Example 2: structuredClone vs JSON Trick vs Recursive Clone ---
 * JSON clone createdAt type: string
 * JSON clone has 'discount' key? false
 * structuredClone createdAt instanceof Date: true
 * structuredClone has 'discount' key? true
 * Recursive clone circular check (copy !== orig && copy.self === copy): true
 */

/*
 * ============================================================================
 * H. COMMON MISTAKES
 * ============================================================================
 */
function exampleCommonMistakes() {
  console.log("\n--- Common Mistakes ---");

  // MISTAKE 1: Using Object.assign({}, obj) thinking it performs a deep copy
  const state = { filters: { page: 1 } };
  const badCopy = Object.assign({}, state);
  badCopy.filters.page = 99;
  console.log("Original state.filters.page corrupted by Object.assign:", state.filters.page); // 99!

  // MISTAKE 2: Passing functions or non-cloneable values to structuredClone()
  // structuredClone throws a DataCloneError (DOMException) if the object contains functions!
  const objWithMethod = {
    id: 1,
    greet() {
      return "hi";
    },
  };
  try {
    structuredClone(objWithMethod);
  } catch (err) {
    console.log("Error:", err.name, "-", err.message);
  }

  // MISTAKE 3: Using JSON.parse(JSON.stringify(obj)) on circular objects or Maps/Sets
  const circular = { a: 1 };
  circular.self = circular;
  try {
    JSON.stringify(circular);
  } catch (err) {
    console.log("Error:", err.name, "-", err.message);
  }
}

/*
 * ============================================================================
 * I. WHEN SHOULD I USE IT?
 * ============================================================================
 * - Use Shallow Copy (`{ ...obj }`, `[...arr]`) for flat objects OR in React/Redux
 *   when you only need to update one branch (and you spread that branch too).
 *   Shallow copies are super fast and preserve structural sharing for untouched branches!
 * - Use `structuredClone(obj)` as your default for deep cloning plain data
 *   (supports nested objects, arrays, `Date`, `RegExp`, `Map`, `Set`, `Error`,
 *   `ArrayBuffer`, and even circular references!).
 * - Use a Custom Recursive Clone (or library like `lodash.cloneDeep`) when the
 *   object contains functions, class instances with prototypes, or Symbols.
 * - Avoid `JSON.parse(JSON.stringify(obj))` for general deep cloning — only use
 *   it for pure JSON-safe DTOs when you specifically need a quick JSON snapshot.
 */

/*
 * ============================================================================
 * J. IMPORTANT INTERVIEW POINTS
 * ============================================================================
 * 1. What does `{ ...obj }` or `Object.assign({}, obj)` copy?
 *    Only own, enumerable properties at the top level (one level deep). Note:
 *    `{ ...obj }` also copies enumerable Symbol keys, and does NOT copy
 *    non-enumerable properties or prototypes.
 *
 * 2. Why is `JSON.parse(JSON.stringify(obj))` considered risky for deep cloning?
 *    It silently drops `undefined`, functions, and `Symbol` keys; converts `Date`
 *    into ISO strings; turns `NaN`/`Infinity` into `null`; loses `Map`/`Set`/
 *    `RegExp` data; and throws a `TypeError` on circular references or `BigInt`.
 *
 * 3. What can `structuredClone` clone, and what does it reject?
 *    It handles nested objects/arrays, `Date`, `RegExp`, `Map`, `Set`, `BigInt`,
 *    typed arrays, and circular references. It throws `DataCloneError` on
 *    functions, DOM nodes, and property descriptors/getters/setters, and it does
 *    NOT preserve custom class prototypes (the clone becomes a plain object).
 *
 * 4. How do you handle circular references in a custom recursive `deepClone`?
 *    Pass a `WeakMap` (`seen`) storing `originalObj -> clonedObj` BEFORE
 *    recursing into its properties. If `seen.has(value)` is true, return
 *    `seen.get(value)` immediately.
 */

/*
 * ============================================================================
 * K. QUICK REVISION
 * ============================================================================
 * - Shallow copy (`{ ...obj }`, `Object.assign`) copies top-level values only; nested objects stay shared.
 * - Deep copy duplicates every nested level so mutations are 100% isolated.
 * - `structuredClone(obj)` is the modern built-in deep clone (handles `Date`, `Map`, `Set`, circular refs), but throws on functions.
 * - `JSON.parse(JSON.stringify(obj))` loses `Date`, `undefined`, functions, `Map`/`Set`, and crashes on circular refs.
 * - Use a `WeakMap` inside a recursive `deepClone` to prevent infinite loops on circular references.
 */

/*
 * ============================================================================
 * L. PRACTICE QUESTIONS
 * ============================================================================
 * Q1. Predict the output:
 *     const a = { user: { name: "Ali" }, count: 1 };
 *     const b = { ...a };
 *     b.count = 2;
 *     b.user.name = "Zara";
 *     console.log(a.count, a.user.name);
 *     // Hint: `count` is top-level primitive; `user` is a nested reference.
 *     // Expected behavior: `1 'Zara'`.
 *
 * Q2. Write a small function `updateCityImmutably(user, newCity)` for:
 *     `const user = { id: 1, profile: { name: "Leo", address: { city: "Old" } } };`
 *     WITHOUT using `structuredClone`, return a new user object with `city: newCity`
 *     without mutating `user`.
 *     // Hint: Spread each nested level along the path you are updating:
 *     // `{ ...user, profile: { ...user.profile, address: { ...user.profile.address, city: newCity } } }`.
 */

// Run all examples
function runAll() {
  exampleShallowVsDeepBasic();
  exampleDeepCopyApproaches();
  exampleCommonMistakes();
}

runAll();
