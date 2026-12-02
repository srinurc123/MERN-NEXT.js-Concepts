// ============================================================
// A. CONCEPT NAME: JavaScript Data Types (7 Primitives + 1 Non-Primitive)
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
A data type tells JavaScript what kind of value a variable holds and what
operations can be performed on it (like math on numbers or `.toUpperCase()` on strings).

JavaScript is a DYNAMICALLY TYPED language: you don't specify a variable's type
when declaring it (`let x = 5; x = "hello";` is valid—the value carries the type,
not the variable).

According to the ECMAScript specification, JavaScript has 8 data types divided
into two categories:

7 PRIMITIVE TYPES (single, immutable values):
1. `string`    - Text data, wrapped in `'...'`, `"..."`, or backticks `` `...` ``.
2. `number`    - Both integers and decimals (`42`, `3.14`), plus special values
                 `Infinity`, `-Infinity`, and `NaN` (Not-a-Number). Safe integer
                 limit is `Number.MAX_SAFE_INTEGER` (2^53 - 1 = 9007199254740991).
3. `boolean`   - Logical true or false (`true`, `false`).
4. `undefined` - A variable declared without an assigned value, or missing object property.
5. `null`      - Intentional absence of any object/value ("explicitly empty").
6. `symbol`    - Unique, immutable identifier (ES6), often used as hidden object keys.
7. `bigint`    - Whole numbers larger than `2^53 - 1`, written with an `n` suffix (`123n`).

1 NON-PRIMITIVE (REFERENCE) TYPE:
8. `object`    - Collections of key-value pairs and complex entities. This single
                 category includes plain objects `{}` AND special built-in objects
                 such as Arrays `[]`, Functions `function() {}`, Dates, Maps, Sets,
                 and RegExp.
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
Understanding all 8 types prevents the most common bugs in JavaScript apps:
1. APIs and forms often send numbers as strings (`"299"` instead of `299`), causing
   `"299" + 1 === "2991"` instead of `300`.
2. Database IDs (e.g., Twitter/Snowflake IDs or Stripe/blockchain integers > 2^53 - 1)
   silently lose precision if stored as `number`—you need `string` or `bigint`.
3. Knowing `undefined` vs `null` helps when handling optional React props, JSON
   payloads (JSON drops `undefined` keys, keeps `null`), and MongoDB/SQL rows.
4. Understanding that Arrays and Functions are subtypes of `object` explains why
   functions can have properties and why copying objects/arrays behaves differently
   from copying numbers or strings.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
Imagine a shipping warehouse handling different items:
- Primitives are single, sealed items:
  * `string`: a printed shipping label (`"Order #104"`)
  * `number`: weight on the scale (`2.5`)
  * `boolean`: fragile sticker (`true` / `false`)
  * `undefined`: a shelf tag with nothing placed on the shelf yet
  * `null`: an empty box intentionally marked "NONE"
  * `symbol`: a unique barcode guaranteed never to collide with any other barcode
  * `bigint`: an astronomical serial number too long for a standard calculator
- Non-primitive (`object`) is a customizable container/crate:
  * Plain object `{}`: a labeled toolbox with named compartments
  * Array `[]`: an ordered rack of numbered slots (`[0]`, `[1]`, `[2]`)
  * Function: a machine inside the warehouse that can take inputs and run work
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
const str = "Hello";                 // string
const num = 99.95;                   // number
const isLoggedIn = true;             // boolean
let notAssigned;                     // undefined
const emptyResult = null;            // null
const id = Symbol("userId");         // symbol
const hugeNumber = 9007199254740993n;// bigint

const user = { name: "Asha" };       // object (plain)
const tags = ["js", "react"];        // object (Array)
const greet = () => "hi";            // object (Function - typeof returns "function")
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple / Beginner-Friendly): Inspecting all 8 data types
function example1AllEightTypes() {
  console.log("--- Example 1: All 8 JavaScript Data Types ---");

  const userName = "Srinu"; // string
  const age = 25; // number
  const isActive = true; // boolean
  let pendingTask; // undefined
  const selectedCoupon = null; // null (explicitly no coupon)
  const secretKey = Symbol("apiKey"); // symbol
  const bigId = 9007199254740995n; // bigint

  const profile = { name: "Srinu", skills: ["JS", "Next.js"] }; // object

  console.log("1. string   :", userName, "->", typeof userName);
  console.log("2. number   :", age, "->", typeof age);
  console.log("3. boolean  :", isActive, "->", typeof isActive);
  console.log("4. undefined:", pendingTask, "->", typeof pendingTask);
  console.log("5. null     :", selectedCoupon, "->", typeof selectedCoupon, "(famous JS bug!)");
  console.log("6. symbol   :", secretKey.toString(), "->", typeof secretKey);
  console.log("7. bigint   :", bigId, "->", typeof bigId);
  console.log("8. object   :", profile, "->", typeof profile);
}

// Example 2 (Practical / Real-World Developer Example):
// Why BigInt, Symbol, Arrays, Functions, and null/undefined matter in real apps
function example2RealWorldDataTypes() {
  console.log("\n--- Example 2: Practical Data Types in Production ---");

  // 1. Precision loss with `number` vs accuracy with `bigint`
  const unsafeNum = 9007199254740992;
  const unsafeNumPlusOne = 9007199254740993; // Rounds silently in IEEE-754!
  console.log("Number precision bug (2^53 === 2^53 + 1):", unsafeNum === unsafeNumPlusOne); // true!

  const safeBig1 = 9007199254740992n;
  const safeBig2 = 9007199254740993n;
  console.log("BigInt accuracy (9007199254740992n === 9007199254740993n):", safeBig1 === safeBig2); // false!

  // 2. Symbol prevents property key collisions on shared objects (e.g., library metadata)
  const internalId = Symbol("id");
  const requestPayload = {
    id: 101, // Public ID from API
    [internalId]: "trace-xyz-999", // Hidden internal metadata; won't overwrite `id` or show in JSON
  };
  console.log("Public id:", requestPayload.id);
  console.log("Symbol key:", requestPayload[internalId]);
  console.log("JSON.stringify ignores Symbol keys:", JSON.stringify(requestPayload));

  // 3. Arrays and Functions are specialized `object`s
  const cart = ["Laptop", "Mouse"];
  function calculateTotal(items) {
    return items.length * 100;
  }
  calculateTotal.currency = "INR"; // Functions are objects, so they can hold properties!

  console.log("Is cart an Array?", Array.isArray(cart), "| typeof cart:", typeof cart);
  console.log("typeof calculateTotal:", typeof calculateTotal, "| property:", calculateTotal.currency);
}

example1AllEightTypes();
example2RealWorldDataTypes();

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================
How JavaScript executes `example2RealWorldDataTypes()`:
1. `unsafeNum` and `unsafeNumPlusOne` exceed `Number.MAX_SAFE_INTEGER` (9007199254740991).
   Because JS `number` uses 64-bit IEEE-754 floating-point format (53 bits of significand),
   both numbers round to the exact same binary representation, so `===` evaluates to `true`.
2. `safeBig1` and `safeBig2` use the `n` suffix (`bigint`), which stores arbitrary-precision
   integers without rounding, so `===` accurately returns `false`.
3. `Symbol("id")` creates a guaranteed-unique symbol value. Even if someone else calls
   `Symbol("id")`, the two symbols are NOT equal (`Symbol("id") !== Symbol("id")`).
   Using `[internalId]` as a computed property key stores metadata without colliding
   with `requestPayload.id` and is automatically skipped by `JSON.stringify()`.
4. `cart` is an Array (a specialized object), so `typeof cart` is `"object"`, while
   `Array.isArray(cart)` returns `true`.
5. `calculateTotal` is a Function (a callable object), so attaching `.currency = "INR"`
   works without error, and `typeof calculateTotal` returns `"function"`.

Expected Output (Summary):
--- Example 1: All 8 JavaScript Data Types ---
1. string   : Srinu -> string
2. number   : 25 -> number
3. boolean  : true -> boolean
4. undefined: undefined -> undefined
5. null     : null -> object (famous JS bug!)
6. symbol   : Symbol(apiKey) -> symbol
7. bigint   : 9007199254740995n -> bigint
8. object   : { name: 'Srinu', skills: [ 'JS', 'Next.js' ] } -> object

--- Example 2: Practical Data Types in Production ---
Number precision bug (2^53 === 2^53 + 1): true
BigInt accuracy (9007199254740992n === 9007199254740993n): false
Public id: 101
Symbol key: trace-xyz-999
JSON.stringify ignores Symbol keys: {"id":101}
Is cart an Array? true | typeof cart: object
typeof calculateTotal: function | property: INR
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
function demonstrateCommonMistakes() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Mixing `BigInt` and `Number` directly in arithmetic
  // Incorrect: `10n + 5` -> TypeError: Cannot mix BigInt and other types
  try {
    // @ts-ignore (runtime demonstration)
    const badSum = 10n + 5;
    console.log(badSum);
  } catch (err) {
    console.log("Mistake 1 (BigInt + Number):", err.name, "-", err.message);
  }
  // Correct: Convert explicitly so both sides match
  console.log("Mistake 1 Fixed:", 10n + BigInt(5));

  // Mistake 2: Expecting `0.1 + 0.2 === 0.3` with IEEE-754 floating-point `number`
  console.log("Mistake 2 (0.1 + 0.2 === 0.3):", 0.1 + 0.2 === 0.3); // false (0.30000000000000004)
  // Correct for money: store cents/paise as integers (`10 + 20 === 30`) or format carefully
  console.log("Mistake 2 Fixed (integer cents):", 10 + 20 === 30);

  // Mistake 3: Thinking `Array` or `Function` is a separate primitive data type
  // There are only 8 data types in JS; Array, Date, RegExp, Map, Set, and Function
  // all belong to the single `object` category!
  console.log("Mistake 3 Check (Date is object):", typeof new Date());
}
demonstrateCommonMistakes();

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- `string`: Names, IDs (UUIDs/Snowflake IDs), URLs, JSON payloads, UI text.
- `number`: Counts, prices (preferably in smallest integer unit like paise/cents), scores, timers.
- `boolean`: Feature flags, loading states (`isLoading`), permissions (`hasAccess`).
- `undefined`: Leave uninitialized or omit optional function parameters; let JS use it as default.
- `null`: Explicitly clear a value or represent "fetched, but no record exists" (e.g., `user = null`).
- `bigint`: Large integer math (> 2^53 - 1), cryptography, high-precision timestamps (nanoseconds).
- `symbol`: Library/framework internals or non-colliding metadata keys on objects.
- `object` (`{}`, `[]`, `Map`, `Set`, functions): Structured entities, lists, lookups, reusable logic.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. "How many data types are in JavaScript?"
   8 total: 7 primitives (`string`, `number`, `boolean`, `undefined`, `null`,
   `symbol`, `bigint`) and 1 non-primitive (`object`). Arrays and functions are
   subtypes of `object`, NOT separate data types.
2. "Why does `0.1 + 0.2 !== 0.3` in JavaScript?"
   Because JS `number` uses 64-bit IEEE-754 binary floating-point representation,
   and `0.1` and `0.2` cannot be represented exactly in base-2 binary (just like
   `1/3` cannot be represented finitely in base-10).
3. "What is `NaN` and what is `typeof NaN`?"
   `NaN` stands for "Not-a-Number", yet its type is `"number"`! Also `NaN === NaN`
   is `false`—it is the only JS value not equal to itself.
4. "Can you serialize `BigInt` or `Symbol` with `JSON.stringify()`?"
   `JSON.stringify` silently skips `Symbol` keys/values and `undefined` object
   properties, and THROWS a `TypeError` on `BigInt` values unless converted to string.
5. "Does `Symbol('a') === Symbol('a')` return true?"
   No, it returns `false`. Every `Symbol(...)` call creates a brand-new unique value.
   (If you need a shared global symbol, use `Symbol.for('a')`.)
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- JS is dynamically typed: values have types, variables don't.
- 7 primitives: `string`, `number`, `boolean`, `undefined`, `null`, `symbol`, `bigint`.
- 1 non-primitive: `object` (includes `{}` objects, `[]` arrays, functions, `Date`, `Map`, `Set`).
- `number` has a safe integer cap of `Number.MAX_SAFE_INTEGER` (2^53 - 1); use `bigint` for larger integers.
- Never mix `BigInt` and `Number` in `+`, `-`, `*`, `/` without explicit conversion.
*/

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
/*
Exercise 1: What happens when you run `JSON.stringify({ a: undefined, b: null, [Symbol("s")]: 1 })`?
  Hint: JSON only keeps valid JSON data types.
  Expected behavior: Returns `'{"b":null}'` — `undefined` properties and `Symbol` keys are omitted.

Exercise 2: Fix this order calculation so it avoids floating-point bugs and handles a large order ID:
  const orderId = 9007199254740999; // Lost precision!
  const total = 0.1 + 0.2;          // 0.30000000000000004!
  Hint: Use `BigInt` (or a string) for `orderId`, and compute money in integer cents before dividing by 100.
  Expected behavior: `orderId` preserves `9007199254740999n` (or `"9007199254740999"`), and `total` equals `0.3`.
*/
