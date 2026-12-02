// ============================================================
// A. CONCEPT NAME: Numbers, Math, Precision Trap, BigInt & Dates
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
- **Number**: All JS numbers are 64-bit IEEE-754 floating-point values (both `5` and `5.5`).
  Safe integer limit: `Number.MAX_SAFE_INTEGER` (`2^53 - 1`, ~9 quadrillion).
- **BigInt**: Arbitrary-precision integers (`9007199254740993n`) for huge IDs/crypto.
- **Math**: Built-in helper (`Math.floor`, `Math.ceil`, `Math.round`, `Math.trunc`, `Math.random`).
- **Date & Intl**: `new Date()` stores UTC milliseconds since Jan 1, 1970; `Intl` formats
  currencies and dates cleanly per locale.
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Avoid classic financial bugs (`0.1 + 0.2 === 0.30000000000000004`!) in checkout prices.
- Safely parse form/query strings (`Number("42px")` vs `parseInt("42px", 10)`).
- Format prices/dates reliably across timezones in React/Node apps.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
`0.1 + 0.2` in binary is like writing `1/3 + 1/3 + 1/3` in decimal (`0.333...`):
some simple base-10 fractions repeat endlessly in binary, creating tiny rounding dust!
For money, store **paise/cents as integers** (`10 + 20 = 30`), never floating dollars!
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
Number("42");                 // 42 (strict: "42px" -> NaN)
parseInt("42px", 10);         // 42 (always pass radix 10!)
Math.floor(4.9);              // 4 | Math.ceil(4.1) -> 5 | Math.trunc(-4.9) -> -4
new Date().toISOString();     // "2026-..." UTC ISO string (best for APIs/DBs)
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Floating-point trap + Safe rounding + Math methods
console.log("--- Example 1 ---");
console.log("0.1 + 0.2 === 0.3 ?", 0.1 + 0.2 === 0.3, "| actual:", 0.1 + 0.2);

// Fix 1: Work in integer cents, OR compare with Number.EPSILON
const centsTotal = 10 + 20; // $0.10 + $0.20 in cents
console.log("Cents fix ($):", centsTotal / 100);
console.log("Epsilon check:", Math.abs((0.1 + 0.2) - 0.3) < Number.EPSILON); // true

// `Math.floor` vs `Math.trunc` on negative numbers:
console.log("floor(-4.7):", Math.floor(-4.7), "| trunc(-4.7):", Math.trunc(-4.7)); // -5 | -4

// Example 2 (Practical): Random range + Intl formatting + ISO Dates
console.log("\n--- Example 2 ---");
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
console.log("Random 1..6:", randomInt(1, 6));

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(149999.5);
console.log("Formatted currency:", inr);

const now = new Date("2026-05-01T10:30:00Z");
console.log("ISO string:", now.toISOString(), "| Timestamp ms:", now.getTime());

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (randomInt(1, 6))
// ============================================================
1. `Math.random()` returns a float in `[0, 1)` (0 inclusive, 1 exclusive).
2. Multiply by `(6 - 1 + 1) = 6` -> range `[0, 6)`.
3. `Math.floor(...)` turns it into integer `0, 1, 2, 3, 4, or 5`.
4. Adding `+ min` (`+ 1`) shifts range to `1, 2, 3, 4, 5, or 6`.

Expected Output (random number will vary 1..6):
--- Example 1 ---
0.1 + 0.2 === 0.3 ? false | actual: 0.30000000000000004
Cents fix ($): 0.3
Epsilon check: true
floor(-4.7): -5 | trunc(-4.7): -4

--- Example 2 ---
Random 1..6: 4
Formatted currency: ₹1,49,999.50
ISO string: 2026-05-01T10:30:00.000Z | Timestamp ms: 1777631400000
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. `(1.235).toFixed(2)` returns a STRING (`"1.24"`), NOT a number!
console.log("Mistake 1 (typeof toFixed):", typeof (1.23).toFixed(2)); // "string"

// 2. `Number("")` is `0`, while `parseInt("", 10)` is `NaN`!
console.log("Mistake 2: Number('') =", Number(""), "| parseInt('', 10) =", parseInt("", 10));

// 3. Mixing `BigInt` and `Number` directly (`10n + 5`) throws `TypeError`!
try {
  console.log(10n + 5);
} catch (err) {
  console.log("Mistake 3 (BigInt + Number):", err.message);
}

// 4. `date.getMonth()` is 0-indexed (`0` = January, `11` = December)!

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Money calculations: Store integers (cents/paise), round at display with `Intl.NumberFormat`.
- Parsing: Use `Number(val)` for strict numeric input; `parseInt(str, 10)` for strings like `"24px"`.
- Dates: Always store/send UTC ISO strings (`.toISOString()`) or epoch ms (`Date.now()`).
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. Why is `0.1 + 0.2 !== 0.3`? Binary IEEE-754 floats cannot represent `0.1` or `0.2`
   exactly (compare with `Number.EPSILON` or convert to integers).
2. `Number(x)` vs `parseInt(x, 10)`: `Number("12px")` -> `NaN`, `Number("")` -> `0`;
   `parseInt("12px", 10)` -> `12`, `parseInt("")` -> `NaN`.
3. `Math.floor(-2.1)` is `-3` (down toward -Infinity); `Math.trunc(-2.1)` is `-2` (drops decimal).
4. `Number.MAX_SAFE_INTEGER` is `2^53 - 1` (`9007199254740991`); beyond that, use `BigInt` (`n` suffix).
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- Work with integer cents for money to dodge `0.1 + 0.2` precision errors.
- Always pass radix `10` to `parseInt(str, 10)`.
- `toFixed()` returns a **string**; wrap with `Number(...)` if you need a number.
- `getMonth()` is 0-based (0–11); store dates as UTC ISO strings or `Date.now()`.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Write `roundTo(num, decimals)` returning a **number** (e.g., `roundTo(1.005, 2) -> 1.01`).
    Hint: `Math.round((num + Number.EPSILON) * 10 ** decimals) / 10 ** decimals`.

Q2. Predict output: `console.log(Number(" "), parseInt("10.9px", 10), typeof 5n);`
    Hint: `Number(" ")` is `0`, `parseInt` stops at `.`, `typeof 5n` is `"bigint"`.
*/
