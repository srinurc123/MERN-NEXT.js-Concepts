/*
  =============================================================================
  A. CONCEPT NAME: replace and replaceAll
  =============================================================================
*/

/*
  =============================================================================
  B. WHAT IS IT?
  =============================================================================
  `str.replace(pattern, replacement)` finds the FIRST match of `pattern` (a
  string or RegExp) and returns a new string with that match replaced.
  (Unless `pattern` is a regex with the global `/g` flag, in which case it
  replaces all matches.)

  `str.replaceAll(pattern, replacement)` (introduced in ES2021) finds EVERY
  occurrence of `pattern` and replaces all of them at once.

  Both methods also accept a CALLBACK FUNCTION as `replacement`, allowing you
  to compute each replacement dynamically!
*/

/*
  =============================================================================
  C. WHY DO WE NEED IT?
  =============================================================================
  For years, one of JavaScript's biggest gotchas was that
  `"a-b-c".replace("-", "_")` returned `"a_b-c"` — ONLY replacing the first dash!
  Developers had to write regexes like `.replace(/-/g, "_")` (and manually
  escape special regex characters like `.`, `+`, `$`, `?`) or do the clunky
  `.split("-").join("_")` trick.

  `replaceAll()` solved this cleanly.

  Real project usage:
  - Replacing placeholders in email/notification templates
  - Turning spaces into hyphens for URL slugs or formatting phone numbers
  - Redacting sensitive words or escaping HTML characters (`&`, `<`, `>`)
  - Converting `snake_case` API keys into `camelCase` using a callback replacer
*/

/*
  =============================================================================
  D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
  =============================================================================
  Think of the "Find and Replace" dialog in VS Code or Google Docs:
  - `replace("old", "new")` is like clicking **"Replace"** ONCE: only the very
    first highlighted match gets updated.
  - `replaceAll("old", "new")` is like clicking **"Replace All"**: every single
    occurrence in the entire document gets updated in one shot!
*/

/*
  =============================================================================
  E. SYNTAX
  =============================================================================
  // 1. Replace FIRST match only (when pattern is a string)
  str.replace("foo", "bar")

  // 2. Replace ALL matches (ES2021+ string OR regex with /g flag)
  str.replaceAll("foo", "bar")
  str.replace(/foo/g, "bar")
  str.replaceAll(/foo/gi, "bar") // Case-insensitive replaceAll using /gi

  // 3. Callback replacer (runs once per match)
  str.replaceAll(pattern, (match, ...captures) => {
    return newText;
  });
*/

/*
  =============================================================================
  F. EXAMPLES
  =============================================================================
*/

// Example 1: Beginner-Friendly - replace() vs replaceAll()
function basicReplaceVsReplaceAll() {
  console.log("--- Example 1: replace() vs replaceAll() ---");

  const text = "I love JS. JS is fast and JS is everywhere!";

  // `replace` with a string ONLY updates the first "JS"
  const onlyFirst = text.replace("JS", "JavaScript");
  console.log("replace():", onlyFirst);

  // `replaceAll` with a string updates EVERY "JS"
  const allMatches = text.replaceAll("JS", "JavaScript");
  console.log("replaceAll():", allMatches);

  // Before ES2021, developers used a global regex `/JS/g` with `replace`
  const viaGlobalRegex = text.replace(/JS/g, "JavaScript");
  console.log("replace(/JS/g):", viaGlobalRegex);
}

// Example 2: Practical Real-World Developer Example - Template Filling & Callback Replacer
function realWorldReplacers() {
  console.log("\n--- Example 2: Template Placeholders & Callback Replacers ---");

  // Part A: Replacing user-supplied placeholders safely with replaceAll
  // Notice "." and "$" in "$PRICE$" do NOT act like special regex symbols in replaceAll!
  const emailTemplate = "Hi {{name}}, your order {{orderId}} is {{status}}. Need help, {{name}}?";
  const personalized = emailTemplate
    .replaceAll("{{name}}", "Rohan")
    .replaceAll("{{orderId}}", "#ORD-908")
    .replaceAll("{{status}}", "Shipped");
  console.log("Personalized email:", personalized);

  // Part B: Callback replacer to convert snake_case -> camelCase (common for API responses)
  function snakeToCamel(key) {
    return key.replaceAll(/_([a-z])/g, (fullMatch, letter) => {
      // `fullMatch` is e.g. "_n", `letter` (capture group 1) is "n"
      return letter.toUpperCase();
    });
  }

  console.log("snakeToCamel('user_first_name'):", snakeToCamel("user_first_name"));
  console.log("snakeToCamel('created_at_utc'):", snakeToCamel("created_at_utc"));

  // Part C: Callback replacer to mask prices or numbers dynamically
  const logLine = "Charged ₹500 to user and ₹1200 to vendor";
  const redactedLog = logLine.replaceAll(/₹\d+/g, (match) => "₹" + "*".repeat(match.length - 1));
  console.log("Redacted log:", redactedLog);
}

/*
  =============================================================================
  G. STEP-BY-STEP EXECUTION
  =============================================================================
  Let's trace `snakeToCamel("user_first_name")`:
  1. Regex `/_([a-z])/g` looks for an underscore followed by a lowercase letter,
     capturing that letter in group 1 (`([a-z])`).
  2. Match 1 is `"_f"` (`fullMatch = "_f"`, `letter = "f"`).
     The callback returns `"F"`.
  3. Match 2 is `"_n"` (`fullMatch = "_n"`, `letter = "n"`).
     The callback returns `"N"`.
  4. `replaceAll` stitches the unchanged parts and callback returns together:
     `"user" + "F" + "irst" + "N" + "ame"` -> `"userFirstName"`.

  Expected Output (when running `node replace-and-replaceAll.js`):
  --- Example 1: replace() vs replaceAll() ---
  replace(): I love JavaScript. JS is fast and JS is everywhere!
  replaceAll(): I love JavaScript. JavaScript is fast and JavaScript is everywhere!
  replace(/JS/g): I love JavaScript. JavaScript is fast and JavaScript is everywhere!

  --- Example 2: Template Placeholders & Callback Replacers ---
  Personalized email: Hi Rohan, your order #ORD-908 is Shipped. Need help, Rohan?
  snakeToCamel('user_first_name'): userFirstName
  snakeToCamel('created_at_utc'): createdAtUtc
  Redacted log: Charged ₹*** to user and ₹**** to vendor
*/

/*
  =============================================================================
  H. COMMON MISTAKES
  =============================================================================
*/
function commonMistakesDemo() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Using `.replace(str, ...)` thinking it replaces ALL occurrences
  const dateStr = "2026-12-02";
  console.log("Mistake 1 (replace):", dateStr.replace("-", "/"));       // "2026/12-02" (Bug!)
  console.log("Mistake 1 (replaceAll):", dateStr.replaceAll("-", "/")); // "2026/12/02" (Fixed!)

  // Mistake 2: Passing a non-global regex (missing `g` flag) into `replaceAll()`
  // JavaScript THROWS a TypeError if you pass `/abc/` without `/g` to `replaceAll()`!
  try {
    "abc abc".replaceAll(/abc/, "xyz"); // Missing `g` flag!
  } catch (err) {
    console.log("Mistake 2 Caught Error:", err.name, "-", err.message);
  }

  // Mistake 3: Accidental special `$` replacement patterns (like `$$`, `$&`, `$1`)
  // In the replacement string, `"$1"` or `"$$"` have special meaning!
  const priceTag = "Total: PRICE";
  console.log("Mistake 3 (escaped '$$100' -> literal '$100'):", priceTag.replace("PRICE", "$$100")); // "Total: $100"
  // Tip: When replacing with untrusted user text that might contain `$$` or `$&`,
  // pass a function `() => userText` so `$` patterns are NEVER interpreted!
  const userText = "$& costs $$50";
  console.log("Mistake 3 (safe function replacer):", priceTag.replace("PRICE", () => userText));
}

/*
  =============================================================================
  I. WHEN SHOULD I USE IT?
  =============================================================================
  - Use `.replace(pattern, rep)` when you specifically want to change ONLY the
    first occurrence (e.g., removing a single leading prefix or replacing one match).
  - Use `.replaceAll(stringPattern, rep)` when you want to replace every literal
    match without worrying about regex escaping (`.`, `?`, `+`, `*`, `$`).
  - Use `.replaceAll(/regex/gi, rep)` for case-insensitive or pattern-based
    global replacements (like normalizing `\s+` or masking digits `\d`).
  - Pass a callback `(match, ...groups) => ...` whenever the replacement depends
    on the matched text, OR when `replacement` comes from untrusted user input
    that may contain `$` symbols.
*/

/*
  =============================================================================
  J. IMPORTANT INTERVIEW POINTS
  =============================================================================
  1. "Why does `'a.b.c'.replaceAll('.', '-')` work differently from `new RegExp('.', 'g')`?"
     -> With a string argument, `replaceAll()` does an exact literal substring
        search (`.` matches only a dot). With a regex `/./g`, `.` is a wildcard
        that matches EVERY character!
  2. "What happens if you pass a regex WITHOUT the `g` flag to `replaceAll()`?"
     -> It throws a `TypeError: String.prototype.replaceAll called with a non-global RegExp argument`.
  3. "What special tokens exist in replacement strings like `str.replace(p, '...')`?"
     -> `$&` inserts the matched substring, `` $` `` inserts text before match,
        `$' ` inserts text after match, `$1, $2` insert capture groups, and `$$`
        inserts a single `$`. Returning from a callback function avoids this!
  4. "Does `replace` or `replaceAll` mutate the original string?"
     -> Never. Both return a new string.
*/

/*
  =============================================================================
  K. QUICK REVISION
  =============================================================================
  - `replace("a", "b")` replaces ONLY the first match; `replaceAll("a", "b")` replaces every match.
  - Passing a regex without `/g` to `replaceAll()` throws a `TypeError`.
  - Both accept a callback `(match, group1, ...) => newValue` for dynamic replacements.
  - String patterns in `replaceAll` are literal (no regex escaping needed for `.` or `?`).
  - Wrap untrusted replacement strings in `() => replacement` to avoid `$&` / `$$` surprises.
*/

/*
  =============================================================================
  L. PRACTICE QUESTIONS
  =============================================================================
  Q1. Write a function `censorWords(sentence, badWords)` that replaces every
      occurrence of each word in `badWords` (case-insensitively) with `"***"`.
      Example: `censorWords("This is dumb and DUMB", ["dumb"])` -> `"This is *** and ***"`.

  Q2. Why does `"price: 100".replace("100", "$100")` return `"price: $100"` AND
      `"price: 100".replace("100", "$$100")` ALSO return `"price: $100"`, while
      `"price: 100".replace("100", "$&0")` returns `"price: 1000"`?
      Hint: `$1` stays literal when there is no capture group 1, `$$` escapes to `$`,
      and `$&` inserts the matched text (`"100"`).

  Q3. Use `replaceAll` with a callback to convert `"hello world from js"` into
      Title Case (`"Hello World From Js"`).
      Hint: Match `/\b[a-z]/g` and uppercase the matched first letter of each word.
*/

// =============================================================================
// RUN ALL EXAMPLES
// =============================================================================
basicReplaceVsReplaceAll();
realWorldReplacers();
commonMistakesDemo();
