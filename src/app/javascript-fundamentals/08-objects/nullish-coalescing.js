/*
 * ============================================================================
 * A. CONCEPT NAME: Nullish Coalescing (??) vs Logical OR (||) & Nullish Assignment (??=)
 * ============================================================================
 */

/*
 * ============================================================================
 * B. WHAT IS IT?
 * ============================================================================
 * - The Nullish Coalescing operator (`??`) is a logical operator that returns
 *   its right-hand side value ONLY when its left-hand side value is "nullish",
 *   meaning `null` or `undefined`.
 *
 * - What does "nullish" mean?
 *   In JavaScript, only TWO values are nullish: `null` and `undefined`.
 *   Other "falsy" values like `0`, `false`, `""` (empty string), and `NaN`
 *   are NOT nullish — they are valid data in many real programs!
 *
 * - How is `??` different from Logical OR (`||`)?
 *   The `||` operator falls back on ANY "falsy" value (`false`, `0`, `-0`,
 *   `0n`, `""`, `null`, `undefined`, `NaN`).
 *   The `??` operator falls back ONLY on `null` or `undefined`.
 *
 * - What is Nullish Coalescing Assignment (`??=`)?
 *   `x ??= defaultValue` assigns `defaultValue` to `x` ONLY if `x` is
 *   currently `null` or `undefined`. If `x` is already `0`, `false`, or `""`,
 *   `x` is left untouched.
 */

/*
 * ============================================================================
 * C. WHY DO WE NEED IT?
 * ============================================================================
 * - Problem Solved:
 *   For years, developers wrote `const count = inputCount || 10;` to set
 *   default values. That caused subtle bugs whenever `0`, `false`, or `""`
 *   was a legitimate user value! For example:
 *   - A product quantity of `0` became `10`.
 *   - A user setting `isDarkMode = false` became `true`.
 *   - An empty bio `""` got replaced with `"Default bio"`.
 *
 * - Why Introduced (ES2020 / ES2021):
 *   `??` (ES2020) and `??=` (ES2021) were added so developers can cleanly
 *   express: "Use a fallback ONLY if the value is missing (`null`/`undefined`)."
 *
 * - Real Project Usage (React / Next.js / Node.js):
 *   - React / Next.js: Reading props, query params, or API responses where
 *     `price = 0` (free item), `discount = 0`, or `showBanner = false` must
 *     be preserved instead of overwritten by defaults.
 *   - Node.js / Express: Reading `process.env.PORT ?? 3000`, pagination
 *     `req.query.page ?? 1`, or initializing default config properties with
 *     `config.retries ??= 3`.
 */

/*
 * ============================================================================
 * D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
 * ============================================================================
 * Imagine you are filling out a bank form for "Number of Dependents":
 * - If you leave the box completely BLANK (`null` or `undefined`), the system
 *   assumes a default or asks for `1`.
 * - If you explicitly write `0` in the box, you HAVE answered the question!
 *
 * - `||` (Logical OR) is like an over-eager clerk who sees `0`, thinks
 *   "0 looks empty to me!", and replaces your `0` with `1`.
 * - `??` (Nullish Coalescing) is like a smart clerk who respects `0`, `false`,
 *   and `""`, and ONLY fills in the default if the box is truly blank
 *   (`null` or `undefined`).
 */

/*
 * ============================================================================
 * E. SYNTAX
 * ============================================================================
 *
 * 1. Nullish Coalescing (`??`):
 *    const result = leftExpr ?? rightExpr;
 *    // Returns `leftExpr` if it is NOT null/undefined; otherwise `rightExpr`.
 *
 * 2. Logical OR (`||`):
 *    const result = leftExpr || rightExpr;
 *    // Returns `leftExpr` if it is truthy; otherwise `rightExpr`.
 *
 * 3. Nullish Coalescing Assignment (`??=`):
 *    target ??= fallbackValue;
 *    // Equivalent to: if (target === null || target === undefined) target = fallbackValue;
 *    // (Short-circuits: does not write or evaluate `fallbackValue` if target is non-nullish.)
 *
 * 4. Precedence Note:
 *    You CANNOT mix `??` directly with `&&` or `||` without parentheses:
 *    // (a || b) ?? c   -> VALID
 *    // a || b ?? c     -> SyntaxError!
 */

/*
 * ============================================================================
 * F. EXAMPLES
 * ============================================================================
 */

// Example 1: Beginner-Friendly — Comparing `??` vs `||` across falsy values
function exampleBasicComparison() {
  console.log("--- Example 1: ?? vs || on Falsy vs Nullish Values ---");

  const zeroValue = 0;
  const falseValue = false;
  const emptyString = "";
  const nullValue = null;
  const undefinedValue = undefined;

  // Logical OR (||) replaces 0, false, and "" because they are falsy
  console.log("0 || 100        ->", zeroValue || 100); // 100 (bug if 0 is valid!)
  console.log("false || true   ->", falseValue || true); // true (bug if false is valid!)
  console.log('"" || "N/A"     ->', emptyString || "N/A"); // "N/A"

  // Nullish Coalescing (??) preserves 0, false, and ""
  console.log("0 ?? 100        ->", zeroValue ?? 100); // 0
  console.log("false ?? true   ->", falseValue ?? true); // false
  console.log('"" ?? "N/A"     ->', emptyString ?? "N/A"); // ""

  // Both fall back on null and undefined
  console.log("null ?? 100     ->", nullValue ?? 100); // 100
  console.log("undefined ?? 100->", undefinedValue ?? 100); // 100
}

// Example 2: Practical Real-World — API Config Defaults & Nullish Assignment (??=)
function exampleRealWorldConfig() {
  console.log("\n--- Example 2: Real-World API Config & ??= Operator ---");

  // Imagine this object came from a user's saved settings API response
  const userSettings = {
    volume: 0, // User muted audio intentionally!
    notificationsEnabled: false, // User turned off notifications intentionally!
    nickname: "", // User cleared their nickname intentionally!
    theme: null, // Not set yet -> should get default
    // `itemsPerPage` is completely missing (undefined) -> should get default
  };

  // Safe defaults using `??` (preserves 0, false, and "")
  const appliedSettings = {
    volume: userSettings.volume ?? 50,
    notificationsEnabled: userSettings.notificationsEnabled ?? true,
    nickname: userSettings.nickname ?? "Guest",
    theme: userSettings.theme ?? "light",
    itemsPerPage: userSettings.itemsPerPage ?? 20,
  };

  console.log("Applied settings (with ??):", appliedSettings);

  // Using `??=` to lazily populate missing config fields on an options object
  function initializeServerConfig(options) {
    // Only assigns if the property is null or undefined
    options.port ??= 3000;
    options.retries ??= 3; // Won't overwrite 0 retries if caller passed { retries: 0 }
    options.enableLogs ??= true; // Won't overwrite false if caller passed { enableLogs: false }
    return options;
  }

  const prodOptions = { port: 8080, retries: 0, enableLogs: false };
  console.log("Initialized prod config:", initializeServerConfig(prodOptions));
}

/*
 * ============================================================================
 * G. STEP-BY-STEP EXECUTION (Tracing Example 1 & Example 2)
 * ============================================================================
 * Let's trace `zeroValue ?? 100` vs `zeroValue || 100`:
 * 1. `const zeroValue = 0;` stores the number `0`.
 * 2. `zeroValue || 100`:
 *    - JS evaluates left side: `0`.
 *    - JS converts `0` to boolean (`Boolean(0)` is `false`).
 *    - Because it is falsy, `||` discards `0` and returns the right side: `100`.
 * 3. `zeroValue ?? 100`:
 *    - JS evaluates left side: `0`.
 *    - JS checks: Is `0 === null` or `0 === undefined`? Both are `false`.
 *    - Because `0` is NOT nullish, `??` short-circuits and returns `0` immediately.
 * 4. In `exampleRealWorldConfig`:
 *    - `userSettings.volume` is `0` -> `0 ?? 50` returns `0`.
 *    - `userSettings.theme` is `null` -> `null ?? "light"` returns `"light"`.
 *    - `userSettings.itemsPerPage` is `undefined` -> `undefined ?? 20` returns `20`.
 *    - In `options.retries ??= 3`, since `options.retries` is `0`, `??=` does
 *      NOT reassign it; `retries` remains `0`.
 *
 * Expected Output when running `node nullish-coalescing.js`:
 * --- Example 1: ?? vs || on Falsy vs Nullish Values ---
 * 0 || 100        -> 100
 * false || true   -> true
 * "" || "N/A"     -> N/A
 * 0 ?? 100        -> 0
 * false ?? true   -> false
 * "" ?? "N/A"     ->
 * null ?? 100     -> 100
 * undefined ?? 100-> 100
 *
 * --- Example 2: Real-World API Config & ??= Operator ---
 * Applied settings (with ??): {
 *   volume: 0,
 *   notificationsEnabled: false,
 *   nickname: '',
 *   theme: 'light',
 *   itemsPerPage: 20
 * }
 * Initialized prod config: { port: 8080, retries: 0, enableLogs: false }
 */

/*
 * ============================================================================
 * H. COMMON MISTAKES
 * ============================================================================
 */
function exampleCommonMistakes() {
  console.log("\n--- Common Mistakes ---");

  // MISTAKE 1: Using `||` for numbers/booleans where `0` or `false` is valid
  const discountPercent = 0; // 0% discount (free / no discount)
  const wrongDiscount = discountPercent || 10; // BUG: turns 0 into 10!
  const rightDiscount = discountPercent ?? 10; // CORRECT: keeps 0
  console.log("Wrong discount (||):", wrongDiscount, "| Right discount (??):", rightDiscount);

  // MISTAKE 2: Expecting `??` to handle `NaN`
  // Remember: `NaN` is falsy, NOT nullish! `??` returns `NaN` as-is.
  const parsed = Number("not-a-number"); // NaN
  console.log("NaN ?? 0 ->", parsed ?? 0); // NaN (Watch out! Use Number.isNaN if needed)

  // MISTAKE 3: Mixing `??` with `&&` or `||` without parentheses
  // Writing `const x = a || b ?? "default";` causes a SyntaxError at parse time!
  // Let's demonstrate via `eval` inside try/catch so this file still runs cleanly.
  try {
    // eslint-disable-next-line no-eval
    eval('const a = null, b = undefined; const x = a || b ?? "default";');
  } catch (err) {
    console.log("Error:", err.name, "-", err.message);
  }

  // CORRECT: Always wrap `||` or `&&` in parentheses when combining with `??`
  const a = null;
  const b = "";
  const combined = (a || b) ?? "default"; // (null || "") is "", "" ?? "default" is ""
  console.log('Correct combined (a || b) ?? "default" ->', JSON.stringify(combined));
}

/*
 * ============================================================================
 * I. WHEN SHOULD I USE IT?
 * ============================================================================
 * - Use `??` when you want a fallback ONLY for missing values (`null` or
 *   `undefined`), especially for numbers (`0`), booleans (`false`), and
 *   strings (`""`).
 * - Use `||` ONLY when you intentionally want to treat ALL falsy values
 *   (like empty strings `""` or `0`) as "empty / invalid" and fall back.
 *   Example: `const displayName = user.inputName.trim() || "Anonymous";`
 * - Use `??=` when initializing optional properties on an object or caching
 *   a computed value only if it hasn't been initialized yet.
 */

/*
 * ============================================================================
 * J. IMPORTANT INTERVIEW POINTS
 * ============================================================================
 * 1. What is the exact difference between `??` and `||`?
 *    `||` checks for truthiness (falls back on `false`, `0`, `-0`, `0n`, `""`,
 *    `null`, `undefined`, `NaN`). `??` checks ONLY for nullishness (`null` or
 *    `undefined`).
 *
 * 2. Does `??` short-circuit?
 *    Yes! Just like `||` and `&&`, if the left-hand side is NOT `null` or
 *    `undefined`, the right-hand expression is never evaluated.
 *
 * 3. Why is `a || b ?? c` a SyntaxError in JavaScript?
 *    To prevent developer confusion around operator precedence between `||`/`&&`
 *    and `??`, the ECMAScript spec explicitly forbids chaining them without
 *    parentheses.
 *
 * 4. How does `??=` differ from `x = x ?? y`?
 *    If `x` is NOT nullish, `x ??= y` short-circuits and does NOT perform the
 *    assignment at all (important if `x` is a setter property on an object or
 *    a DOM property, because it avoids triggering the setter unnecessarily!).
 *
 * 5. How does `??` work with Optional Chaining (`?.`)?
 *    They pair together naturally: `const city = user?.address?.city ?? "Unknown";`
 *    If any link in `?.` is missing, the expression evaluates to `undefined`,
 *    and `??` cleanly supplies `"Unknown"`.
 */

/*
 * ============================================================================
 * K. QUICK REVISION
 * ============================================================================
 * - `??` falls back ONLY on `null` and `undefined` — it keeps `0`, `false`, `""`, `NaN`.
 * - `||` falls back on ALL falsy values (`0`, `false`, `""`, `NaN`, `null`, `undefined`).
 * - `x ??= y` assigns `y` to `x` only when `x` is `null` or `undefined` (and short-circuits).
 * - Never mix `??` with `&&` or `||` without parentheses — JS throws a `SyntaxError`.
 * - Pair `?.` with `??` for safe nested property access with clean defaults.
 */

/*
 * ============================================================================
 * L. PRACTICE QUESTIONS
 * ============================================================================
 * Q1. Predict the exact output of each line:
 *     console.log(0 ?? 42);
 *     console.log(0 || 42);
 *     console.log(NaN ?? 42);
 *     console.log(undefined ?? false ?? true);
 *     // Hint: Evaluate left-to-right; remember NaN is falsy, NOT nullish!
 *     // Expected behavior: `0`, `42`, `NaN`, `false`.
 *
 * Q2. Write a function `createPagination(options = {})` that returns
 *     `{ page, limit, includeTotal }` where:
 *     - `page` defaults to `1` (note: if someone passes `page: 0`, keep `0` or handle carefully)
 *     - `limit` defaults to `10` (if caller passes `limit: 0`, keep `0` using `??`)
 *     - `includeTotal` defaults to `true` (if caller passes `includeTotal: false`, keep `false`)
 *     // Hint: Use `??` or `??=` on `options` properties instead of `||`.
 */

// Run all examples
function runAll() {
  exampleBasicComparison();
  exampleRealWorldConfig();
  exampleCommonMistakes();
}

runAll();
