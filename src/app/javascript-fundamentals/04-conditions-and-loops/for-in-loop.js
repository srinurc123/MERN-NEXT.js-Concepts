// ============================================================
// A. CONCEPT NAME: The for...in Loop
// ============================================================

// ============================================================
// B. WHAT IS IT?
// ============================================================
/*
The `for...in` loop iterates over all **enumerable string keys** (property names)
of an object — including enumerable properties inherited from its prototype chain!

Key Terms:
- Key (Property Name): The identifier/string label of an object's property
  (e.g., in `{ name: "Maya" }`, `"name"` is the key and `"Maya"` is the value).
- Enumerable property: A property whose internal `enumerable` flag is `true`
  (normal object properties are enumerable; built-in methods like `Array.prototype.push`
  or `Object.prototype.toString` are non-enumerable).
- Prototype property: A property defined on an object's parent prototype
  (e.g., `Object.prototype` or a parent object created with `Object.create()`).
*/

// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
/*
`for...in` was JavaScript's original way (since ES1) to inspect all keys of a
dictionary/object when you don't know the property names ahead of time:
1. Debugging or logging dynamic key-value objects (headers, query params, form fields).
2. Counting or transforming properties on plain configuration objects.
3. Inspecting inherited enumerable properties in legacy/OOP codebases (when
   paired with `Object.hasOwn()` to filter them if needed).

Note: In modern JS (ES6+), developers mostly prefer `Object.keys()`,
`Object.values()`, or `Object.entries()` with `for...of` because they avoid the
prototype chain trap. Knowing `for...in` is crucial for interviews and legacy code!
*/

// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
/*
Imagine checking every drawer label in a desk (`for...in`):
- `for...in` reads the **labels on the drawers** (`"pens"`, `"chargers"`, `"notes"`),
  NOT the items inside them (you open `desk[label]` to get the item).
- Watch out: If that desk was inherited from your older sibling who left a shared
  sticky note on it (prototype property), `for...in` will read that inherited
  label too unless you explicitly ask: "Is this MY own drawer?" (`Object.hasOwn`).
*/

// ============================================================
// E. SYNTAX
// ============================================================
/*
for (const key in object) {
  // Always guard against inherited prototype properties if you only want own keys:
  if (Object.hasOwn(object, key)) {
    console.log(key, object[key]);
  }
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

console.log("=== F1. Simple Example: Iterating Keys & Values of a Plain Object ===");
{
  const userProfile = {
    username: "bhanu_dev",
    role: "Engineer",
    experienceYears: 1,
  };

  for (const key in userProfile) {
    console.log(`${key} => ${userProfile[key]}`);
  }
}

console.log("\n=== F2. Practical Example: Prototype Property Trap & Object.hasOwn() Fix ===");
{
  // Base prototype object with an enumerable shared property
  const basePermissions = {
    canRead: true,
    inheritedNote: "From prototype!",
  };

  // `adminUser` inherits from `basePermissions`
  const adminUser = Object.create(basePermissions);
  adminUser.username = "riya";
  adminUser.canDelete = true;

  console.log("Without Object.hasOwn() (includes inherited prototype keys):");
  for (const key in adminUser) {
    console.log(" ", key, "->", adminUser[key]);
  }

  console.log("With Object.hasOwn() (ONLY own keys):");
  for (const key in adminUser) {
    if (Object.hasOwn(adminUser, key)) {
      console.log(" ", key, "->", adminUser[key]);
    }
  }
}

console.log("\n=== F3. Direct Comparison: for...in vs for...of ===");
{
  const skills = ["JavaScript", "TypeScript", "React"];

  console.log("for...in on Array (gives STRING keys/indices!):");
  for (const index in skills) {
    console.log(`  key=${JSON.stringify(index)} (type=${typeof index}), value=${skills[index]}`);
  }

  console.log("for...of on Array (gives actual VALUES!):");
  for (const skill of skills) {
    console.log(`  value=${JSON.stringify(skill)}`);
  }
}

// ============================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================
/*
Tracing F2 (`adminUser` created via `Object.create(basePermissions)`):
1. `basePermissions` has own enumerable keys: `"canRead"`, `"inheritedNote"`.
2. `adminUser` has own enumerable keys: `"username"`, `"canDelete"`, and its
   prototype `[[Prototype]]` points to `basePermissions`.
3. First loop (`for (const key in adminUser)` without check):
   - Visits `adminUser`'s own keys first: `"username"`, `"canDelete"`.
   - Walks up the prototype chain to `basePermissions` and ALSO visits
     `"canRead"`, `"inheritedNote"`!
4. Second loop (with `if (Object.hasOwn(adminUser, key))`):
   - For `"username"` and `"canDelete"` -> `Object.hasOwn` returns `true` -> printed.
   - For `"canRead"` and `"inheritedNote"` -> `Object.hasOwn` returns `false` -> skipped!

Expected Output for F2:
Without Object.hasOwn() (includes inherited prototype keys):
  username -> riya
  canDelete -> true
  canRead -> true
  inheritedNote -> From prototype!
With Object.hasOwn() (ONLY own keys):
  username -> riya
  canDelete -> true
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================

console.log("\n=== H. Common Mistakes ===");

// Mistake 1: Using `for...in` on an Array!
{
  const nums = [10, 20];
  // Suppose a third-party library or legacy script adds an enumerable helper to Array
  // (Demoed safely here on a single array instance):
  nums.customMeta = "metadata";

  console.log("Mistake 1 (for...in on array picks up custom properties & string indices!):");
  for (const idx in nums) {
    // `idx` is "0", "1", AND "customMeta"! Plus `idx + 1` becomes "01", "11"!
    console.log(`  idx=${idx} (typeof=${typeof idx}), val=${nums[idx]}`);
  }

  console.log("Mistake 1 (Use for...of on arrays instead — ignores customMeta!):");
  for (const n of nums) {
    console.log("  val=", n);
  }
}

// Mistake 2: Using dot notation `obj.key` instead of bracket notation `obj[key]`
{
  const settings = { theme: "dark", fontSize: 14 };
  console.log("Mistake 2 (Bracket vs Dot notation):");
  for (const key in settings) {
    // Incorrect: `settings.key` looks for a literal property named "key" -> undefined!
    // Correct: `settings[key]` evaluates the variable `key` dynamically
    console.log(`  settings["${key}"] =`, settings[key], "| settings.key =", settings.key);
  }
}

// Mistake 3: Expecting `for...in` to iterate Symbol keys
{
  const secretId = Symbol("id");
  const record = { name: "Doc", [secretId]: 999 };
  const visitedKeys = [];
  for (const k in record) {
    visitedKeys.push(k);
  }
  console.log("Mistake 3 (for...in skips Symbol keys):", visitedKeys); // ["name"]
}

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
/*
- Use `for...in` (with `Object.hasOwn(obj, key)`) when:
  - Inspecting keys of a plain dictionary/object (especially if you want to
    `break` early without allocating an intermediate array via `Object.keys()`).
- Prefer `for (const [k, v] of Object.entries(obj))` when:
  - Working on modern JS/TS codebases — it only checks own enumerable keys,
    gives both key and value cleanly, and never touches the prototype chain.
- NEVER use `for...in` for:
  - Arrays (use `for...of`, `for`, or `.map`/`.forEach`)
  - Strings, Sets, or Maps (`for...in` on a `Set` or `Map` yields NOTHING!).
*/

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
/*
1. `for...in` vs `for...of` (Guaranteed interview question!):
   - `for...in` iterates over **enumerable string KEYS** (including inherited
     prototype keys). Works on plain objects.
   - `for...of` iterates over **VALUES** of iterables (Array, String, Set, Map).
     Does NOT work directly on plain objects (`TypeError: obj is not iterable`).
2. Why shouldn't you use `for...in` on Arrays?
   (a) Keys are strings (`"0"`, `"1"`), so `index + 1` concatenates (`"01"`).
   (b) It visits extra non-index properties (e.g., `arr.foo = 1`) and inherited
       enumerable prototype properties.
   (c) Property iteration order on arrays with integer-like vs string keys can
       be surprising, and it's slower than `for` / `for...of`.
3. `Object.hasOwn(obj, key)` vs `obj.hasOwnProperty(key)`:
   `Object.hasOwn(obj, key)` (ES2022) is safer because `obj.hasOwnProperty`
   crashes if `obj` was created with `Object.create(null)` or if `obj` overrides
   `hasOwnProperty`!
4. Does `for...in` iterate Symbol keys or non-enumerable properties?
   No! It only visits **enumerable string** keys.
*/

// ============================================================
// K. QUICK REVISION
// ============================================================
/*
- `for...in` loops over enumerable string **keys** of an object.
- Always access values with bracket notation: `obj[key]`, never `obj.key`.
- Guard against prototype keys with `if (Object.hasOwn(obj, key))`.
- Never use `for...in` on Arrays, Sets, or Maps — use `for...of` instead.
- Modern alternative for plain objects: `for (const [k, v] of Object.entries(obj))`.
*/

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
/*
Q1. Write a function `pickStrings(obj)` using `for...in` and `Object.hasOwn()`
    that returns a new object containing ONLY the properties whose values are strings.
    Hint: Check `if (Object.hasOwn(obj, key) && typeof obj[key] === "string")`.

Q2. What will `for (const k in new Set(["a", "b"])) { console.log(k); }` print?
    Hint: A `Set` stores values internally, not enumerable string properties.
    Expected answer: Nothing! It logs 0 lines (use `for...of` for Sets).
*/
