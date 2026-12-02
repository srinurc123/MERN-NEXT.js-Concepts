// ============================================================
// A. CONCEPT NAME: Explicit Type Conversion
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
Explicit Type Conversion (also called Type Casting) is when YOU, the developer,
intentionally convert a value from one data type to another using built-in
JavaScript functions or methods.

The main explicit conversion tools in JavaScript are:
- To Number:
  * `Number(val)`       - Strict conversion of the entire value (`"42"` -> `42`, `""` -> `0`, `"42px"` -> `NaN`).
  * `parseInt(str, 10)` - Parses an integer from the START of a string, stopping at the first non-digit (`"42px"` -> `42`). Always pass radix `10`!
  * `parseFloat(str)`   - Parses a decimal number from the start of a string (`"19.99 USD"` -> `19.99`).
  * Unary plus `+val`   - Shorthand for `Number(val)` (`+"42"` -> `42`).
- To String:
  * `String(val)`       - Safely converts ANY value, including `null` and `undefined` (`String(null)` -> `"null"`).
  * `val.toString()`    - Method on values, BUT throws `TypeError` on `null` or `undefined`!
- To Boolean:
  * `Boolean(val)`      - Converts any value to `true` or `false` using JS truthy/falsy rules.
  * Double negation `!!val` - Shorthand for `Boolean(val)`.
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
Data coming from the outside world rarely matches the exact type your logic needs:
1. HTML Inputs & URL Query Params: `<input type="number" />` and `req.query.page`
   or Next.js `searchParams.get("page")` ALWAYS arrive as strings (`"2"`). Adding `1`
   without converting gives `"21"` instead of `3`!
2. CSS / Measurement Strings: Converting `"24px"` or `"12.5rem"` to numbers using
   `parseInt` / `parseFloat`.
3. Environment Variables (`process.env.PORT`, `process.env.ENABLE_CACHE`): All `.env`
   values in Node.js are strings (`"3000"`, `"false"`). Note: `Boolean("false")` is
   `true`! So you must compare strings explicitly (`=== "true"`) or convert cleanly.
4. Handling Invalid User Input (`NaN`): When a user types `"abc"` into a quantity
   box, `Number("abc")` produces `NaN`. Detecting `NaN` cleanly prevents corrupting
   cart totals or database records.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
Think of explicit conversion like currency exchange at an airport counter:
- You intentionally hand over US Dollars (`"50"`) and ask the cashier to convert
  them into Indian Rupees (`Number("50")`).
- `Number("50 USD")` is a strict automated machine: it sees `" USD"` at the end
  and rejects the whole bill (`NaN`).
- `parseInt("50 USD", 10)` is a human cashier who reads from left to right: sees
  `50`, ignores `" USD"` after it, and gives you `50`.
- `String(null)` is like putting a clear label `"null"` on an empty box, whereas
  `null.toString()` tries to ask the empty box to speak—causing a crash!
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
// To Number
Number("123");          // 123
Number("123px");        // NaN
parseInt("123px", 10);  // 123
parseFloat("12.5kg");   // 12.5
+"99";                  // 99

// To String
String(123);            // "123"
String(null);           // "null"
(123).toString();       // "123" (crashes on null/undefined)

// To Boolean
Boolean(1);             // true
Boolean("");            // false
!!"hello";              // true
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple / Beginner-Friendly): Number() vs parseInt() vs parseFloat() + String/Boolean
function example1ConversionBasics() {
  console.log("--- Example 1: Explicit Conversion Basics ---");

  // Number() vs parseInt() vs parseFloat()
  console.log('Number("42")          ->', Number("42")); // 42
  console.log('Number("42px")        ->', Number("42px")); // NaN (strict!)
  console.log('Number("")            ->', Number("")); // 0 (watch out!)
  console.log('Number("   ")         ->', Number("   ")); // 0 (watch out!)
  console.log('Number(true)          ->', Number(true)); // 1
  console.log('Number(null)          ->', Number(null)); // 0
  console.log('Number(undefined)     ->', Number(undefined)); // NaN

  console.log('parseInt("42px", 10)  ->', parseInt("42px", 10)); // 42
  console.log('parseInt("px42", 10)  ->', parseInt("px42", 10)); // NaN (starts with non-digit)
  console.log('parseFloat("19.99$")  ->', parseFloat("19.99$")); // 19.99

  // String() vs .toString()
  console.log("String(null)          ->", String(null)); // "null"
  console.log("String(undefined)     ->", String(undefined)); // "undefined"
  console.log("(255).toString(16)    ->", (255).toString(16)); // "ff" (hexadecimal!)

  // Boolean()
  console.log("Boolean(1)            ->", Boolean(1)); // true
  console.log("Boolean(0)            ->", Boolean(0)); // false
  console.log('Boolean("false")      ->', Boolean("false")); // true! (non-empty string)
}

// Example 2 (Practical / Real-World Developer Example):
// Safely parsing query params & form inputs in a Next.js / Node.js pagination handler
function parsePaginationParams(query) {
  // Handle empty strings cleanly BEFORE calling Number() because Number("") === 0!
  const rawPage = typeof query.page === "string" ? query.page.trim() : "";
  const rawLimit = typeof query.limit === "string" ? query.limit.trim() : "";

  const parsedPage = rawPage === "" ? NaN : Number(rawPage);
  const parsedLimit = rawLimit === "" ? NaN : Number(rawLimit);

  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const limit =
    Number.isInteger(parsedLimit) && parsedLimit >= 1 && parsedLimit <= 100
      ? parsedLimit
      : 20;

  return { page, limit };
}

function example2RealWorldQueryParsing() {
  console.log("\n--- Example 2: Safe Query Param Parsing ---");

  console.log("Valid params   :", parsePaginationParams({ page: "3", limit: "50" }));
  console.log("Empty strings  :", parsePaginationParams({ page: "", limit: "   " }));
  console.log("Invalid text   :", parsePaginationParams({ page: "abc", limit: "10px" }));
  console.log("Out of bounds  :", parsePaginationParams({ page: "-2", limit: "500" }));
}

example1ConversionBasics();
example2RealWorldQueryParsing();

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================
How JavaScript executes `parsePaginationParams({ page: "abc", limit: "10px" })`:
1. `rawPage` becomes `"abc"` (string trimmed); `rawLimit` becomes `"10px"`.
2. `rawPage === ""` is `false`, so `Number("abc")` runs -> returns `NaN`.
3. `rawLimit === ""` is `false`, so `Number("10px")` runs -> returns `NaN`
   (unlike `parseInt("10px", 10)` which would have silently returned `10`!).
4. `Number.isInteger(NaN)` is `false`, so `page` falls back safely to default `1`.
5. `Number.isInteger(NaN)` is `false`, so `limit` falls back safely to default `20`.
6. Returns `{ page: 1, limit: 20 }`.
7. Notice why we checked `rawPage === ""` first: without that guard, `Number("")`
   would return `0`, and `Number("   ")` would also return `0`!

Expected Output (Summary):
--- Example 1: Explicit Conversion Basics ---
Number("42")          -> 42
Number("42px")        -> NaN
Number("")            -> 0
Number("   ")         -> 0
Number(true)          -> 1
Number(null)          -> 0
Number(undefined)     -> NaN
parseInt("42px", 10)  -> 42
parseInt("px42", 10)  -> NaN
parseFloat("19.99$")  -> 19.99
String(null)          -> null
String(undefined)     -> undefined
(255).toString(16)    -> ff
Boolean(1)            -> true
Boolean(0)            -> false
Boolean("false")      -> true

--- Example 2: Safe Query Param Parsing ---
Valid params   : { page: 3, limit: 50 }
Empty strings  : { page: 1, limit: 20 }
Invalid text   : { page: 1, limit: 20 }
Out of bounds  : { page: 1, limit: 20 }
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
function demonstrateCommonMistakes() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Calling `.toString()` on a variable that might be `null` or `undefined`
  const apiValue = null;
  try {
    console.log(apiValue.toString());
  } catch (err) {
    console.log("Mistake 1 (null.toString()):", err.name, "-", err.message);
  }
  // Correct: Use `String(apiValue)` which safely returns `"null"`
  console.log("Mistake 1 Fixed (String(apiValue)):", String(apiValue));

  // Mistake 2: Using `parseInt()` when you want strict validation of user input
  // Incorrect: `parseInt("12abc", 10)` returns `12` instead of flagging invalid input!
  // Correct: Use `Number("12abc")` (returns `NaN`) and check `Number.isNaN(...)`
  console.log('Mistake 2 -> parseInt("12abc", 10):', parseInt("12abc", 10), '| Number("12abc"):', Number("12abc"));

  // Mistake 3: Parsing `.env` boolean strings with `Boolean("false")`
  const envFlag = "false"; // e.g., process.env.ENABLE_FEATURE
  // Incorrect: `Boolean(envFlag)` -> returns `true` because "false" is a non-empty string!
  // Correct: Compare explicitly against `"true"`
  const isEnabled = envFlag.toLowerCase() === "true";
  console.log('Mistake 3 Fixed (env "false" -> boolean):', isEnabled);

  // Mistake 4: Forgetting radix `10` in `parseInt(str, 10)`
  // In older JS or hex strings like `"0x10"`, `parseInt("0x10")` returns `16` (hex)!
  console.log('parseInt("0x10") without radix:', parseInt("0x10"), '| with radix 10:', parseInt("0x10", 10));
}
demonstrateCommonMistakes();

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Use `Number(val)` when validating numeric form inputs or API fields (watch out
  for `""` and `"   "` becoming `0`, and `null` becoming `0`!).
- Use `parseInt(str, 10)` / `parseFloat(str)` when intentionally stripping trailing
  units like `"16px"` or `"99.5kg"`.
- Use `String(val)` instead of `val.toString()` whenever `val` could be `null` or `undefined`.
- Use `Boolean(val)` (or `!!val`) in React JSX (`{Boolean(items.length) && <List />}`)
  so React doesn't accidentally render the number `0` on screen!
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. "What is the difference between `Number(x)` and `parseInt(x, 10)`?"
   - `Number("42px")` -> `NaN` (entire string must be numeric); `Number("")` -> `0`;
     `Number(true)` -> `1`; `Number(null)` -> `0`; `Number(undefined)` -> `NaN`.
   - `parseInt("42px", 10)` -> `42` (parses leading digits, drops trailing chars);
     `parseInt("")` -> `NaN`; `parseInt(true, 10)` -> `NaN` (converts `true` to `"true"` first!).
2. "Why do we pass `10` as the second argument to `parseInt(str, 10)`?"
   The second argument is the radix (base). Without it, strings starting with `"0x"`
   are parsed in base 16 (hex), and in older ES3 engines leading `"0"` was parsed as octal (base 8).
3. "What does `Number(null)` vs `Number(undefined)` return?"
   `Number(null)` is `0`, while `Number(undefined)` is `NaN`.
4. "What happens when you call `new Number(5)` vs `Number(5)`?"
   Never use `new Number(5)` or `new String("a")`—with `new`, they create wrapper
   OBJECTS (`typeof new Number(5) === "object"`), not primitives! Always call `Number(5)` without `new`.
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- `Number()` converts strictly (empty string `""` -> `0`, invalid text -> `NaN`).
- `parseInt(str, 10)` / `parseFloat(str)` parse leading numbers and ignore trailing units.
- Always guard `""` / whitespace before `Number()` if `0` shouldn't be the fallback.
- `String(val)` is safe for `null`/`undefined`; `.toString()` throws `TypeError`.
- `Boolean("false")` is `true`—compare `=== "true"` for string flags.
*/

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
/*
Exercise 1: Predict what each expression returns:
  Number("  42  ")
  Number("")
  Number("42px")
  parseInt("42px", 10)
  parseInt("", 10)
  Hint: Remember `Number` treats whitespace/empty as `0` and rejects trailing letters;
  `parseInt` strips leading whitespace, accepts trailing letters, and returns `NaN` for `""`.
  Expected behavior: `42`, `0`, `NaN`, `42`, `NaN`.

Exercise 2: Fix this React bug where `0` unexpectedly appears in the UI:
  const items = [];
  // Buggy JSX idea: items.length && renderList() -> evaluates to 0 instead of false!
  Hint: Convert `items.length` explicitly to a boolean before `&&`.
  Expected behavior: `Boolean(items.length)` (or `items.length > 0`) evaluates to `false`.
*/
