/*
===============================================================================
  FILE: 20-polyfills-array-methods.js
  TOPICS: Higher-Order Functions, Array.prototype Polyfills, Sparse Arrays, `thisArg`
  QUESTIONS:
   39. Implement your own map() and filter()
   40. Implement your own reduce()
===============================================================================
*/

// ============================================================================
// QUESTION 39: Implement your own map() and filter() (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests deep understanding of higher-order functions, callback signatures
   `(element, index, array)`, optional `thisArg` binding, sparse array holes (`i in this`),
   and error validation (`TypeError` when callback is not a function).

3. What problem it solves:
   Transforming and filtering collections cleanly without mutating the original array,
   and understanding how JavaScript's built-in iteration methods actually behave under the hood.

4. Approach explained in simple English:
   - First validate that `this` is not `null`/`undefined` and `callback` is a function.
   - Convert `this` with `Object(this)` and cache `length = arr.length >>> 0`.
   - For **`myMap`**:
     create a result array of the same length (`new Array(length)`).
     loop `i` from `0` to `length - 1`:
     only if index `i` exists (`i in arr`, skipping sparse holes!),
     call `callback.call(thisArg, arr[i], i, arr)` and store the return value at `result[i]`.
   - For **`myFilter`**:
     create an empty array `result = []`.
     loop `i` from `0` to `length - 1`:
     if `i in arr` AND `callback.call(thisArg, arr[i], i, arr)` is truthy, push `arr[i]` to `result`.
*/

// 5. Brute-force / Simple standalone versions (without thisArg or sparse-hole fidelity):
function simpleMap(arr, callback) {
  if (!Array.isArray(arr) || typeof callback !== "function") {
    throw new TypeError("Expected an array and a callback function");
  }
  const result = [];
  for (let i = 0; i < arr.length; i++) {
    result.push(callback(arr[i], i, arr));
  }
  return result;
}

function simpleFilter(arr, callback) {
  if (!Array.isArray(arr) || typeof callback !== "function") {
    throw new TypeError("Expected an array and a callback function");
  }
  const result = [];
  for (let i = 0; i < arr.length; i++) {
    if (callback(arr[i], i, arr)) {
      result.push(arr[i]);
    }
  }
  return result;
}

// 6. Optimized / Spec-faithful Prototype Polyfills (supports `thisArg`, sparse arrays, array-likes):
// Note: O(n) single pass is already optimal for both map and filter.
Array.prototype.myMap = function (callback, thisArg) {
  if (this == null) {
    throw new TypeError("Array.prototype.myMap called on null or undefined");
  }
  if (typeof callback !== "function") {
    throw new TypeError(`${callback} is not a function`);
  }
  const obj = Object(this);
  const len = obj.length >>> 0;
  // Pre-allocate length so sparse holes remain holes just like native .map()
  const result = new Array(len);
  for (let i = 0; i < len; i++) {
    // Check `i in obj` to skip empty slots in sparse arrays like [1, , 3]
    if (i in obj) {
      result[i] = callback.call(thisArg, obj[i], i, obj);
    }
  }
  return result;
};

Array.prototype.myFilter = function (callback, thisArg) {
  if (this == null) {
    throw new TypeError("Array.prototype.myFilter called on null or undefined");
  }
  if (typeof callback !== "function") {
    throw new TypeError(`${callback} is not a function`);
  }
  const obj = Object(this);
  const len = obj.length >>> 0;
  const result = [];
  for (let i = 0; i < len; i++) {
    if (i in obj) {
      const value = obj[i];
      // Native filter converts callback result to boolean and pushes original value
      if (callback.call(thisArg, value, i, obj)) {
        result.push(value);
      }
    }
  }
  return result;
};

/*
7. Dry run (`[10, 20, 30].myMap((x, i) => x + i)` and `.myFilter(x => x > 15)`):
   - myMap:
     len = 3, result = [ <3 empty items> ]
     i=0: 0 in obj -> callback(10, 0, arr) = 10 -> result[0] = 10
     i=1: 1 in obj -> callback(20, 1, arr) = 21 -> result[1] = 21
     i=2: 2 in obj -> callback(30, 2, arr) = 32 -> result[2] = 32
     returns [10, 21, 32]
   - myFilter:
     i=0: 10 > 15 false -> skip
     i=1: 20 > 15 true  -> result.push(20)
     i=2: 30 > 15 true  -> result.push(30)
     returns [20, 30]

8. Time and space complexity:
   - Simple & Polyfill `myMap`:    Time O(n) calling callback up to n times; Space O(n) for new result array.
   - Simple & Polyfill `myFilter`: Time O(n) testing each element once; Space O(k) (up to O(n)) for kept elements.

9. Edge cases:
   - Empty array `[]` -> `[]` for both.
   - Non-function callback `[1, 2].myMap(123)` -> throws `TypeError`.
   - Sparse array `[1, , 3]` -> `myMap` skips index 1 and keeps a hole; `myFilter` skips index 1 cleanly.
   - `thisArg` passed (using regular `function` callback, NOT arrow function) -> `this` inside callback refers to `thisArg`.
   - Original array mutated/shrunk during iteration -> caching `len = obj.length >>> 0` matches ECMAScript spec behavior!
*/

// 10. Test calls:
console.log("--- Q39: Polyfills for map() and filter() ---");
console.log([1, 2, 3].myMap((n, idx) => n * 10 + idx)); // Expected: [10, 21, 32]
console.log([5, 12, 8, 130, 44].myFilter((n) => n >= 10)); // Expected: [12, 130, 44]
const multiplier = { factor: 3 };
console.log([2, 4].myMap(function (n) { return n * this.factor; }, multiplier)); // Expected: [6, 12]
console.log([1, , 3].myMap((x) => x * 2));                 // Expected: [2, <1 empty item>, 6]
console.log(simpleMap([1, 2], (x) => x + 1));              // Expected: [2, 3]
console.log(simpleFilter([1, 2, 3, 4], (x) => x % 2 === 0)); // Expected: [2, 4]

/*
11. Common follow-up questions:
   - Q: Why shouldn't you use an arrow function when defining `Array.prototype.myMap = (cb) => ...`?
     A: Arrow functions don't have their own `this`, so `this` wouldn't point to the array! Always use `function`.
   - Q: What if someone modifies `Array.prototype` directly in real production code?
     A: Mutating built-in prototypes without checking `if (!Array.prototype.myMap)` or using `Object.defineProperty(..., { enumerable: false })` can break `for..in` loops and cause library conflicts.
   - Q: Can you implement `map` and `filter` using `reduce`?
     A: Yes: `arr.reduce((acc, val, i, a) => { acc.push(cb(val, i, a)); return acc; }, [])`.

12. Mistakes to avoid:
   - Defining prototype methods with arrow functions `() => {}`, losing `this`.
   - Forgetting to pass `(element, index, array)`—only passing `(element)`.
   - Mutating the original `this` array instead of returning a brand-new array.
*/


// ============================================================================
// QUESTION 40: Implement your own reduce() (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests edge-case mastery around `initialValue`: what happens when `initialValue` is
   provided vs omitted (including when `initialValue` is `0`, `false`, `""`, or `undefined`!),
   plus empty arrays without an initial value (`TypeError`).

3. What problem it solves:
   Aggregating totals, grouping records, flattening arrays, composing functions,
   and building state reducers (like Redux).

4. Approach explained in simple English:
   - Validate `this != null` and `typeof callback === "function"`.
   - Check `arguments.length >= 2` to know whether `initialValue` was explicitly passed!
     (Do NOT check `if (initialValue !== undefined)` because someone might explicitly pass `undefined`.)
   - If `initialValue` WAS provided:
     `accumulator = initialValue` and start looping at `index = 0`.
   - If `initialValue` was NOT provided:
     Find the first non-hole index in the array to use as `accumulator` and start looping at `nextIndex`.
     If the array is empty (or all holes) and no `initialValue` was passed, throw a `TypeError`!
   - For each valid index `i` (`i in obj`):
     `accumulator = callback(accumulator, obj[i], i, obj)`.
   - Return `accumulator`.
*/

// 5. Brute-force / Simple standalone version:
function simpleReduce(arr, callback, initialValue) {
  if (!Array.isArray(arr) || typeof callback !== "function") {
    throw new TypeError("Expected an array and a callback function");
  }
  const hasInitial = arguments.length >= 3;
  if (arr.length === 0 && !hasInitial) {
    throw new TypeError("Reduce of empty array with no initial value");
  }
  let acc = hasInitial ? initialValue : arr[0];
  let startIndex = hasInitial ? 0 : 1;
  for (let i = startIndex; i < arr.length; i++) {
    acc = callback(acc, arr[i], i, arr);
  }
  return acc;
}

// 6. Optimized / Spec-faithful Prototype Polyfill (handles sparse holes, falsy initialValue, empty error):
// Note: O(n) single pass is already optimal.
Array.prototype.myReduce = function (callback, initialValue) {
  if (this == null) {
    throw new TypeError("Array.prototype.myReduce called on null or undefined");
  }
  if (typeof callback !== "function") {
    throw new TypeError(`${callback} is not a function`);
  }
  const obj = Object(this);
  const len = obj.length >>> 0;
  let accumulator;
  let index = 0;

  // Check arguments.length so falsy values (0, "", false, null) and explicit `undefined` work properly
  if (arguments.length >= 2) {
    accumulator = initialValue;
  } else {
    // Skip leading sparse holes to find the first defined element
    while (index < len && !(index in obj)) {
      index++;
    }
    // Empty array (or all holes) with no initialValue must throw TypeError per ECMAScript spec
    if (index >= len) {
      throw new TypeError("Reduce of empty array with no initial value");
    }
    accumulator = obj[index++];
  }

  // Fold remaining present elements into accumulator
  while (index < len) {
    if (index in obj) {
      accumulator = callback(accumulator, obj[index], index, obj);
    }
    index++;
  }
  return accumulator;
};

/*
7. Dry run (`[10, 20, 30].myReduce((acc, cur) => acc + cur)` with NO initialValue):
   - arguments.length === 1 (< 2) -> no initialValue
   - index=0 is in obj -> accumulator = 10, index becomes 1
   - index=1: accumulator = callback(10, 20, 1, arr) = 30
   - index=2: accumulator = callback(30, 30, 2, arr) = 60
   Returns 60.

   Dry run (`[].myReduce((a, b) => a + b, 0)`):
   - arguments.length === 2 -> accumulator = 0, index = 0
   - while (0 < 0) skipped -> returns 0!

8. Time and space complexity:
   - Both Simple & Polyfill: Time O(n) calling reducer once per element; Space O(1) auxiliary space (plus whatever space `accumulator` grows to).

9. Edge cases:
   - `[]` WITH `initialValue = 0` -> returns `0` without calling callback.
   - `[]` WITHOUT `initialValue` -> throws `TypeError` (just like native `Array.prototype.reduce`).
   - Single element `[42]` WITHOUT `initialValue` -> returns `42` without calling callback!
   - `initialValue = 0` or `""` or `false` -> must NOT fall back to `arr[0]`!
   - Sparse array `[, 5, 10]` without `initialValue` -> skips hole at 0, sets `acc = 5`, reduces with `10` -> `15`.
*/

// 10. Test calls:
console.log("\n--- Q40: Polyfill for reduce() ---");
console.log([1, 2, 3, 4].myReduce((acc, n) => acc + n, 0)); // Expected: 10
console.log([1, 2, 3, 4].myReduce((acc, n) => acc + n));    // Expected: 10
console.log([42].myReduce((acc, n) => acc + n));            // Expected: 42
console.log([].myReduce((acc, n) => acc + n, 100));         // Expected: 100
console.log([, 5, 10].myReduce((acc, n) => acc + n));       // Expected: 15
console.log(simpleReduce(["a", "b"], (acc, ch) => acc + ch, "")); // Expected: "ab"
try {
  [].myReduce((a, b) => a + b);
} catch (err) {
  console.log("Empty without initialValue threw:", err.name, "-", err.message);
  // Expected: TypeError - Reduce of empty array with no initial value
}

/*
11. Common follow-up questions:
   - Q: Why check `arguments.length >= 2` instead of `initialValue !== undefined`?
     A: Because `[1, 2].myReduce(cb, undefined)` explicitly passes `undefined` as the initial value (starting at index 0), whereas `[1, 2].myReduce(cb)` omits it (starting at index 1)!
   - Q: How does `reduceRight()` differ?
     A: It iterates backward from `len - 1` down to `0` instead of `0` up to `len - 1`.
   - Q: Notice `reduce` does NOT take a `thisArg` parameter—what is `this` inside `callback`?
     A: `undefined` in strict mode (or global object in sloppy mode), because `callback` is invoked directly without `.call(thisArg, ...)`.

12. Mistakes to avoid:
   - Writing `let acc = initialValue || arr[0]`, which fails miserably when `initialValue` is `0`, `""`, or `false`!
   - Not throwing a `TypeError` when reducing an empty array with no `initialValue`.
   - Starting the loop at `index = 0` even when `initialValue` was omitted (counting `arr[0]` twice!).
*/
