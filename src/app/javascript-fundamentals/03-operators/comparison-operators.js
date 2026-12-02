// ============================================================
// A. CONCEPT NAME: Comparison Operators
// ============================================================
// Covers: >, <, >=, <=, !=, !==, lexicographical string comparisons, NaN !== NaN

// ============================================================
// B. WHAT IS IT?
// ============================================================
/*
Comparison operators compare two values and ALWAYS return a boolean (`true` or `false`).

1. Relational Operators (order/magnitude comparisons):
   - `>`   Greater than
   - `<`   Less than
   - `>=`  Greater than or equal to
   - `<=`  Less than or equal to

2. Inequality Operators:
   - `!==` Strict inequality (true if values OR types are different — NO type coercion)
   - `!=`  Loose inequality (converts types before comparing — avoid in modern JS)

3. Special Behaviors to Know:
   - Lexicographical comparison: When comparing two strings with `<` or `>`, JS
     compares them character-by-character like a dictionary, using each
     character's UTF-16 numeric code (e.g., `"A"` is 65, `"a"` is 97, `"1"` is 49).
   - `NaN` (Not-a-Number): `NaN` is never equal to anything, not even itself!
     So `NaN !== NaN` evaluates to `true`, and `NaN < 5` or `NaN > 5` are `false`.
*/

// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
/*
Every decision in software relies on comparing values:
- Form Validation (React / Next.js): Checking `password.length >= 8`,
  `age >= 18`, or `confirmPassword !== password`.
- Filtering & Sorting Data: Filtering products where `product.price <= maxPrice`
  or sorting items in a dashboard table.
- React Optimization & State Guards: Skipping unnecessary updates when
  `prevId !== nextId` inside effects or event handlers.
- Node.js Backend Authorization: Checking `user.role !== "admin"` or
  `tokenExpiresAt <= Date.now()` before granting access.
*/

// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
/*
Think of two everyday checks:
1. Airline baggage scale (`bagWeight <= 23`):
   If your bag weighs 23 kg, `23 <= 23` is `true` — you pass. At 23.5 kg, it's `false`.

2. Alphabetical filing cabinet (lexicographical string comparison):
   How does a dictionary decide whether "cat" comes before "dog"?
   It compares the first letters: `'c'` comes before `'d'`, so `"cat" < "dog"` is `true`.
   Notice that a dictionary does NOT read `"10"` as the number ten — it looks at
   the first character `'1'` vs `'2'`, so `"10" < "2"` is `true`!
*/

// ============================================================
// E. SYNTAX
// ============================================================
/*
a > b     // true if a is greater than b
a < b     // true if a is less than b
a >= b    // true if a is greater than or equal to b
a <= b    // true if a is less than or equal to b

a !== b   // true if a and b are NOT strictly equal (preferred)
a != b    // true if a and b are NOT loosely equal (coerces types — avoid)
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1: Beginner-friendly numbers, strings, inequality, and NaN
function runBasicComparisonExample() {
  console.log("--- Example 1: Basic Comparisons ---");

  // 1. Numeric comparisons
  console.log("10 > 5:", 10 > 5);     // true
  console.log("10 < 10:", 10 < 10);   // false
  console.log("10 <= 10:", 10 <= 10); // true

  // 2. Strict inequality (`!==`) vs Loose inequality (`!=`)
  console.log("'5' !== 5:", "5" !== 5); // true (different types: string vs number)
  console.log("'5' != 5:", "5" != 5);   // false (loose != converts '5' to 5!)

  // 3. Lexicographical (character-by-character) string comparisons
  console.log("'apple' < 'banana':", "apple" < "banana"); // true ('a' < 'b')
  console.log("'10' < '2':", "10" < "2");                 // true! ('1' code 49 < '2' code 50)
  console.log("'Z' < 'a':", "Z" < "a");                   // true! (uppercase 90 < lowercase 97)

  // 4. NaN behavior
  const badMath = Number("hello"); // NaN
  console.log("badMath !== badMath:", badMath !== badMath); // true! (NaN is not equal to itself)
  console.log("Number.isNaN(badMath):", Number.isNaN(badMath)); // true (correct way to check NaN)
}

// Example 2: Real-world product price filter & safe query validation
function runProductFilterExample() {
  console.log("\n--- Example 2: E-Commerce Product Filter & Validation ---");

  const products = [
    { name: "Mechanical Keyboard", price: 120, inStock: true },
    { name: "USB-C Cable", price: 15, inStock: true },
    { name: "4K Monitor", price: 400, inStock: false },
    { name: "Laptop Stand", price: 45, inStock: true },
  ];

  // Simulate user query param (could be invalid like "abc" -> NaN)
  const rawMaxBudget = "150";
  const maxBudget = Number(rawMaxBudget);

  if (Number.isNaN(maxBudget) || maxBudget <= 0) {
    console.log("Invalid budget filter provided.");
    return;
  }

  // Filter items within budget (`<=`) and available (`!== false`)
  const affordable = products.filter(
    (item) => item.price <= maxBudget && item.inStock !== false
  );

  // Sort alphabetically using localeCompare (safer than `<` for human text)
  affordable.sort((a, b) => a.name.localeCompare(b.name));

  console.log("Affordable in-stock products (<= $150):", affordable);
}

// ============================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================
/*
Let's trace Example 1 line by line:

1. `10 > 5` -> Both are numbers. 10 is greater than 5 -> `true`.
2. `10 < 10` -> 10 is not strictly less than 10 -> `false`.
3. `10 <= 10` -> 10 equals 10, so `<=` returns `true`.
4. `'5' !== 5` -> Strict inequality checks type first: string !== number -> immediately returns `true`.
5. `'5' != 5` -> Loose inequality converts `'5'` to `5`. Since `5 != 5` is false -> returns `false`.
6. `'apple' < 'banana'` -> Both are strings. Compares char 0: `'a'` (97) < `'b'` (98) -> `true`.
7. `'10' < '2'` -> Both are strings! JS does NOT convert them to numbers. Compares char 0:
   `'1'` (UTF-16 code 49) < `'2'` (UTF-16 code 50) -> `true`.
8. `'Z' < 'a'` -> Compares UTF-16 codes: `'Z'` is 90, `'a'` is 97 -> `true`.
9. `const badMath = Number("hello");` -> Fails to parse as a number, so `badMath` holds `NaN`.
10. `badMath !== badMath` -> By IEEE-754 spec, `NaN` is never equal to anything (even itself),
    so `NaN !== NaN` evaluates to `true`.
11. `Number.isNaN(badMath)` -> Explicitly checks if the value is `NaN` -> `true`.

Expected Output for Example 1:
--- Example 1: Basic Comparisons ---
10 > 5: true
10 < 10: false
10 <= 10: true
'5' !== 5: true
'5' != 5: false
'apple' < 'banana': true
'10' < '2': true
'Z' < 'a': true
badMath !== badMath: true
Number.isNaN(badMath): true
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
function runCommonMistakes() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Comparing numeric strings from inputs without converting to Number
  const minAge = "20";
  const userAge = "100";
  console.log("Incorrect ('100' >= '20'):", userAge >= minAge); // false! ('1' < '2')
  console.log("Correct (Number('100') >= Number('20')):", Number(userAge) >= Number(minAge)); // true

  // Mistake 2: Chaining comparisons like in mathematics (`1 < x < 5`)
  const x = 10;
  // JS evaluates left-to-right: `(1 < 10)` -> `true`, then `true < 5` -> `1 < 5` -> `true`!
  console.log("Incorrect (1 < 10 < 5):", 1 < x < 5); // true (BUG!)
  console.log("Correct (x > 1 && x < 5):", x > 1 && x < 5); // false

  // Mistake 3: Checking for NaN using `!==` or `===`
  const parsed = parseInt("xyz", 10); // NaN
  console.log("Incorrect (parsed === NaN):", parsed === NaN); // false!
  console.log("Correct (Number.isNaN(parsed)):", Number.isNaN(parsed)); // true

  // Mistake 4: Sorting strings with `a > b` when case differs ("apple" vs "Banana")
  const names = ["apple", "Banana", "cherry"];
  console.log("ASCII sort (Banana before apple):", [...names].sort((a, b) => (a > b ? 1 : -1)));
  console.log("Human sort (localeCompare):", [...names].sort((a, b) => a.localeCompare(b)));
}

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
/*
- Always use `!==` instead of `!=` so types are never silently coerced.
- Convert string inputs (`Number(value)`) before using `<`, `<=`, `>`, `>=`.
- Use `a.localeCompare(b)` when sorting human-readable text in UI lists so
  uppercase/lowercase and accents sort naturally.
- Always use `Number.isNaN(val)` to check for `NaN`, never `val === NaN` or `val !== NaN`.
- Never chain `<` or `>` (like `0 <= x <= 10`); always split with `&&` (`x >= 0 && x <= 10`).
*/

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
function runInterviewTraps() {
  console.log("\n--- Interview Traps ---");

  // 1. String vs Number in relational operators (`<`, `>`):
  // If ONE side is a number and the other is a string, JS converts the string to a number!
  console.log("'2' > '12' (both strings):", "2" > "12"); // true ('2' > '1')
  console.log("'2' > 12 (mixed):", "2" > 12);           // false (2 > 12)

  // 2. Chained comparisons trap (`3 > 2 > 1`):
  // `3 > 2` is `true`; `true > 1` coerces `true` to `1`, and `1 > 1` is `false`!
  console.log("3 > 2 > 1:", 3 > 2 > 1); // false!

  // 3. `null` in relational (`>=`) vs equality (`==`) comparisons (classic trap!):
  // Relational operators convert `null` to `0`, whereas `==` does NOT convert `null` to `0`.
  console.log("null > 0:", null > 0);   // false (0 > 0)
  console.log("null == 0:", null == 0); // false (special rule in ==)
  console.log("null >= 0:", null >= 0); // true! (0 >= 0)

  // 4. `undefined` in relational comparisons:
  // `undefined` converts to `NaN`, so every relational check with `undefined` is false!
  console.log("undefined > 0:", undefined > 0);   // false
  console.log("undefined <= 0:", undefined <= 0); // false

  // 5. `NaN !== NaN` is `true`, and `NaN < 5`, `NaN >= 5` are all `false`.
  console.log("NaN !== NaN:", NaN !== NaN); // true
}

// ============================================================
// K. QUICK REVISION
// ============================================================
/*
- Comparison operators always return a boolean (`true` or `false`).
- Always use `!==` (strict) over `!=` (loose) to avoid hidden type coercion.
- Two strings are compared lexicographically by UTF-16 character codes (`"10" < "2"` is `true`, `"Z" < "a"` is `true`).
- Never chain relational operators (`1 < x < 5`); combine two checks with `&&`.
- `NaN !== NaN` is `true` and `NaN === NaN` is `false`; use `Number.isNaN(x)` to detect `NaN`.
*/

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
/*
Q1. Predict the output of each line before running:
    console.log("20" > "3");
    console.log("20" > 3);
    console.log(1 < 2 < 3);
    console.log(3 > 2 > 1);
    Hint: Check whether BOTH sides are strings or one is a number, and remember left-to-right boolean coercion (`true` -> `1`).
    Expected: `false`, `true`, `true`, `false`.

Q2. A colleague wrote `if (score !== NaN) { saveScore(score); }`. Why does this bug
    let `NaN` slip through into `saveScore`, and how do you fix it?
    Hint: `NaN !== NaN` is ALWAYS `true`! Replace with `if (!Number.isNaN(score))`.
*/

// Run all sections when executed with `node comparison-operators.js`
runBasicComparisonExample();
runProductFilterExample();
runCommonMistakes();
runInterviewTraps();
