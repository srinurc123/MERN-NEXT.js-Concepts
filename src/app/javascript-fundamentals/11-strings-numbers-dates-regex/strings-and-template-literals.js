// ============================================================
// A. CONCEPT NAME: Strings, Immutability, & Template Literals
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
Strings are **immutable** sequences of UTF-16 characters (`"hello"`, `'hello'`, `` `hello` ``).
"Immutable" means string methods NEVER modify the original string — they always
return a **new** string.

Template Literals (`` `...` ``, ES6) support `${expression}` interpolation,
multi-line strings, and **tagged templates** (functions that parse template parts).
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Cleaning user input (`trim`, `toLowerCase`), parsing CSV/URLs (`split`, `slice`),
  formatting UI text (`padStart`, `replaceAll`).
- Building dynamic SQL/HTML/URLs cleanly with template literals (and sanitizing them
  with tagged templates like `styled-components` or GraphQL `gql`).
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
A string is like ink printed on paper:
You cannot erase a letter on the original page (`str[0] = "H"` does nothing!).
Methods like `.toUpperCase()` or `.replace()` print a **brand-new sheet** with
your changes while keeping the original sheet untouched.
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
const msg = `Hello ${name}, total: ${price * qty}`;
str.trim();                         // removes outer whitespace
str.includes("sub");                // true/false
str.startsWith("pre"); str.endsWith("suf");
str.slice(start, end);              // supports negative indices!
str.replaceAll("old", "new");       // ES2021: replaces ALL matches
str.padStart(4, "0");               // "7" -> "0007"
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Immutability + Essential modern methods
console.log("--- Example 1 ---");
let raw = "  hello world  ";
const cleaned = raw.trim().replaceAll(" ", "-");
console.log("Original raw:", JSON.stringify(raw));     // unchanged!
console.log("Cleaned:", JSON.stringify(cleaned));        // "hello-world"
console.log("Last 5 chars:", cleaned.slice(-5));         // "world"
console.log("Invoice ID:", String(42).padStart(5, "0")); // "00042"

// Example 2 (Practical): URL slug builder + Tagged template for safe escaping
function toSlug(title) {
  return title.trim().toLowerCase().replaceAll(" ", "-");
}

function safeHtml(strings, ...values) {
  const escape = (v) =>
    String(v).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return strings.reduce((out, str, i) => out + str + (i < values.length ? escape(values[i]) : ""), "");
}

console.log("\n--- Example 2 ---");
console.log("Slug:", toSlug("  Learn JavaScript Fast  "));
const userInput = "<script>alert(1)</script>";
console.log("Tagged HTML:", safeHtml`<p>Hello ${userInput}</p>`);

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Tagged Template in Example 2)
// ============================================================
1. JS splits `` `<p>Hello ${userInput}</p>` `` into:
   - `strings = ["<p>Hello ", "</p>"]`
   - `values = ["<script>alert(1)</script>"]`
2. `safeHtml` escapes `<` and `>` inside `values[0]` only (leaving `<p>` safe!).
3. Produces `"<p>Hello &lt;script&gt;alert(1)&lt;/script&gt;</p>"`.

Expected Output:
--- Example 1 ---
Original raw: "  hello world  "
Cleaned: "hello-world"
Last 5 chars: world
Invoice ID: 00042

--- Example 2 ---
Slug: learn-javascript-fast
Tagged HTML: <p>Hello &lt;script&gt;alert(1)&lt;/script&gt;</p>
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Trying to mutate a character by index (`str[0] = "J"`) -> silently ignored!
const lang = "javascript";
lang[0] = "J"; // ignored (throws TypeError in strict mode)
console.log("Mistake 1 (immutability):", lang); // still "javascript"

// 2. Using `.replace("a", "b")` expecting ALL occurrences to change -> replaces ONLY the first!
console.log("Mistake 2 (replace vs replaceAll):", "a-a-a".replace("a", "x"), "|", "a-a-a".replaceAll("a", "x"));

// 3. Using `.length` on emojis -> `"🚀".length` is 2 (UTF-16 code units), use `[...str].length`!
console.log("Mistake 3 (emoji length):", "🚀".length, "| real chars:", [..."🚀"].length);

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Use `.slice()` over `.substring()` (`.slice()` cleanly supports negative indices).
- Use `.includes()`, `.startsWith()`, `.endsWith()` over `.indexOf(...) !== -1`.
- Use `.replaceAll()` (or `/g` regex) when replacing multiple occurrences.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. Strings are **primitive** & **immutable** — every string method returns a new string.
2. `str.slice(start, end)` vs `str.substring(start, end)`:
   `slice(-3)` counts from the end; `substring(-3)` treats negative numbers as `0` and swaps `start > end`.
3. Why does `"😀".length === 2`? JS uses UTF-16 encoding; emojis outside BMP take 2 code units (surrogate pair).
   `[...str].length` or `for...of` handles them accurately.
4. `str.split("")` also splits emojis incorrectly; `[...str]` splits by Unicode code point!
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- Strings are immutable (`str[0] = "X"` never works).
- Template literals `` `Hi ${name}` `` support expressions and multi-line strings.
- Prefer `.slice()`, `.includes()`, `.replaceAll()`, `.padStart()`, and `[...str]` for emojis.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Reverse `"hello"` cleanly without breaking emojis like `"hi🚀"`.
    Hint: `[...str].reverse().join("")`.

Q2. Mask a card number `"4111222233334444"` to show only the last 4 digits (`"************4444"`).
    Hint: `card.slice(-4).padStart(card.length, "*")`.
*/
