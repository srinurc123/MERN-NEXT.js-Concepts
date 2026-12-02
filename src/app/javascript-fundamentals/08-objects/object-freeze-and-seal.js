/*
 * ============================================================================
 * A. CONCEPT NAME: Object.freeze vs Object.seal vs const
 * ============================================================================
 */

/*
 * ============================================================================
 * B. WHAT IS IT?
 * ============================================================================
 * Developers often confuse `const`, `Object.seal()`, and `Object.freeze()`.
 * They protect objects in three VERY different ways:
 *
 * 1. `const`:
 *    Locks the VARIABLE BINDING (you cannot reassign `x = somethingElse`),
 *    NOT the object itself! You can still add, edit, and delete properties.
 *
 * 2. `Object.seal(obj)`:
 *    Seals the object's STRUCTURE:
 *    - You CANNOT add new properties.
 *    - You CANNOT delete existing properties.
 *    - You CAN still MODIFY values of existing writable properties!
 *
 * 3. `Object.freeze(obj)`:
 *    Makes the object READ-ONLY (at the top level):
 *    - You CANNOT add new properties.
 *    - You CANNOT delete existing properties.
 *    - You CANNOT modify existing property values.
 *    - IMPORTANT: Both `seal` and `freeze` are SHALLOW — nested objects inside
 *      can still be mutated unless you freeze them recursively too!
 */

/*
 * ============================================================================
 * C. WHY DO WE NEED IT?
 * ============================================================================
 * - Problem Solved:
 *   `const CONFIG = { apiTimeout: 5000 };` looks constant, yet any bug in your
 *   codebase can still run `CONFIG.apiTimeout = 0;` or `delete CONFIG.apiTimeout;`.
 *
 * - Real Project Usage (React / Next.js / Node.js):
 *   - Constants / Enums: `export const ROLES = Object.freeze({ ADMIN: "admin", USER: "user" });`
 *     guarantees no module accidentally mutates shared app constants.
 *   - State Management / Testing: Redux-style dev tools freeze state in development
 *     to catch accidental direct state mutations immediately (throws `TypeError` in
 *     strict mode).
 *   - `Object.seal`: Useful when a config/model has a fixed schema (no extra keys
 *     allowed), while values like `retries` or `status` still need updates.
 */

/*
 * ============================================================================
 * D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
 * ============================================================================
 * Imagine a glass display case in a museum holding a notebook:
 * - `const`: You glued the glass case's NAMEPLATE to the table (you can't swap
 *   the case for a different case), but the case is wide open — anyone can add
 *   pages, tear pages out, or rewrite numbers inside the notebook.
 * - `Object.seal`: You lock the outer cover so NO pages can be added or torn out,
 *   but you leave a tiny pen slot open so existing numbers on a page can still
 *   be edited.
 * - `Object.freeze`: You encase the entire top-level notebook in solid glass —
 *   no adding, no deleting, and no editing existing entries! (However, if there's
 *   a locked side-box attached inside, that inner box isn't frozen unless you
 *   freeze it separately -> shallow freeze!)
 */

/*
 * ============================================================================
 * E. SYNTAX
 * ============================================================================
 *
 * const obj = { a: 1, nested: { b: 2 } };
 *
 * Object.seal(obj);        // Prevents add/delete; allows modifying existing values
 * Object.isSealed(obj);    // Returns true if sealed
 *
 * Object.freeze(obj);      // Prevents add/delete/modify (shallowly)
 * Object.isFrozen(obj);    // Returns true if frozen
 *
 * // Note: In "use strict" mode (and ES Modules / classes), violating seal or
 * // freeze throws a TypeError. In sloppy (non-strict) mode, it fails silently!
 */

/*
 * ============================================================================
 * F. EXAMPLES
 * ============================================================================
 */

// Example 1: Beginner-Friendly — Comparing const vs Object.seal vs Object.freeze
function exampleConstSealFreeze() {
  "use strict"; // Strict mode turns silent failures into clear TypeErrors!
  console.log("--- Example 1: const vs Object.seal vs Object.freeze ---");

  // 1. const: Can add, modify, and delete properties
  const constUser = { name: "Meera", role: "member" };
  constUser.role = "admin"; // Allowed
  constUser.active = true; // Allowed
  delete constUser.name; // Allowed
  console.log("constUser after mutations:", constUser);

  // 2. Object.seal: Can modify existing property, CANNOT add or delete
  const sealedUser = Object.seal({ name: "Arjun", score: 10 });
  sealedUser.score = 25; // Allowed! Existing property value changed
  try {
    sealedUser.level = 2; // Blocked! Cannot add
  } catch (err) {
    console.log("Seal add blocked ->", err.name, "-", err.message);
  }
  try {
    delete sealedUser.name; // Blocked! Cannot delete
  } catch (err) {
    console.log("Seal delete blocked ->", err.name, "-", err.message);
  }
  console.log("sealedUser:", sealedUser, "| isSealed:", Object.isSealed(sealedUser));

  // 3. Object.freeze: CANNOT add, delete, OR modify top-level properties
  const frozenConfig = Object.freeze({ env: "production", port: 8080 });
  try {
    frozenConfig.port = 3000; // Blocked! Cannot modify
  } catch (err) {
    console.log("Freeze modify blocked ->", err.name, "-", err.message);
  }
  console.log("frozenConfig:", frozenConfig, "| isFrozen:", Object.isFrozen(frozenConfig));
}

// Example 2: Practical Real-World — Shallow Freeze Gotcha & Writing deepFreeze()
function exampleDeepFreeze() {
  "use strict";
  console.log("\n--- Example 2: Shallow Freeze Trap & Custom deepFreeze ---");

  // App-wide constants with a nested object
  const shallowFrozenSettings = Object.freeze({
    appName: "ShopFast",
    limits: { maxUploadMB: 10 },
  });

  // Top-level is frozen, BUT nested `limits` is NOT frozen!
  shallowFrozenSettings.limits.maxUploadMB = 9999; // Succeeds silently even in strict mode!
  console.log("Shallow freeze allowed nested mutation:", shallowFrozenSettings.limits);

  // Real-world solution: recursive deepFreeze helper
  function deepFreeze(obj) {
    if (obj === null || typeof obj !== "object") {
      return obj;
    }

    // Freeze nested property values first (or after; order works either way for non-frozen refs)
    for (const key of Object.keys(obj)) {
      const value = obj[key];
      if (value && typeof value === "object" && !Object.isFrozen(value)) {
        deepFreeze(value);
      }
    }

    return Object.freeze(obj);
  }

  const APP_CONSTANTS = deepFreeze({
    appName: "ShopFast",
    limits: { maxUploadMB: 10 },
    roles: ["ADMIN", "EDITOR", "VIEWER"],
  });

  try {
    APP_CONSTANTS.limits.maxUploadMB = 500; // Now blocked!
  } catch (err) {
    console.log("Deep freeze nested obj blocked ->", err.name, "-", err.message);
  }

  try {
    APP_CONSTANTS.roles.push("GUEST"); // Arrays are objects too — push is blocked!
  } catch (err) {
    console.log("Deep freeze nested array blocked ->", err.name, "-", err.message);
  }

  console.log("APP_CONSTANTS safely untouched:", APP_CONSTANTS);
}

/*
 * ============================================================================
 * G. STEP-BY-STEP EXECUTION (Tracing Example 1 & Example 2)
 * ============================================================================
 * 1. `constUser` only locks the identifier `constUser` to its memory address.
 *    Property operations (`role = "admin"`, `active = true`, `delete name`)
 *    modify the heap object freely.
 * 2. `Object.seal(sealedUser)` sets every existing property's descriptor
 *    `configurable: false` and marks the object non-extensible.
 *    - `sealedUser.score = 25` works because `writable` is still `true`.
 *    - `sealedUser.level = 2` throws `TypeError` in strict mode (non-extensible).
 *    - `delete sealedUser.name` throws `TypeError` in strict mode (`configurable: false`).
 * 3. `Object.freeze(frozenConfig)` marks the object non-extensible AND sets
 *    every own data property to `configurable: false` AND `writable: false`.
 *    - `frozenConfig.port = 3000` throws `TypeError` in strict mode.
 * 4. In Example 2, `Object.freeze(shallowFrozenSettings)` only freezes the outer
 *    object; `limits` holds a reference to a separate mutable object, so
 *    `limits.maxUploadMB = 9999` succeeds. `deepFreeze` recurses into `limits`
 *    and `roles`, freezing every nested object and array.
 *
 * Expected Output when running `node object-freeze-and-seal.js`:
 * --- Example 1: const vs Object.seal vs Object.freeze ---
 * constUser after mutations: { role: 'admin', active: true }
 * Seal add blocked -> TypeError - Cannot add property level, object is not extensible
 * Seal delete blocked -> TypeError - Cannot delete property 'name' of #<Object>
 * sealedUser: { name: 'Arjun', score: 25 } | isSealed: true
 * Freeze modify blocked -> TypeError - Cannot assign to read only property 'port' of object '#<Object>'
 * frozenConfig: { env: 'production', port: 8080 } | isFrozen: true
 *
 * --- Example 2: Shallow Freeze Trap & Custom deepFreeze ---
 * Shallow freeze allowed nested mutation: { maxUploadMB: 9999 }
 * Deep freeze nested obj blocked -> TypeError - Cannot assign to read only property 'maxUploadMB' of object '#<Object>'
 * Deep freeze nested array blocked -> TypeError - Cannot add property 3, object is not extensible
 * APP_CONSTANTS safely untouched: {
 *   appName: 'ShopFast',
 *   limits: { maxUploadMB: 10 },
 *   roles: [ 'ADMIN', 'EDITOR', 'VIEWER' ]
 * }
 */

/*
 * ============================================================================
 * H. COMMON MISTAKES
 * ============================================================================
 */
function exampleCommonMistakes() {
  console.log("\n--- Common Mistakes ---");

  // MISTAKE 1: Running without strict mode and not realizing mutations fail SILENTLY
  function sloppyModeFreeze() {
    // No "use strict" here!
    const cfg = Object.freeze({ mode: "dark" });
    cfg.mode = "light"; // NO error thrown in sloppy mode — just ignored!
    console.log("Sloppy mode silent failure (still 'dark'):", cfg.mode);
  }
  sloppyModeFreeze();

  // MISTAKE 2: Forgetting that Object.freeze() returns the SAME object reference (and mutates it in-place)
  const original = { a: 1 };
  const returned = Object.freeze(original);
  console.log("Is returned === original?", returned === original); // true (in-place!)

  // MISTAKE 3: Trying to "unfreeze" an object later
  // Once frozen or sealed, an object CANNOT be unfrozen! To make a mutable version, clone it:
  const mutableCopy = { ...returned };
  mutableCopy.a = 99; // Works because spread creates a fresh, unfrozen object!
  console.log("Mutable copy from frozen object:", mutableCopy);
}

/*
 * ============================================================================
 * I. WHEN SHOULD I USE IT?
 * ============================================================================
 * - Use `const` for almost all variable declarations by default (prevents
 *   accidental variable reassignment).
 * - Use `Object.freeze` (or `deepFreeze`) for shared constants, enum-like maps
 *   (`STATUS = Object.freeze({ PENDING: "pending", PAID: "paid" })`), and
 *   development-mode immutability checks.
 * - Use `Object.seal` when an object represents a fixed set of fields (like a
 *   state record or configuration form) where keys should never be added/removed
 *   but values still update.
 * - Use `Object.preventExtensions` if you only want to block adding new keys
 *   while still allowing deletion and modification.
 */

/*
 * ============================================================================
 * J. IMPORTANT INTERVIEW POINTS
 * ============================================================================
 * 1. Compare `Object.preventExtensions`, `Object.seal`, and `Object.freeze`:
 *    - `preventExtensions`: Blocks adding new properties. Allows delete & modify.
 *    - `seal`: Blocks adding & deleting (`configurable: false`). Allows modify (`writable: true`).
 *    - `freeze`: Blocks adding, deleting, AND modifying (`configurable: false`, `writable: false`).
 *
 * 2. Are `Object.seal` and `Object.freeze` deep or shallow?
 *    Both are SHALLOW. Nested objects/arrays inside a frozen object can still
 *    be modified unless frozen recursively (`deepFreeze`).
 *
 * 3. What happens if you try to modify a frozen object?
 *    In strict mode (ES modules, classes, `"use strict"`), it throws a `TypeError`.
 *    In non-strict (sloppy) mode, it fails silently and leaves the property unchanged.
 *
 * 4. Can you freeze an array?
 *    Yes! Arrays are objects. `Object.freeze([1, 2])` blocks index edits (`arr[0] = 9`)
 *    and mutating methods (`arr.push(3)`, `arr.pop()`).
 *
 * 5. Does `Object.isFrozen(obj)` return `true` on an empty sealed/non-extensible object?
 *    Interview gotcha: `Object.isFrozen(Object.seal({}))` is `true` because an
 *    empty non-extensible object has no writable/configurable properties left!
 *    And `Object.isFrozen(42)` / `Object.isFrozen(null)` returns `true` for
 *    primitives in ES6+!
 */

/*
 * ============================================================================
 * K. QUICK REVISION
 * ============================================================================
 * - `const` locks the variable reference; it does NOT freeze object properties.
 * - `Object.seal(obj)` blocks adding/deleting properties, but existing values can still change.
 * - `Object.freeze(obj)` blocks adding, deleting, and modifying properties — shallowly.
 * - Strict mode throws `TypeError` on illegal mutations; sloppy mode fails silently.
 * - Use a recursive `deepFreeze` for nested config/constant objects, and spread `{ ...frozen }` if you need a mutable copy.
 */

/*
 * ============================================================================
 * L. PRACTICE QUESTIONS
 * ============================================================================
 * Q1. What will this log (assuming non-strict mode vs strict mode)?
 *     const obj = { a: 1, b: { c: 2 } };
 *     Object.freeze(obj);
 *     obj.a = 10;
 *     obj.b.c = 20;
 *     console.log(obj.a, obj.b.c);
 *     // Hint: Top-level `a` is frozen; nested `b.c` is NOT frozen.
 *     // Expected behavior: In sloppy mode -> `1 20`. In strict mode -> TypeError on `obj.a = 10`.
 *
 * Q2. Implement `safeUpdate(frozenObj, key, value)` that returns an updated
 *     copy of a frozen flat object without throwing any errors.
 *     // Hint: Spread into a new object `{ ...frozenObj, [key]: value }` (and optionally freeze the result).
 */

// Run all examples
function runAll() {
  exampleConstSealFreeze();
  exampleDeepFreeze();
  exampleCommonMistakes();
}

runAll();
