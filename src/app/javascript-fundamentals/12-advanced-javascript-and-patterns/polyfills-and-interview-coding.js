// ============================================================
// A. CONCEPT NAME: Core JS Polyfills (myMap, myFilter, myReduce, myBind, flatten)
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
A **Polyfill** implements a built-in feature (like `.map`, `.reduce`, `.bind`) in
plain JavaScript. Implementing them from scratch is one of the MOST common machine
coding rounds in JavaScript interviews for 1–3 YOE developers!
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Proves deep mastery of `this`, `Array.prototype`, `call`/`apply`, closures, and edge cases.
- Helps support older environments when built-in APIs are missing.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
If your car's cruise control (`Array.prototype.map`) breaks, knowing how the gas
pedal and speedometer work lets you build the exact same behavior manually!
*/

/*
// ============================================================
// E. SYNTAX (Core Signatures)
// ============================================================
// Array.prototype.myMap    = function (cb, thisArg) { ... }
// Array.prototype.myFilter = function (cb, thisArg) { ... }
// Array.prototype.myReduce = function (cb, initialValue) { ... }
// Function.prototype.myBind = function (context, ...presetArgs) { ... }
*/

// ============================================================
// F. EXAMPLES (Clean, Interview-Ready Implementations)
// ============================================================

// Note: Defining `my*` helper functions directly (avoiding mutating globals in prod,
// though in interviews you often attach to `Array.prototype` when asked).

// 1. Custom `map` & `filter`
function myMap(arr, cb) {
  const out = [];
  for (let i = 0; i < arr.length; i++) {
    if (i in arr) out[i] = cb(arr[i], i, arr); // `i in arr` respects sparse arrays!
  }
  return out;
}

function myFilter(arr, cb) {
  const out = [];
  for (let i = 0; i < arr.length; i++) {
    if (i in arr && cb(arr[i], i, arr)) out.push(arr[i]);
  }
  return out;
}

// 2. Custom `reduce` (handles missing `initialValue` + empty array edge case!)
function myReduce(arr, cb, initialValue) {
  const hasInit = arguments.length >= 3;
  if (!hasInit && arr.length === 0) {
    throw new TypeError("Reduce of empty array with no initial value");
  }
  let acc = hasInit ? initialValue : arr[0];
  let start = hasInit ? 0 : 1;
  for (let i = start; i < arr.length; i++) {
    acc = cb(acc, arr[i], i, arr);
  }
  return acc;
}

// 3. Custom `bind` (supports preset args + call-time args!)
function myBind(fn, context, ...presetArgs) {
  return function (...laterArgs) {
    return fn.apply(context, [...presetArgs, ...laterArgs]);
  };
}

// 4. Custom `flatten(arr, depth)`
function myFlatten(arr, depth = 1) {
  const out = [];
  for (const item of arr) {
    if (Array.isArray(item) && depth > 0) {
      out.push(...myFlatten(item, depth - 1));
    } else {
      out.push(item);
    }
  }
  return out;
}

console.log("--- Example 1: Array Polyfills ---");
console.log("myMap   :", myMap([1, 2, 3], (n) => n * 10));
console.log("myFilter:", myFilter([1, 2, 3, 4], (n) => n % 2 === 0));
console.log("myReduce:", myReduce([1, 2, 3], (a, b) => a + b, 10));
console.log("myFlatten(depth=2):", myFlatten([1, [2, [3, [4]]]], 2));

console.log("\n--- Example 2: Custom bind ---");
function greet(greeting, punctuation) {
  return `${greeting}, ${this.name}${punctuation}`;
}
const greetAsha = myBind(greet, { name: "Asha" }, "Hello");
console.log("myBind:", greetAsha("!")); // "Hello, Asha!"

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (myReduce([1, 2, 3], (a, b) => a + b, 10))
// ============================================================
1. `arguments.length >= 3` -> `hasInit` is `true` -> `acc = 10`, `start = 0`.
2. `i = 0`: `acc = 10 + 1 = 11`.
3. `i = 1`: `acc = 11 + 2 = 13`.
4. `i = 2`: `acc = 13 + 3 = 16` -> returns `16`.

Expected Output:
--- Example 1: Array Polyfills ---
myMap   : [ 10, 20, 30 ]
myFilter: [ 2, 4 ]
myReduce: 16
myFlatten(depth=2): [ 1, 2, 3, [ 4 ] ]

--- Example 2: Custom bind ---
myBind: Hello, Asha!
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Checking `if (initialValue)` instead of `arguments.length >= 3` in `myReduce`:
//    If `initialValue` is `0` or `""` or `false`, `if (initialValue)` wrongly treats it as missing!
console.log("Mistake 1 (0 initialValue works):", myReduce([1, 2], (a, b) => a + b, 0));

// 2. Forgetting empty-array error in `myReduce` when `initialValue` is omitted.
try {
  myReduce([], (a, b) => a + b);
} catch (err) {
  console.log("Mistake 2 (empty reduce error):", err.message);
}

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- In real projects: use native `.map()`, `.filter()`, `.reduce()`, `.bind()`, `.flat()`.
- In interviews: use these exact patterns to demonstrate core JS fundamentals cleanly!
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. In `myReduce`, check `arguments.length >= 2` (or `initialValue !== undefined` — wait: even
   `undefined` can be passed explicitly as `initialValue`! `arguments.length` is exact).
2. In `myMap` / `myFilter`, checking `if (i in arr)` skips empty holes in sparse arrays (`[1, , 3]`).
3. Advanced `Function.prototype.myBind` bonus: if the bound function is called with `new`,
   `this instanceof boundFn` should ignore the bound `context` and use the new instance!
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- `myMap`/`myFilter`: loop `0..length-1`, pass `(item, index, arr)`, guard sparse holes with `i in arr`.
- `myReduce`: handle `0`/falsy `initialValue` via `arguments.length`, throw on empty array without init.
- `myBind`: combine closure + `fn.apply(context, [...presetArgs, ...laterArgs])`.
- `myFlatten`: recurse while `Array.isArray(item) && depth > 0`.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Implement `myPromiseAll(promises)` that resolves an array of results in input order
    and rejects immediately on the first rejection.
    Hint: Track `completedCount`; handle non-promise values with `Promise.resolve(p)`; store at `results[i]`.

Q2. Implement `deepClone(val)` handling primitives, arrays, and plain objects recursively.
    Hint: Check `if (val === null || typeof val !== "object") return val;`.
*/
