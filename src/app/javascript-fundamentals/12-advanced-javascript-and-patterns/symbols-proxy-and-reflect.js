// ============================================================
// A. CONCEPT NAME: Symbol, Proxy, and Reflect
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
1. **`Symbol` (ES6)**: A primitive whose value is **guaranteed unique** (`Symbol("id") !== Symbol("id")`).
   Used for collision-free object keys and built-in JS hooks (`Symbol.iterator`).
2. **`Proxy` (ES6)**: Wraps a target object to **intercept** operations (reading, writing,
   deleting properties) using handler "traps" (`get`, `set`, `has`, `deleteProperty`).
3. **`Reflect` (ES6)**: Built-in helper object whose methods (`Reflect.get`, `Reflect.set`)
   mirror Proxy traps cleanly and forward default behavior safely.
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- `Symbol`: Attach hidden metadata to objects without colliding with user keys or
  showing up in `Object.keys()` / `JSON.stringify()`.
- `Proxy` + `Reflect`: Powers **Vue 3 reactivity**, MobX, Immer (immutable drafts),
  API negative-index wrappers, and runtime schema validation.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
- **`Symbol`**: An invisible UV security stamp on a ticket — never mixes with printed text
  (`Object.keys`) and cannot be forged accidentally.
- **`Proxy` + `Reflect`**: A bodyguard standing in front of a VIP (`target`): every
  visitor trying to read (`get`) or change (`set`) the VIP's info goes through the
  bodyguard first, who can validate, log, or forward (`Reflect`) the request!
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
const sym = Symbol("desc");
const obj = { [sym]: 123 };       // unique hidden key

const proxy = new Proxy(target, {
  get(t, prop, receiver) {
    return Reflect.get(t, prop, receiver);
  },
  set(t, prop, value, receiver) {
    return Reflect.set(t, prop, value, receiver); // must return boolean!
  },
});
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Unique Symbols & hidden keys
console.log("--- Example 1: Symbols ---");
const s1 = Symbol("token");
const s2 = Symbol("token");
console.log("s1 === s2?", s1 === s2); // false! Every Symbol() is unique

const internalId = Symbol("id");
const user = { name: "Maya", [internalId]: 999 };
console.log("Object.keys(user):", Object.keys(user));         // ["name"] (Symbol skipped!)
console.log("Direct Symbol read:", user[internalId]);          // 999
console.log("Global Symbol registry:", Symbol.for("app") === Symbol.for("app")); // true

// Example 2 (Practical): Proxy + Reflect for Runtime Validation & Default Values
console.log("\n--- Example 2: Proxy & Reflect ---");
const userData = { name: "Ravi", age: 25 };

const validatedUser = new Proxy(userData, {
  get(target, prop, receiver) {
    return prop in target ? Reflect.get(target, prop, receiver) : `Missing(${String(prop)})`;
  },
  set(target, prop, value, receiver) {
    if (prop === "age" && (typeof value !== "number" || value < 0)) {
      throw new TypeError("Age must be a non-negative number");
    }
    return Reflect.set(target, prop, value, receiver);
  },
});

validatedUser.age = 30;
console.log("Updated age:", validatedUser.age);
console.log("Missing key fallback:", validatedUser.email);

try {
  validatedUser.age = -5;
} catch (err) {
  console.log("Proxy blocked invalid write:", err.message);
}

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Example 2)
// ============================================================
1. `validatedUser.age = 30` triggers the `set` trap -> `30` is valid -> `Reflect.set`
   updates `userData.age = 30` and returns `true`.
2. `validatedUser.email` triggers the `get` trap -> `"email" in target` is false ->
   returns `"Missing(email)"`.
3. `validatedUser.age = -5` triggers `set` trap -> fails validation -> throws `TypeError`.

Expected Output:
--- Example 1: Symbols ---
s1 === s2? false
Object.keys(user): [ 'name' ]
Direct Symbol read: 999
Global Symbol registry: true

--- Example 2: Proxy & Reflect ---
Updated age: 30
Missing key fallback: Missing(email)
Proxy blocked invalid write: Age must be a non-negative number
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// 1. Forgetting `return true` (or `return Reflect.set(...)`) in a `Proxy` `set` trap:
//    In strict mode, returning falsy throws `TypeError: 'set' on proxy returned falsish`!
// 2. Expecting `Symbol("x")` to equal `Symbol("x")` -> use `Symbol.for("x")` for shared global symbols.
// 3. Using `target[prop]` instead of `Reflect.get(target, prop, receiver)` inside `Proxy` traps:
//    breaks `this` binding on getters in inherited objects!

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- `Symbol`: Library metadata keys, custom `[Symbol.iterator]` protocols, unique enum tokens.
- `Proxy` + `Reflect`: Validation layers, reactive state tracking, logging/mocking wrappers.
  (Avoid `Proxy` in hot performance loops — it adds interception overhead.)
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. Do `Object.keys()`, `for...in`, or `JSON.stringify()` see `Symbol` keys?
   **NO!** Only `Object.getOwnPropertySymbols(obj)` and `Reflect.ownKeys(obj)` list them.
2. Why pair `Proxy` with `Reflect`?
   `Reflect` provides exact 1-to-1 trap forwarding, passes `receiver` properly for getters,
   and returns a boolean for `set`/`deleteProperty` instead of throwing.
3. Famous well-known Symbols: `Symbol.iterator` (`for...of`), `Symbol.toStringTag`, `Symbol.asyncIterator`.
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- `Symbol("a") !== Symbol("a")` (unique); `Symbol.for("a") === Symbol.for("a")` (shared).
- Symbol keys are hidden from `for...in`, `Object.keys()`, and `JSON.stringify()`.
- `Proxy` intercepts object operations; `Reflect` forwards default behavior cleanly.
- Always return boolean from a `Proxy` `set` trap (use `return Reflect.set(...)`).
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Build a `Proxy` around `[10, 20, 30]` that supports negative indexing (`arr[-1] === 30`).
    Hint: In `get(target, prop, receiver)`: `const idx = Number(prop); if (idx < 0) prop = String(target.length + idx);`.

Q2. How do you list BOTH string keys and Symbol keys of an object at once?
    Hint: `Reflect.ownKeys(obj)`.
*/
