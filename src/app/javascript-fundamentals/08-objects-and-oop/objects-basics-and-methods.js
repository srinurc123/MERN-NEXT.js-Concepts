// ============================================================
// A. CONCEPT NAME: Object Basics, Notation & Utility Methods
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
An `Object` stores key-value pairs (`{ name: "Asha", age: 25 }`).
- Keys are strings (or `Symbol`s); values can be any type (including functions = methods).
- Dot notation (`user.name`): Clean, for fixed valid identifier keys.
- Bracket notation (`user[key]`): Dynamic keys, spaces, or keys starting with digits.
- Essential static helpers: `Object.keys`, `Object.values`, `Object.entries`,
  `Object.fromEntries`, `Object.hasOwn`, `Object.freeze`, `Object.seal`.
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Represent structured entities (API payloads, user profiles, React props, config maps).
- Fast O(1) key lookups (faster than searching arrays with `.find()`).
- Transform objects cleanly (`Object.entries` -> `.filter`/`.map` -> `Object.fromEntries`).
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
A labeled contact card:
- Keys = field names (`"name"`, `"phone"`).
- `Object.freeze(card)` = Laminating the card (cannot add, delete, or edit fields).
- `Object.seal(card)` = Allowing edits to existing phone numbers, but blocking new fields or deletions.
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
const key = "role";
const user = {
  name,                       // property shorthand (same as `name: name`)
  [key]: "admin",             // computed property name
  greet() { return this.name; } // method shorthand
};

Object.keys(user);            // ["name", "role", "greet"]
Object.values(user);          // [...]
Object.entries(user);         // [["name", ...], ...]
Object.fromEntries(entries);  // converts [[k, v], ...] back to {}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Shorthand, computed keys, dot vs bracket, optional chaining
console.log("--- Example 1 ---");
const field = "theme";
const mode = "dark";
const prefs = {
  mode,                   // shorthand
  [field]: "midnight",    // computed key -> theme: "midnight"
  "user-id": 42,
};

console.log("Dot:", prefs.mode, "| Bracket dynamic:", prefs[field]);
console.log("Optional chaining:", prefs.profile?.city ?? "Unknown"); // avoids crash!

// Example 2 (Practical): Transform an object with entries -> fromEntries + freeze
console.log("\n--- Example 2 ---");
const prices = { apple: 50, banana: 20, mango: 100 };

// Filter items >= 50 and double their price
const premium = Object.fromEntries(
  Object.entries(prices)
    .filter(([, price]) => price >= 50)
    .map(([name, price]) => [name, price * 2])
);
console.log("Transformed prices:", premium); // { apple: 100, mango: 200 }

const config = Object.freeze({ port: 3000, nested: { debug: false } });
config.port = 8080; // silently ignored in sloppy mode (TypeError in strict mode)
config.nested.debug = true; // STILL mutates! `Object.freeze` is SHALLOW!
console.log("Frozen port:", config.port, "| Shallow nested.debug:", config.nested.debug);

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Example 2: Object.fromEntries)
// ============================================================
1. `Object.entries(prices)` -> `[["apple", 50], ["banana", 20], ["mango", 100]]`.
2. `.filter(...)` keeps `[["apple", 50], ["mango", 100]]`.
3. `.map(...)` transforms to `[["apple", 100], ["mango", 200]]`.
4. `Object.fromEntries(...)` builds `{ apple: 100, mango: 200 }`.

Expected Output:
--- Example 1 ---
Dot: dark | Bracket dynamic: midnight
Optional chaining: Unknown

--- Example 2 ---
Transformed prices: { apple: 100, mango: 200 }
Frozen port: 3000 | Shallow nested.debug: true
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Comparing two objects with `===` checks REFERENCE, not values!
console.log("Mistake 1 ({} === {}):", { a: 1 } === { a: 1 }); // false!

// 2. Using `obj.key` when `key` is a variable holding the property name
const prop = "mode";
console.log("Mistake 2:", prefs.prop, "| Correct:", prefs[prop]); // undefined | "dark"

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Plain `{}`: Structured records, config objects, simple string-key lookups.
- `Map`: When keys aren't strings (objects/numbers) or keys are added/deleted frequently.
- `Object.freeze()`: Constants/enums to catch accidental top-level mutations.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. `Object.freeze` vs `Object.seal`:
   - `freeze`: NO add, NO delete, NO edit (read-only).
   - `seal`: NO add, NO delete, YES edit existing writable properties.
   - BOTH are **shallow** (nested objects remain mutable unless recursively frozen).
2. `const obj = { a: 1 }` allows `obj.a = 2`! `const` only prevents reassigning `obj = {}`.
3. Optional chaining (`obj?.a?.b`) short-circuits to `undefined` if `obj` or `a` is `null`/`undefined`.
4. Objects are compared by **reference**, not value (`{ a: 1 } === { a: 1 }` is `false`).
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- Use `obj[varName]` for dynamic keys; `obj.name` for fixed keys.
- `Object.entries` + `Object.fromEntries` cleanly maps/filters objects.
- `Object.freeze` is shallow; `const` only freezes the binding, not the object's contents.
- Use `?.` and `??` together for safe nested property reads.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Write `invertObject(obj)` that swaps keys and values of `{ a: "1", b: "2" }` -> `{ "1": "a", "2": "b" }`.
    Hint: `Object.fromEntries(Object.entries(obj).map(([k, v]) => [v, k]))`.

Q2. Why does `const user = { name: "A" }; user.name = "B";` work without error?
    Hint: `const` locks the variable reference, not the object's properties (use `Object.freeze` for that).
*/
