/*
===============================================================================
  FILE: 23-functions-currying-memoization.js
  TOPICS: Closures, Higher-Order Functions, `fn.length`, Caching, `JSON.stringify` vs Trie Keys
  QUESTIONS:
   45. Currying
   46. Memoization
===============================================================================
*/

// ============================================================================
// QUESTION 45: Currying (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests closures, `fn.length` (arity inspection), recursion on functions,
   `this` forwarding, and distinguishing fixed-arity currying from infinite/variadic currying.

3. What problem it solves:
   Creating specialized reusable functions from general ones (e.g., `log("ERROR")` -> `logError(msg)`),
   clean functional composition pipelines, and pre-configuring event handlers in React.

4. Approach explained in simple English:
   - Currying turns `fn(a, b, c)` into `curried(a)(b)(c)`—or even `curried(a, b)(c)`!
   - Every function in JS has `fn.length`, which tells us how many named parameters it expects.
   - Return a `curried(...args)` wrapper:
     - If `args.length >= fn.length` (we have collected enough arguments!):
       call `fn.apply(this, args)` and return the result!
     - Otherwise (not enough arguments yet):
       return another function `(...nextArgs)` that calls `curried.apply(this, [...args, ...nextArgs])`.
*/

// 5. Brute-force / Manual single-purpose currying (hardcoded for 3 arguments):
function curryThreeArgs(fn) {
  return function (a) {
    return function (b) {
      return function (c) {
        return fn(a, b, c);
      };
    };
  };
}

// 6. Optimized / General Currying Utility (supports partial multi-arg calls & `this`):
function curry(fn) {
  if (typeof fn !== "function") {
    throw new TypeError("Expected a function to curry");
  }
  return function curried(...args) {
    // Once enough arguments are collected, invoke original function with preserved `this`
    if (args.length >= fn.length) {
      return fn.apply(this, args);
    }
    // Otherwise wait for more arguments and recursively merge them
    return function (...nextArgs) {
      return curried.apply(this, [...args, ...nextArgs]);
    };
  };
}

// Bonus: Infinite/Variadic currying `sum(1)(2)(3)()` (terminates on empty call `()`):
function currySum(a) {
  let total = a ?? 0;
  return function next(b) {
    if (b === undefined) return total;
    total += b;
    return next;
  };
}

/*
7. Dry run (`const curriedAdd = curry((a, b, c) => a + b + c)` -> `curriedAdd(1)(2, 3)`):
   - fn.length is 3
   - Call `curriedAdd(1)`: args = [1], length 1 < 3 -> returns inner wrapper closing over [1]
   - Call wrapper `(2, 3)`: nextArgs = [2, 3] -> calls `curried(1, 2, 3)`
   - Inside `curried(1, 2, 3)`: args.length === 3 >= 3 -> calls `fn(1, 2, 3)` -> returns 6!

8. Time and space complexity (for arity k = fn.length):
   - Manual 3-arg: Time O(1) per call; Space O(1) (fixed 3 closures).
   - General `curry`: Time O(k) total across partial calls to combine argument lists; Space O(k) closure chain holding collected arguments.

9. Edge cases:
   - Zero-arg function `curry(() => 42)()` -> `args.length (0) >= fn.length (0)` -> immediately returns `42`.
   - Passing all args at once `curriedAdd(1, 2, 3)` -> returns `6` immediately.
   - Mixed grouping `curriedAdd(1, 2)(3)` or `curriedAdd(1)(2)(3)` -> both work!
   - Extra arguments `curriedAdd(1, 2, 3, 99)` -> `args.length >= 3` -> passes all to `fn`.
   - Function with default or rest params (`(a, b = 1) => ...`): Note `fn.length` stops counting at the first default/rest parameter!
*/

// 10. Test calls:
console.log("--- Q45: Currying ---");
const addThree = (a, b, c) => a + b + c;
const curriedAdd = curry(addThree);
console.log(curriedAdd(1)(2)(3));    // Expected: 6
console.log(curriedAdd(1, 2)(3));    // Expected: 6
console.log(curriedAdd(1)(2, 3));    // Expected: 6
console.log(curriedAdd(1, 2, 3));    // Expected: 6
console.log(curryThreeArgs(addThree)(10)(20)(30)); // Expected: 60
console.log("Infinite sum(1)(2)(3)(4)():", currySum(1)(2)(3)(4)()); // Expected: 10

/*
11. Common follow-up questions:
   - Q: What is the difference between **Currying** and **Partial Application**?
     A: Currying converts an n-arg function into nested unary functions (`f(a)(b)(c)`). Partial application fixes *some* arguments immediately and returns a function taking all remaining arguments (`partial(f, 1)(2, 3)`).
   - Q: Why does `fn.length` fail for `function sum(...nums) {}` or `function greet(a, b = "hi") {}`?
     A: `fn.length` only counts parameters BEFORE the first default parameter or `...rest` parameter (so `((...nums) => {}).length === 0`!).
   - Q: How can you support placeholders like `curried(_, 2)(1)(3)`?
     A: Define a unique `curry.placeholder = Symbol("_")` and replace placeholder slots from left to right when merging `args` and `nextArgs`.

12. Mistakes to avoid:
   - Using `args.length === fn.length` instead of `>=` (breaks if caller passes extra optional arguments).
   - Mutating a shared `collectedArgs` array across branches (`const f = curriedAdd(1); f(2)(3); f(4)(5);` would corrupt each other!). Spreading `[...args, ...nextArgs]` keeps branches pure.
   - Forgetting `this` forwarding (`fn.apply(this, args)`), which breaks curried object methods.
*/


// ============================================================================
// QUESTION 46: Memoization (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests closures, cache key design (why `JSON.stringify` fails on object references,
   `undefined`, or argument order), and time-vs-memory trade-offs.

3. What problem it solves:
   Caching expensive pure computations (Fibonacci/DP, heavy formatting, selectors
   like Reselect, and avoiding redundant network/computation work for identical inputs).

4. Approach explained in simple English:
   - `memoize(fn)` returns a wrapper function backed by a private `cache` in its closure.
   - **Basic approach**: use `JSON.stringify(args)` as a string key in a `Map`.
     Easy, works for primitives, but fails on functions, circular objects, or distinct object identity.
   - **Optimized Trie-based approach** (`Map` tree by argument!):
     Walk each argument one by one through nested `Map`s (or `WeakMap` for objects, `Map` for primitives),
     and store the final result under a unique `RESULT_KEY = Symbol("result")`.
     That handles ANY argument type (primitives, `NaN`, functions, object references) with zero `JSON.stringify` bugs!
*/

// 5. Brute-force / Basic Memoize (JSON.stringify cache key):
function memoizeBasic(fn) {
  if (typeof fn !== "function") {
    throw new TypeError("Expected a function");
  }
  const cache = new Map();
  return function (...args) {
    // Simple string key (limitation: [1, "2"] ok, but functions/undefined/circular fail)
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      return cache.get(key);
    }
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}

// 6. Optimized / Multi-Argument Trie Memoize (supports objects, primitives, NaN, Symbol, zero collisions):
function memoize(fn) {
  if (typeof fn !== "function") {
    throw new TypeError("Expected a function");
  }
  // Unique symbol marks a leaf node holding the cached return value (even if result is `undefined`!)
  const RESULT = Symbol("memoResult");
  const rootCache = new Map();

  function memoized(...args) {
    let node = rootCache;
    // Traverse or create nested Map nodes for each argument in exact position
    for (const arg of args) {
      if (!node.has(arg)) {
        node.set(arg, new Map());
      }
      node = node.get(arg);
    }
    // Check `node.has(RESULT)` so cached `undefined` or `false` returns still hit cache!
    if (node.has(RESULT)) {
      return node.get(RESULT);
    }
    const result = fn.apply(this, args);
    node.set(RESULT, result);
    return result;
  }

  memoized.clear = function () {
    rootCache.clear();
  };

  return memoized;
}

/*
7. Dry run (memoize(add) on calls: (2, 3), (2, 3)):
   - Call 1: memoized(2, 3)
     - arg 2 -> rootCache.set(2, Map1)
     - arg 3 -> Map1.set(3, Map2)
     - Map2.has(RESULT)? No -> runs add(2, 3) = 5 -> Map2.set(RESULT, 5) -> returns 5
   - Call 2: memoized(2, 3)
     - arg 2 -> Map1
     - arg 3 -> Map2
     - Map2.has(RESULT)? Yes! -> returns 5 immediately without calling `add`!

8. Time and space complexity (for a function taking k arguments):
   - Basic (`JSON.stringify`): Time O(S) where S is serialized JSON size; Space O(M * S) for M unique calls.
   - Trie `memoize`: Time O(k) for k Map lookups on cache hit (O(1) for fixed small k); Space O(M * k) for M unique argument tuples.

9. Edge cases:
   - Function returning `undefined`, `0`, `null`, or `false` -> `cache.has(key)` / `node.has(RESULT)` returns cached falsy value without recomputing!
   - Multiple arguments `(1, 2)` vs `(2, 1)` -> different cache paths -> distinct results!
   - `NaN` argument `fn(NaN)` -> `Map` treats `NaN` as equal to `NaN`, so second call hits cache!
   - `1` vs `"1"` -> `Map` keeps number `1` and string `"1"` distinct (`args.join(",")` would collide!).
   - Object references `{a:1}` vs `{a:1}` -> `Map` keys objects by reference (note: `memoizeBasic` keys by value via JSON).
*/

// 10. Test calls:
console.log("\n--- Q46: Memoization ---");
let computeCount = 0;
const slowSquare = memoize((n) => {
  computeCount++;
  return n * n;
});
console.log(slowSquare(9), "computes:", computeCount); // Expected: 81 computes: 1
console.log(slowSquare(9), "computes:", computeCount); // Expected: 81 computes: 1 (cache hit!)
console.log(slowSquare(5), "computes:", computeCount); // Expected: 25 computes: 2

// Self-memoized recursive Fibonacci:
const fastFib = memoize(function (n) {
  if (n <= 1) return n;
  return fastFib(n - 1) + fastFib(n - 2);
});
console.log("Memoized fib(40):", fastFib(40)); // Expected: 102334155

const basicAdd = memoizeBasic((a, b) => a + b);
console.log("Basic memoize(3, 4):", basicAdd(3, 4), basicAdd(3, 4)); // Expected: 7 7

/*
11. Common follow-up questions:
   - Q: Why is `args.join(",")` a bad cache key?
     A: `fn(1, "2")` and `fn("1,2")` both produce `"1,2"`! And objects turn into `"[object Object]"` so `fn({a:1})` and `fn({b:2})` collide!
   - Q: How do you prevent unbounded memory leaks in a long-running memoized function?
     A: Add a `maxSize` limit with LRU (Least Recently Used) eviction—delete the oldest `Map` entry (`cache.keys().next().value`) when `cache.size > maxSize`, or add a TTL expiration.
   - Q: Can you memoize an impure function (like one depending on `Date.now()` or mutating external state)?
     A: No! Memoization is only valid for **referentially transparent (pure)** functions whose output depends solely on their inputs.

12. Mistakes to avoid:
   - Checking `if (cache[key])` instead of `cache.has(key)` (recomputes every time the cached return value is `0`, `false`, `""`, `null`, or `undefined`!).
   - Using `args.join("-")` as the cache key (collides on objects and strings containing `"-"`).
   - Memoizing `fn` internally as `const fib = (n) => fib(n-1)+fib(n-2)` then wrapping `memoize(fib)`—the internal recursive call still calls un-memoized `fib` unless reassigned (`fib = memoize(fib)`).
*/
