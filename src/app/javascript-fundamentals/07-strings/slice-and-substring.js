/*
  =============================================================================
  A. CONCEPT NAME: slice vs substring
  =============================================================================
*/

/*
  =============================================================================
  B. WHAT IS IT?
  =============================================================================
  Both `str.slice(start, end)` and `str.substring(start, end)` extract a
  portion (substring) of a string from `start` index up to (but NOT including)
  `end` index, returning a NEW string without modifying the original.

  So why do both exist, and how do they differ?
  1. Negative indices:
     - `slice(-3)` counts BACKWARDS from the end of the string (super useful!).
     - `substring(-3)` treats any negative number as `0`.
  2. When `start > end`:
     - `slice(5, 2)` returns `""` (empty string).
     - `substring(5, 2)` SWAPS the arguments automatically to `substring(2, 5)`.

  (Note: There is also a legacy `substr(start, length)` method — it is deprecated
  in modern JS specs, so never use it in new code.)
*/

/*
  =============================================================================
  C. WHY DO WE NEED IT?
  =============================================================================
  Extracting parts of strings is one of the most common tasks in software:
  - Truncating long blog titles or card descriptions (`text.slice(0, 100) + "..."`)
  - Grabbing the last 4 digits of a credit card or phone number (`card.slice(-4)`)
  - Removing a prefix like `"Bearer "` from an auth header (`header.slice(7)`)
  - Stripping a trailing slash from a URL (`url.slice(0, -1)`)

  Modern JavaScript teams almost universally prefer `.slice()` because negative
  indexing is clean, predictable, and consistent with `Array.prototype.slice()`.
*/

/*
  =============================================================================
  D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
  =============================================================================
  Imagine a loaf of sliced bread with 10 slices numbered 0 to 9.
  - `slice(2, 5)` means: "Give me slices 2, 3, and 4 (stop before 5)."
  - `slice(-3)` means: "Start 3 slices from the back of the loaf to the end."
  - `slice(5, 2)` means: "Start at 5, stop at 2 — impossible going forward, so
    you get an empty plate `""`."
  - `substring(5, 2)` is like an overly helpful waiter who says: "You meant
    between 2 and 5, right?" and swaps the numbers for you!
*/

/*
  =============================================================================
  E. SYNTAX
  =============================================================================
  // Start is inclusive, End is exclusive: [start, end)
  str.slice(startIndex)
  str.slice(startIndex, endIndex)

  str.substring(startIndex)
  str.substring(startIndex, endIndex)

  // Key difference summary:
  // "abcdef".slice(-2)        -> "ef"   (counts from end)
  // "abcdef".substring(-2)    -> "abcdef" (-2 becomes 0)
  // "abcdef".slice(4, 1)      -> ""     (start > end returns "")
  // "abcdef".substring(4, 1)  -> "bcd"  (swaps to substring(1, 4))
*/

/*
  =============================================================================
  F. EXAMPLES
  =============================================================================
*/

// Example 1: Beginner-Friendly - Comparing slice() and substring() Side-by-Side
function compareSliceAndSubstring() {
  console.log("--- Example 1: slice() vs substring() ---");

  const word = "JavaScript"; // length = 10 (indices 0..9)

  // Normal positive indices behave identically:
  console.log("word.slice(0, 4):", word.slice(0, 4));         // "Java"
  console.log("word.substring(0, 4):", word.substring(0, 4)); // "Java"

  // Omitting `end` extracts all the way to the end of the string:
  console.log("word.slice(4):", word.slice(4));               // "Script"

  // Difference 1: Negative indices
  console.log("word.slice(-6):", word.slice(-6));             // "Script" (last 6 chars)
  console.log("word.substring(-6):", word.substring(-6));     // "JavaScript" (-6 -> 0!)
  console.log("word.slice(0, -6):", word.slice(0, -6));       // "Java" (from 0 up to 6 from end)

  // Difference 2: start > end
  console.log("word.slice(4, 0):", JSON.stringify(word.slice(4, 0)));         // ""
  console.log("word.substring(4, 0):", JSON.stringify(word.substring(4, 0))); // "Java" (swapped to 0, 4)
}

// Example 2: Practical Real-World Developer Example - Auth Header, Masking & Card Preview
function realWorldSlicePatterns() {
  console.log("\n--- Example 2: Auth Token Extraction, Masking & Text Truncation ---");

  // 1. Parsing an HTTP Authorization header in Node.js / Express / Next.js API route
  const authHeader = "Bearer eyJhbGciOiJIUzI1NiJ9.payload";
  const prefix = "Bearer ";
  const token = authHeader.startsWith(prefix) ? authHeader.slice(prefix.length) : null;
  console.log("Extracted JWT token:", token);

  // 2. Masking a phone number / card using negative slice
  const phone = "9876543210";
  const maskedPhone = "******" + phone.slice(-4);
  console.log("Masked phone:", maskedPhone);

  // 3. Removing a trailing slash from a base API URL if present
  const rawUrl = "https://api.myapp.com/";
  const cleanUrl = rawUrl.endsWith("/") ? rawUrl.slice(0, -1) : rawUrl;
  console.log("Clean URL:", cleanUrl);

  // 4. Truncating a long article summary cleanly for a UI card
  function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength).trimEnd() + "...";
  }
  console.log("Preview:", truncateText("Understanding JavaScript string slicing methods", 25));
}

/*
  =============================================================================
  G. STEP-BY-STEP EXECUTION
  =============================================================================
  Let's trace `word.slice(0, -6)` and `word.substring(4, 0)` on `"JavaScript"` (length 10):
  1. `word.slice(0, -6)`:
     - `start` is `0`.
     - `end` is `-6`, which `slice` converts to `length + (-6)` = `10 - 6 = 4`.
     - Extracts indices `0, 1, 2, 3` (stops before 4) -> `"Java"`.
  2. `word.substring(4, 0)`:
     - `start` is `4`, `end` is `0`.
     - Since `start > end`, `substring` swaps them to `(0, 4)`.
     - Extracts indices `0, 1, 2, 3` -> `"Java"`.
  3. `rawUrl.slice(0, -1)` on `"https://api.myapp.com/"` (length 22):
     - `end = -1` becomes `22 - 1 = 21`, dropping only the final `"/"` character.

  Expected Output (when running `node slice-and-substring.js`):
  --- Example 1: slice() vs substring() ---
  word.slice(0, 4): Java
  word.substring(0, 4): Java
  word.slice(4): Script
  word.slice(-6): Script
  word.substring(-6): JavaScript
  word.slice(0, -6): Java
  word.slice(4, 0): ""
  word.substring(4, 0): "Java"

  --- Example 2: Auth Token Extraction, Masking & Text Truncation ---
  Extracted JWT token: eyJhbGciOiJIUzI1NiJ9.payload
  Masked phone: ******3210
  Clean URL: https://api.myapp.com
  Preview: Understanding JavaScript...
*/

/*
  =============================================================================
  H. COMMON MISTAKES
  =============================================================================
*/
function commonMistakesDemo() {
  console.log("\n--- Common Mistakes ---");

  const code = "REACT-2026";

  // Mistake 1: Using negative index with `.substring()` expecting last N chars
  console.log("Mistake 1 (substring(-4)):", code.substring(-4)); // "REACT-2026" (NOT "2026"!)
  console.log("Mistake 1 (slice(-4)):", code.slice(-4));         // "2026" (Correct!)

  // Mistake 2: Thinking the `end` index is INCLUSIVE
  // "ABCDE".slice(0, 3) gives 3 characters (indices 0, 1, 2), NOT 4!
  console.log("Mistake 2 ('ABCDE'.slice(0, 3)):", "ABCDE".slice(0, 3)); // "ABC"

  // Mistake 3: Using deprecated `.substr(start, length)`
  // Many older tutorials use `.substr(2, 4)` where 2nd arg is LENGTH, not endIndex!
  // Avoid `.substr()` because it is marked legacy/deprecated in the ECMAScript spec.
  console.log("Mistake 3 (prefer slice(2, 6) over deprecated substr(2, 4)):", code.slice(2, 6));

  // Mistake 4: Passing `NaN` or non-numeric strings (converted to 0)
  console.log("Mistake 4 (slice(0, NaN)):", JSON.stringify(code.slice(0, NaN))); // "" (NaN -> 0)
}

/*
  =============================================================================
  I. WHEN SHOULD I USE IT?
  =============================================================================
  - Default to `.slice()` in 99% of modern JavaScript code:
    - Extracting prefixes (`str.slice(0, 5)`), suffixes (`str.slice(-4)`), or
      trimming ends (`str.slice(1, -1)`).
  - Use `.substring()` only when you intentionally want `start > end` to swap
    automatically (for example, highlighting text selected backwards by a user
    where `selectionEnd < selectionStart`), though clamping/sorting indices
    explicitly is even clearer.
  - Never use `.substr()` in new code.
*/

/*
  =============================================================================
  J. IMPORTANT INTERVIEW POINTS
  =============================================================================
  1. "Compare `slice`, `substring`, and `substr`."
     -> `slice(start, end)`: supports negative indices; if `start > end`, returns `""`.
     -> `substring(start, end)`: treats negative/`NaN` as `0`; if `start > end`, swaps args.
     -> `substr(start, length)`: 2nd arg is length (not end index); legacy/deprecated.
  2. "Why is `slice(start, end)` half-open `[start, end)` (end-exclusive)?"
     -> Because `str.slice(0, n)` has length `n`, and `str.slice(0, i) + str.slice(i)`
        cleanly splits a string at index `i` without duplicating or skipping `str[i]`!
  3. "What happens if `end` is larger than `str.length`?"
     -> Both `slice` and `substring` safely clamp to `str.length` without errors.
  4. "Does `slice` mutate the original string?"
     -> Never. Strings are immutable; `slice` always returns a new string.
*/

/*
  =============================================================================
  K. QUICK REVISION
  =============================================================================
  - Both `slice(start, end)` and `substring(start, end)` include `start` and exclude `end`.
  - `slice()` supports negative indices (counting from the end); `substring()` turns negatives into `0`.
  - If `start > end`: `slice()` returns `""`, while `substring()` swaps `start` and `end`.
  - Prefer `slice()` everywhere in modern JS; avoid deprecated `substr()`.
*/

/*
  =============================================================================
  L. PRACTICE QUESTIONS
  =============================================================================
  Q1. Write a function `removeFirstAndLast(str)` using a single `.slice()` call.
      Example: `removeFirstAndLast("[hello]")` -> `"hello"`.
      Hint: What happens with `str.slice(1, -1)`? Also handle strings shorter than 2!

  Q2. Without running it, predict the outputs of:
      `"Frontend".slice(-3, -1)`
      `"Frontend".substring(5, 2)`
      Expected: `"en"` and `"ont"`.

  Q3. Given `const key = "sk_live_9988776655"`, write an expression using `.slice()`
      to mask everything except `"sk_live_"` and the last 4 characters:
      `"sk_live_******6655"`.
*/

// =============================================================================
// RUN ALL EXAMPLES
// =============================================================================
compareSliceAndSubstring();
realWorldSlicePatterns();
commonMistakesDemo();
