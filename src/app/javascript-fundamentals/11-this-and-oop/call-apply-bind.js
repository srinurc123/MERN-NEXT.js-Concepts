// ============================================================
// A. CONCEPT NAME: call, apply, and bind
// ============================================================

/*
B. WHAT IS IT?
`call`, `apply`, and `bind` are built-in function methods that let you MANUALLY
choose what `this` points to when calling a regular function.
- `fn.call(thisArg, arg1, arg2)`  -> Calls immediately with comma-separated args.
- `fn.apply(thisArg, [arg1, arg2])` -> Calls immediately with an array of args.
- `fn.bind(thisArg, arg1)`        -> Does NOT call now; returns a NEW bound function.

C. WHY DO WE NEED IT?
Sometimes you want to borrow a method for another object, or lock `this` before
passing a method as a callback (like an event handler or `setTimeout`).

D. REAL-LIFE EXAMPLE
- `call` / `apply`: Hiring a chef to cook in YOUR kitchen right now (you pass
  ingredients one-by-one for `call`, or in one grocery bag array for `apply`).
- `bind`: Signing a contract so the chef is permanently assigned to your kitchen
  whenever you call them later.

E. SYNTAX
introduce.call(user, "Hyderabad", "India");
introduce.apply(user, ["Hyderabad", "India"]);
const boundFn = introduce.bind(user, "Hyderabad");
boundFn("India");
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Comparing call, apply, and bind
function introduce(city, role) {
  console.log(`${this.name} works in ${city} as a ${role}.`);
}

const dev1 = { name: "Arjun" };
const dev2 = { name: "Sneha" };

// 1. call: runs immediately, args separated by commas
introduce.call(dev1, "Bengaluru", "Frontend Dev");

// 2. apply: runs immediately, args in an array
introduce.apply(dev2, ["Pune", "Full-Stack Dev"]);

// 3. bind: returns a new function with `this` permanently locked to `dev1`
const arjunIntro = introduce.bind(dev1, "Hyderabad");
arjunIntro("Node.js Engineer"); // Can supply remaining arguments later!

// Example 2 (Real-World): Preserving `this` in a Callback & Method Borrowing
const logger = {
  prefix: "[API]",
  logMessage(msg) {
    console.log(`${this.prefix} ${msg}`);
  },
};

// Passing `logger.logMessage` directly loses `this`; `.bind(logger)` fixes it!
const safeLog = logger.logMessage.bind(logger);
setTimeout(() => safeLog("Server started cleanly"), 10);

// Method borrowing: using `Math.max` with `apply` (or spread `...nums` in ES6)
const scores = [42, 88, 67];
console.log("Max via apply:", Math.max.apply(null, scores));

// Example 3: Double .bind() & Arrow function .call() traps
function showX() { return this?.x; }
const doubleBound = showX.bind({ x: 1 }).bind({ x: 2 });
console.log("Double .bind() (first wins):", doubleBound()); // 1
const arrowCtx = () => typeof this;
console.log("Arrow .call({ a: 1 }) ignores context (not 1):", arrowCtx.call({ a: 1 }));

/*
G. STEP-BY-STEP EXECUTION
1. `introduce.call(dev1, ...)` sets `this = dev1` and runs `introduce` immediately.
2. `introduce.apply(dev2, [...])` sets `this = dev2` and unpacks the array as args.
3. `introduce.bind(dev1, "Hyderabad")` creates a new function with `this = dev1`
   and first argument `"Hyderabad"` pre-filled (partial application).
4. `safeLog` keeps `this = logger` even when detached from `logger`.

Expected Output:
Arjun works in Bengaluru as a Frontend Dev.
Sneha works in Pune as a Full-Stack Dev.
Arjun works in Hyderabad as a Node.js Engineer.
Max via apply: 88
[API] Server started cleanly
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Expecting `fn.bind(obj)` to execute immediately—it only RETURNS a function!
// Mistake 2: Swapping `call` and `apply` arguments (Memory trick: **A**pply = **A**rray, **C**all = **C**ommas).

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Use `bind` when passing an object/class method as a callback (`btn.addEventListener("click", obj.handle.bind(obj))`).
// - Use `call` for explicit one-off `this` invocation or borrowing methods like `Object.prototype.hasOwnProperty.call(obj, key)`.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Difference between `call`, `apply`, and `bind` (invocation timing + argument format).
// 2. What happens if you call `.bind()` twice? Only the FIRST `bind` wins!
// 3. Do `call`/`apply`/`bind` work on arrow functions? No, arrow functions ignore them.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - `call(ctx, a, b)` -> immediate, comma args.
// - `apply(ctx, [a, b])` -> immediate, array args.
// - `bind(ctx, a)` -> returns new bound function to call later.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. What does `const f = fn.bind({ x: 1 }).bind({ x: 2 }); f();` print for `this.x`? (Answer: 1)
// 2. How can you find max of `[3, 9, 2]` with `Math.max` without spread `...`?
