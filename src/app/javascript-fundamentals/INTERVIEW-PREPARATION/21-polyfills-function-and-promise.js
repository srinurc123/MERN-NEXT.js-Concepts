/*
===============================================================================
  FILE: 21-polyfills-function-and-promise.js
  TOPICS: Explicit `this` Binding, `new` Constructor Precedence, Promise Combinators
  QUESTIONS:
   41. Implement bind(), call() and apply()
   42. Implement Promise.all()
===============================================================================
*/

// ============================================================================
// QUESTION 41: Implement bind(), call() and apply() (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests core JavaScript mastery: how `this` is bound dynamically when calling a
   method on an object, how `Symbol` prevents property collisions, partial argument
   application, and how `bind` behaves when called with `new`!

3. What problem it solves:
   Borrowing methods across objects, fixing `this` in event handlers/callbacks,
   and understanding how JavaScript resolves execution context.

4. Approach explained in simple English:
   - **`myCall(context, ...args)`**:
     - If `context` is `null` or `undefined`, default to `globalThis` (or `Object(context)` for primitives).
     - Attach `this` (the target function) onto `context` using a unique `Symbol()` key so we never overwrite an existing property!
     - Invoke `context[sym](...args)`, delete `context[sym]`, and return the result.
   - **`myApply(context, argsArray)`**:
     - Same as `myCall`, except arguments come as a single array (or empty `[]` if omitted).
   - **`myBind(context, ...presetArgs)`**:
     - Return a wrapper function `boundFn(...laterArgs)`.
     - Inside `boundFn`, check if it was invoked with `new` (`this instanceof boundFn`)!
       If yes, `new` wins—bind `this` to the new instance instead of `context`!
       Otherwise, call `targetFn.apply(context, [...presetArgs, ...laterArgs])`.
     - Preserve prototype chain (`boundFn.prototype = Object.create(targetFn.prototype)`).
*/

// 5. Brute-force / Simple standalone helpers (no `new` handling or Symbol safety):
function simpleCall(fn, context, ...args) {
  const ctx = context == null ? globalThis : Object(context);
  ctx.__tempFn = fn;
  const result = ctx.__tempFn(...args);
  delete ctx.__tempFn;
  return result;
}

// 6. Optimized / Spec-faithful Prototype Polyfills:
Function.prototype.myCall = function (context, ...args) {
  if (typeof this !== "function") {
    throw new TypeError("myCall must be called on a function");
  }
  // Box primitives (e.g. 42 -> Number(42)) and default null/undefined to globalThis
  const ctx = context == null ? globalThis : Object(context);
  // Symbol key avoids overwriting any existing property on ctx
  const fnKey = Symbol("tempFn");
  ctx[fnKey] = this;
  try {
    return ctx[fnKey](...args);
  } finally {
    // Always clean up even if the function throws
    delete ctx[fnKey];
  }
};

Function.prototype.myApply = function (context, argsArray) {
  if (typeof this !== "function") {
    throw new TypeError("myApply must be called on a function");
  }
  if (argsArray != null && !Array.isArray(argsArray)) {
    throw new TypeError("CreateListFromArrayLike called on non-object");
  }
  const ctx = context == null ? globalThis : Object(context);
  const fnKey = Symbol("tempFn");
  ctx[fnKey] = this;
  try {
    return argsArray ? ctx[fnKey](...argsArray) : ctx[fnKey]();
  } finally {
    delete ctx[fnKey];
  }
};

Function.prototype.myBind = function (context, ...presetArgs) {
  if (typeof this !== "function") {
    throw new TypeError("myBind must be called on a function");
  }
  const targetFn = this;
  const boundFn = function (...laterArgs) {
    const allArgs = [...presetArgs, ...laterArgs];
    // If called with `new boundFn()`, `this` is an instance of boundFn -> ignore bound `context`!
    const isConstructorCall = this instanceof boundFn;
    return targetFn.myApply(isConstructorCall ? this : context, allArgs);
  };
  // Link prototype so `instance instanceof OriginalConstructor` works when using `new`
  if (targetFn.prototype) {
    boundFn.prototype = Object.create(targetFn.prototype);
  }
  return boundFn;
};

/*
7. Dry run (myCall & myBind):
   - greet.myCall({ name: "Maya" }, "Hi", "!")
     ctx = { name: "Maya" }
     ctx[Symbol] = greet
     calls ctx[Symbol]("Hi", "!") -> "Hi, Maya!"
     deletes ctx[Symbol] in finally -> ctx stays clean!
   - const hiMaya = greet.myBind({ name: "Maya" }, "Hi");
     hiMaya("?") -> calls greet.myApply({ name: "Maya" }, ["Hi", "?"]) -> "Hi, Maya?"

8. Time and space complexity:
   - `myCall` / `myApply`: Time O(k) where k is number of arguments passed; Space O(k) for rest/spread args.
   - `myBind`: Time O(1) to create wrapper, O(p + l) per invocation combining preset & later args; Space O(p) to close over preset args.

9. Edge cases:
   - `context` is `null` or `undefined` -> defaults to `globalThis`.
   - `context` is a primitive like `42` or `"hi"` -> `Object(42)` boxes it so setting `ctx[fnKey]` doesn't silently fail or throw in strict mode!
   - `context` already has a property named `"fn"` or `"__tempFn"` -> `Symbol()` prevents collision!
   - `myBind` invoked with `new` (`new BoundPerson("Alice")`) -> `new` overrides the bound `context`.
   - `myApply(ctx)` called with no second argument (`undefined` or `null`) -> invokes with 0 arguments.
*/

// 10. Test calls:
console.log("--- Q41: Polyfills for call(), apply(), bind() ---");
function introduce(greeting, punctuation) {
  return `${greeting}, I am ${this.name}${punctuation}`;
}
const person = { name: "Aarav" };
console.log(introduce.myCall(person, "Hello", "!"));         // Expected: "Hello, I am Aarav!"
console.log(introduce.myApply(person, ["Namaste", "."]));    // Expected: "Namaste, I am Aarav."
const boundIntro = introduce.myBind(person, "Hey");
console.log(boundIntro("?"));                                // Expected: "Hey, I am Aarav?"

function User(name, role) {
  this.name = name;
  this.role = role;
}
const BoundUser = User.myBind({ name: "IGNORED" }, "Kiran");
const createdUser = new BoundUser("Admin");
console.log("new on myBind:", createdUser.name, createdUser.role, createdUser instanceof User);
// Expected: "Kiran Admin true"
console.log("simpleCall:", simpleCall(introduce, { name: "Leo" }, "Hi", "!")); // Expected: "Hi, I am Leo!"

/*
11. Common follow-up questions:
   - Q: What happens if you call `myBind` twice (`fn.myBind(a).myBind(b)`)?
     A: The FIRST `bind` wins! The outer bound function wraps the inner bound function, which ignores `b` and passes `a` to `fn`.
   - Q: Why wrap `delete ctx[fnKey]` in `try / finally`?
     A: If the invoked function throws an exception, `finally` guarantees the temporary `Symbol` property is still cleaned off `ctx`.
   - Q: Why not just implement `myCall` using native `Function.prototype.apply`?
     A: In an interview asking you to polyfill `call`/`apply`/`bind`, using native `.apply` inside `.myCall` defeats the purpose!

12. Mistakes to avoid:
   - Assigning `context.fn = this` using a string key `"fn"` instead of `Symbol()`, which can overwrite a real `context.fn` property!
   - Forgetting `Object(context)` for primitive contexts or forgetting `try/finally` cleanup.
   - Ignoring `new BoundFn()` behavior in `myBind`.
*/


// ============================================================================
// QUESTION 42: Implement Promise.all() (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests asynchronous coordination, tracking completion counts separately from
   result ordering, handling non-promise values (`Promise.resolve`), and fail-fast rejection.

3. What problem it solves:
   Fetching multiple independent API endpoints in parallel (`[user, posts, settings]`)
   and proceeding only when every request succeeds—or failing immediately if any fails.

4. Approach explained in simple English:
   - Return a `new Promise((resolve, reject) => { ... })`.
   - Convert the input iterable (e.g., array, Set) to an array `items = Array.from(iterable)`.
   - If `items.length === 0`, resolve immediately with `[]`!
   - Create `results = new Array(items.length)` and `completed = 0`.
   - Loop `index` from `0` to `items.length - 1`:
     wrap each item in `Promise.resolve(items[index])` (so plain values like `42` work too!).
     In `.then(value => ...)`:
       store `results[index] = value` (preserving INPUT order, NOT completion order!).
       increment `completed`.
       if `completed === items.length`, call `resolve(results)`.
     In `.catch(reject)`:
       immediately reject the outer promise on the first failure!
*/

// 5. Brute-force / Sequential awaiting (ANTI-PATTERN — shown for contrast):
async function sequentialAllAntiPattern(promises) {
  // Runs promises ONE BY ONE instead of in parallel — much slower!
  const results = [];
  for (const p of promises) {
    results.push(await p);
  }
  return results;
}

// 6. Optimized / Spec-faithful `myPromiseAll` (parallel execution, preserves order, handles iterables):
function myPromiseAll(iterable) {
  return new Promise((resolve, reject) => {
    // Reject cleanly if input is not iterable (e.g., null or number)
    if (iterable == null || typeof iterable[Symbol.iterator] !== "function") {
      return reject(new TypeError("Argument is not iterable"));
    }
    const items = Array.from(iterable);
    const total = items.length;
    // Empty iterable resolves immediately with an empty array
    if (total === 0) {
      return resolve([]);
    }
    const results = new Array(total);
    let completedCount = 0;

    items.forEach((item, index) => {
      // Promise.resolve handles both Promises/thenables and plain primitive values
      Promise.resolve(item).then(
        (value) => {
          // Store at original `index` so faster promises don't scramble output order
          results[index] = value;
          completedCount++;
          // Resolve only after ALL items have succeeded
          if (completedCount === total) {
            resolve(results);
          }
        },
        (error) => {
          // Fail-fast: first rejection immediately rejects the returned promise
          reject(error);
        }
      );
    });
  });
}

/*
7. Dry run (myPromiseAll([slow(30ms -> 'A'), fast(5ms -> 'B'), 42])):
   - total = 3, results = [empty, empty, empty], completedCount = 0
   - Sync setup: all 3 `.then` handlers attached concurrently!
   - Microtask 1: `Promise.resolve(42)` resolves -> results[2] = 42, completedCount = 1
   - t = 5ms: fast resolves -> results[1] = 'B', completedCount = 2
   - t = 30ms: slow resolves -> results[0] = 'A', completedCount = 3 === total -> resolve(['A', 'B', 42])!

8. Time and space complexity (for n promises):
   - Sequential anti-pattern: Total wall-clock time = sum(t_i); Space O(n).
   - `myPromiseAll` (parallel): Total wall-clock time = max(t_i) (or time of first rejection), JS setup O(n); Space O(n) for `items` and `results`.

9. Edge cases:
   - Empty array `[]` -> resolves immediately to `[]` (otherwise promise hangs forever!).
   - Non-promise values `[1, Promise.resolve(2), "ok"]` -> resolves to `[1, 2, "ok"]`.
   - Out-of-order completion (index 0 takes 30ms, index 1 takes 5ms) -> result MUST preserve `[index0, index1]`.
   - One promise rejects -> outer promise rejects immediately with that first error (even if others are still pending).
   - Non-iterable input `null` -> returns a rejected Promise with `TypeError`.
*/

// 10. Test calls:
console.log("\n--- Q42: Implement Promise.all() ---");
const delay = (ms, val, shouldFail = false) =>
  new Promise((res, rej) =>
    setTimeout(() => (shouldFail ? rej(new Error(val)) : res(val)), ms)
  );

(async () => {
  const ordered = await myPromiseAll([delay(30, "first"), delay(5, "second"), 99]);
  console.log("Parallel ordered:", ordered); // Expected: ["first", "second", 99]

  const empty = await myPromiseAll([]);
  console.log("Empty input:", empty); // Expected: []

  try {
    await myPromiseAll([delay(20, "ok"), delay(5, "boom", true)]);
  } catch (err) {
    console.log("Fail-fast caught:", err.message); // Expected: "boom"
  }

  const seq = await sequentialAllAntiPattern([Promise.resolve(1), Promise.resolve(2)]);
  console.log("Sequential baseline:", seq); // Expected: [1, 2]
})();

/*
11. Common follow-up questions:
   - Q: How would you implement `Promise.allSettled()`, `Promise.race()`, and `Promise.any()`?
     A: `allSettled`: store `{ status: 'fulfilled', value }` or `{ status: 'rejected', reason }` and resolve when `completedCount === total`. `race`: settle on the very first `.then(resolve, reject)`. `any`: resolve on first fulfillment; reject with `AggregateError` only if ALL reject.
   - Q: Why can't you just use `results.push(value)` and check `results.length === total`?
     A: Two bugs! First, faster promises would push out of order. Second, assigning `results[2] = val` on a sparse array makes `results.length === 3` immediately even before indices 0 and 1 resolve!
   - Q: How do you run 100 promises with a concurrency limit of 5 at a time?
     A: Maintain a worker pool of 5 async loops pulling the next index from a shared queue!

12. Mistakes to avoid:
   - Using `results.push(value)` (scrambles order when promises finish at different speeds).
   - Checking `results.length === total` instead of tracking a separate `completedCount` (setting `results[last]` sets `.length` prematurely!).
   - Forgetting the empty array `if (total === 0) return resolve([])` guard (causes a permanently pending promise).
*/
