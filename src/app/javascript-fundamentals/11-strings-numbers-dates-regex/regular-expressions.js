// ============================================================
// A. CONCEPT NAME: Regular Expressions (RegExp) Essentials
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
A Regular Expression (`RegExp`) is a pattern used to match, validate, search,
or replace text:
- Literal syntax: `/pattern/flags` (e.g., `/\d+/g`)
- Common flags: `g` (global — all matches), `i` (case-insensitive), `m` (multiline).
- Core methods:
  - `regex.test(str)` -> `true` / `false`
  - `str.match(regex)` -> array of matches (or `null`)
  - `str.matchAll(regex)` -> iterator with capture groups + indices (needs `g` flag)
  - `str.replace(regex, replacer)` -> new string
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Form validation (emails, phone numbers, strong passwords, zip codes).
- Log/text extraction (pulling `#hashtags`, `@mentions`, IDs from URLs).
- Cleaning messy text (`str.replace(/\s+/g, " ")` collapses multiple spaces).
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
A cookie cutter / stencil for text:
Instead of writing 20 `if` checks to verify `"starts with 3 digits, then a dash,
then 4 letters"`, a regex `/^\d{3}-[a-z]{4}$/i` checks the exact shape in one line!
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
// Tokens:
// ^  start of string      $  end of string
// \d digit [0-9]          \w word char [A-Za-z0-9_]     \s whitespace
// +  1 or more            *  0 or more                  ?  0 or 1 (or lazy)
// {n,m} between n and m   (...) capture group           (?:...) non-capturing
// [abc] character set     [^abc] negated set
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Validation (`^...$`) + Cleaning whitespace
console.log("--- Example 1 ---");
const usernameRegex = /^[a-zA-Z0-9_]{3,12}$/;
console.log("Valid 'asha_99'?", usernameRegex.test("asha_99")); // true
console.log("Valid 'hi'?", usernameRegex.test("hi"));           // false (too short)

const messy = "Hello    world\t\nJS";
console.log("Normalized spaces:", messy.replace(/\s+/g, " ")); // "Hello world JS"

// Example 2 (Practical): Extracting capture groups with `matchAll`
console.log("\n--- Example 2 ---");
const logLine = "Order #104 ($45) and Order #209 ($120)";
const orderRegex = /#(\d+)\s+\(\$(\d+)\)/g;

const orders = [...logLine.matchAll(orderRegex)].map((m) => ({
  id: Number(m[1]),
  amount: Number(m[2]),
}));
console.log("Extracted orders:", orders);

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Example 2: matchAll)
// ============================================================
1. `/#(\d+)\s+\(\$(\d+)\)/g` looks for `#` + digits (group 1), spaces, `($` + digits (group 2) + `)`.
2. `logLine.matchAll(orderRegex)` finds 2 matches without mutating `lastIndex` bugs.
3. Spread `[...]` turns the iterator into an array of match results (`m[1]` = ID, `m[2]` = amount).
4. `.map(...)` produces `[{ id: 104, amount: 45 }, { id: 209, amount: 120 }]`.

Expected Output:
--- Example 1 ---
Valid 'asha_99'? true
Valid 'hi'? false
Normalized spaces: Hello world JS

--- Example 2 ---
Extracted orders: [ { id: 104, amount: 45 }, { id: 209, amount: 120 } ]
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Using `/g` flag with `.test()` -> `lastIndex` advances and alternates true/false!!
const globalDigits = /\d+/g;
console.log("Mistake 1 call 1:", globalDigits.test("id=12")); // true  (`lastIndex` becomes 5)
console.log("Mistake 1 call 2:", globalDigits.test("id=12")); // FALSE! (starts search at index 5!)
// Fix: NEVER use `g` flag with `.test()`, or reset `regex.lastIndex = 0`.

// 2. Forgetting `^` and `$` anchors in validation!
// `/\d{4}/.test("abc12345xyz")` is TRUE because `"1234"` exists inside! Use `/^\d{4}$/`.

// 3. Using `new RegExp(userInput)` without escaping special chars (`.` `*` `+` `?`).

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Format checks (with `^` and `$`), token extraction (`matchAll`), string cleanup.
- Don't use regex for simple substring checks (`str.includes` is faster & clearer) or parsing HTML/JSON!
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. Why does `/a/g.test("a")` return `true` then `false` on the second call?
   With the `g` (or `y`) flag, `RegExp` is **stateful** and updates `regex.lastIndex`.
2. Greedy vs Lazy quantifiers: `.*` matches as MUCH as possible; `.*?` stops at the FIRST match.
3. `str.match(/.../g)` returns only full matches (no capture groups); `str.matchAll(/.../g)` returns capture groups for every match!
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- Always wrap validation regexes in `^` and `$`.
- Never put the `g` flag on a regex used with `.test()`.
- Use `matchAll` (with `g`) to extract capture groups from multiple matches.
- Use `.*?` for lazy matching instead of greedy `.*`.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Extract all `#hashtags` (letters/digits/underscore) from `"Learning #JS and #React_19 today!"`.
    Hint: `"Learning #JS and #React_19 today!".match(/#\w+/g)` -> `["#JS", "#React_19"]`.

Q2. Validate an Indian PIN code (exactly 6 digits, cannot start with 0).
    Hint: `/^[1-9]\d{5}$/`.
*/
