// ============================================================
// A. CONCEPT NAME: Truthy and Falsy Values
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
In JavaScript, every single value can be evaluated as a boolean (`true` or `false`)
when placed inside a boolean context (like `if (...)`, `while (...)`, `!val`,
ternary `cond ? a : b`, or `Boolean(val)`).

- A FALSY value is a value that becomes `false` when coerced to a boolean.
- A TRUTHY value is ANY value that is NOT falsy—it becomes `true` when coerced.

There are EXACTLY 8 FALSY VALUES in JavaScript (memorize all 8!):
1. `false`      (boolean false)
2. `0`          (number zero)
3. `-0`         (negative zero)
4. `0n`         (BigInt zero)
5. `""` / `''` / `` `` (empty string — length 0, NO spaces!)
6. `null`       (intentional empty value)
7. `undefined`  (unassigned value)
8. `NaN`        (Not-a-Number)

EVERYTHING ELSE IS TRUTHY—including famous traps like:
- `"0"` (non-empty string!)
- `"false"` (non-empty string!)
- `" "` (string containing a space!)
- `[]` (empty array!)
- `{}` (empty object!)
- `function() {}` (any function)
- `-1`, `Infinity` (any non-zero number)
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
Truthy and falsy checks appear in nearly every line of React, Next.js, and Node.js code:
1. Guard clauses in functions/APIs: `if (!user) return res.status(404).json(...)`
2. Conditional rendering in React: `{isLoggedIn && <Dashboard />}` or `{error && <Alert />}`
3. Default fallbacks with `||` vs `??`:
   - `const port = process.env.PORT || 3000` (uses truthy/falsy!)
   - Knowing that `0` and `""` are falsy explains why `0 || 10` returns `10` (a bug
     when `0` is a valid score or discount!) and why `0 ?? 10` (nullish coalescing)
     was introduced to return `0`!
4. Avoiding empty-array bugs: `if (results)` is ALWAYS `true` even when `results` is `[]`!
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
Think of a VIP club bouncer checking a guest list:
- The bouncer only turns away 8 specific "empty/zero" situations:
  `false`, `0`, `-0`, `0n`, `""` (blank badge), `null`, `undefined`, `NaN`.
- Everyone else walks right in (`truthy`)—even someone carrying an empty backpack
  (`[]`), an empty wallet (`{}`), or a badge that literally has the word `"false"`
  or `"0"` written on it!
So if you want to check whether a guest actually has items in their backpack,
checking `if (backpack)` isn't enough (the backpack exists!). You must check
`if (backpack.length > 0)`.
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
if (value) { /* runs if truthy */ }
if (!value) { /* runs if falsy */ }

Boolean(value)   // returns true or false
!!value          // double NOT shorthand for Boolean(value)

// Logical operators relying on truthy/falsy:
a || b           // returns first truthy value (or last value)
a && b           // returns first falsy value (or last value)
a ?? b           // nullish coalescing: ONLY falls back on null or undefined!
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple / Beginner-Friendly): Verifying all 8 falsy values + common truthy traps
function example1AllFalsyAndTruthyTraps() {
  console.log("--- Example 1: The 8 Falsy Values vs Truthy Traps ---");

  const falsyValues = [false, 0, -0, 0n, "", null, undefined, NaN];
  console.log("Checking all 8 falsy values:");
  for (const val of falsyValues) {
    console.log(" ", val, "-> Boolean:", Boolean(val));
  }

  console.log("\nChecking common TRUTHY traps:");
  const truthyTraps = ["0", "false", " ", [], {}, -1, Infinity, () => {}];
  for (const val of truthyTraps) {
    console.log(" ", val, "-> Boolean:", Boolean(val));
  }
}

// Example 2 (Practical / Real-World Developer Example):
// Real bugs with `[]`, `{}`, and `0` using `||` vs `??` and `.length`
function example2RealWorldApiAndUiBugs() {
  console.log("\n--- Example 2: Real-World API & UI Traps ---");

  // Scenario A: Checking if search returned any products
  const apiProducts = []; // Empty array from DB!

  if (apiProducts) {
    console.log("Trap A: `if (apiProducts)` ran even though apiProducts is []!");
  }
  if (apiProducts.length === 0) {
    console.log("Fix A: Checked `apiProducts.length === 0` -> Show 'No products found'");
  }

  // Scenario B: Discount or pagination offset where `0` is a VALID number
  const userConfig = {
    discountPercent: 0, // Valid 0% discount!
    theme: "", // Valid empty string override? Or missing?
    nickname: null,
  };

  // BUGGY with `||`: treats `0` as falsy and silently applies 10% discount!
  const buggyDiscount = userConfig.discountPercent || 10;
  // FIXED with `??` (Nullish Coalescing): only falls back for `null` or `undefined`
  const safeDiscount = userConfig.discountPercent ?? 10;
  const safeNickname = userConfig.nickname ?? "Anonymous";

  console.log("Buggy discount with || :", buggyDiscount); // 10 (WRONG!)
  console.log("Safe discount with ??  :", safeDiscount); // 0 (RIGHT!)
  console.log("Safe nickname with ??  :", safeNickname); // "Anonymous"
}

example1AllFalsyAndTruthyTraps();
example2RealWorldApiAndUiBugs();

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================
How JavaScript executes `example2RealWorldApiAndUiBugs()`:
1. `apiProducts` is `[]`. When `if (apiProducts)` runs, JS coerces `[]` to a boolean.
   Because `[]` is an object (and NOT one of the 8 falsy values), `Boolean([])` is `true`,
   so the `if` block runs even though the array is empty!
2. Checking `apiProducts.length === 0` checks `0 === 0`, which accurately detects
   an empty array.
3. For `userConfig.discountPercent || 10`: `||` checks truthiness. Since `0` is one
   of the 8 falsy values, `||` discards `0` and returns the right-hand fallback `10`.
4. For `userConfig.discountPercent ?? 10`: `??` ONLY checks `null` or `undefined`.
   Since `0` is neither `null` nor `undefined`, `??` keeps `0`!
5. For `userConfig.nickname ?? "Anonymous"`: `nickname` is `null`, so `??` falls
   back to `"Anonymous"`.

Expected Output (Summary):
--- Example 1: The 8 Falsy Values vs Truthy Traps ---
Checking all 8 falsy values:
  false -> Boolean: false
  0 -> Boolean: false
  -0 -> Boolean: false
  0n -> Boolean: false
   -> Boolean: false
  null -> Boolean: false
  undefined -> Boolean: false
  NaN -> Boolean: false

Checking common TRUTHY traps:
  0 -> Boolean: true
  false -> Boolean: true
    -> Boolean: true
  [] -> Boolean: true
  {} -> Boolean: true
  -1 -> Boolean: true
  Infinity -> Boolean: true
  [Function (anonymous)] -> Boolean: true

--- Example 2: Real-World API & UI Traps ---
Trap A: `if (apiProducts)` ran even though apiProducts is []!
Fix A: Checked `apiProducts.length === 0` -> Show 'No products found'
Buggy discount with || : 10
Safe discount with ??  : 0
Safe nickname with ??  : Anonymous
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
function demonstrateCommonMistakes() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Checking `if (obj)` expecting it to be false when `obj` is `{}`
  const filters = {};
  // Incorrect: `if (filters)` -> always true for `{}`!
  // Correct: Check `Object.keys(filters).length > 0`
  console.log("Mistake 1 Fixed (has filters?):", Object.keys(filters).length > 0);

  // Mistake 2: Using `||` when `0`, `false`, or `""` are valid values
  const retryCount = 0;
  // Incorrect: `const retries = retryCount || 3;` -> becomes 3!
  // Correct: Use `??` when you only want to catch `null` / `undefined`
  const retries = retryCount ?? 3;
  console.log("Mistake 2 Fixed (retryCount ?? 3):", retries);

  // Mistake 3: Assuming whitespace string `"   "` is falsy
  const rawName = "   ";
  // Incorrect: `if (!rawName)` -> false (whitespace string is TRUTHY!)
  // Correct: Trim first -> `if (!rawName.trim())`
  console.log("Mistake 3 Fixed (!rawName.trim()):", !rawName.trim());

  // Mistake 4: React `{count && <Badge />}` rendering `0` when `count === 0`
  const count = 0;
  // Incorrect: `count && "Badge"` evaluates to `0` (not `false`!)
  // Correct: `count > 0 && "Badge"` evaluates to `false`
  console.log("Mistake 4 (`0 && 'Badge'` vs `0 > 0 && 'Badge'`):", count && "Badge", "|", count > 0 && "Badge");
}
demonstrateCommonMistakes();

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Use simple truthy/falsy checks (`if (user)`, `if (!token)`) when checking whether
  an object reference, non-empty string, or boolean flag is present.
- NEVER rely on truthy/falsy alone when `0`, `""`, `false`, `[]`, or `{}` are
  meaningful values—use explicit checks (`val !== undefined`, `arr.length > 0`,
  `Object.keys(obj).length > 0`, or `??`).
- Use `.filter(Boolean)` as a clean, idiomatic way to remove all falsy values
  (`null`, `undefined`, `""`, `0`, `false`) from an array—ONLY when `0` and `false`
  should also be removed!
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. "List all falsy values in JavaScript."
   `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN` (8 total; `document.all`
   is a legacy browser-only oddity, not part of standard JS value types).
2. "Are `[]`, `{}`, `'0'`, and `'false'` truthy or falsy?"
   ALL FOUR are TRUTHY! Every object (even empty `{}` or `[]`) and every non-empty
   string (even `"0"`, `"false"`, `" "`) is truthy.
3. "Wait: why is `[] == false` `true` if `[]` is truthy?!"
   CLASSIC INTERVIEW TRAP!
   - In a boolean context (`if ([])` or `Boolean([])`), `[]` is TRUTHY (`true`).
   - In a loose equality comparison (`[] == false`), `==` does NOT convert `[]` to
     boolean; it converts BOTH sides to numbers (`false -> 0`, `[] -> "" -> 0`),
     so `0 == 0` is `true`!
4. "What is the difference between `||` and `??`?"
   - `||` (Logical OR) falls back on ANY of the 8 falsy values (`0`, `""`, `false`, `NaN`, `null`, `undefined`).
   - `??` (Nullish Coalescing) falls back ONLY on `null` or `undefined`.
5. "What do `&&` and `||` actually return?"
   They do NOT always return `true` or `false`! They return the actual VALUE of one
   of their operands (`"a" && "b"` returns `"b"`, `0 || "default"` returns `"default"`).
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- Exactly 8 falsy values: `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`.
- Everything else is truthy—including `"0"`, `"false"`, `" "`, `[]`, `{}`, and functions.
- Always check `.length > 0` for arrays and `Object.keys(obj).length > 0` for plain objects.
- Use `??` instead of `||` when `0`, `""`, or `false` are valid values.
- In React, use `count > 0 && <Comp />` instead of `count && <Comp />` to avoid rendering `0`.
*/

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
/*
Exercise 1: Predict the output of:
  console.log(Boolean([]), Boolean({}), Boolean("0"), Boolean(""));
  console.log(0 || 42, 0 ?? 42);
  Hint: Apply the 8-falsy rule, then compare `||` (falsy) vs `??` (nullish).
  Expected behavior: `true true true false`, followed by `42 0`.

Exercise 2: What does `["a", "", null, 0, "b", undefined, false].filter(Boolean)` return,
and when would `.filter(Boolean)` accidentally drop valid data?
  Hint: `.filter(Boolean)` keeps only truthy elements.
  Expected behavior: Returns `["a", "b"]`. It would accidentally drop `0` or `false`
  if you only wanted to filter out `null` and `undefined` (for that, use `.filter(x => x != null)`).
*/
