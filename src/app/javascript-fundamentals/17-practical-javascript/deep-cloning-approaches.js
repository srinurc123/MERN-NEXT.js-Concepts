// ============================================================
// A. CONCEPT NAME: Deep Cloning Approaches
// ============================================================

/*
B. WHAT IS IT?
- Shallow Copy (`{ ...obj }`, `[...arr]`, `Object.assign`): Copies only the top
  level; nested objects/arrays still share the SAME memory reference!
- Deep Clone: Creates completely independent copies at EVERY nesting level.

Approaches compared:
1. `structuredClone(obj)` (Modern built-in, Node 17+ / modern browsers) -> Best default!
2. `JSON.parse(JSON.stringify(obj))` (Classic JSON trick) -> Drops `undefined`,
   functions, `Date` (becomes string), `Map`/`Set`, and fails on circular refs.
3. Custom recursive function -> Great for interviews and custom handling!

C. WHY DO WE NEED IT?
Mutating nested data inside a shallow copy accidentally corrupts the original
state (causing silent bugs in React/Redux or undo-history features).

D. REAL-LIFE EXAMPLE
Shallow copy = photocopying only the cover folder while sharing the same inner
pages. Deep clone = photocopying every single page inside too.

E. SYNTAX
const clone = structuredClone(original);
*/

// ============================================================
// F. EXAMPLES
// ============================================================

const original = {
  user: "Asha",
  scores: [10, 20],
  meta: { createdAt: new Date("2026-01-01"), optionalNote: undefined },
};

// 1. Built-in `structuredClone` (keeps Date as Date, ignores/keeps undefined safely)
const cloned = structuredClone(original);
cloned.scores.push(30);
console.log("structuredClone -> original.scores:", original.scores); // [10, 20]
console.log("structuredClone -> Date preserved?", cloned.meta.createdAt instanceof Date); // true

// 2. Custom Recursive `deepClone` (Interview classic!)
function deepClone(value, seen = new WeakMap()) {
  if (value === null || typeof value !== "object") return value;
  if (value instanceof Date) return new Date(value.getTime());
  if (seen.has(value)) return seen.get(value); // Prevents infinite loop on circular refs!

  const copy = Array.isArray(value) ? [] : {};
  seen.set(value, copy);

  for (const key of Object.keys(value)) {
    copy[key] = deepClone(value[key], seen);
  }
  return copy;
}

const customCopy = deepClone(original);
customCopy.scores.push(99);
console.log("Custom deepClone -> original.scores:", original.scores); // Still [10, 20]

/*
G. STEP-BY-STEP EXECUTION
1. `structuredClone(original)` clones nested arrays/objects and preserves `Date`.
2. `deepClone` returns primitives directly, creates `[]` or `{}` per level, tracks
   visited objects in a `WeakMap` (handling circular references), and recurses.

Expected Output:
structuredClone -> original.scores: [ 10, 20 ]
structuredClone -> Date preserved? true
Custom deepClone -> original.scores: [ 10, 20 ]
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Thinking `{ ...state }` deep-clones nested objects (`state.user.name = "x"` mutates!).
// Mistake 2: Using `JSON.parse(JSON.stringify(obj))` on objects with `Date`, `Set`,
//   `Map`, `undefined`, or `NaN` (silently loses/corrupts them!).

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Use `structuredClone` for deep cloning plain/nested data snapshots.
// - In React state updates, usually prefer targeted shallow spreads (`{ ...s, nested: { ...s.nested } }`)
//   because React relies on unchanged references for performance (`React.memo`).

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Limitations of `JSON.parse(JSON.stringify(obj))`: drops `undefined`, functions,
//    `Symbol`; converts `Date` to ISO string, `NaN`/`Infinity` to `null`; throws on circular refs.
// 2. Limitation of `structuredClone`: throws `DataCloneError` on functions or DOM nodes.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Spread `{ ...obj }` is ONLY shallow.
// - Prefer `structuredClone(obj)` over `JSON.parse(JSON.stringify(obj))`.
// - Recursive `deepClone` with `WeakMap` handles nested + circular objects in interviews.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. What does `JSON.parse(JSON.stringify({ a: undefined, b: NaN }))` produce? (`{ b: null }`)
// 2. Extend `deepClone` above to also support `Set` and `Map`.
