/*
  =============================================================================
  A. CONCEPT NAME: includes, startsWith, and endsWith
  =============================================================================
*/

/*
  =============================================================================
  B. WHAT IS IT?
  =============================================================================
  These three ES6 (2015) string methods perform clean, readable substring
  checks and return a BOOLEAN (`true` or `false`):

  - `str.includes(search, position)`   -> Is `search` found anywhere inside `str`?
  - `str.startsWith(search, position)` -> Does `str` begin with `search`?
  - `str.endsWith(search, length)`     -> Does `str` end with `search`?

  All three are CASE-SENSITIVE (`"React".includes("react")` is `false`).
*/

/*
  =============================================================================
  C. WHY DO WE NEED IT?
  =============================================================================
  Before ES6, developers had to write ugly `indexOf(...) !== -1` checks like:
  `if (email.indexOf("@") !== -1)` or `if (url.indexOf("https://") === 0)`.
  Forgetting `!== -1` was a notorious bug because index `0` is FALSY (`if (0)` is
  skipped!).

  Real project usage:
  - Routing & Auth Middleware (Next.js / Express):
    `if (req.url.startsWith("/api/admin")) { ... }`
    `if (authHeader.startsWith("Bearer ")) { ... }`
  - File Upload Validation:
    `if (!fileName.toLowerCase().endsWith(".pdf")) { ... }`
  - Search & Filtering (React):
    `items.filter(item => item.name.toLowerCase().includes(query))`
*/

/*
  =============================================================================
  D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
  =============================================================================
  Think of inspecting a parcel box labeled `"FRAGILE - HANDLE WITH CARE - IN"`:
  - `startsWith("FRAGILE")` checks only the top/front label -> `true`.
  - `endsWith("- IN")` checks only the final destination stamp -> `true`.
  - `includes("HANDLE")` scans anywhere on the label -> `true`.

  With old `indexOf`, you had to ask "Tell me the exact centimeter position of
  HANDLE, and check if it's not -1." With `includes()`, you just ask a direct
  Yes/No question!
*/

/*
  =============================================================================
  E. SYNTAX
  =============================================================================
  str.includes(searchString)
  str.includes(searchString, startPosition)   // Default: 0

  str.startsWith(searchString)
  str.startsWith(searchString, startPosition) // Default: 0

  str.endsWith(searchString)
  str.endsWith(searchString, endLength)       // Treats str as having length `endLength`
*/

/*
  =============================================================================
  F. EXAMPLES
  =============================================================================
*/

// Example 1: Beginner-Friendly - Clean Boolean Checks vs Old indexOf
function basicSearchChecks() {
  console.log("--- Example 1: includes, startsWith, endsWith ---");

  const courseTitle = "JavaScript Interview Prep";

  // Clean, self-documenting boolean checks
  console.log("includes('Interview'):", courseTitle.includes("Interview")); // true
  console.log("includes('interview'):", courseTitle.includes("interview")); // false (case-sensitive!)
  console.log("startsWith('Java'):", courseTitle.startsWith("Java"));       // true
  console.log("endsWith('Prep'):", courseTitle.endsWith("Prep"));           // true

  // Optional 2nd argument: offset / length window
  console.log("startsWith('Script', 4):", courseTitle.startsWith("Script", 4)); // true (index 4 is 'S')
  console.log("endsWith('Java', 4):", courseTitle.endsWith("Java", 4));         // true (first 4 chars are "Java")

  // Old pre-ES6 style vs modern ES6 style
  const oldWay = courseTitle.indexOf("Java") !== -1;
  const modernWay = courseTitle.includes("Java");
  console.log("Old vs Modern:", oldWay, "===", modernWay);
}

// Example 2: Practical Real-World Developer Example - Route Guard & File Upload Validator
function realWorldRouteAndUploadValidator() {
  console.log("\n--- Example 2: Route Guard & File Upload Validator ---");

  // 1. Next.js / Express style route & protocol check
  function classifyRequest(url, allowedOrigin) {
    const isSecure = url.startsWith("https://");
    const isAdminRoute = url.includes("/admin/");
    const isAllowed = url.startsWith(allowedOrigin);

    return { url, isSecure, isAdminRoute, isAllowed };
  }

  console.log(
    "Route check 1:",
    classifyRequest("https://app.dev/admin/users", "https://app.dev")
  );
  console.log(
    "Route check 2:",
    classifyRequest("http://evil.com/public", "https://app.dev")
  );

  // 2. Case-insensitive image extension validator
  function isSupportedImage(filename) {
    const lower = filename.trim().toLowerCase();
    const validExtensions = [".png", ".jpg", ".jpeg", ".webp"];
    return validExtensions.some((ext) => lower.endsWith(ext));
  }

  console.log("avatar.PNG supported?", isSupportedImage("avatar.PNG"));
  console.log("resume.pdf supported?", isSupportedImage("resume.pdf"));
}

/*
  =============================================================================
  G. STEP-BY-STEP EXECUTION
  =============================================================================
  Let's trace `isSupportedImage("avatar.PNG")`:
  1. `filename` is `"avatar.PNG"`.
  2. `filename.trim().toLowerCase()` normalizes it to `"avatar.png"`.
  3. `validExtensions.some(...)` checks each extension in order:
     - `".png"`: `"avatar.png".endsWith(".png")` -> `true`!
  4. `.some()` short-circuits immediately and returns `true`.
  5. For `"resume.pdf"`, `lower` is `"resume.pdf"`. None of `.png`, `.jpg`,
     `.jpeg`, `.webp` match the end -> returns `false`.

  Expected Output (when running `node includes-startsWith-endsWith.js`):
  --- Example 1: includes, startsWith, endsWith ---
  includes('Interview'): true
  includes('interview'): false
  startsWith('Java'): true
  endsWith('Prep'): true
  startsWith('Script', 4): true
  endsWith('Java', 4): true
  Old vs Modern: true === true

  --- Example 2: Route Guard & File Upload Validator ---
  Route check 1: {
    url: 'https://app.dev/admin/users',
    isSecure: true,
    isAdminRoute: true,
    isAllowed: true
  }
  Route check 2: {
    url: 'http://evil.com/public',
    isSecure: false,
    isAdminRoute: false,
    isAllowed: false
  }
  avatar.PNG supported? true
  resume.pdf supported? false
*/

/*
  =============================================================================
  H. COMMON MISTAKES
  =============================================================================
*/
function commonMistakesDemo() {
  console.log("\n--- Common Mistakes ---");

  const path = "/api/users";

  // Mistake 1: The classic `indexOf` falsy-zero bug
  // At index 0, `path.indexOf("/api")` returns `0`, which is FALSY in an `if`!
  if (path.indexOf("/api")) {
    console.log("Mistake 1: Will NOT run because 0 is falsy!");
  } else {
    console.log("Mistake 1: indexOf('/api') returned 0 (falsy!), causing a silent bug!");
  }
  // Fix: Use `path.startsWith("/api")` -> clean `true`!
  console.log("Mistake 1 fixed with startsWith:", path.startsWith("/api"));

  // Mistake 2: Forgetting case-sensitivity
  const file = "Report.PDF";
  console.log("Mistake 2 (forgot lowercasing):", file.endsWith(".pdf")); // false!
  console.log("Mistake 2 (lowercased first):", file.toLowerCase().endsWith(".pdf")); // true!

  // Mistake 3: Passing a RegExp to `includes()`, `startsWith()`, or `endsWith()`
  // Unlike `search()` or `match()`, these three DO NOT accept RegExp — they throw TypeError!
  try {
    "hello123".includes(/\d+/); // WRONG!
  } catch (err) {
    console.log("Mistake 3 Caught Error:", err.name, "-", err.message);
  }
  // Fix: If you need a pattern, use `/\d+/.test("hello123")`!
  console.log("Mistake 3 fixed with regex.test():", /\d+/.test("hello123"));
}

/*
  =============================================================================
  I. WHEN SHOULD I USE IT?
  =============================================================================
  - Use `includes()` whenever you only need a boolean yes/no ("does it contain X?")
    and don't care about the exact index position.
  - Use `startsWith()` for prefixes: URL protocols (`https://`), API routes (`/api/`),
    Bearer tokens (`Bearer `), or command prefixes (`/`).
  - Use `endsWith()` for suffixes: file extensions (`.json`, `.tsx`), trailing
    slashes (`/`), or domain checks (`@company.com`).
  - Use `regex.test(str)` instead if you need pattern matching (digits, wildcards).
*/

/*
  =============================================================================
  J. IMPORTANT INTERVIEW POINTS
  =============================================================================
  1. "Why is `str.includes(x)` better than `str.indexOf(x) !== -1`?"
     -> Better readability (returns a boolean directly) and avoids the classic
        falsy `0` bug when someone accidentally writes `if (str.indexOf(x))`.
  2. "What happens if you pass a RegExp to `str.includes(/abc/)`?"
     -> It throws a `TypeError`! `includes`, `startsWith`, and `endsWith` check
        specifically if the first argument is a RegExp and reject it.
  3. "What does `'hello'.includes('')` or `'hello'.startsWith('')` return?"
     -> `true`! Every string starts with, ends with, and includes the empty
        string `""`. (Watch out for this in search filters when `query === ""` —
        every item will match unless you guard against empty queries!)
  4. "How does the 2nd parameter of `endsWith(search, length)` differ from `startsWith(search, position)`?"
     -> In `startsWith(search, pos)`, `pos` is the STARTING index to check from.
        In `endsWith(search, len)`, `len` acts as the virtual END length of the string
        (as if you wrote `str.slice(0, len).endsWith(search)`).
*/

/*
  =============================================================================
  K. QUICK REVISION
  =============================================================================
  - `includes`, `startsWith`, and `endsWith` return clean booleans (`true` / `false`).
  - All three are case-sensitive — normalize with `.toLowerCase()` when needed.
  - Passing a RegExp throws a `TypeError` (use `regex.test(str)` for patterns).
  - `str.includes("")` is always `true` — handle empty search inputs explicitly.
  - Prefer `startsWith` / `includes` over `indexOf(...) !== -1` to prevent falsy `0` bugs.
*/

/*
  =============================================================================
  L. PRACTICE QUESTIONS
  =============================================================================
  Q1. Write a function `isCompanyEmail(email, domain)` that returns `true` only if
      the email (case-insensitive, trimmed) contains `"@"` and ends with
      `"@" + domain.toLowerCase()`.
      Example: `isCompanyEmail("  Raj@Acme.IO ", "acme.io")` -> `true`.

  Q2. Why might `products.filter(p => p.toLowerCase().includes(query.toLowerCase()))`
      return ALL products when `query` is `""` or `"   "`? How would you fix it?

  Q3. Given `const text = "https://example.com/docs/intro"`, use `startsWith` and
      `endsWith` (with their 2nd parameter!) to verify `"example.com"` starts at
      index 8 and `"docs"` ends at index 24.
*/

// =============================================================================
// RUN ALL EXAMPLES
// =============================================================================
basicSearchChecks();
realWorldRouteAndUploadValidator();
commonMistakesDemo();
