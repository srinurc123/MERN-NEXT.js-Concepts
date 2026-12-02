/*
================================================================================
A. CONCEPT NAME: Array Iteration Techniques & Shallow Copy vs Deep Copy
================================================================================

B. WHAT IS IT?
--------------------------------------------------------------------------------
JavaScript gives us multiple ways to loop over arrays (`for`, `for...of`,
`forEach`, `map`), and each serves a different purpose. Also, whenever you copy
an array in JavaScript, you must know whether you made a SHALLOW copy or a DEEP copy.

Technical terms explained simply:
- Iteration: Visiting elements in an array one by one.
- Side effect: Doing something outside of returning a value (like `console.log`,
  saving to a database, or pushing to an external variable).
- Shallow copy (`[...arr]`, `arr.slice()`, `Array.from(arr)`): Creates a new
  outer array, but any nested objects/arrays inside STILL point to the SAME
  objects in memory (shared references).
- Deep copy (`structuredClone(arr)`): Creates a completely independent clone of
  the outer array AND every nested object/array inside it. Changing the clone
  never affects the original.

C. WHY DO WE NEED IT?
--------------------------------------------------------------------------------
Choosing the wrong loop causes subtle bugs (like trying to `break` out of
`forEach`, or `async/await` failing inside `forEach`).
Understanding shallow vs deep copy prevents one of the most common bugs in
React/Redux and Node.js: accidentally mutating nested state/config objects even
though you thought you made a "copy" with `[...state]`.

Real project usage:
- React / Next.js:
  - `map()` to render JSX lists or transform API items into new objects.
  - Spread/object-spread or `structuredClone()` when updating deeply nested
    form or dashboard state without mutating previous state.
- Node.js / Backend:
  - `for...of` for sequential `async/await` processing (e.g., uploading files
    one by one with rate limits, or using `break` on early exit).
  - `structuredClone()` to clone shared config templates per request safely.

D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
--------------------------------------------------------------------------------
Iteration methods:
- `for`: Driving a manual car—full control over index `i`, skipping (`continue`),
  or stopping anytime (`break`).
- `for...of`: Walking down a row of houses visiting each one—clean, readable, and
  you can stop early (`break`) or wait at each door (`await`).
- `forEach`: Putting an automated sprinkler on every plant—runs on every item,
  cannot stop halfway (`break` doesn't work), and returns nothing (`undefined`).
- `map`: An assembly line—takes each raw item in, transforms it, and outputs a
  brand-new box of transformed items of the exact same length.

Shallow vs Deep Copy:
- Shallow copy (`[...arr]`): Photocopying a binder's table of contents, where
  the folder links still point to the SAME physical filing folders.
- Deep copy (`structuredClone(arr)`): Photocopying the binder AND every single
  sheet inside every nested folder into a brand-new cabinet.

E. SYNTAX
--------------------------------------------------------------------------------
// 1. Classic `for` loop (index control, supports break/continue)
for (let i = 0; i < arr.length; i++) { ... }

// 2. `for...of` loop (value access, supports break/continue & async/await)
for (const item of arr) { ... }

// 3. `forEach` (side effects only, returns undefined, NO break)
arr.forEach((item, index) => { ... });

// 4. `map` (transforms each item into a NEW array of the same length)
const transformed = arr.map((item, index) => newValue);

// 5. Shallow copy vs Deep copy
const shallow = [...arr]; // or arr.slice()
const deep = structuredClone(arr); // built-in Node 17+ / modern browsers
*/

// ============================================================================
// F. EXAMPLES
// ============================================================================

// Example 1: Beginner-friendly comparison of `for`, `for...of`, `forEach`, and `map`
function beginnerIterationComparisonExample() {
  console.log("--- Example 1: Comparing for, for...of, forEach, and map ---");

  const prices = [10, 20, 30, 40];

  // 1. Classic `for`: best when you need index math or early `break`
  const pickedWithFor = [];
  for (let i = 0; i < prices.length; i++) {
    if (prices[i] > 25) break; // Stops loop immediately at 30!
    pickedWithFor.push(prices[i]);
  }
  console.log("1. for (stopped > 25):", JSON.stringify(pickedWithFor));

  // 2. `for...of`: clean syntax + supports `break` and `continue`
  let sumUnder35 = 0;
  for (const price of prices) {
    if (price === 20) continue; // Skips 20
    if (price > 35) break; // Stops at 40
    sumUnder35 += price;
  }
  console.log("2. for...of (skip 20, stop > 35) sum:", sumUnder35); // 10 + 30 = 40

  // 3. `forEach`: for side effects; ALWAYS returns `undefined`
  const logLines = [];
  const forEachReturn = prices.forEach((price, index) => {
    logLines.push(`#${index}:${price}`);
  });
  console.log("3. forEach collected:", JSON.stringify(logLines), "| return value:", forEachReturn);

  // 4. `map`: creates a NEW array of transformed values (same length)
  const withTax = prices.map((price) => Number((price * 1.1).toFixed(2)));
  console.log("4. map (+10% tax):", JSON.stringify(withTax));
}

// Example 2: Practical real-world developer example (Shallow Copy Trap vs structuredClone)
function realWorldShallowVsDeepCopyExample() {
  console.log("\n--- Example 2: Shallow Copy Trap vs structuredClone() ---");

  const originalTeams = [
    { team: "Core", lead: { name: "Ananya", level: 3 } },
    { team: "UI", lead: { name: "Dev", level: 2 } },
  ];

  // TRAP: `[...originalTeams]` only makes a SHALLOW copy!
  // The outer array is new, but `shallowCopy[0]` and `shallowCopy[0].lead`
  // still point to the EXACT same objects in memory!
  const shallowCopy = [...originalTeams];
  shallowCopy[0].lead.level = 99; // Mutates originalTeams too!

  console.log(
    "After mutating shallowCopy -> originalTeams[0].lead.level:",
    originalTeams[0].lead.level
  ); // 99! BUG!

  // Reset level back to 3 before demonstrating deep copy
  originalTeams[0].lead.level = 3;

  // FIX: `structuredClone()` creates a true DEEP copy of nested arrays/objects
  const deepCopy =
    typeof structuredClone === "function"
      ? structuredClone(originalTeams)
      : JSON.parse(JSON.stringify(originalTeams));

  deepCopy[0].lead.level = 5;

  console.log("After mutating deepCopy -> deepCopy[0].lead.level:", deepCopy[0].lead.level); // 5
  console.log("After mutating deepCopy -> originalTeams[0].lead.level:", originalTeams[0].lead.level); // 3 (Safe!)
}

/*
// ============================================================================
// G. STEP-BY-STEP EXECUTION (Tracing Example 1 & Example 2)
// ============================================================================
1. In Example 1 (`prices = [10, 20, 30, 40]`):
   - `for` pushes `10`, `20`, then sees `30 > 25` and hits `break`, exiting early.
   - `for...of` adds `10`, skips `20` (`continue`), adds `30` (sum = `40`),
     then sees `40 > 35` and hits `break`.
   - `forEach` runs on all 4 items to push labels into `logLines`, and returns `undefined`.
   - `map` produces a brand-new array `[11, 22, 33, 44]` without touching `prices`.
2. In Example 2 (`originalTeams`):
   - `shallowCopy = [...originalTeams]` allocates a new array `[refA, refB]`,
     containing the SAME object references `refA` and `refB`.
   - Changing `shallowCopy[0].lead.level = 99` follows `refA -> lead` and changes
     `originalTeams[0].lead.level` to `99` too!
   - `structuredClone(originalTeams)` recursively clones every object inside,
     so modifying `deepCopy[0].lead.level = 5` leaves `originalTeams[0].lead.level` at `3`.

Expected Output (when running `node array-iteration-and-copying.js`):
--- Example 1: Comparing for, for...of, forEach, and map ---
1. for (stopped > 25): [10,20]
2. for...of (skip 20, stop > 35) sum: 40
3. forEach collected: ["#0:10","#1:20","#2:30","#3:40"] | return value: undefined
4. map (+10% tax): [11,22,33,44]

--- Example 2: Shallow Copy Trap vs structuredClone() ---
After mutating shallowCopy -> originalTeams[0].lead.level: 99
After mutating deepCopy -> deepCopy[0].lead.level: 5
After mutating deepCopy -> originalTeams[0].lead.level: 3
*/

// ============================================================================
// H. COMMON MISTAKES
// ============================================================================
function commonMistakesExample() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Using `return` inside `forEach` thinking it stops the whole loop
  // `return` inside `forEach` only exits the CURRENT callback (acts like `continue`)!
  const nums = [1, 2, 3];
  const visited = [];
  nums.forEach((n) => {
    if (n === 2) return; // Only skips 2; 3 is STILL visited!
    visited.push(n);
  });
  console.log("Mistake 1 - forEach 'return' only skips current item:", JSON.stringify(visited)); // [1, 3]

  // Mistake 2: Using `map()` for side effects and ignoring the returned array
  // Bad: `nums.map(n => console.log(n))` wastes memory building an unused `[undefined, undefined, undefined]` array!
  // Good: Use `forEach` or `for...of` for side effects; use `map` ONLY when you use the new array.

  // Mistake 3: Using `JSON.parse(JSON.stringify(obj))` blindly for deep copy
  // Why it can fail: It drops `undefined` properties, turns `Date` objects into
  // strings, drops functions, and throws on circular references!
  const withDate = [{ createdAt: new Date("2026-01-01T00:00:00.000Z"), note: undefined }];
  const jsonCloned = JSON.parse(JSON.stringify(withDate));
  console.log("JSON clone Date type:", typeof jsonCloned[0].createdAt, "| has 'note'?", "note" in jsonCloned[0]);

  if (typeof structuredClone === "function") {
    const structuredCloned = structuredClone(withDate);
    console.log(
      "structuredClone Date instanceof Date?",
      structuredCloned[0].createdAt instanceof Date,
      "| has 'note'?",
      "note" in structuredCloned[0]
    );
  }

  // Mistake 4: Trying to `structuredClone()` a function or DOM node (throws DataCloneError)
  const withFn = [{ run: () => "hi" }];
  try {
    structuredClone(withFn);
  } catch (err) {
    console.log("Error:", err.name, "-", err.message);
  }
}

/*
// ============================================================================
// I. WHEN SHOULD I USE IT?
// ============================================================================
Iteration Quick Guide:
- `map()`: You want a NEW array of the SAME length with each item transformed.
- `for...of`: You want clean iteration AND might need `break`, `continue`, or
  sequential `async/await`.
- `for`: You need index manipulation (stepping by 2, looping backward, comparing
  `arr[i]` and `arr[i + 1]`).
- `forEach()`: Simple side effects on every element when you do NOT need `break`,
  `await`, or a return value.

Copying Quick Guide:
- `[...arr]` / `arr.slice()`: Fine for flat arrays of primitives (`[1, 2, 3]`) or
  when doing targeted immutable updates (`arr.map(item => ...)`).
- `structuredClone(arr)`: Best built-in way to deep-clone nested plain objects,
  arrays, `Date`, `Map`, `Set`, and even circular references (no functions!).

// ============================================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================================
1. `forEach` vs `map`:
   - `forEach` returns `undefined` and cannot be chained.
   - `map` returns a new array of the same length and can be chained (`.map().filter()`).
2. `forEach` and `async/await` trap (classic senior interview question!):
   `arr.forEach(async (item) => await fetch(...))` does NOT wait between items!
   `forEach` ignores returned Promises and fires them all immediately. Use
   `for (const item of arr) { await ... }` for sequential async, or
   `await Promise.all(arr.map(...))` for concurrent async.
3. Why `break` does not work in `forEach`:
   `forEach` invokes a callback function for each element, and `break` is only
   valid inside loops (`for`, `while`, `for...of`).
4. Shallow copy vs Deep copy:
   `[...arr]`, `arr.slice()`, `Array.from(arr)`, and `Object.assign([], arr)` ALL
   create SHALLOW copies—nested objects still share references.
5. `structuredClone()` vs `JSON.parse(JSON.stringify())`:
   `structuredClone` preserves `Date`, `RegExp`, `Map`, `Set`, `undefined` keys,
   and handles circular references, whereas `JSON.stringify` loses/corrupts them.
   However, `structuredClone` throws `DataCloneError` on functions and DOM nodes.

// ============================================================================
// K. QUICK REVISION
// ============================================================================
- Use `map` to transform into a new array; `forEach` for side effects (returns `undefined`).
- Use `for...of` or `for` when you need `break`, `continue`, or sequential `await`.
- `[...arr]` and `arr.slice()` are SHALLOW copies (nested objects are shared!).
- Use `structuredClone(arr)` for true deep copies of nested data (except functions).
- Avoid `forEach` with `async/await`—use `for...of` (sequential) or `Promise.all(arr.map(...))` (parallel).

// ============================================================================
// L. PRACTICE QUESTIONS
// ============================================================================
1. Given `const rows = [{ id: 1, meta: { active: false } }]`, explain what happens
   if you run `const copy = [...rows]; copy[0].meta.active = true;`. How do you
   fix it so `rows[0].meta.active` stays `false`?
   - Hint: Spread only copies top-level references; try `structuredClone` or nested spread.
   - Expected behavior: With `[...rows]`, `rows[0].meta.active` becomes `true`;
     with `structuredClone(rows)`, `rows[0].meta.active` stays `false`.

2. Why does `const res = [1, 2, 3].forEach(x => x * 2)` set `res` to `undefined`,
   and how would you get `[2, 4, 6]` instead? Also, how would you stop iterating
   once you hit `2`?
   - Hint: Compare `forEach`, `map`, and `for...of`.
   - Expected behavior: Use `map(x => x * 2)` for `[2, 4, 6]`; use `for...of` with `if (x === 2) break;` to stop early.
*/

// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
function main() {
  beginnerIterationComparisonExample();
  realWorldShallowVsDeepCopyExample();
  commonMistakesExample();
}

main();
