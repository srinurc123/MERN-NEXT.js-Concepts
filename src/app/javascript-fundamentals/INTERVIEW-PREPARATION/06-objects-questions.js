// ============================================================
// INTERVIEW PREPARATION: 06 - Objects
// ============================================================

/*
Q1. What is the difference between Shallow Copy and Deep Copy?
- Difficulty: Medium
- What interviewer expects: Spread/`Object.assign` copies only 1 level; nested refs shared; `structuredClone` vs JSON trick.
- Approach: Demonstrate mutation bug in `{ ...obj }` -> show `structuredClone(obj)` + mention JSON pitfalls.
- Common Mistake: Assuming `{ ...user }` creates a full independent clone when `user.address` is nested.
- Speakable Answer: "A shallow copy like `{ ...obj }` or `Object.assign({}, obj)` duplicates top-level properties, so nested objects still share the same memory reference and mutating one affects both. A deep copy duplicates all nested levels independently—for example using `structuredClone(obj)` (modern standard) or a recursive clone, whereas `JSON.parse(JSON.stringify(obj))` loses `undefined`, functions, and converts `Date` to strings."
*/
const orig = { name: "Asha", meta: { score: 10 } };
const shallow = { ...orig };
shallow.meta.score = 50;
console.log("Q1 shallow leaked to orig:", orig.meta.score); // 50!

/*
Q2. What is the difference between Optional Chaining (`?.`) and Nullish Coalescing (`??`) vs Logical OR (`||`)?
- Difficulty: Easy / Medium
- What interviewer expects: Safe property access + `0`/`""`/`false` preservation with `??`.
- Common Mistake: Using `count || 10` when `count` can legitimately be `0`.
- Speakable Answer: "Optional chaining (`?.`) safely accesses nested properties or calls methods, short-circuiting to `undefined` instead of throwing a TypeError if an intermediate value is `null` or `undefined`. Nullish coalescing (`??`) provides a fallback ONLY when the left side is `null` or `undefined`, whereas `||` triggers on ANY falsy value like `0`, `''`, or `false`."
*/
console.log("Q2 -> 0 || 10:", 0 || 10, "| 0 ?? 10:", 0 ?? 10);

/*
Q3. Compare `Object.freeze()`, `Object.seal()`, and `const`.
- Difficulty: Medium
- What interviewer expects: Variable lock vs property add/delete lock vs value lock + shallow warning.
- Common Mistake: Thinking `Object.freeze(obj)` freezes nested objects too (it's shallow!).
- Speakable Answer: "`const` only prevents reassigning the variable itself. `Object.seal(obj)` prevents adding or deleting properties, though existing property values can still be updated. `Object.freeze(obj)` prevents adding, deleting, AND modifying existing properties—but only shallowly at the top level."
*/

/*
Q4. What are `Object.keys`, `Object.values`, `Object.entries`, and `Object.fromEntries`?
- Difficulty: Easy
- What interviewer expects: Iterating and transforming objects cleanly.
- Speakable Answer: "`Object.keys`, `values`, and `entries` return arrays of an object's own enumerable keys, values, or `[key, value]` pairs—allowing us to use `.map()` or `.filter()` on objects, and then rebuild an object with `Object.fromEntries()`."
*/
const prices = { apple: 100, mango: 200 };
const doubled = Object.fromEntries(Object.entries(prices).map(([k, v]) => [k, v * 2]));
console.log("Q4 transformed object:", doubled);
