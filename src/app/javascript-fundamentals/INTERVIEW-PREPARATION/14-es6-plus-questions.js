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
- Speakable Answer: "I use `structuredClone()` for safe deep copies, `Object.hasOwn(obj, key)` instead of `hasOwnProperty`, `.at(-1)` for reading from the end, and immutable array methods like `.toSorted()`, `.toReversed()`, and `.toSpliced()` so original state isn't mutated."
*/
console.log("Q3 toSorted:", [3, 1, 2].toSorted((a, b) => a - b));
