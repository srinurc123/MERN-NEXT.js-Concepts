// ============================================================
// INTERVIEW PREPARATION: 14 - ES6+ Modern JavaScript
// ============================================================

/*
Q1. What is the difference between `Set` and `Array`, and `Map` vs `Object`?
- Difficulty: Medium
- What interviewer expects: Uniqueness & `O(1)` `.has()` on `Set`; non-string keys, `.size`, and no prototype collision on `Map`.
- Speakable Answer: "`Set` stores only unique values and gives `O(1)` `.has()` lookups, making `[...new Set(arr)]` ideal for deduplication. `Map` is a key-value store that allows keys of any type (including objects and numbers), tracks `.size` directly, preserves insertion order, and avoids prototype key collisions—whereas plain `Object` works best for fixed JSON models."
*/
console.log("Q1 dedupe:", [...new Set([1, 2, 2, 3])]);

/*
Q2. What is Destructuring with Defaults and Renaming?
- Difficulty: Easy
- Speakable Answer: "Destructuring unpacks values from arrays or objects into variables cleanly, with optional renaming (`const { name: userName } = user`) and default values (`= 'Guest'`) that trigger only when the property is `undefined`."
*/
const { role: userRole = "member" } = { role: undefined };
console.log("Q2 role:", userRole);

/*
Q3. What modern ES2022–ES2024 methods do you use to avoid mutating arrays/objects?
- Difficulty: Easy / Medium
- What interviewer expects: Non-mutating alternatives (`toSorted`, `toReversed`, `toSpliced`, `structuredClone`, `Object.hasOwn`).
- Common Mistake: Calling `arr.sort()` directly on React/Redux state (it mutates in place!).
- Speakable Answer: "I use `structuredClone()` for safe deep copies, `Object.hasOwn(obj, key)` instead of `hasOwnProperty`, `.at(-1)` for reading from the end, and immutable array methods like `.toSorted()`, `.toReversed()`, and `.toSpliced()` so original state isn't mutated."
*/
const arr = [3, 1, 2];
console.log("Q3 toSorted:", typeof arr.toSorted === "function" ? arr.toSorted((a, b) => a - b) : [...arr].sort((a, b) => a - b));

/*
Q4. What is the difference between `Map`/`Set` and `WeakMap`/`WeakSet`?
- Difficulty: Medium
- What interviewer expects: Object-only keys/values, weak garbage-collection references, non-iterable.
- Common Mistake: Trying to call `.size` or loop over a `WeakMap` (`WeakMap` has no `.size` or iteration methods).
- Speakable Answer: "`WeakMap` keys and `WeakSet` values must be objects (never primitives) and are held weakly—if no other code references that object, JavaScript can garbage-collect it automatically, preventing memory leaks. Because GC timing is unpredictable, `WeakMap`/`WeakSet` are not iterable and have no `.size`."
*/
const wm = new WeakMap();
let objKey = { id: 1 };
wm.set(objKey, "metadata");
console.log("Q4 WeakMap has key?", wm.has(objKey));
objKey = null; // eligible for GC!

/*
Q5. What are `&&=`, `||=`, and `??=` (Logical Assignment Operators)?
- Difficulty: Easy
- What interviewer expects: Updating only when truthy / falsy / nullish.
- Speakable Answer: "`a ??= b` assigns `b` only if `a` is `null` or `undefined` (keeping `0` or `false`); `a ||= b` assigns if `a` is falsy; `a &&= b` assigns only if `a` is already truthy."
*/
