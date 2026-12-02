// ============================================================
// A. CONCEPT NAME: ES6 Classes, Constructor, Inheritance, and Static Methods
// ============================================================

/*
B. WHAT IS IT?
`class` (introduced in ES6) is a cleaner syntax over JavaScript's prototypes for
creating object blueprints:
- `constructor(...)`: Runs automatically on `new MyClass(...)` to set properties.
- Instance methods: Shared methods on every instance (`user.greet()`).
- `extends` & `super()`: Inherit from a parent class and call parent's constructor.
- `static` methods: Attached to the CLASS itself (`User.isValidEmail()`), NOT instances.

C. WHY DO WE NEED IT?
Classes make object-oriented patterns (custom `Error` subclasses, API clients,
service classes in Node.js/NestJS) clean, readable, and less error-prone.

D. REAL-LIFE EXAMPLE
A `Vehicle` class is a general blueprint (`wheels`, `start()`). `ElectricCar extends
Vehicle` reuses `Vehicle`'s blueprint via `super()` and adds `batteryPercent`.

E. SYNTAX
class Person {
  constructor(name) { this.name = name; }
  greet() { return `Hi, ${this.name}`; }
  static species() { return "Human"; }
}
class Developer extends Person {
  constructor(name, lang) {
    super(name); // MUST call super() before using `this`!
    this.lang = lang;
  }
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Class, Inheritance (`extends`/`super`), and `static`
class Account {
  constructor(owner) {
    this.owner = owner;
  }

  describe() {
    return `Account owned by ${this.owner}`;
  }

  // Static helper belongs to `Account`, NOT to `new Account(...)`
  static isValidOwner(name) {
    return typeof name === "string" && name.trim().length >= 2;
  }
}

class AdminAccount extends Account {
  constructor(owner, permissions) {
    super(owner); // Initializes `this.owner` in parent class
    this.permissions = permissions;
  }

  // Method overriding + calling parent method via `super.describe()`
  describe() {
    return `${super.describe()} [Admin: ${this.permissions.join(", ")}]`;
  }
}

console.log("Valid owner?", Account.isValidOwner("Rohan"));
const admin = new AdminAccount("Rohan", ["read", "write"]);
console.log(admin.describe());

// Example 2 (Real-World): Custom API Error Class (Common in Express / Next.js)
class ApiError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
  }

  static notFound(resource) {
    return new ApiError(`${resource} not found`, 404);
  }
}

const err = ApiError.notFound("User");
console.log(`${err.name} (${err.statusCode}): ${err.message}`);

/*
G. STEP-BY-STEP EXECUTION
1. `Account.isValidOwner("Rohan")` runs directly on the `Account` class.
2. `new AdminAccount(...)` runs `AdminAccount.constructor` -> `super("Rohan")`
   sets `this.owner` -> `this.permissions` is assigned.
3. `admin.describe()` calls `AdminAccount`'s method, which calls `super.describe()`.
4. `ApiError.notFound("User")` is a static factory method returning an `ApiError`.

Expected Output:
Valid owner? true
Account owned by Rohan [Admin: read, write]
ApiError (404): User not found
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Accessing `this` before `super()` in a subclass constructor -> `ReferenceError`.
// Mistake 2: Calling a `static` method on an instance (`admin.isValidOwner()` -> `TypeError`).

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Custom `Error` classes (`class ValidationError extends Error`).
// - Stateful services/clients (`class ApiClient`, `class CacheStore`).
// - Note: In modern React, prefer functional components + hooks over class components.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Are ES6 classes truly a new OOP system or syntactic sugar? Syntactic sugar over
//    prototypes (`typeof Account === "function"`!), PLUS strict mode and `new` checks.
// 2. Class declarations are NOT hoisted like functions (they are in TDZ).
// 3. Why must `super()` be called first in `extends`? Because the parent class
//    creates/initializes `this`.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - `constructor` initializes instance properties; methods live on the prototype.
// - `extends` + `super()` handles inheritance.
// - `static` methods belong to the class itself (`Array.isArray`, `Object.keys`).

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. What does `typeof class Test {}` return? (Answer: `"function"`)
// 2. Can an instance call a `static` method directly? (Answer: No, `TypeError`)
