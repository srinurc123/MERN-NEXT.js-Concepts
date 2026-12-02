/*
================================================================================
A. CONCEPT NAME
================================================================================
IIFE — Immediately Invoked Function Expression

================================================================================
B. WHAT IS IT?
================================================================================
An IIFE (pronounced "iffy") is a JavaScript function expression that is defined
and executed immediately in the exact same place.

Key terms explained simply:
- Function Expression: A function treated as a value (unlike a function
  declaration `function foo() {}` which stands as a statement). Wrapping a
  function in parentheses `(function () { ... })` tells the JS parser: "treat
  this as an expression, not a declaration."
- Immediate Invocation `()`: Adding `()` right after the expression calls the
  function immediately and only once.
- Private Scope: Variables declared inside the IIFE stay trapped inside its
  function scope and cannot leak into or overwrite outer/global variables.

================================================================================
C. WHY DO WE NEED IT?
================================================================================
1. Problem solved:
   - Before ES6 (`let`/`const` block scope and `import/export` ES modules), JS
     only had `var` (function-scoped) and globals. Loading two `<script>` tags
     that both defined `var count = 0` caused bugs by overwriting each other.
     IIFEs created isolated private scopes ("Module Pattern").
   - In modern Node.js CommonJS (`.js` without `"type": "module"`), top-level
     `await` is not allowed. An `async` IIFE lets you run `await` right at the
     entry point of a CLI script, DB migration, or seed script.

2. Real project usage:
   - Node.js scripts: `(async () => { await connectDB(); await seed(); })()`.
   - Legacy & library bundles (UMD/IIFE builds in Vite/Rollup/Webpack) to keep
     internal helpers hidden while exposing one public API object.
   - Initializing one-time configuration (`const config = (() => { ... })()`).

================================================================================
D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
================================================
Think of a single-use pop-up medical camp tent:
- The crew sets up the tent, runs the vaccination check inside privately, hands
  you a printed certificate, and immediately packs the tent away.
- None of their equipment stays cluttering the street afterward, and passersby
  cannot touch the internal supplies inside the tent.
- That's an IIFE: set up a temporary private room, compute/initialize what you
  need, optionally return one public result, and clean up the scope immediately.

================================================================================
E. SYNTAX
================================================================================
// 1. Classic IIFE
(function () {
  const secret = "private";
  console.log(secret);
})();

// 2. IIFE with parameters
(function (env, port) {
  console.log(env, port);
})("production", 8080);

// 3. Arrow IIFE
(() => {
  console.log("Arrow IIFE ran!");
})();

// 4. Async IIFE (super common in Node.js scripts)
(async () => {
  const data = await Promise.resolve("ready");
  console.log(data);
})();
*/

// ============================================================================
// F. EXAMPLES
// ============================================================================

// ----------------------------------------------------------------------------
// Example 1: Beginner-Friendly — Private Scope & Module Pattern
// ----------------------------------------------------------------------------
function runSimpleIIFEExample() {
  console.log("=== Example 1: Private Scope & Module Pattern ===");

  // An outer variable with the same name as one inside the IIFE
  const apiKey = "outer-public-placeholder";

  // Classic IIFE: creates its own private scope; `apiKey` inside does NOT
  // overwrite the outer `apiKey`, and `internalSecret` cannot leak out.
  const authModule = (function (appName) {
    const apiKey = "sk_live_hidden_999"; // Private to this IIFE
    let loginAttempts = 0; // Private mutable state

    return {
      login(user) {
        loginAttempts += 1;
        return `[${appName}] ${user} logged in (attempt #${loginAttempts})`;
      },
      hasKeyConfigured() {
        return apiKey.startsWith("sk_live_");
      },
    };
  })("ShopApp"); // Passed argument `"ShopApp"` immediately

  console.log("Outer apiKey untouched:", apiKey);
  console.log(authModule.login("Meera"));
  console.log(authModule.login("Meera"));
  console.log("Key configured?:", authModule.hasKeyConfigured());
  console.log("Direct access to authModule.apiKey:", authModule.apiKey);
  console.log("");
}

// ----------------------------------------------------------------------------
// Example 2: Practical Real-World — Async IIFE in a Node.js Startup Script
// ----------------------------------------------------------------------------
function runPracticalAsyncIIFEExample() {
  console.log("=== Example 2: Async IIFE in a Node.js Script ===");

  // Helper returning a resolved Promise to simulate loading DB config
  function loadEnvConfig() {
    return Promise.resolve({ dbHost: "localhost", port: 5432 });
  }

  function runMigration(config) {
    return Promise.resolve(`Migrated DB at ${config.dbHost}:${config.port}`);
  }

  // In CommonJS Node scripts, you can't use `await` at top level.
  // Wrapping startup logic in an `async` IIFE solves this cleanly.
  (async () => {
    try {
      console.log("[Async IIFE] Step 1: Loading config...");
      const config = await loadEnvConfig(); // Pauses here -> yields to microtask queue
      const status = await runMigration(config);
      console.log("[Async IIFE] Step 2:", status);
    } catch (err) {
      console.log("[Async IIFE] Startup failed:", err.message);
    }
  })();

  console.log("Note: Code after async IIFE continues before `await` resolves.\n");
}

/*
================================================================================
G. STEP-BY-STEP EXECUTION
================================================================================
1. `runSimpleIIFEExample()` executes synchronously:
   - Outer `apiKey` is `"outer-public-placeholder"`.
   - `(function (appName) { ... })("ShopApp")` runs immediately:
     - `appName = "ShopApp"`, private `apiKey = "sk_live_hidden_999"`,
       `loginAttempts = 0`.
     - Returns an object `{ login, hasKeyConfigured }` whose methods retain
       access to `apiKey` and `loginAttempts` via closure.
   - Outer `apiKey` is still `"outer-public-placeholder"`.
   - `authModule.login("Meera")` increments private `loginAttempts` to 1, then 2.
   - `authModule.apiKey` is `undefined` because `apiKey` was never exposed.

2. `runPracticalAsyncIIFEExample()` executes:
   - The `async` IIFE starts running synchronously up to the first `await`:
     - Logs `[Async IIFE] Step 1: Loading config...`.
     - `await loadEnvConfig()` schedules the remainder of the async IIFE onto
       the Microtask Queue and returns a pending Promise immediately.
   - Logs `Note: Code after async IIFE continues before await resolves.`.

3. `runCommonMistakes()` runs synchronously before the Microtask Queue drains:
   - Demonstrates the missing-semicolon ASI trap (`TypeError: 42 is not a function`)
     and the safe semicolon-terminated version.

4. Call Stack becomes empty -> Event Loop drains the Microtask Queue:
   - The async IIFE resumes after `await loadEnvConfig()`, awaits `runMigration`,
     and logs `[Async IIFE] Step 2: Migrated DB at localhost:5432`.

Expected Output when running `node iife.js`:
=== Example 1: Private Scope & Module Pattern ===
Outer apiKey untouched: outer-public-placeholder
[ShopApp] Meera logged in (attempt #1)
[ShopApp] Meera logged in (attempt #2)
Key configured?: true
Direct access to authModule.apiKey: undefined

=== Example 2: Async IIFE in a Node.js Script ===
[Async IIFE] Step 1: Loading config...
Note: Code after async IIFE continues before `await` resolves.

=== Common Mistakes ===
Error: TypeError - 42 is not a function
Safe IIFE after semicolon: Ran cleanly!
[Async IIFE] Step 2: Migrated DB at localhost:5432
*/

// ============================================================================
// H. COMMON MISTAKES
// ============================================================================
function runCommonMistakes() {
  console.log("=== Common Mistakes ===");

  // MISTAKE 1 (Parser rule — shown in comments):
  // Writing `function () { console.log("hi"); }()` WITHOUT outer parentheses
  // throws a SyntaxError because JS sees `function` at the start of a statement
  // and expects a function declaration (which needs a name and cannot end with `()`).
  // Fix: Wrap it in `(function () { ... })()` or `(() => { ... })()`.

  // MISTAKE 2: Missing semicolon before an IIFE (Automatic Semicolon Insertion trap)
  // Without `;` after `42`, JS parses `42(function(){...})()` as calling `42` as a function!
  try {
    const numberValue = 42
    (function () {
      console.log("This never runs");
    })();
  } catch (err) {
    console.log("Error:", err.name, "-", err.message);
  }

  // CORRECT 2: Always end the previous statement with `;` (or put `;` before `(`)
  const safeNumber = 42;
  (function () {
    console.log("Safe IIFE after semicolon: Ran cleanly!");
  })();
}

/*
================================================================================
I. WHEN SHOULD I USE IT?
================================================================================
Use an IIFE when:
- You need `async/await` at the top level of a CommonJS Node.js script.
- You want to compute a complex constant once cleanly without leaving helper
  variables in the surrounding scope (`const theme = (() => { ... })()`).
- Writing standalone browser scripts without a module bundler.

Avoid unnecessary IIFEs when:
- You just need block-level scope (`{ const temp = ...; }` with `let`/`const`
  already creates a block scope cleanly!).
- You are already inside ES Modules (`import`/`export`), where each file has its
  own module scope automatically and top-level `await` is supported.

================================================================================
J. IMPORTANT INTERVIEW POINTS
================================================================================
1. Why are the outer parentheses `(function(){})()` needed?
   Because `function` at the start of a statement is parsed as a Function
   Declaration, not an expression. Wrapping in `(...)` (or unary operators like
   `!function(){}()` or `+function(){}()`) forces expression parsing.
2. Module Pattern: IIFEs combined with closures were the original way to achieve
   encapsulation (private variables + public API) in JS before ES6 modules/classes.
3. Loop closure classic question: Before `let`, `for (var i = 0; i < 3; i++)`
   with `setTimeout` printed `3, 3, 3`; wrapping the `setTimeout` in an IIFE
   `(function(idx){ ... })(i)` captured each iteration's `i` value. (Today `let`
   solves this directly.)
4. Async IIFE error handling: Always put `try/catch` inside `(async () => { ... })()`
   or attach `.catch(...)`, otherwise rejections become UnhandledPromiseRejections.

================================================================================
K. QUICK REVISION
================================================================================
- IIFE = Function Expression wrapped in `(...)` and immediately called with `()`.
- Creates an isolated scope so variables don't leak into the global/outer scope.
- Pairs with closures to create private state (the classic Module Pattern).
- `(async () => { ... })()` enables `await` at the root of CommonJS Node scripts.
- Watch out for missing semicolons right before an IIFE starting with `(`.

================================================================================
L. PRACTICE QUESTIONS
================================================================================
1. Exercise 1 (Easy):
   Write an IIFE that takes `basePrice` and `taxPercent` as arguments and
   immediately returns the final price into `const finalBill`.
   Hint: `const finalBill = ((base, tax) => ...)(1000, 18);`
   Expected output: `finalBill` equals `1180`.

2. Exercise 2 (Interview):
   Build a `counterModule` using an IIFE that exposes `increment()`,
   `decrement()`, and `getValue()`, while keeping `count` completely private
   and impossible to modify directly from outside.
   Hint: Declare `let count = 0;` inside the IIFE and return an object of methods.
*/

// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
runSimpleIIFEExample();
runPracticalAsyncIIFEExample();
runCommonMistakes();
