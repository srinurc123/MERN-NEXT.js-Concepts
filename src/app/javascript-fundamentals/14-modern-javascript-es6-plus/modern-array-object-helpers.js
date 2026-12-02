// ============================================================
// A. CONCEPT NAME: Modern Helpers (at, Object.hasOwn, structuredClone, toSorted, groupBy)
// ============================================================

/*
B. WHAT IS IT?
Recent JavaScript versions (ES2022–ES2024) added cleaner, safer built-in methods
you'll see in modern React/Node.js projects:
- `arr.at(-1)`: Cleanly reads from the end of an array/string.
- `Object.hasOwn(obj, key)`: Safer replacement for `obj.hasOwnProperty(key)`.
- `structuredClone(obj)`: Native deep copy (handles nested objects, arrays, Dates).
- `arr.toSorted()` / `toReversed()` / `toSpliced()`: Immutable versions of `sort`/`reverse`/`splice`!
- `Object.groupBy(arr, cb)`: Groups array items into an object by key (ES2024 / Node 21+).

C. WHY DO WE NEED IT?
They eliminate old hacks like `arr[arr.length - 1]`, `[...arr].sort()`,
`JSON.parse(JSON.stringify(obj))`, and manual `reduce` boilerplate for grouping.

D. REAL-LIFE EXAMPLE
Instead of building a DIY ladder (`arr[arr.length - 1]`) or copying a house with
a Xerox machine (`JSON.stringify`), modern JS gives you purpose-built tools.

E. SYNTAX
const last = items.at(-1);
const copy = structuredClone(original);
const sorted = nums.toSorted((a, b) => a - b); // Does NOT mutate `nums`!
*/

// ============================================================
// F. EXAMPLES
// ============================================================

const scores = [40, 10, 95, 25];

// 1. `.at(-1)` and immutable `.toSorted()` (ES2023+ with safe fallback)
console.log("Last score:", scores.at(-1)); // 25
const ascending =
  typeof scores.toSorted === "function"
    ? scores.toSorted((a, b) => a - b)
    : [...scores].sort((a, b) => a - b);
console.log("toSorted:", ascending, "| Original untouched:", scores);

// 2. `structuredClone` for safe deep copy
const state = { user: { name: "Kiran" }, createdAt: new Date("2025-01-01") };
const cloned = structuredClone(state);
cloned.user.name = "Changed";
console.log("Original user name:", state.user.name); // Still "Kiran"!

// 3. `Object.hasOwn` and `Object.groupBy` (ES2024+ with safe reduce fallback)
const tasks = [
  { title: "Auth API", status: "done" },
  { title: "UI Polish", status: "todo" },
  { title: "Tests", status: "done" },
];
const grouped =
  typeof Object.groupBy === "function"
    ? Object.groupBy(tasks, (t) => t.status)
    : tasks.reduce((acc, t) => ((acc[t.status] ??= []).push(t), acc), Object.create(null));
console.log("Grouped tasks:", grouped);
console.log("Has own 'done'?", Object.hasOwn(grouped, "done"));

/*
G. STEP-BY-STEP EXECUTION
1. `scores.at(-1)` reads index `length - 1` cleanly.
2. `scores.toSorted(...)` returns a new sorted array without mutating `scores`.
3. `structuredClone(state)` deeply clones nested objects AND keeps `Date` intact.
4. `Object.groupBy` groups `tasks` into `{ done: [...], todo: [...] }`.

Expected Output:
Last score: 25
toSorted: [ 10, 25, 40, 95 ] | Original untouched: [ 40, 10, 95, 25 ]
Original user name: Kiran
Grouped tasks: [Object: null prototype] { done: [...], todo: [...] }
Has own 'done'? true
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake: Calling `structuredClone` on an object containing functions or DOM nodes—
//   `structuredClone` throws `DataCloneError` for functions! Strip functions first.

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// Use `.at(-1)`, `toSorted()`, `Object.hasOwn()`, and `structuredClone()` in modern
// Node 20+/22+ and modern browsers (check target support for older browsers).

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Difference between `arr.sort()` and `arr.toSorted()`: `sort()` mutates in place;
//    `toSorted()` returns a new sorted copy (ideal for React state!).
// 2. Why is `Object.hasOwn(obj, key)` safer than `obj.hasOwnProperty(key)`?
//    Objects created with `Object.create(null)` (like `Object.groupBy`'s result!)
//    don't have `.hasOwnProperty`, so calling it crashes!

// ============================================================
// K. QUICK REVISION
// ============================================================
// - `.at(-1)` reads from the end cleanly.
// - `toSorted()` / `toReversed()` / `toSpliced()` are non-mutating.
// - `structuredClone()` deeply clones data; `Object.hasOwn()` safely checks own keys.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. Why does `Object.groupBy(tasks, t => t.status).hasOwnProperty("done")` throw TypeError?
//    (Answer: It returns a null-prototype object! Use `Object.hasOwn(...)` instead.)
// 2. What is the immutable equivalent of `arr.reverse()`? (`arr.toReversed()`)
