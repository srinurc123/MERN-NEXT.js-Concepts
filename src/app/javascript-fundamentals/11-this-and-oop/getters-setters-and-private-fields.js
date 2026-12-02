// ============================================================
// A. CONCEPT NAME: Getters, Setters, Encapsulation, and Private Fields
// ============================================================

/*
B. WHAT IS IT?
- Getters (`get`) & Setters (`set`): Methods that look like normal object
  properties when you read or assign them, letting you compute or validate values.
- Encapsulation & Private Class Fields (`#field`): Hiding internal data inside a
  class using `#` so outside code cannot read or corrupt it directly.

C. WHY DO WE NEED IT?
If anyone can set `account.balance = -9999` directly, bugs happen. Private fields
(`#balance`) protect data, while `get`/`set` enforce validation automatically.

D. REAL-LIFE EXAMPLE
A thermostat (`tempC`): you turn a simple dial (`thermostat.celsius = 25`), and
inside the unit it validates the range (`10..35`) and hides its internal wiring
(`#celsius`).

E. SYNTAX
class Box {
  #secret = 0;                 // Private field (only accessible inside class)
  get secret() { return this.#secret; }
  set secret(val) { if (val >= 0) this.#secret = val; }
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Computed `get` + Validated `set`
class Rectangle {
  constructor(width, height) {
    this._width = width;
    this._height = height;
  }

  get area() {
    // Accessed as `rect.area` (no parentheses!)
    return this._width * this._height;
  }

  set width(value) {
    if (value <= 0) throw new Error("Width must be positive");
    this._width = value;
  }
}

const rect = new Rectangle(5, 4);
console.log("Initial area:", rect.area); // 20
rect.width = 10; // Calls `set width(10)`
console.log("Updated area:", rect.area); // 40

// Example 2 (Real-World): Encapsulated Wallet with `#private` Fields
class Wallet {
  #balance = 0; // Truly private (ES2022+)

  constructor(initialAmount) {
    this.deposit(initialAmount);
  }

  #logTransaction(type, amount) {
    console.log(`[Wallet] ${type}: $${amount} | Balance: $${this.#balance}`);
  }

  deposit(amount) {
    if (amount <= 0) throw new Error("Deposit must be > 0");
    this.#balance += amount;
    this.#logTransaction("Deposit", amount);
  }

  get balance() {
    return this.#balance; // Read-only exposure!
  }
}

const myWallet = new Wallet(100);
myWallet.deposit(50);
console.log("Public getter balance:", myWallet.balance);

// Trying to mutate `myWallet.#balance` outside the class is a SyntaxError!
// Trying to overwrite a read-only getter in strict mode throws TypeError:
// (Note: `"use strict"` must be at script/function top, not inside a plain `{}` block!)
try {
  (() => {
    "use strict";
    myWallet.balance = 9999; // No `set balance` defined -> throws TypeError in strict mode
  })();
} catch (err) {
  console.log("Writing read-only getter:", err.name);
}

/*
G. STEP-BY-STEP EXECUTION
1. `rect.area` invokes `get area()` and returns `5 * 4 = 20`.
2. `rect.width = 10` invokes `set width(10)`, validates `> 0`, updates `_width`.
3. `new Wallet(100)` initializes `#balance` privately; `#logTransaction` is also private.
4. Reading `myWallet.balance` returns `150`, while setting it fails because there is
   no setter.

Expected Output:
Initial area: 20
Updated area: 40
[Wallet] Deposit: $100 | Balance: $100
[Wallet] Deposit: $50 | Balance: $150
Public getter balance: 150
Writing read-only getter: TypeError
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake: Naming the backing property the SAME as the getter/setter:
//   get name() { return this.name; } -> Infinite recursion (`RangeError: Maximum call stack`)!
// Correct: Store data in `#name` (or `_name`) and expose `get name() { return this.#name; }`.

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Use `#private` fields for internal state/helpers in classes (services, stores).
// - Use `get` for derived properties (`fullName`, `area`, `isEmpty`) and `set` for
//   validation when assigning properties.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Difference between `_balance` convention and `#balance`: `_balance` is just a
//    naming convention (still publicly accessible!); `#balance` is enforced by JS engine.
// 2. Why do getters/setters cause stack overflow if named `this.prop` inside `get prop`?
//    Because reading `this.prop` calls the getter again recursively!

// ============================================================
// K. QUICK REVISION
// ============================================================
// - `get` computes a property on read; `set` intercepts assignment for validation.
// - `#field` and `#method()` enforce true private encapsulation inside classes.
// - Never access `this.prop` inside `get prop()` / `set prop()` — use `#prop` or `_prop`.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. Add a `withdraw(amount)` method to `Wallet` that rejects negative or overdraft amounts.
// 2. What happens if you try `console.log(myWallet.#balance)` outside `Wallet`? (SyntaxError)
