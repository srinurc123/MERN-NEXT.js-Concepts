// ============================================================
// A. CONCEPT NAME: Strict Mode
// ============================================================

// ============================================================
// B. WHAT IS IT?
// ============================================================
/*
  Strict Mode (`"use strict";`) is an opt-in restricted variant of JavaScript
  introduced in ES5 (2009).

  Normally, older JavaScript ("sloppy mode") tried to be overly forgiving—so
  instead of warning you about typos or bad practices, it silently did weird
  things (like creating accidental global variables or ignoring failed writes).

  Strict Mode turns silent mistakes into loud, immediate Errors (`ReferenceError`,
  `TypeError`, `SyntaxError`) so you catch bugs right away during development.

  Important Modern Fact:
  Strict Mode is **automatically enabled** inside:
  - ES Modules (`import` / `export` files, `.mjs`, or `"type": "module"`)
  - JavaScript `class` bodies
  (So in modern React, Next.js, and ES Module Node.js apps, your code is already
  running in Strict Mode automatically!)
*/

// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
/*
  Before Strict Mode, small typos caused hours of debugging:
  - Misspelling a variable (`usreName = "Ali"`) silently created a brand-new
    global variable on `window` / `global` instead of throwing an error!
  - Writing to a read-only property (`NaN = 5` or `Object.freeze()` props)
    failed silently without telling you.
  - Calling a regular function without an owner set `this` to the global `window`
    object—meaning `this.name = "x"` accidentally polluted `window.name`!

  Strict Mode solves all of this—and also allows JS engines (like V8) to
  optimize code better because weird dynamic features (like `with`) are banned.
*/

// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
/*
  Compare riding a bicycle with loose rules vs riding with safety sensors:
  - Sloppy Mode (no strict mode):
    Your tire is flat, the chain is loose, and nobody tells you—you keep
    pedaling until the bike breaks down 5 miles later in production.
  - Strict Mode:
    The moment you try to start with a loose bolt or typo, an alarm beeps
    loudly in your garage (`ReferenceError` / `TypeError`), forcing you to
    fix it before you even leave the driveway.
*/

// ============================================================
// E. SYNTAX
// ============================================================
/*
  // 1. File-wide Strict Mode (MUST be the very first statement in the file!)
  "use strict";

  // 2. Function-level Strict Mode (MUST be the first statement in the function)
  function processPayment() {
    "use strict";
    // Strict rules apply only inside this function
  }

  // 3. Automatic Strict Mode (no directive needed):
  // - Inside any ES Module (`export default ...`)
  // - Inside any `class { ... }`
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Note: We use function-level `"use strict";` below so we can also compare
// sloppy mode vs strict mode cleanly inside the same CommonJS `.js` file.

// Example 1 (Beginner-friendly): Catching Accidental Globals & Silent Failures
function example1StrictBasics() {
  console.log("--- Example 1: Strict Mode Catching Silent Bugs ---");

  function sloppyAttempt() {
    // In sloppy mode, forgetting `let`/`const` creates an accidental global!
    // (We delete it right after so we keep the environment clean.)
    // eslint-disable-next-line no-undef
    accidentalGlobal = "I leaked onto global!";
    // eslint-disable-next-line no-undef
    const leaked = accidentalGlobal;
    // eslint-disable-next-line no-undef
    delete globalThis.accidentalGlobal;
    return leaked;
  }

  function strictAttempt() {
    "use strict";
    // In strict mode, assigning to an undeclared variable throws ReferenceError!
    // eslint-disable-next-line no-undef
    undeclaredUser = "Sam";
    return undeclaredUser;
  }

  console.log("Sloppy mode silently allowed:", sloppyAttempt());

  try {
    strictAttempt();
  } catch (err) {
    console.log("Strict mode blocked accidental global ->", `${err.name}: ${err.message}`);
  }
}

// Example 2 (Real-world Developer Example): Frozen Configs, `this`, & Classes
function example2RealWorldStrict() {
  console.log("\n--- Example 2: Frozen Configs, `this`, and ES6 Classes ---");

  // 1. Protecting immutable app config (`Object.freeze`)
  const APP_CONFIG = Object.freeze({
    apiUrl: "https://api.example.com",
    retries: 3,
  });

  function updateConfigStrict() {
    "use strict";
    // In sloppy mode, this assignment fails SILENTLY (and `retries` stays 3).
    // In strict mode, it throws a clear TypeError!
    APP_CONFIG.retries = 10;
  }

  try {
    updateConfigStrict();
  } catch (err) {
    console.log("Frozen object mutation blocked ->", `${err.name}: ${err.message}`);
  }
  console.log("APP_CONFIG.retries is still:", APP_CONFIG.retries);

  // 2. `this` inside a standalone function
  function showThisSloppy() {
    return typeof this; // In sloppy mode, `this` defaults to globalThis ("object")
  }
  function showThisStrict() {
    "use strict";
    return this; // In strict mode, `this` is `undefined` (prevents global leaks!)
  }

  console.log("`this` in sloppy standalone fn:", showThisSloppy());
  console.log("`this` in strict standalone fn:", showThisStrict());

  // 3. `class` bodies are ALWAYS in Strict Mode automatically (even without `"use strict"`)
  class UserService {
    checkThis() {
      const standaloneFn = function () {
        return this; // Automatically `undefined` because we are inside a `class`!
      };
      return standaloneFn();
    }
  }

  const service = new UserService();
  console.log("`this` inside nested fn in a class (auto-strict):", service.checkThis());
}

example1StrictBasics();
example2RealWorldStrict();

// ============================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================
/*
  Let's trace `example2RealWorldStrict()` step by step:
  1. `Object.freeze({ apiUrl: ..., retries: 3 })` makes `APP_CONFIG` read-only.
  2. `updateConfigStrict()` enters Strict Mode (`"use strict";` on first line).
     - `APP_CONFIG.retries = 10` attempts to mutate a non-writable property.
     - Strict mode throws `TypeError: Cannot assign to read only property 'retries'...`.
     - `catch` logs the error; `APP_CONFIG.retries` remains `3`.
  3. `showThisSloppy()` runs without strict mode -> `this` falls back to
     `globalThis` (`typeof this` is `"object"`).
  4. `showThisStrict()` runs in strict mode -> `this` is `undefined`, so it
     cannot accidentally modify `globalThis`.
  5. `new UserService().checkThis()` invokes `standaloneFn()` inside a `class`.
     Even without `"use strict";`, ES6 classes enforce strict mode, so `this`
     returns `undefined`.

  Expected Output:
  --- Example 1: Strict Mode Catching Silent Bugs ---
  Sloppy mode silently allowed: I leaked onto global!
  Strict mode blocked accidental global -> ReferenceError: undeclaredUser is not defined

  --- Example 2: Frozen Configs, `this`, and ES6 Classes ---
  Frozen object mutation blocked -> TypeError: Cannot assign to read only property 'retries' of object '#<Object>'
  APP_CONFIG.retries is still: 3
  `this` in sloppy standalone fn: object
  `this` in strict standalone fn: undefined
  `this` inside nested fn in a class (auto-strict): undefined
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
function demonstrateCommonMistakes() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Placing `"use strict";` AFTER another statement (it is silently ignored!)
  function brokenStrictOrder() {
    const x = 1; // Because this statement came first, `"use strict";` below does NOTHING!
    "use strict";
    return typeof this === "undefined" ? "strict" : `NOT strict (${x})`;
  }
  console.log("Mistake 1 (directive not first):", brokenStrictOrder());

  // Correct: `"use strict";` MUST be the very first statement (comments above it are fine)
  function fixedStrictOrder() {
    // Comments before `"use strict"` are totally fine!
    "use strict";
    return typeof this === "undefined" ? "strict" : "NOT strict";
  }
  console.log("Mistake 1 Fixed (directive first):", fixedStrictOrder());

  // Mistake 2: Duplicate parameter names in Strict Mode
  // In sloppy mode, `function sum(a, a) { return a; }` overwrote the first `a`.
  // In strict mode, duplicate parameters are a SyntaxError at parse time!
  // Incorrect (would fail to even parse if uncommented):
  // function badSum(a, a) { "use strict"; return a + a; }
  function goodSum(a, b) {
    "use strict";
    return a + b;
  }
  console.log("Mistake 2 Fixed (unique params):", goodSum(4, 6));

  // Mistake 3: Trying to `delete` a plain variable or function
  // Incorrect (SyntaxError in strict mode): `delete x;`
  // Correct: Only use `delete` on configurable object properties (`delete obj.prop`).
  const user = { name: "Neha", tempToken: "xyz" };
  delete user.tempToken;
  console.log("Mistake 3 Fixed (delete object property):", user);
}

demonstrateCommonMistakes();

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
/*
  - Always write new code as if Strict Mode is ON (because in React, Next.js,
    TypeScript, and ES Modules, it IS already on!).
  - If you ever maintain a legacy CommonJS Node.js file (`.js` with `require`)
    or a plain `<script>` tag without `type="module"`, put `"use strict";` at
    the very top of the file.
  - Note: You cannot "turn off" Strict Mode once enabled inside a module or class.
*/

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
/*
  1. "What are 4 key changes Strict Mode makes?"
     -> 1) Disallows undeclared variables (prevents accidental globals -> `ReferenceError`).
        2) Turns silent assignment failures (like mutating `Object.freeze` or `NaN`)
           into `TypeError`.
        3) Sets `this` to `undefined` (instead of `globalThis`) in standalone
           function calls.
        4) Disallows duplicate parameter names (`SyntaxError`), `with` statements,
           and leading-zero octal literals (`010` -> use `0o10`).
  2. "Do I need to write `'use strict';` in React or Next.js files?"
     -> No. Modern React/Next.js files use ES Modules (`import`/`export`), where
        Strict Mode is automatically active.
  3. "What happens if you put `console.log('hi')` before `'use strict';`?"
     -> `'use strict';` is treated as a useless string expression and Strict Mode
        is NOT enabled! It must be the very first statement (only comments can
        precede it).
*/

// ============================================================
// K. QUICK REVISION
// ============================================================
/*
  - `"use strict";` turns silent JS mistakes into explicit runtime/syntax errors.
  - Prevents accidental globals, frozen-object silent failures, and duplicate params.
  - Makes `this` equal `undefined` in plain function calls (not `window`/`global`).
  - Must be the very first statement in a file or function (comments allowed above).
  - Automatically enabled in ES Modules (`import`/`export`) and `class` bodies.
*/

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
/*
  1. What does the following code output, and why?
     "use strict";
     const person = {
       name: "Sara",
       greet() { return this.name; }
     };
     const fn = person.greet;
     // fn();
     Expected behavior: Calling `fn()` throws a `TypeError` (`Cannot read
     properties of undefined (reading 'name')`) because `fn()` is called without
     `person.` in front of it, so in Strict Mode `this` is `undefined`.

  2. How can you verify in Node.js whether a function is currently running in
     Strict Mode?
     Hint: Check `(function () { return !this; })()` — in Strict Mode `this` is
     `undefined` (`!undefined === true`), whereas in sloppy mode `this` is
     `globalThis` (`!globalThis === false`).
*/
