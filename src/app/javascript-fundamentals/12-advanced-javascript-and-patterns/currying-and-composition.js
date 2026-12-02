// ============================================================
// A. CONCEPT NAME: Currying, Partial Application & Function Composition
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
Functional programming patterns built on **Closures + Higher-Order Functions**:
1. **Currying**: Transforming `f(a, b, c)` into chained single-argument calls `f(a)(b)(c)`.
2. **Partial Application**: Fixing some arguments upfront to produce a specialized function.
3. **Composition (`pipe` / `compose`)**: Chaining small pure functions together so the
   output of one becomes the input of the next: `pipe(f, g, h)(x)` runs `h(g(f(x)))`.
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Reusability: Configure a function once (`const logError = log("ERROR")`) and reuse everywhere.
- Clean React event handlers: `onChange={handleField("email")}` instead of inline wrappers.
- Readable data pipelines (`pipe(trim, toLower, slugify)(input)`) without temporary variables.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
- **Currying** = A modular sandwich bar: Step 1 pick bread (`makeSandwich("Sourdough")`),
  Step 2 pick filling (`("Cheese")`), Step 3 get the finished sandwich!
- **Pipe** = A car wash conveyor belt: `wash -> wax -> dry` — the car enters one end
  and passes cleanly through each stage in order.
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
// Curried arrow function:
const add = (a) => (b) => a + b;

// Pipe (left-to-right):
const pipe = (...fns) => (x) => fns.reduce((val, fn) => fn(val), x);

// Compose (right-to-left):
const compose = (...fns) => (x) => fns.reduceRight((val, fn) => fn(val), x);
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Generic `curry(fn)` helper (classic interview implementation!)
function curry(fn) {
  return function curried(...args) {
    // If enough arguments collected, call original `fn`; otherwise wait for more!
    if (args.length >= fn.length) {
      return fn.apply(this, args);
    }
    return (...nextArgs) => curried.apply(this, [...args, ...nextArgs]);
  };
}

console.log("--- Example 1: Generic Curry ---");
const sumThree = (a, b, c) => a + b + c;
const curriedSum = curry(sumThree);

console.log("curriedSum(1)(2)(3):", curriedSum(1)(2)(3));   // 6
console.log("curriedSum(1, 2)(3):", curriedSum(1, 2)(3));   // 6 (also supports partial!)

// Example 2 (Practical): Data-transformation pipeline with `pipe`
const pipe = (...fns) => (initial) => fns.reduce((val, fn) => fn(val), initial);

const trim = (s) => s.trim();
const lower = (s) => s.toLowerCase();
const slugify = (s) => s.replaceAll(" ", "-");
const withPrefix = (prefix) => (s) => `${prefix}/${s}`; // curried step inside pipe!

const buildArticleUrl = pipe(trim, lower, slugify, withPrefix("/blog"));

console.log("\n--- Example 2: Pipe ---");
console.log("Article URL:", buildArticleUrl("  Learn JS Pipe  ")); // "/blog/learn-js-pipe"

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (curriedSum(1)(2)(3) & pipe)
// ============================================================
1. `curriedSum(1)`: `args = [1]`, `1 < sumThree.length (3)` -> returns waiting function.
2. `...(2)`: merges `[1, 2]`, `2 < 3` -> returns waiting function.
3. `...(3)`: merges `[1, 2, 3]`, `3 >= 3` -> calls `sumThree(1, 2, 3)` -> returns `6`.
4. `pipe`: reduces `"  Learn JS Pipe  "` -> `"Learn JS Pipe"` -> `"learn js pipe"` ->
   `"learn-js-pipe"` -> `"/blog/learn-js-pipe"`.

Expected Output:
--- Example 1: Generic Curry ---
curriedSum(1)(2)(3): 6
curriedSum(1, 2)(3): 6

--- Example 2: Pipe ---
Article URL: /blog/learn-js-pipe
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. `curry(fn)` fails if `fn` uses default/rest parameters because `fn.length` excludes them!
const withDefault = (a, b = 10) => a + b;
console.log("Mistake 1 (withDefault.length):", withDefault.length); // 1, NOT 2!

// 2. Confusing `pipe` (left-to-right, `reduce`) with `compose` (right-to-left, `reduceRight`).

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Currying: Pre-configuring loggers, validators, React field change handlers (`onChange={setField("name")}`).
- `pipe`: Multi-step pure transformations on strings/objects/arrays.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. Currying vs Partial Application:
   - **Currying** always breaks an n-arg function into a chain of **unary** (1-arg) functions: `f(a)(b)(c)`.
   - **Partial application** fixes k args at once and returns a function taking the remaining `n - k` args.
2. Infinite currying interview question: `sum(1)(2)(3)()` -> check if next call has 0 args (`b === undefined`), return total!
3. `pipe` uses `.reduce()`, `compose` uses `.reduceRight()`.
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- Currying = `f(a, b, c)` -> `f(a)(b)(c)` using closures.
- `curry(fn)` checks `args.length >= fn.length`.
- `pipe(...fns)` runs left-to-right (`reduce`); `compose(...fns)` runs right-to-left (`reduceRight`).
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Solve classic infinite currying: `add(1)(2)(3)()` returns `6`.
    Hint: `const add = (a) => (b) => b === undefined ? a : add(a + b);`.

Q2. Write `compose` (right-to-left) and trace `compose(x => x + 1, x => x * 2)(5)`.
    Hint: Runs `* 2` first (10), then `+ 1` -> `11`.
*/
