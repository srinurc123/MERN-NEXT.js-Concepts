// ============================================================
// A. CONCEPT NAME: The for...in Loop (and for...of vs for...in)
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
`for...in` iterates over all **enumerable string keys** (property names) of an
object — INCLUDING enumerable keys inherited from its prototype chain!

- Enumerable property: Normal object properties (`{ a: 1 }`). Built-in methods
  like `toString` or `Array.prototype.push` are non-enumerable (skipped).
- Symbol keys (like `[Symbol("id")]`) are also skipped by `for...in`.
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Loop over dynamic keys of a plain object (config, headers, form fields).
- Avoid allocating an intermediate array when you just want to check keys or `break` early.
- Crucial for interviews and maintaining legacy JS codebases.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
Checking drawer labels on a desk (`for...in`):
- You read each drawer's **label** (`key`), then open `desk[key]` to get what's inside.
- Prototype trap: If the desk has a shared sticky note inherited from your sibling
  (prototype property), `for...in` reads that too unless you check `Object.hasOwn()`.
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
for (const key in object) {
  if (Object.hasOwn(object, key)) { // ignore inherited prototype keys!
    console.log(key, object[key]);
  }
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Iterating keys of a plain object + Prototype trap
console.log("--- Example 1 ---");
const baseRole = { canLogin: true }; // prototype object
const admin = Object.create(baseRole);
admin.name = "Asha";
admin.level = 5;

console.log("Without Object.hasOwn (includes prototype):");
for (const key in admin) {
  console.log(`  ${key}: ${admin[key]}`);
}

console.log("With Object.hasOwn (own keys only):");
for (const key in admin) {
  if (Object.hasOwn(admin, key)) {
    console.log(`  ${key}: ${admin[key]}`);
  }
}

// Example 2 (Practical): `for...in` vs `for...of` side-by-side
console.log("\n--- Example 2: for...in vs for...of ---");
const langs = ["JS", "TS"];
langs.extra = "customProp"; // extra property on array

console.log("for...in on Array (gives STRING keys + customProp!):");
for (const key in langs) {
  console.log(`  key=${JSON.stringify(key)} (${typeof key}) -> ${langs[key]}`);
}

console.log("for...of on Array (gives clean VALUES only):");
for (const val of langs) {
  console.log(`  val=${JSON.stringify(val)}`);
}

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Example 1)
// ============================================================
1. `admin` has own keys `"name"`, `"level"` and prototype `baseRole` (`"canLogin"`).
2. First `for...in` visits `"name"`, `"level"`, then walks prototype -> `"canLogin"`.
3. Second `for...in` checks `Object.hasOwn(admin, key)`:
   - `"name"`, `"level"` -> `true` (printed).
   - `"canLogin"` -> `false` (skipped!).

Expected Output:
--- Example 1 ---
Without Object.hasOwn (includes prototype):
  name: Asha
  level: 5
  canLogin: true
With Object.hasOwn (own keys only):
  name: Asha
  level: 5

--- Example 2: for...in vs for...of ---
for...in on Array (gives STRING keys + customProp!):
  key="0" (string) -> JS
  key="1" (string) -> TS
  key="extra" (string) -> customProp
for...of on Array (gives clean VALUES only):
  val="JS"
  val="TS"
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Using `obj.key` instead of `obj[key]`
const cfg = { theme: "dark" };
for (const key in cfg) {
  // `cfg.key` looks for literal property "key" (undefined)! Use `cfg[key]`!
  console.log("Mistake 1:", `cfg[key]=${cfg[key]}`, `| cfg.key=${cfg.key}`);
}

// 2. Expecting insertion order for numeric-like keys (`"10"`, `"2"`)
const mixedKeys = { b: 1, "10": 2, "2": 3, a: 4 };
const order = [];
for (const k in mixedKeys) order.push(k);
console.log("Mistake 2 (integer keys sorted first!):", order); // ["2", "10", "b", "a"]

// 3. Using `for...in` on Set/Map (logs nothing!)
let setCount = 0;
for (const k in new Set([1, 2])) setCount++;
console.log("Mistake 3 (for...in on Set iterations):", setCount); // 0

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Use `for...in` + `Object.hasOwn(obj, key)` for plain objects when you want to `break` early.
- Prefer `for (const [k, v] of Object.entries(obj))` in modern JS — no prototype trap!
- NEVER use `for...in` on Arrays, Strings, Sets, or Maps (use `for...of`).
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. `for...in` vs `for...of` comparison:
   | Feature        | `for...in`                  | `for...of`                     |
   |----------------|-----------------------------|--------------------------------|
   | Iterates over  | Enumerable string KEYS      | Iterable VALUES                |
   | Works on `{}`  | Yes                         | No (use `Object.entries`)      |
   | Works on Array | Bad practice (string keys)  | Yes (preferred)                |
   | Prototype keys | Yes (guard with `hasOwn`)   | No                             |
   | Set / Map      | No (yields nothing)         | Yes                            |
2. `Object.hasOwn(obj, key)` (ES2022) is safer than `obj.hasOwnProperty(key)` because
   objects made with `Object.create(null)` don't have `.hasOwnProperty`!
3. Key order: non-negative integer keys (`"0"`, `"2"`, `"10"`) come first in numeric
   order, followed by remaining string keys in insertion order.
4. Skips `Symbol` keys and non-enumerable properties.
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- `for...in` = enumerable string **keys** (plus prototype keys).
- Guard with `Object.hasOwn(obj, key)` and read values via `obj[key]`.
- Never use `for...in` on Arrays, Sets, or Maps — use `for...of`.
- Modern alternative for objects: `Object.entries(obj)` + `for...of`.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Write `countOwnKeys(obj)` using `for...in` + `Object.hasOwn(obj, key)`.
    Test it on an object created with `Object.create({ inherited: 1 })`.

Q2. Predict the key order of `for (const k in { z: 1, "5": 2, "1": 3, a: 4 })`.
    Hint: Integer keys are sorted ascending first! Answer: `"1"`, `"5"`, `"z"`, `"a"`.
*/
