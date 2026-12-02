// ============================================================
// A. CONCEPT NAME: Prototypes & Prototypal Inheritance
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
In JavaScript, objects inherit properties and methods from another object via a
hidden link called `[[Prototype]]` (accessible via `Object.getPrototypeOf(obj)`):
1. Prototype Chain: If a property isn't found on `obj`, JS walks up its `[[Prototype]]`
   links until it finds it or reaches `null` (returning `undefined`).
2. `Fn.prototype`: The blueprint object shared by all instances created with `new Fn()`.
3. `__proto__`: Legacy getter/setter pointing to an object's `[[Prototype]]` (prefer
   `Object.getPrototypeOf` / `Object.create` in modern code).
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Memory efficiency: 1,000 `User` objects share ONE `.sayHi()` method on `User.prototype`
  instead of duplicating 1,000 copies in memory!
- Explains how built-ins work (`[].map` comes from `Array.prototype`) and what ES6
  `class` syntax actually compiles down to under the hood.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
Looking up a word:
- First check your own sticky notes (`own property` on `obj`).
- Not there? Check the shared team handbook (`User.prototype`).
- Still not there? Check the company dictionary (`Object.prototype`).
- Not in the company dictionary either? Give up (`null` -> `undefined`)!
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
// 1. Object.create(proto) — clean direct inheritance
const child = Object.create(parent);

// 2. Constructor function + shared prototype method
function User(name) {
  this.name = name; // own property per instance
}
User.prototype.greet = function () {
  return `Hi, ${this.name}`; // shared by all instances!
};
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Prototype chain with Object.create
console.log("--- Example 1 ---");
const vehicle = {
  wheels: 4,
  describe() {
    return `${this.brand} has ${this.wheels} wheels`;
  },
};

const car = Object.create(vehicle);
car.brand = "Honda"; // own property

console.log(car.describe()); // finds `describe` on `vehicle`, `brand` on `car`
console.log("Has own 'brand'?", Object.hasOwn(car, "brand"));   // true
console.log("Has own 'wheels'?", Object.hasOwn(car, "wheels")); // false (inherited!)

// Example 2 (Practical): Constructor function sharing methods via `.prototype`
console.log("\n--- Example 2 ---");
function Account(owner, balance) {
  this.owner = owner;
  this.balance = balance;
}
Account.prototype.deposit = function (amt) {
  this.balance += amt;
  return this.balance;
};

const acc1 = new Account("Asha", 100);
const acc2 = new Account("Ravi", 200);
console.log("acc1 deposit:", acc1.deposit(50));
console.log("Same method reference?", acc1.deposit === acc2.deposit); // true (shared!)
console.log("Prototype match?", Object.getPrototypeOf(acc1) === Account.prototype); // true

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (car.describe() in Example 1)
// ============================================================
1. JS looks for `describe` on `car` -> not found.
2. Follows `[[Prototype]]` to `vehicle` -> finds `describe`!
3. Calls `describe()` with `this === car`!
4. Inside `describe`: `this.brand` -> found on `car` (`"Honda"`); `this.wheels` ->
   not on `car`, found on `vehicle` (`4`).
5. Returns `"Honda has 4 wheels"`.

Expected Output:
--- Example 1 ---
Honda has 4 wheels
Has own 'brand'? true
Has own 'wheels'? false

--- Example 2 ---
acc1 deposit: 150
Same method reference? true
Prototype match? true
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Defining methods inside the constructor (`this.fn = ...`) wastes memory (copies per instance)
// Always attach shared methods to `Constructor.prototype` (or use ES6 `class`).

// 2. Mutating a shared reference (array/object) on the prototype affects ALL instances!
vehicle.tags = ["transport"];
car.tags.push("sedan"); // mutates `vehicle.tags` for every object inheriting from `vehicle`!
console.log("Mistake 2 (shared prototype array mutated):", vehicle.tags); // ["transport", "sedan"]

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- In modern JS, use ES6 `class` (which sets up prototype methods automatically).
- Use `Object.create(null)` when building a pure dictionary/hash map with zero inherited
  keys (like `toString` or `constructor`).
- NEVER mutate built-in prototypes (`Array.prototype.myFn = ...`) in production!
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. What does `new Fn()` do in 4 steps?
   (1) Creates `{}` linked to `Fn.prototype`, (2) runs `Fn` with `this = {}`,
   (3) binds properties to `this`, (4) returns `this` (unless `Fn` explicitly returns an object).
2. `prototype` vs `__proto__`:
   `Fn.prototype` is the object on a constructor function that instances inherit from;
   `obj.__proto__` (or `Object.getPrototypeOf(obj)`) is the instance's link back to that prototype.
3. End of every normal prototype chain: `Object.prototype` -> `null`.
4. Shadowing: setting `car.wheels = 2` creates an OWN property on `car` without modifying `vehicle.wheels`.
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- JS uses **prototypal inheritance**: objects inherit directly from other objects.
- Methods on `Fn.prototype` are shared across all instances (memory efficient).
- `Object.getPrototypeOf(inst) === Fn.prototype` is `true`.
- Never put mutable arrays/objects on a prototype; never extend `Array.prototype`.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Check what `Object.getPrototypeOf(Object.prototype)` returns.
    Hint: It's the very top of the prototype chain! Answer: `null`.

Q2. Create `dog` inheriting from `animal = { eats: true }` using `Object.create`,
    and verify `Object.hasOwn(dog, "eats")` is `false` while `dog.eats` is `true`.
    Hint: `const dog = Object.create(animal);`.
*/
