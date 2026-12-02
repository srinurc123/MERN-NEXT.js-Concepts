// ============================================================
// A. CONCEPT NAME: ES6 Classes & OOP (extends, super, static, #private)
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
Introduced in ES6, `class` is cleaner syntax over JavaScript's prototype-based
inheritance:
- `constructor`: Runs automatically on `new MyClass(...)` to set initial fields.
- Methods: Placed automatically on `MyClass.prototype` (shared by all instances).
- `extends` & `super`: Subclass inheritance; `super(...)` calls parent constructor.
- `static`: Methods/properties on the CLASS itself (`User.isValid()`), NOT instances.
- `#private` fields (ES2022): Truly private fields inaccessible outside the class.
- `get` / `set`: Computed property accessors (`user.fullName`).
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Cleanly models entities in Node.js services, custom `Error` subclasses
  (`class ApiError extends Error`), and SDK clients.
- `#private` fields enforce true encapsulation (impossible in plain ES5 prototypes).
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
- `class` = Blueprint of a smartphone (`Phone`).
- `new Phone()` = Actual physical phones built from that blueprint.
- `extends Phone` = `SmartPhone` blueprint reusing all `Phone` features + adding camera.
- `static` = A factory tool (`Phone.compareSpecs(p1, p2)`) belonging to the factory,
  not carried inside an individual phone.
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
class Animal {
  #secret = 1;                  // private field
  constructor(name) { this.name = name; }
  speak() { return `${this.name} makes a sound`; }
  static info() { return "Animal class"; }
}

class Dog extends Animal {
  constructor(name, breed) {
    super(name);                // MUST call `super()` before using `this`!
    this.breed = breed;
  }
  speak() { return `${super.speak()} -> Woof!`; }
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Class with #private field, getter, and static helper
console.log("--- Example 1 ---");
class Wallet {
  #balance = 0; // truly private!

  constructor(owner, initial = 0) {
    this.owner = owner;
    this.#balance = initial;
  }

  deposit(amount) {
    if (amount > 0) this.#balance += amount;
  }

  get balance() {
    return this.#balance;
  }

  static hasEnough(wallet, needed) {
    return wallet.balance >= needed;
  }
}

const w = new Wallet("Maya", 500);
w.deposit(250);
console.log("Balance (getter):", w.balance);                 // 750
console.log("Static check:", Wallet.hasEnough(w, 600));      // true

// Example 2 (Practical): Inheritance with `extends` & `super` (Custom AppError)
console.log("\n--- Example 2: Custom Error Subclass ---");
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message); // initializes Error's `.message` and `.stack`
    this.name = "AppError";
    this.statusCode = statusCode;
  }
}

const err = new AppError("User not found", 404);
console.log("Error:", err.name, err.statusCode, err.message);
console.log("err instanceof Error?", err instanceof Error); // true

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Example 2)
// ============================================================
1. `new AppError("User not found", 404)` creates a new object inheriting from `AppError.prototype`
   (whose prototype is `Error.prototype`).
2. `super("User not found")` calls `Error`'s constructor to set `this.message` and stack trace.
3. Sets `this.name = "AppError"` and `this.statusCode = 404`.
4. `err instanceof Error` walks the prototype chain and returns `true`.

Expected Output:
--- Example 1 ---
Balance (getter): 750
Static check: true

--- Example 2: Custom Error Subclass ---
Error: AppError 404 User not found
err instanceof Error? true
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Calling a class WITHOUT `new` -> TypeError!
try {
  Wallet("Ali", 10);
} catch (e) {
  console.log("Mistake 1 (missing `new`):", e.message);
}

// 2. Using `this` BEFORE `super()` in a subclass constructor -> ReferenceError!
// class Bad extends Animal { constructor() { this.x = 1; super("a"); } } // ReferenceError!

// 3. Calling a `static` method on an instance -> TypeError!
console.log("Mistake 3 (static on instance):", typeof w.hasEnough); // "undefined"

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Custom `Error` classes (`NotFoundError extends Error`), service/API clients, stateful SDKs.
- For simple data objects or React components, plain objects + functions are cleaner.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. Are JS `class`es hoisted? Yes, into the **TDZ** (cannot call `new User()` before `class User {}`).
2. Class bodies ALWAYS run in **strict mode** automatically.
3. `typeof Wallet` is `"function"` (classes are syntactic sugar over constructor functions + prototypes!).
4. In a derived class (`extends`), you MUST call `super()` before accessing `this`, because the parent
   constructor is what allocates `this`.
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- `class` = cleaner syntax over prototypes (`typeof MyClass === "function"`).
- Always use `new`; call `super()` before `this` in `extends` subclasses.
- `#field` = private; `static` = attached to the class, not instances.
- Class declarations stay in the TDZ until evaluated.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Create `class Rectangle { constructor(w, h) ... get area() { ... } }` and test `new Rectangle(4, 5).area`.
    Hint: `get area() { return this.w * this.h; }` (accessed without `()`!).

Q2. What does `typeof class Test {}` return?
    Hint: Classes are special functions under the hood! Answer: `"function"`.
*/
