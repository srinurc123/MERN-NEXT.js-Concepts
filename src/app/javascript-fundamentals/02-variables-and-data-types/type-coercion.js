// ============================================================
// A. CONCEPT NAME: Implicit Type Coercion
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
Implicit Type Coercion is JavaScript AUTOMATICALLY converting a value from one
data type to another behind the scenes when an operator or condition expects a
different type.

The 3 core coercion rules in JavaScript:
1. String Coercion (`+` operator):
   If EITHER side of `+` is a string (or evaluates to a string), JavaScript
   converts the OTHER side to a string and performs STRING CONCATENATION.
2. Numeric Coercion (`-`, `*`, `/`, `%`, `**`, `<`, `>`, unary `+`):
   All arithmetic operators EXCEPT `+` always try to convert BOTH sides to numbers.
   (If a side cannot become a number, the result is `NaN`.)
3. Boolean Coercion (`if`, `while`, `!`, `&&`, `||`, `?:`):
   Conditional contexts automatically coerce any value to `true` (truthy) or
   `false` (falsy).
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
Understanding coercion is essential because you don't choose whether JavaScript
performs it—JS does it automatically whenever mixed types meet:
1. Form & API Concatenation Bugs: In React or Node.js, if `price` from an input
   is `"100"` and `tax` is `18`, `price + tax` silently becomes `"10018"` instead of `118`!
2. Loose Equality (`==`) Traps: `==` performs multi-step implicit coercion before
   comparing, causing surprises like `"" == 0` (`true`) and `[] == ![]` (`true`).
3. Logging & Template Literals: `` `Total: ${total}` `` uses implicit string
   coercion cleanly when formatting messages.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
Think of JavaScript operators like two different machines in a factory:
- The `+` machine is a "Text-First Labeler": As soon as it sees even ONE string
  on either conveyor belt (`"5" + 3`), it switches into text-gluing mode and glues
  them together as `"53"`. Only when BOTH belts carry numbers (`5 + 3`) does it add (`8`).
- The `-`, `*`, `/` machines are "Math-Only Calculators": They refuse to glue text.
  When `"10" - 2` arrives, they force `"10"` to turn into the number `10` first,
  then subtract to produce `8`. If you feed `"hello" - 2`, they output `NaN`.
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
// String coercion with +
"5" + 2;        // "52"
1 + 2 + "3";    // "33"  (evaluated left-to-right: (1 + 2) + "3")
"1" + 2 + 3;    // "123" (evaluated left-to-right: ("1" + 2) + 3)

// Numeric coercion with -, *, /
"10" - 3;       // 7
"6" * "2";      // 12
"10" / "abc";   // NaN
true + 1;       // 2 (no string present, so true -> 1)
null + 5;       // 5 (null -> 0)
undefined + 5;  // NaN (undefined -> NaN)

// Boolean coercion
if ("hello") { /* runs because "hello" coerces to true */ }
!0;             // true
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple / Beginner-Friendly): + vs -, *, / and Evaluation Order
function example1CoercionRules() {
  console.log("--- Example 1: Implicit Coercion Rules ---");

  // 1. `+` favors string concatenation if either operand is a string
  console.log('"5" + 3       ->', "5" + 3); // "53"
  console.log('3 + "5"       ->', 3 + "5"); // "35"
  console.log('1 + 2 + "3"   ->', 1 + 2 + "3"); // "33" (1+2=3, then 3+"3"="33")
  console.log('"1" + 2 + 3   ->', "1" + 2 + 3); // "123" ("1"+2="12", then "12"+3="123")

  // 2. `-`, `*`, `/` always coerce to numbers
  console.log('"10" - 4      ->', "10" - 4); // 6
  console.log('"8" * "2"     ->', "8" * "2"); // 16
  console.log('"20" / 4      ->', "20" / 4); // 5
  console.log('"20px" - 5    ->', "20px" - 5); // NaN

  // 3. Booleans, null, undefined in `+` (when NO string is involved)
  console.log("true + true   ->", true + true); // 2 (1 + 1)
  console.log("false + 10    ->", false + 10); // 10 (0 + 10)
  console.log("null + 10     ->", null + 10); // 10 (0 + 10)
  console.log("undefined + 10->", undefined + 10); // NaN
}

// Example 2 (Practical / Real-World Developer Example):
// Checkout calculation bug from string inputs + loose vs strict equality
function example2RealWorldCheckoutTrap() {
  console.log("\n--- Example 2: Checkout Bug & Equality Coercion ---");

  // Simulating values read from HTML <input> elements (always strings!)
  const unitPriceFromInput = "499";
  const quantityFromInput = "2";
  const shippingFee = 50;

  // BUGGY: `*` coerces to number (998), but `+` with a string concatenates!
  const buggySubtotal = unitPriceFromInput * quantityFromInput; // 998 (number)
  const buggyWithStringDiscount = unitPriceFromInput + shippingFee; // "49950" (string!)
  console.log("Buggy subtotal (* coerced):", buggySubtotal);
  console.log("Buggy price + shipping (+ concatenated!):", buggyWithStringDiscount);

  // FIXED: Explicitly convert inputs once at the boundary
  const unitPrice = Number(unitPriceFromInput);
  const quantity = Number(quantityFromInput);
  const cleanTotal = unitPrice * quantity + shippingFee;
  console.log("Clean numeric total:", cleanTotal);

  // Loose equality (==) coercion traps vs Strict equality (===)
  console.log('0 == ""   (loose):', 0 == ""); // true! ("" -> 0)
  console.log('0 === ""  (strict):', 0 === ""); // false
  console.log('0 == "0"  (loose):', 0 == "0"); // true! ("0" -> 0)
  console.log('false == "0" (loose):', false == "0"); // true! (both coerce to 0)
}

example1CoercionRules();
example2RealWorldCheckoutTrap();

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================
How JavaScript executes `1 + 2 + "3"` vs `"1" + 2 + 3`:
JavaScript evaluates `+` from LEFT to RIGHT (left-associative):
Case A: `1 + 2 + "3"`
1. First operation: `1 + 2`. Both operands are numbers, so JS adds them -> `3`.
2. Second operation: `3 + "3"`. One operand is a string (`"3"`), so JS coerces
   `3` to `"3"` and concatenates -> `"33"`.

Case B: `"1" + 2 + 3`
1. First operation: `"1" + 2`. Left operand is a string, so JS coerces `2` to `"2"`
   and concatenates -> `"12"`.
2. Second operation: `"12" + 3`. Left operand is a string, so JS coerces `3` to `"3"`
   and concatenates -> `"123"`.

How JavaScript executes `false == "0"`:
1. With `==`, when a boolean meets a string, JS converts BOTH toward numbers:
2. `false` -> `0`.
3. `"0"` -> `0`.
4. `0 === 0` -> `true`! (Using `===` avoids this completely and returns `false`.)

Expected Output (Summary):
--- Example 1: Implicit Coercion Rules ---
"5" + 3       -> 53
3 + "5"       -> 35
1 + 2 + "3"   -> 33
"1" + 2 + 3   -> 123
"10" - 4      -> 6
"8" * "2"     -> 16
"20" / 4      -> 5
"20px" - 5    -> NaN
true + true   -> 2
false + 10    -> 10
null + 10     -> 10
undefined + 10-> NaN

--- Example 2: Checkout Bug & Equality Coercion ---
Buggy subtotal (* coerced): 998
Buggy price + shipping (+ concatenated!): 49950
Clean numeric total: 1048
0 == ""   (loose): true
0 === ""  (strict): false
0 == "0"  (loose): true
false == "0" (loose): true
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
function demonstrateCommonMistakes() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Using `==` instead of `===`
  const userInput = ""; // Empty input field
  // Incorrect: `if (userInput == 0)` -> true! Empty string coerces to 0!
  // Correct: Always use strict equality `===` and `!==`
  console.log("Mistake 1 Fixed ('' === 0):", userInput === 0); // false

  // Mistake 2: Relying on `+` with unvalidated inputs or template strings mixed with math
  const score = "10";
  // Incorrect: `score + 5` -> "105"
  // Correct: Convert explicitly first, or use template literals for text formatting
  console.log("Mistake 2 Fixed (Number(score) + 5):", Number(score) + 5);

  // Mistake 3: Comparing objects/arrays with `+` (ToPrimitive coercion!)
  // `[1, 2] + [3, 4]` coerces both arrays via `.toString()` -> `"1,2" + "3,4"` = `"1,23,4"`!
  console.log("Mistake 3 Trap ([1, 2] + [3, 4]):", [1, 2] + [3, 4]);
  // Correct: Use `[...[1, 2], ...[3, 4]]` or `.concat()` to merge arrays
  console.log("Mistake 3 Fixed (spread):", [...[1, 2], ...[3, 4]]);
}
demonstrateCommonMistakes();

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- AVOID relying on implicit numeric or equality coercion in application logic—it
  makes code harder to read and hides bugs.
- Prefer explicit conversion (`Number()`, `String()`, `Boolean()`) at input boundaries
  and always use `===` / `!==`.
- The ONE place implicit coercion is idiomatic and great:
  1. Boolean coercion in `if (user)` / `if (!isLoading)` (knowing truthy/falsy rules).
  2. Template literals `` `Hello, ${user.name}` `` for clean string formatting.
  (Even for `== null` checks like `if (x == null)` which checks both `null` and
   `undefined`, many teams prefer writing `x === null || x === undefined` for clarity.)
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. "What does `[] + {}` vs `{} + []` evaluate to?"
   - `[] + {}`: `[]` converts to `""`, `{}` converts to `"[object Object]"` -> `"[object Object]"`.
   - `{}` at the start of a statement `{ } + []` can be parsed as an empty block `{}`
     followed by `+[]` (`0`)! Inside `console.log({} + [])`, it's an expression -> `"[object Object]"`.
2. "Why is `[] == ![]` `true` in JavaScript?"
   Step by step:
   - `![]` evaluates first: `[]` is truthy, so `![]` is `false`. Now we have `[] == false`.
   - `false` coerces to number `0` -> `[] == 0`.
   - `[]` coerces via `.toString()` to `""` -> `"" == 0`.
   - `""` coerces to number `0` -> `0 == 0` -> `true`!
3. "What happens with `"5" - "2"` vs `"5" + "2"`?"
   `"5" - "2"` is `3` (number), `"5" + "2"` is `"52"` (string).
4. "What does `Number(null)` vs `Number(undefined)` do during coercion?"
   `null` coerces to `0` (`null + 1 === 1`, `null == 0` is `false` as a special `==` rule!).
   `undefined` coerces to `NaN` (`undefined + 1` is `NaN`).
5. "Why is `null == 0` `false` even though `null` coerces to `0` in math?"
   In the ECMAScript `==` specification, `null` and `undefined` ONLY equal each other
   (`null == undefined` is `true`) and never coerce to numbers during `==` comparison!
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- `+` with ANY string operand -> string concatenation (`1 + "2" === "12"`).
- `-`, `*`, `/`, `%`, `<`, `>` -> numeric coercion (`"10" - 2 === 8`).
- Expressions evaluate left-to-right (`1 + 2 + "3" === "33"`, `"1" + 2 + 3 === "123"`).
- Always use `===` instead of `==` to avoid hidden coercion traps.
- `null` coerces to `0` in math, `undefined` coerces to `NaN`, and `null == undefined` is `true`.
*/

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
/*
Exercise 1: Predict the exact value AND type of each expression:
  "10" + 5 - 2
  true + false + "5"
  "4" * "3" + "2"
  null + "1"
  Hint: Evaluate left-to-right following operator precedence (`*` before `+`/`-`).
  Expected behavior:
  - `"10" + 5` -> `"105"`, then `"105" - 2` -> `103` (number!)
  - `true + false` -> `1`, then `1 + "5"` -> `"15"` (string)
  - `"4" * "3"` -> `12`, then `12 + "2"` -> `"122"` (string)
  - `null + "1"` -> `"null1"` (string)

Exercise 2: Why does `"5" > 10` return `false`, while `"5" > "10"` returns `true`?
  Hint: One compares numeric coercion (`5 > 10`), the other compares strings alphabetically!
  Expected behavior: `"5" > 10` coerces `"5"` to `5` (`5 > 10` -> `false`). `"5" > "10"`
  compares character codes lexicographically (`"5"` > `"1"` -> `true`)!
*/
