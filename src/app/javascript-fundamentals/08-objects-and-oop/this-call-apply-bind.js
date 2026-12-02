// ============================================================
// A. CONCEPT NAME: The `this` Keyword, call, apply, and bind
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
`this` is a keyword inside functions whose value depends on **HOW the function is called**
(except arrow functions, which inherit `this` lexically):
1. Implicit binding (`obj.fn()`): `this` is `obj` (the object before the dot).
2. Default binding (`fn()`): `this` is `undefined` (strict mode) or `globalThis` (sloppy mode).
3. Explicit binding: Force `this` using `.call(ctx, a, b)`, `.apply(ctx, [a, b])`,
   or `.bind(ctx, a)` (returns a NEW permanently bound function).
4. `new` binding (`new Person()`): `this` is the newly created instance `{}`.
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Lets shared methods work across different object instances (`user1.greet()`, `user2.greet()`).
- `.bind()` fixes lost `this` when passing a method as a callback (`setTimeout`, event handlers).
- `.call()`/`.apply()` let you borrow methods (`Object.prototype.toString.call(val)`).
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
`this` is like the word **"I"** in English:
- Whoever is speaking right now (`obj.speak()`) is `"I"` (`this === obj`).
- `.call()` / `.apply()` = Handing the microphone to a specific person for one speech.
- `.bind()` = Taping the microphone permanently to that person's shirt!
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
fn.call(thisArg, arg1, arg2);        // invokes immediately with comma args
fn.apply(thisArg, [arg1, arg2]);     // invokes immediately with array of args
const boundFn = fn.bind(thisArg);    // returns NEW bound function (does NOT call yet)
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Implicit vs Lost `this` vs `bind`
console.log("--- Example 1 ---");
const user = {
  name: "Kiran",
  greet() {
    return `Hello, ${this?.name ?? "Unknown"}`;
  },
};

console.log("Implicit (user.greet()):", user.greet()); // "Hello, Kiran"

const detached = user.greet; // detached from `user`!
console.log("Lost `this` (detached()):", detached());  // "Hello, Unknown"

const boundGreet = user.greet.bind(user);
console.log("Fixed with .bind(user):", boundGreet());  // "Hello, Kiran"

// Example 2 (Practical): `call` vs `apply` + Arrow lexical `this`
console.log("\n--- Example 2: call, apply, and arrow ---");
function introduce(role, city) {
  return `${this.name} works as ${role} in ${city}`;
}

const dev = { name: "Neha" };
console.log("call :", introduce.call(dev, "Frontend Dev", "Bangalore"));
console.log("apply:", introduce.apply(dev, ["Backend Dev", "Delhi"]));

// Arrow function ignores `.call()`! It keeps outer lexical `this`.
const arrowIntro = () => `Arrow this.name: ${this?.name}`;
console.log(arrowIntro.call(dev)); // undefined!

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Example 1)
// ============================================================
1. `user.greet()` -> `user` is before the dot -> `this === user` -> `"Hello, Kiran"`.
2. `const detached = user.greet` copies ONLY the function reference (loses `user`).
3. Calling `detached()` has no object before a dot -> `this` is `globalThis` (no `.name`) -> `"Unknown"`.
4. `user.greet.bind(user)` returns a wrapper permanently locked to `user` -> `"Hello, Kiran"`.

Expected Output:
--- Example 1 ---
Implicit (user.greet()): Hello, Kiran
Lost `this` (detached()): Hello, Unknown
Fixed with .bind(user): Hello, Kiran

--- Example 2: call, apply, and arrow ---
call : Neha works as Frontend Dev in Bangalore
apply: Neha works as Backend Dev in Delhi
Arrow this.name: undefined
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Passing `obj.method` directly to a callback loses `this`!
function executeCallback(cb) { return cb(); }
console.log("Mistake 1 (un-bound callback):", executeCallback(user.greet)); // Unknown!
console.log("Mistake 1 (fixed with bind):", executeCallback(user.greet.bind(user))); // Kiran!

// 2. Trying to re-bind an already `.bind()`-ed function -> first `bind` ALWAYS wins!
const fn1 = function () { return this.x; }.bind({ x: 1 }).bind({ x: 2 });
console.log("Mistake 2 (double bind):", fn1()); // 1!

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Most of the time, implicit binding (`obj.method()`) + arrow callbacks inside methods handle `this` cleanly.
- Use `.bind()` when passing class/object methods as callbacks (`onClick={this.save.bind(this)}` or arrow class fields).
- Use `.call()` when borrowing built-in methods (e.g., `Object.prototype.hasOwnProperty.call(obj, key)`).
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. Priority order of `this` binding (highest to lowest):
   `new` > explicit (`call`/`apply`/`bind`) > implicit (`obj.fn()`) > default (`undefined` / `globalThis`).
2. `call` vs `apply` vs `bind`:
   - `call`: invokes immediately, comma-separated args (`C` = Comma).
   - `apply`: invokes immediately, array of args (`A` = Array).
   - `bind`: returns a NEW function with locked `this` (and optional preset args = partial application).
3. Arrow functions do NOT follow the 4 rules — their `this` is lexical and CANNOT be changed by `call`/`apply`/`bind`.
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- Regular function `this` = decided at **call site** (who called it).
- Arrow function `this` = decided at **definition site** (surrounding scope).
- `call(ctx, a, b)` & `apply(ctx, [a, b])` run now; `bind(ctx)` returns a bound function.
- `new` > `call/apply/bind` > `obj.fn()` > default.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Predict output:
    const obj = { a: 10, getA() { return this.a; } };
    const fn = obj.getA;
    console.log(fn());
    Hint: `fn()` has no `obj.` before it -> `this.a` is `undefined`.

Q2. Fix Question 1 using `.bind()` so `fn()` logs `10`.
    Hint: `const fn = obj.getA.bind(obj);`.
*/
