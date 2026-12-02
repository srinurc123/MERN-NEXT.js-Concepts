// ============================================================
// INTERVIEW PREPARATION: 18 - Coding Problems (Polyfills & Practical - 8 Problems)
// ============================================================

// ------------------------------------------------------------
// 13. Flatten a Nested Array (Custom `flat(Infinity)`)
// ------------------------------------------------------------
// Problem: Flatten arbitrarily nested arrays into one flat array without `.flat()`.
// Input: [1, [2, [3, 4]], 5] -> Output: [1, 2, 3, 4, 5]
// Approach: Loop items; if an item is an array, recurse and spread; else push item.
function flattenArray(arr) {
  const result = [];
  for (const item of arr) {
    if (Array.isArray(item)) {
      result.push(...flattenArray(item));
    } else {
      result.push(item);
    }
  }
  return result;
}
// Alternative: Built-in `arr.flat(Infinity)` or iterative stack.
// Time: O(n) total elements, Space: O(n) + recursion depth. Edge cases: [], [[]].
console.log("13. Flatten:", flattenArray([1, [2, [3, 4]], 5]));

// ------------------------------------------------------------
// 14. Group Objects by a Property
// ------------------------------------------------------------
// Problem: Group an array of objects by a given key (like SQL GROUP BY).
// Input: ([{ role: "dev", name: "A" }, { role: "qa", name: "B" }, { role: "dev", name: "C" }], "role")
// Output: { dev: [{...}, {...}], qa: [{...}] }
// Approach: Reduce through items, creating an array bucket for each key if missing.
function groupBy(arr, key) {
  return arr.reduce((groups, item) => {
    const groupKey = item[key];
    if (!groups[groupKey]) groups[groupKey] = [];
    groups[groupKey].push(item);
    return groups;
  }, {});
}
// Alternative: Modern built-in `Object.groupBy(arr, item => item[key])`.
// Time: O(n), Space: O(n). Edge cases: [], missing key (`undefined`).
console.log("14. GroupBy:", groupBy(
  [{ role: "dev", name: "A" }, { role: "qa", name: "B" }, { role: "dev", name: "C" }],
  "role"
));

// ------------------------------------------------------------
// 15. Find the Difference Between Two Arrays
// ------------------------------------------------------------
// Problem: Return elements in `arr1` that are NOT in `arr2` (and symmetric difference option).
// Input: [1, 2, 3, 4], [2, 4] -> Output: [1, 3]
// Approach: Put `arr2` into a `Set`, filter `arr1` keeping items `!set2.has(item)`.
function arrayDifference(arr1, arr2) {
  const set2 = new Set(arr2);
  return arr1.filter((item) => !set2.has(item));
}
// Symmetric difference (in either A or B, not both):
//   `[...arrayDifference(a, b), ...arrayDifference(b, a)]`
// Time: O(n + m), Space: O(m). Edge cases: identical arrays -> [], empty `arr2`.
console.log("15. Difference:", arrayDifference([1, 2, 3, 4], [2, 4]));

// ------------------------------------------------------------
// 16. Implement a Basic `debounce` Function
// ------------------------------------------------------------
// Problem: Delay calling `fn` until `delayMs` has passed since the last invocation.
// Approach: Store `timerId` in closure; clear previous timer on each call, set new timer.
function customDebounce(fn, delayMs) {
  let timerId;
  return function (...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn.apply(this, args), delayMs);
  };
}
// Time: O(1) per call, Space: O(1). Edge cases: preserving `this` and latest `args`.
const logSearch = customDebounce((q) => console.log("16. Debounced:", q), 15);
logSearch("j");
logSearch("js"); // Only "js" runs!

// ------------------------------------------------------------
// 17. Implement a Basic `throttle` Function
// ------------------------------------------------------------
// Problem: Allow `fn` to run at most once every `limitMs`.
// Approach: Track `lastRun = 0` in closure; run only if `Date.now() - lastRun >= limitMs`.
function customThrottle(fn, limitMs) {
  let lastRun = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastRun >= limitMs) {
      lastRun = now;
      return fn.apply(this, args);
    }
  };
}
// Time: O(1), Space: O(1). Edge cases: first call runs immediately; rapid calls skipped.
const ping = customThrottle((n) => console.log("17. Throttled:", n), 50);
ping(1); // Runs
ping(2); // Ignored

// ------------------------------------------------------------
// 18. Implement Custom `myMap` (Array.prototype.map Polyfill)
// ------------------------------------------------------------
// Problem: Build your own `map` taking `(arr, callback)` (or on `Array.prototype`).
// Input: ([1, 2, 3], x => x * 10) -> Output: [10, 20, 30]
// Approach: Create new empty array `[]`, loop `0..arr.length-1`, push `callback(arr[i], i, arr)`.
function myMap(arr, callback) {
  const result = [];
  for (let i = 0; i < arr.length; i++) {
    result.push(callback(arr[i], i, arr));
  }
  return result;
}
// Time: O(n), Space: O(n). Edge cases: [], passing `(element, index, array)` to callback.
console.log("18. myMap:", myMap([1, 2, 3], (x, i) => x * 10 + i));

// ------------------------------------------------------------
// 19. Implement Custom `myFilter` (Array.prototype.filter Polyfill)
// ------------------------------------------------------------
// Problem: Build your own `filter` keeping elements where `callback` returns truthy.
// Input: ([1, 2, 3, 4], x => x % 2 === 0) -> Output: [2, 4]
// Approach: Loop and push `arr[i]` only when `Boolean(callback(arr[i], i, arr))` is true.
function myFilter(arr, callback) {
  const result = [];
  for (let i = 0; i < arr.length; i++) {
    if (callback(arr[i], i, arr)) {
      result.push(arr[i]);
    }
  }
  return result;
}
// Time: O(n), Space: O(n). Edge cases: no matches -> [], [].
console.log("19. myFilter:", myFilter([1, 2, 3, 4], (x) => x % 2 === 0));

// ------------------------------------------------------------
// 20. Implement Custom `myReduce` (Array.prototype.reduce Polyfill)
// ------------------------------------------------------------
// Problem: Build `reduce` supporting BOTH with and without `initialValue`.
// Input: ([1, 2, 3, 4], (acc, cur) => acc + cur, 0) -> Output: 10
// Approach:
// - If `initialValue` is provided (`arguments.length >= 3`), `acc = initialValue`, start at `i = 0`.
// - If omitted: throw `TypeError` on empty array; else `acc = arr[0]`, start at `i = 1`.
function myReduce(arr, callback, initialValue) {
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
// Time: O(n), Space: O(1) extra. Edge cases: `initialValue = 0`, empty array without initialValue.
console.log("20. myReduce sum:", myReduce([1, 2, 3, 4], (a, b) => a + b, 0));
console.log("20. myReduce no init:", myReduce([5, 10], (a, b) => a + b));

// Note: On Array.prototype (`Array.prototype.myMap = function(cb, thisArg) { ... }`),
// check `if (i in this)` to respect sparse arrays and pass `cb.call(thisArg, this[i], i, this)`.

// ------------------------------------------------------------
// 21. Custom `myBind` Polyfill (`Function.prototype.myBind`)
// ------------------------------------------------------------
// Problem: Recreate `fn.bind(context, ...presetArgs)` using closure + `.apply()`.
Function.prototype.myBind = function (context, ...presetArgs) {
  const originalFn = this;
  return function (...laterArgs) {
    return originalFn.apply(context, [...presetArgs, ...laterArgs]);
  };
};
function greetBind(greeting, city) { return `${greeting}, ${this.name} from ${city}`; }
const boundHello = greetBind.myBind({ name: "Asha" }, "Hi");
console.log("21. myBind:", boundHello("Pune"));

// ------------------------------------------------------------
// 22. Recursive `deepClone(value)` (With Circular Reference Guard)
// ------------------------------------------------------------
// Problem: Deeply clone primitives, arrays, plain objects, and `null`.
function deepClone(val, seen = new WeakMap()) {
  if (val === null || typeof val !== "object") return val;
  if (val instanceof Date) return new Date(val.getTime());
  if (seen.has(val)) return seen.get(val);

  const clone = Array.isArray(val) ? [] : {};
  seen.set(val, clone);
  for (const key of Object.keys(val)) {
    clone[key] = deepClone(val[key], seen);
  }
  return clone;
}
const origObj = { user: { name: "Rohan" }, tags: ["js"] };
const clonedObj = deepClone(origObj);
clonedObj.user.name = "Changed";
console.log("22. deepClone orig unchanged:", origObj.user.name);

// ------------------------------------------------------------
// 23. Implement `curry(fn)`
// ------------------------------------------------------------
function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) return fn.apply(this, args);
    return (...more) => curried.apply(this, [...args, ...more]);
  };
}
const add3 = curry((a, b, c) => a + b + c);
console.log("23. curry add3(1)(2)(3):", add3(1)(2)(3), "| add3(1,2)(3):", add3(1, 2)(3));

// ------------------------------------------------------------
// 24. Implement `memoize(fn)` Caching Wrapper
// ------------------------------------------------------------
function memoize(fn) {
  const cache = new Map();
  return function (...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key);
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}
const slowSquare = memoize((n) => n * n);
console.log("24. memoize(6):", slowSquare(6), "| cached:", slowSquare(6));
