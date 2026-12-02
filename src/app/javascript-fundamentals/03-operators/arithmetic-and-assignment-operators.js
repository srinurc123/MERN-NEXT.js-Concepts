// ============================================================
// A. CONCEPT NAME: Arithmetic and Assignment Operators
// ============================================================
// Covers: +, -, *, /, %, **, ++ (prefix vs postfix), --, =, +=, -=, *=, /=, %=

// ============================================================
// B. WHAT IS IT?
// ============================================================
/*
An "operator" is a special symbol in JavaScript that performs an action on one
or more values (called "operands") and produces a result.

1. Arithmetic Operators perform math calculations on numbers:
   - `+`  Addition (also concatenates strings if either side is a string!)
   - `-`  Subtraction
   - `*`  Multiplication
   - `/`  Division
   - `%`  Remainder (often called modulo — returns what is left over after division)
   - `**` Exponentiation (raises the left number to the power of the right number)
   - `++` Increment (adds 1 to a variable; works in prefix `++x` or postfix `x++` form)
   - `--` Decrement (subtracts 1 from a variable; prefix `--x` or postfix `x--`)

2. Assignment Operators store or update values in variables:
   - `=`  Basic assignment (stores right-side value into left-side variable)
   - `+=` Addition assignment (`x += 5` is shorthand for `x = x + 5`)
   - `-=` Subtraction assignment (`x -= 5` is shorthand for `x = x - 5`)
   - `*=` / `/=` / `%=` / `**=` Compound math + assignment shorthands
*/

// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
/*
Almost every real application performs calculations and updates values over time:
- E-commerce (React / Next.js): Calculating cart totals (`+=`), applying coupon
  discounts (`-=`), computing taxes (`*`), and splitting totals per item (`/`).
- UI & Pagination: Using `%` to alternate table row colors (`index % 2 === 0`),
  wrap carousel slides around (`(index + 1) % slides.length`), or check items per page.
- Node.js Backend & Networking: Calculating exponential backoff retry delays
  (`2 ** attempt * 1000` ms) when an external API temporarily fails.
- Loops & Counters: Tracking retries, scores, or pagination cursors with `++` and `+=`.
*/

// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
/*
Imagine you are a cashier with a digital tally counter and a cash drawer:
1. Compound assignment (`+=`, `-=`):
   Instead of counting all the money in the drawer from scratch every time a
   customer pays $20, you just add $20 to what is already inside (`drawer += 20`).
   When you give $5 change, you subtract from the drawer (`drawer -= 5`).

2. Remainder (`%`):
   You have 10 cookies and boxes that hold 3 cookies each.
   `10 / 3` gives 3.333... boxes, while `10 % 3` tells you `1` cookie is left over.

3. Prefix (`++x`) vs Postfix (`x++`) on a tally clicker:
   - Prefix (`++clicks`): You click the counter FIRST (it goes from 5 to 6), and
     THEN look at the screen -> you see 6.
   - Postfix (`clicks++`): You look at the screen FIRST (you see 5), and THEN
     click the counter (it becomes 6 afterward).
*/

// ============================================================
// E. SYNTAX
// ============================================================
/*
// Binary arithmetic (two operands):
const sum = a + b;
const diff = a - b;
const product = a * b;
const quotient = a / b;
const remainder = a % b;
const power = a ** b;

// Unary increment / decrement (one operand — mutates the variable, so use `let`):
++x; // Prefix: increments x by 1, returns the NEW value
x++; // Postfix: returns the OLD value, then increments x by 1
--x; // Prefix: decrements x by 1, returns the NEW value
x--; // Postfix: returns the OLD value, then decrements x by 1

// Assignment & compound assignment:
let total = 10;
total += 5;  // same as: total = total + 5  (15)
total -= 3;  // same as: total = total - 3  (12)
total *= 2;  // same as: total = total * 2  (24)
total /= 4;  // same as: total = total / 4  (6)
total %= 4;  // same as: total = total % 4  (2)
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1: Beginner-friendly arithmetic, remainder, exponentiation, and ++
function runBasicArithmeticExample() {
  console.log("--- Example 1: Basic Arithmetic & Increment ---");

  const a = 10;
  const b = 3;

  console.log("Addition (10 + 3):", a + b);           // 13
  console.log("Subtraction (10 - 3):", a - b);        // 7
  console.log("Multiplication (10 * 3):", a * b);     // 30
  console.log("Division (10 / 3):", a / b);           // 3.3333333333333335
  console.log("Remainder (10 % 3):", a % b);          // 1 (3 goes into 10 three times, 1 left)
  console.log("Exponentiation (2 ** 4):", 2 ** 4);    // 16 (2 * 2 * 2 * 2)

  // Assignment operators update an existing `let` variable
  let score = 50;
  score += 25; // score becomes 75
  score -= 10; // score becomes 65
  console.log("Updated score after += 25 and -= 10:", score); // 65

  // Prefix vs Postfix increment
  let post = 5;
  const postResult = post++; // Returns 5 FIRST, then increments `post` to 6
  console.log("Postfix: postResult =", postResult, "| post =", post); // 5 | 6

  let pre = 5;
  const preResult = ++pre;   // Increments `pre` to 6 FIRST, then returns 6
  console.log("Prefix:  preResult  =", preResult, "| pre  =", pre);  // 6 | 6
}

// Example 2: Real-world e-commerce cart + pagination + API retry backoff
function runRealWorldExample() {
  console.log("\n--- Example 2: Cart Checkout, Carousel Wrap & Retry Backoff ---");

  // 1. Shopping cart total using compound assignment
  let cartTotal = 0;
  const laptopPrice = 1200;
  const mousePrice = 40;
  const couponDiscount = 100;

  cartTotal += laptopPrice;       // Add laptop: 1200
  cartTotal += mousePrice * 2;    // Add 2 mice (multiplication runs before +=): 1280
  cartTotal -= couponDiscount;    // Apply coupon: 1180
  console.log("Final cart total ($):", cartTotal);

  // 2. Cyclic carousel index using `%` (common in React UI sliders)
  const slides = ["Hero", "Features", "Pricing"];
  let currentSlide = 2; // Currently on "Pricing" (last slide)
  const nextSlide = (currentSlide + 1) % slides.length; // (2 + 1) % 3 === 0 -> wraps to "Hero"
  console.log("Next carousel slide:", slides[nextSlide]);

  // 3. Exponential backoff delay in Node.js API retries using `**`
  const baseDelayMs = 500;
  for (let attempt = 0; attempt < 3; attempt++) {
    // Attempt 0 -> 500 * 1 = 500ms, Attempt 1 -> 500 * 2 = 1000ms, Attempt 2 -> 500 * 4 = 2000ms
    const delayMs = baseDelayMs * (2 ** attempt);
    console.log(`Retry attempt ${attempt + 1} waits ${delayMs}ms`);
  }
}

// ============================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================
/*
Let's trace the Prefix vs Postfix and Compound Assignment part of Example 1 line by line:

1. `let score = 50;`
   -> Creates variable `score` in memory with value 50.
2. `score += 25;`
   -> Reads `score` (50), adds 25 (75), and writes 75 back into `score`.
3. `score -= 10;`
   -> Reads `score` (75), subtracts 10 (65), and writes 65 back into `score`.
4. `let post = 5;`
   -> Creates `post` = 5.
5. `const postResult = post++;`
   -> Postfix `++` saves the current value of `post` (5) as the expression result,
      increments `post` to 6, and assigns the saved 5 to `postResult`.
6. `let pre = 5;`
   -> Creates `pre` = 5.
7. `const preResult = ++pre;`
   -> Prefix `++` increments `pre` to 6 FIRST, then returns the new value 6,
      which is assigned to `preResult`.

Expected Output for Example 1:
--- Example 1: Basic Arithmetic & Increment ---
Addition (10 + 3): 13
Subtraction (10 - 3): 7
Multiplication (10 * 3): 30
Division (10 / 3): 3.3333333333333335
Remainder (10 % 3): 1
Exponentiation (2 ** 4): 16
Updated score after += 25 and -= 10: 65
Postfix: postResult = 5 | post = 6
Prefix:  preResult  = 6 | pre  = 6
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
function runCommonMistakes() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: `+` with a string causes concatenation instead of addition
  // (Very common when reading values from HTML <input> or URL query params)
  const inputPrice = "100";
  const tax = 15;
  console.log("Incorrect ('100' + 15):", inputPrice + tax);         // "10015" (string!)
  console.log("Correct (Number('100') + 15):", Number(inputPrice) + tax); // 115

  // Mistake 2: Assigning `x = x++` (overwrites the increment with the old value!)
  let count = 1;
  count = count++; // Incorrect: count++ returns 1, then sets count to 2, then `=` overwrites count back to 1!
  console.log("Incorrect (count = count++):", count); // Still 1!

  let fixedCount = 1;
  fixedCount++; // Correct: just write `fixedCount++` or `fixedCount += 1`
  console.log("Correct (fixedCount++):", fixedCount); // 2

  // Mistake 3: Expecting exact decimal math with floating-point numbers
  console.log("Incorrect (0.1 + 0.2):", 0.1 + 0.2); // 0.30000000000000004
  // Fix for money: calculate in cents (integers) or round cleanly at the end
  const totalCents = 10 + 20;
  console.log("Correct (cents / 100):", totalCents / 100); // 0.3

  // Mistake 4: Using `+=` or `++` on a `const` variable
  const limit = 10;
  try {
    // @ts-ignore - intentional runtime error demo
    limit += 1;
  } catch (err) {
    console.log("Caught const reassignment error:", err.message);
  }
}

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
/*
- Use `+=` and `-=` whenever you are accumulating a total, building a string,
  or adjusting a counter (`total += price`), instead of repeating the variable name.
- Use `**` instead of `Math.pow(base, exp)` in modern ES6+ code — it is shorter
  and more readable.
- Use `%` for cyclic indices, even/odd checks (`n % 2 === 0`), and checking
  divisibility (`n % 5 === 0`).
- Use `i++` as a standalone statement (like inside a `for` loop). Avoid embedding
  `++x` or `x++` inside larger expressions (like `arr[i++] + ++i`), because it
  hurts readability and causes subtle bugs.
- Always convert form/query strings with `Number(val)` before using `+` or `+=`.
*/

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
function runInterviewTraps() {
  console.log("\n--- Interview Traps ---");

  // 1. `+` vs `-` / `*` / `/` type coercion:
  // `+` prefers string concatenation if either operand is a string.
  // `-`, `*`, `/` always convert operands to numbers.
  console.log("'5' + 3 =", "5" + 3); // "53" (string)
  console.log("'5' - 3 =", "5" - 3); // 2 (number!)
  console.log("'5' * '2' =", "5" * "2"); // 10 (number!)
  console.log("'abc' * 2 =", "abc" * 2); // NaN (Not-a-Number)

  // 2. Remainder (`%`) with negative numbers:
  // In JS, `%` is the REMAINDER operator, not mathematical modulo.
  // The result keeps the sign of the LEFT operand (the dividend).
  console.log("-7 % 3 =", -7 % 3); // -1 (not 2!)

  // 3. Division by zero does NOT throw an error in JS:
  console.log("10 / 0 =", 10 / 0);   // Infinity
  console.log("-10 / 0 =", -10 / 0); // -Infinity
  console.log("0 / 0 =", 0 / 0);     // NaN

  // 4. Unary `+` and operator precedence:
  // `**` has higher precedence than `*`, `/`, `%`, which are higher than `+`, `-`.
  console.log("2 + 3 * 2 ** 2 =", 2 + 3 * 2 ** 2); // 2 + 3 * 4 = 14
  console.log("Unary +'42' =", +"42"); // 42 (quick number conversion, though Number('42') is clearer)
}

// ============================================================
// K. QUICK REVISION
// ============================================================
/*
- `+` concatenates if either side is a string; `-`, `*`, `/`, `%`, `**` always do numeric math.
- `++x` (prefix) increments first and returns the NEW value; `x++` (postfix) returns the OLD value and increments after.
- `+=` and `-=` are shorthand for `x = x + y` and `x = x - y`; never use them on `const`.
- `%` gives the remainder and keeps the sign of the left operand (`-7 % 3 === -1`).
- Division by `0` gives `Infinity`, `-Infinity`, or `NaN` (for `0 / 0`) — never throws an exception.
*/

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
/*
Q1. What will be logged by this code?
    let x = 3;
    let y = x++ + ++x;
    console.log(x, y);
    Hint: Left-to-right evaluation! First `x++` evaluates to 3 (and `x` becomes 4),
    then `++x` increments `x` to 5 and evaluates to 5. Expected: `5 8`.

Q2. Write a small function `getPageCount(totalItems, pageSize)` that returns how
    many pages are needed, and check whether the last page is only partially filled.
    Hint: Use `Math.ceil(totalItems / pageSize)` for pages, and `totalItems % pageSize !== 0`
    to detect a partial last page.

Q3. Why does `let a = "10"; a += 5; console.log(a);` print `"105"` instead of `15`,
    while `let b = "10"; b -= 5; console.log(b);` prints `5`?
    Hint: `+=` delegates to `+` (string concatenation), whereas `-=` delegates to `-` (numeric coercion).
*/

// Run all sections when executed with `node arithmetic-and-assignment-operators.js`
runBasicArithmeticExample();
runRealWorldExample();
runCommonMistakes();
runInterviewTraps();
