// ============================================================
// A. CONCEPT NAME: Array Destructuring, Spread (...), and Shallow Copy
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
ES6 features for extracting and copying array values cleanly:
1. Destructuring: Unpack array items by **position** into variables
   (`const [first, second] = arr`). Supports skipping, defaults, and `...rest`.
2. Spread (`...arr`): Expands an iterable into individual elements — used to clone
   arrays (`[...arr]`), merge arrays (`[...a, ...b]`), or pass args (`fn(...arr)`).
3. Shallow Copy: Copies only the **top-level** array references; nested objects/arrays
   inside are still shared with the original!
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Cleanly unpack React hooks (`const [count, setCount] = useState(0)`),
  `Promise.all([users, posts])`, and `Object.entries()` pairs.
- Swap two variables in one line without a `temp` variable (`[a, b] = [b, a]`).
- Create immutable array updates in React/Redux without mutating state.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
- Destructuring = Unpacking a bento box by compartment order: slot 1 -> `rice`,
  skip slot 2, slot 3 -> `curry`.
- Shallow Copy (`[...box]`) = Copying a folder of **shortcuts** on your desktop:
  adding or deleting shortcuts in the copy doesn't touch the original folder,
  BUT editing a file inside a shortcut changes it for BOTH!
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
const [first, , third = "fallback", ...rest] = arr; // skip 2nd, default 3rd, rest
[a, b] = [b, a];                                    // swap values

const copy = [...arr];                              // shallow clone
const merged = [0, ...arr1, ...arr2, 99];           // merge
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Destructuring, skipping, defaults, rest, and variable swap
console.log("--- Example 1 ---");
const coords = [10, 20];
const [x, y, z = 0] = coords; // default `z = 0` because coords[2] is undefined
console.log("x, y, z:", x, y, z);

const [head, ...tail] = [1, 2, 3, 4];
console.log("head:", head, "| tail:", tail);

let a = "first", b = "second";
[a, b] = [b, a]; // clean swap!
console.log("Swapped:", a, b);

// Example 2 (Practical): Merging immutably + Shallow copy trap vs structuredClone
console.log("\n--- Example 2 ---");
const baseTags = ["js"];
const allTags = [...baseTags, "react", "node"];
console.log("Original:", baseTags, "| Merged:", allTags);

const original = [{ name: "Task 1", done: false }];
const shallow = [...original];
shallow[0].done = true; // mutates the shared inner object!
console.log("Shallow copy trap -> original[0].done:", original[0].done); // true!

const deep = structuredClone(original); // built-in deep copy (Node 17+ / modern browsers)
deep[0].done = false;
console.log("structuredClone -> original[0].done:", original[0].done, "| deep:", deep[0].done);

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Example 2 shallow vs deep)
// ============================================================
1. `[...original]` creates a NEW outer array, but index `0` holds the SAME object reference.
2. `shallow[0].done = true` modifies that shared object -> `original[0].done` becomes `true`.
3. `structuredClone(original)` recursively clones nested objects -> changing `deep[0].done`
   does NOT affect `original[0].done`.

Expected Output:
--- Example 1 ---
x, y, z: 10 20 0
head: 1 | tail: [ 2, 3, 4 ]
Swapped: second first

--- Example 2 ---
Original: [ 'js' ] | Merged: [ 'js', 'react', 'node' ]
Shallow copy trap -> original[0].done: true
structuredClone -> original[0].done: true | deep: false
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Destructuring `null` or `undefined` crashes -> provide `|| []` fallback
const apiList = null;
const [firstItem = "none"] = apiList ?? [];
console.log("Mistake 1 (safe fallback):", firstItem);

// 2. Putting `...rest` anywhere except the LAST position -> SyntaxError!
// const [...firstPart, last] = [1, 2, 3]; // SyntaxError!

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Destructuring: React `useState`, `Object.entries`, returning multiple values `[ok, data]`.
- Spread `[...arr]`: Immutable flat array copies and merges.
- `structuredClone(arr)`: When copying arrays that contain nested objects/arrays you plan to mutate.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. `[...arr]` and `arr.slice()` both make **shallow copies**, NOT deep copies.
2. `structuredClone(val)` is built into JS (clones nested objects, arrays, Dates, Maps, Sets — fails on functions/DOM nodes).
3. Rest (`...tail` on left of `=`) collects remaining items; Spread (`...arr` on right of `=` or in calls) expands items.
4. Destructuring defaults ONLY trigger for `undefined`, NOT `null` (`const [x = 5] = [null]` gives `x === null`).
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- Array destructuring matches by **index/position** (`[a, , c] = arr`).
- `[a, b] = [b, a]` swaps values cleanly.
- `[...arr]` is a **shallow** copy; use `structuredClone(arr)` for deep copies.
- `...rest` must always be the last element in destructuring.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Extract the 1st and 3rd items from `["red", "green", "blue"]`, skipping `"green"`,
    with a default `"black"` for a 4th item.
    Hint: `const [c1, , c3, c4 = "black"] = colors;`.

Q2. What does `const arr = [[1]]; const copy = [...arr]; copy[0].push(2); console.log(arr);` output?
    Hint: Shallow copy! Both share inner `[1]`, so `arr` becomes `[[1, 2]]`.
*/
