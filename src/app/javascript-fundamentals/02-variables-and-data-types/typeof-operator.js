// ============================================================
// A. CONCEPT NAME: The typeof Operator (plus Array.isArray & Number.isNaN)
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
`typeof` is a built-in unary operator in JavaScript that evaluates an operand
and returns a LOWERCASE STRING describing its type (for example: `"string"`,
`"number"`, `"boolean"`, `"undefined"`, `"object"`, `"function"`, `"symbol"`, `"bigint"`).

Because JavaScript has a few famous quirks in `typeof`, modern JS pairs `typeof`
with safer helper methods:
- `Array.isArray(val)`: Reliably checks if a value is an Array (since `typeof []` is `"object"`).
- `Number.isNaN(val)`: Reliably checks if a value is strictly `NaN` (without coercing strings!).
- Strict equality `val === null`: Reliably checks for `null` (since `typeof null` is `"object"`).
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
Because JavaScript is dynamically typed, functions and API handlers often receive
inputs whose runtime type isn't guaranteed:
1. Input validation in Node.js/Express APIs: Checking `typeof req.body.email === "string"`
   before calling `.trim()` avoids crashing with `TypeError: req.body.email.trim is not a function`.
2. Polymorphic helpers in React/UI libraries: A component prop like `size` might accept
   either a `number` (`16`) or a `string` (`"1rem"`), so you branch with `typeof size === "number"`.
3. Guarding against `NaN` in math/price calculations or `null` from database queries
   before accessing properties.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
Think of `typeof` as a quick barcode scanner at an airport security belt:
- Most items scan accurately: `"passport"` -> `"string"`, `42` -> `"number"`.
- However, the scanner has two old firmware quirks:
  1. An empty tray (`null`) accidentally scans as `"object"` (a historical 1995 bug).
  2. A suitcase full of compartments (`[]` array) and a toolbox (`{}` object) BOTH
     scan simply as `"object"`.
So when the scanner says `"object"`, a good security officer checks two extra rules:
- Is it actually an empty tray? (`val === null`)
- Is it specifically an array suitcase? (`Array.isArray(val)`)
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
typeof value          // preferred clean syntax
typeof(value)         // also valid (parentheses group the expression)

// Companion type guards:
val === null          // check for null
Array.isArray(val)    // check for array
Number.isNaN(val)     // check for true NaN
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple / Beginner-Friendly): `typeof` across all values + famous quirks
function example1TypeofBasicsAndQuirks() {
  console.log("--- Example 1: typeof Basics & Famous Quirks ---");

  console.log('typeof "hello"      ->', typeof "hello"); // "string"
  console.log("typeof 42           ->", typeof 42); // "number"
  console.log("typeof true         ->", typeof true); // "boolean"
  console.log("typeof undefined    ->", typeof undefined); // "undefined"
  console.log("typeof Symbol()     ->", typeof Symbol()); // "symbol"
  console.log("typeof 10n          ->", typeof 10n); // "bigint"
  console.log("typeof (() => {})   ->", typeof (() => {})); // "function"
  console.log("typeof {}           ->", typeof {}); // "object"

  // Quirk 1: `typeof null === "object"` (1995 JS v1 type-tag bug, kept for backward compatibility)
  console.log("typeof null         ->", typeof null, "(historical bug!)");

  // Quirk 2: `typeof [] === "object"`
  console.log("typeof [1, 2]       ->", typeof [1, 2], "(use Array.isArray instead!)");

  // Quirk 3: `typeof NaN === "number"`
  console.log("typeof NaN          ->", typeof NaN, "(Not-a-Number is still type 'number'!)");

  // Quirk 4: `typeof` on an undeclared variable does NOT throw ReferenceError!
  // (Useful for checking `typeof window !== "undefined"` in Next.js SSR!)
  console.log("typeof neverDeclared ->", typeof neverDeclared); // "undefined"
}

// Example 2 (Practical / Real-World Developer Example):
// Writing a safe runtime type detector + Next.js SSR guard
function getExactType(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  if (Number.isNaN(value)) return "NaN";
  return typeof value;
}

function example2PracticalTypeGuard() {
  console.log("\n--- Example 2: Safe Type Inspector & API Validation ---");

  const samples = [null, [1, 2, 3], NaN, { id: 1 }, "hello", 99, () => {}];
  for (const item of samples) {
    console.log("Value:", item, "=> Exact type:", getExactType(item));
  }

  // Real-world API price validation using `typeof` and `Number.isNaN`
  function validatePrice(input) {
    if (typeof input !== "number" || Number.isNaN(input) || !Number.isFinite(input)) {
      return { ok: false, error: "Price must be a valid finite number" };
    }
    if (input < 0) {
      return { ok: false, error: "Price cannot be negative" };
    }
    return { ok: true, price: input };
  }

  console.log("validatePrice(199):", validatePrice(199));
  console.log("validatePrice(NaN):", validatePrice(NaN));
  console.log('validatePrice("199"):', validatePrice("199"));
}

example1TypeofBasicsAndQuirks();
example2PracticalTypeGuard();

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================
How JavaScript executes `getExactType(value)` in Example 2:
1. First check: `if (value === null) return "null";`
   This catches `null` BEFORE `typeof value` can return the misleading `"object"`.
2. Second check: `if (Array.isArray(value)) return "array";`
   This catches `[1, 2, 3]` BEFORE `typeof` returns `"object"`.
3. Third check: `if (Number.isNaN(value)) return "NaN";`
   This catches `NaN` BEFORE `typeof` returns `"number"`, and because `Number.isNaN`
   does NOT coerce strings, `Number.isNaN("hello")` safely returns `false`.
4. Fallback: `return typeof value;` handles `"object"`, `"string"`, `"number"`,
   `"function"`, `"boolean"`, `"undefined"`, `"symbol"`, and `"bigint"`.
5. In `validatePrice(NaN)`: `typeof NaN` is `"number"`, so the first condition
   `typeof input !== "number"` is `false`, BUT `Number.isNaN(NaN)` is `true`, so it
   correctly rejects `NaN`!

Expected Output (Summary):
--- Example 1: typeof Basics & Famous Quirks ---
typeof "hello"      -> string
typeof 42           -> number
typeof true         -> boolean
typeof undefined    -> undefined
typeof Symbol()     -> symbol
typeof 10n          -> bigint
typeof (() => {})   -> function
typeof {}           -> object
typeof null         -> object (historical bug!)
typeof [1, 2]       -> object (use Array.isArray instead!)
typeof NaN          -> number (Not-a-Number is still type 'number'!)
typeof neverDeclared -> undefined

--- Example 2: Safe Type Inspector & API Validation ---
Value: null => Exact type: null
Value: [ 1, 2, 3 ] => Exact type: array
Value: NaN => Exact type: NaN
Value: { id: 1 } => Exact type: object
Value: hello => Exact type: string
Value: 99 => Exact type: number
Value: [Function (anonymous)] => Exact type: function
validatePrice(199): { ok: true, price: 199 }
validatePrice(NaN): { ok: false, error: 'Price must be a valid finite number' }
validatePrice("199"): { ok: false, error: 'Price must be a valid finite number' }
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
function demonstrateCommonMistakes() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Checking `typeof data === "object"` without excluding `null` or `Array`
  const data = null;
  // Incorrect: `if (typeof data === "object") { console.log(data.id); }` -> TypeError!
  // Correct: Always ensure `data !== null` (and `!Array.isArray(data)` if expecting plain object)
  if (typeof data === "object" && data !== null && !Array.isArray(data)) {
    console.log(data.id);
  } else {
    console.log("Mistake 1 Fixed: Safely skipped null/array before property access");
  }

  // Mistake 2: Using global `isNaN()` instead of `Number.isNaN()`
  // Global `isNaN("abc")` coerces `"abc"` to `NaN` and returns `true` even though `"abc"` is a string!
  console.log('Global isNaN("abc") (misleading):', isNaN("abc")); // true
  console.log('Number.isNaN("abc") (accurate):', Number.isNaN("abc")); // false

  // Mistake 3: Writing `typeof x === Number` (capitalized constructor) instead of `"number"`
  const count = 5;
  // Incorrect: `typeof count === Number` -> compares `"number" === [Function: Number]` -> false!
  // Correct: `typeof` ALWAYS returns a lowercase string
  console.log('Mistake 3 Fixed (typeof count === "number"):', typeof count === "number");

  // Mistake 4: Using `typeof` on a `let`/`const` variable inside its Temporal Dead Zone
  try {
    console.log(typeof tdzVar);
    let tdzVar = 10;
  } catch (err) {
    console.log("Mistake 4 (typeof in TDZ):", err.name, "-", err.message);
  }
}
demonstrateCommonMistakes();

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Use `typeof x === "string" | "number" | "boolean" | "undefined" | "function"`
  for quick, zero-overhead primitive and function checks.
- Use `typeof window !== "undefined"` in Next.js or universal libraries to check if
  code is running in the browser vs Node.js server without throwing `ReferenceError`.
- Always combine `typeof x === "object"` with `x !== null` (and `Array.isArray(x)`
  when differentiating arrays from plain objects).
- Always use `Number.isNaN(x)` instead of global `isNaN(x)` or `x === NaN`.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. "Why does `typeof null` return `'object'`?"
   In the first implementation of JS (1995), values were stored with a 32-bit
   type tag: `000` meant object, and `null` was represented as the all-zero
   NULL pointer (`0x00`), so its tag matched `000` -> `'object'`. Fixing it later
   would break existing websites, so it remains in the spec forever.
2. "What does `typeof typeof 123` return?"
   `"string"`! Because `typeof 123` evaluates to `"number"` (a string), and
   `typeof "number"` is `"string"`. Classic interview trick question!
3. "What is the difference between `isNaN()` and `Number.isNaN()`?"
   Global `isNaN(x)` first converts `x` to a number (`isNaN("hello") -> true`).
   `Number.isNaN(x)` does NO coercion: it returns `true` ONLY if `x` is already
   of type `number` AND has the value `NaN` (`Number.isNaN("hello") -> false`).
4. "Does `typeof undeclaredVariable` throw an error?"
   No, it safely returns `"undefined"`. However, if the variable IS declared later
   in the same block with `let` or `const`, `typeof` inside its TDZ WILL throw a
   `ReferenceError`!
5. "How do you reliably check for a plain object?"
   `typeof val === "object" && val !== null && !Array.isArray(val)` (or `Object.prototype.toString.call(val) === "[object Object]"`).
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- `typeof` always returns a lowercase string (`"string"`, `"number"`, `"boolean"`, `"undefined"`, `"symbol"`, `"bigint"`, `"function"`, `"object"`).
- Known quirks: `typeof null === "object"`, `typeof [] === "object"`, `typeof NaN === "number"`.
- Use `val === null` for `null`, `Array.isArray(val)` for arrays, `Number.isNaN(val)` for `NaN`.
- `typeof typeof anything` is always `"string"`.
*/

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
/*
Exercise 1: Predict the output of each line:
  console.log(typeof null);
  console.log(typeof NaN);
  console.log(typeof [1, 2]);
  console.log(typeof typeof true);
  Hint: Remember the 3 quirks and evaluate right-to-left on the last line.
  Expected behavior: `"object"`, `"number"`, `"object"`, `"string"`.

Exercise 2: Write a tiny function `isNonEmptyArray(val)` that returns `true` ONLY
when `val` is an actual Array with at least 1 element.
  Hint: `typeof val === "object"` is not enough because of `null` and `{}`.
  Expected behavior: `Array.isArray(val) && val.length > 0`.
*/
