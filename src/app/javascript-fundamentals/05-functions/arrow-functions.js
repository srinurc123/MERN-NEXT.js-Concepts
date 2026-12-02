// ============================================================
// A. CONCEPT NAME: Arrow Functions
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
Arrow functions (`=>`), introduced in ES6, are a shorter syntax for writing
function expressions with two crucial behavioral differences:
1. Lexical `this`: They do NOT have their own `this` — they inherit `this` from
   the surrounding scope where they were defined.
2. Implicit return: Single-expression arrows without `{}` automatically return
   the evaluated value.

They also have NO `arguments` object and CANNOT be used as constructors with `new`.
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Concise one-liners for array methods (`nums.map(n => n * 2)`).
- Fixes the classic `this` bug inside callbacks (`setTimeout`, event handlers, `.map`)
  where regular functions lost the outer object/class `this`.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
- Regular function = A freelance worker who adopts the badge (`this`) of whoever
  calls them at that moment.
- Arrow function = An assistant who permanently keeps the badge (`this`) of the
  office where they were hired — no matter where they get sent later.
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
const add = (a, b) => a + b;            // implicit return (no `{}`)
const square = x => x * x;              // 1 param: `()` optional
const greet = () => "Hello";            // 0 params: `()` required
const makeUser = (name) => ({ name });  // wrap object literal in `()`!

const multiLine = (a, b) => {           // `{}` requires explicit `return`
  const sum = a + b;
  return sum;
};
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Concise arrow syntax + returning an object literal
console.log("--- Example 1 ---");
const prices = [100, 200, 300];
const withTax = prices.map((p) => p * 1.18);
const toItems = prices.map((p, i) => ({ id: i + 1, price: p })); // `({})` required!

console.log("With tax:", withTax);
console.log("Objects:", toItems);

// Example 2 (Practical): Lexical `this` inside a method's callback
console.log("\n--- Example 2 ---");
const team = {
  lead: "Maya",
  members: ["Dev", "Riya"],
  printRoster() {
    // Arrow function inherits `this` from `printRoster()` (`team` object)!
    return this.members.map((m) => `${m} reports to ${this.lead}`);
  },
};
console.log(team.printRoster());

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Example 2)
// ============================================================
1. `team.printRoster()` runs with `this === team`.
2. Inside `.map(...)`, the arrow function `(m) => ...` does NOT create its own `this`.
3. It reads `this.lead` from `printRoster`'s scope -> `"Maya"`.
4. Returns `["Dev reports to Maya", "Riya reports to Maya"]`.

Expected Output:
--- Example 1 ---
With tax: [ 118, 236, 354 ]
Objects: [ { id: 1, price: 100 }, { id: 2, price: 200 }, { id: 3, price: 300 } ]

--- Example 2 ---
[ 'Dev reports to Maya', 'Riya reports to Maya' ]
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Returning `{ key: val }` without `()` -> JS thinks `{}` is a function body!
const brokenObj = (name) => { name: name };     // returns `undefined`!
const fixedObj = (name) => ({ name: name });    // returns `{ name: ... }`
console.log("Mistake 1 (missing parens):", brokenObj("Sam"), "| Fixed:", fixedObj("Sam"));

// 2. Using an arrow function as an object method
const counter = {
  count: 0,
  // Wrong: arrow inherits outer `this` (not `counter`), so `this.count` is undefined!
  incWrong: () => {
    return typeof this?.count;
  },
  // Correct: use method shorthand `inc() {}`
  incRight() {
    this.count++;
    return this.count;
  },
};
console.log("Mistake 2 (arrow method this.count type):", counter.incWrong());
console.log("Mistake 2 (regular method):", counter.incRight());

// 3. Trying to call an arrow function with `new`
const Person = (name) => { this.name = name; };
try {
  new Person("Ali");
} catch (err) {
  console.log("Mistake 3 (new on arrow):", err.message); // Person is not a constructor
}

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- YES: Array callbacks (`map`, `filter`, `reduce`), `setTimeout` callbacks inside
  methods/classes, short pure utility functions.
- NO: Object methods (use `method() {}`), constructors (`class` / `function`),
  DOM event listeners when you need `this` to be the clicked element, or when you
  need the `arguments` object.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. Arrow functions have NO own `this`, NO `arguments`, NO `super`, NO `prototype`,
   and cannot be called with `new`.
2. `.call()`, `.apply()`, and `.bind()` CANNOT change an arrow function's `this`!
   (They can still pass arguments, though.)
3. Implicit return with `{}` returns `undefined` unless wrapped in parentheses `({})`.
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- `x => x * 2` = implicit return; `x => { return x * 2; }` = explicit return.
- Wrap returned objects in `({})`.
- Arrow functions inherit `this` lexically from their enclosing scope.
- Never use arrow functions as object methods or constructors (`new`).
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Convert `function double(x) { return { input: x, output: x * 2 }; }` into a
    single-line arrow function.
    Hint: Remember `({})` around the returned object!

Q2. What does `const obj = { val: 42, get: () => this.val }; obj.get();` return in strict mode?
    Hint: Arrow `get` does not bind `this` to `obj`; `this.val` is `undefined` (or throws if `this` is undefined).
*/
