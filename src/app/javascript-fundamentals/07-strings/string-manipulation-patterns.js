/*
  =============================================================================
  A. CONCEPT NAME: Common String Manipulation Patterns
     (Capitalize Title, Mask Card/Email, URL Slugify, Parse Query Params)
  =============================================================================
*/

/*
  =============================================================================
  B. WHAT IS IT?
  =============================================================================
  In interviews and real-world React/Next.js/Node.js projects, you rarely use
  just ONE string method in isolation. Instead, you combine small methods
  (`trim`, `toLowerCase`, `slice`, `split`, `join`, `replaceAll`, `padStart`)
  into clean, reusable utility functions.

  This file covers the 4 most frequently asked string manipulation patterns:
  1. Title Case Capitalization (`"hello WORLD"` -> `"Hello World"`)
  2. Sensitive Data Masking (`"4111111111111234"` -> `"************1234"`, email masking)
  3. URL Slugification (`"Learn JS: Strings & Arrays!"` -> `"learn-js-strings-arrays"`)
  4. Query Parameter Parsing (`"?page=2&tag=js&tag=node"` -> `{ page: "2", tag: ... }`)
*/

/*
  =============================================================================
  C. WHY DO WE NEED IT?
  =============================================================================
  Every production web app needs these exact helpers:
  - Capitalizing user names, article headings, or enum labels in UI components.
  - Masking PII (Personally Identifiable Information) like credit cards, Aadhaar,
    phone numbers, and emails in billing dashboards and logs (GDPR/PCI compliance).
  - Generating SEO-friendly blog/product URLs (slugs) in Next.js dynamic routes
    like `/blog/[slug]`.
  - Reading or building filter state from URL query strings (`?sort=asc&page=2`).
*/

/*
  =============================================================================
  D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
  =============================================================================
  Think of an assembly line in a factory where raw material passes through 3-4
  simple stations:
  Raw title `"  10 Tips for React!  "`
    -> Station 1 (Clean): lowercase & trim -> `"10 tips for react!"`
    -> Station 2 (Strip symbols): keep letters/numbers/spaces -> `"10 tips for react"`
    -> Station 3 (Connect): replace spaces with `-` -> `"10-tips-for-react"`
  Each station does one simple job; chained together, they build a production-grade
  URL slug!
*/

/*
  =============================================================================
  E. SYNTAX
  =============================================================================
  // Pattern 1: Capitalize single word
  const cap = word ? word[0].toUpperCase() + word.slice(1).toLowerCase() : "";

  // Pattern 2: Mask keeping last N chars
  const masked = str.slice(-4).padStart(str.length, "*");

  // Pattern 3: Slugify pipeline
  const slug = title.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  // Pattern 4: Modern Built-in Query String Parser (also know manual split for interviews!)
  const params = Object.fromEntries(new URLSearchParams(queryString));
*/

/*
  =============================================================================
  F. EXAMPLES
  =============================================================================
*/

// Example 1: Beginner-Friendly - Capitalize Title & Mask Card / Email
function capitalizeAndMaskExamples() {
  console.log("--- Example 1: Capitalize Title & Mask Card / Email ---");

  // 1. Capitalize Title Case (handles extra spaces safely)
  function toTitleCase(sentence) {
    if (!sentence || !sentence.trim()) return "";
    return sentence
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join(" ");
  }

  console.log("Title Case 1:", toTitleCase("  jAvaScRiPt   iS   aWeSoMe  "));
  console.log("Title Case 2:", toTitleCase("   "));

  // 2. Mask Credit Card (keep only last 4 digits, group or mask cleanly)
  function maskCard(cardNumber) {
    // Strip spaces/dashes first so "4111-2222-3333-4444" works too
    const digits = cardNumber.replaceAll(/[\s-]/g, "");
    if (digits.length <= 4) return digits;
    return digits.slice(-4).padStart(digits.length, "*");
  }

  console.log("Masked Card:", maskCard("4111 2222 3333 4444"));

  // 3. Mask Email (keep first char & domain: "rahul.sharma@gmail.com" -> "r***********@gmail.com")
  function maskEmail(email) {
    const clean = email.trim();
    const atIndex = clean.indexOf("@");
    if (atIndex <= 1) return clean; // Too short or invalid
    const localPart = clean.slice(0, atIndex);
    const domainPart = clean.slice(atIndex); // includes "@"
    const maskedLocal = localPart[0] + "*".repeat(localPart.length - 1);
    return maskedLocal + domainPart;
  }

  console.log("Masked Email:", maskEmail("rahul.sharma@gmail.com"));
}

// Example 2: Practical Real-World Developer Example - URL Slugify & Query Param Parser
function slugifyAndQueryParamsExamples() {
  console.log("\n--- Example 2: URL Slugify & Query Param Parser ---");

  // 1. Production-grade URL Slugify (for Next.js /blogs/[slug])
  function slugify(title) {
    return title
      .trim()
      .toLowerCase()
      .replaceAll(/[^a-z0-9]+/g, "-") // Replace non-alphanumeric runs with single "-"
      .replaceAll(/^-+|-+$/g, "");    // Trim leading or trailing "-"
  }

  console.log("Slug 1:", slugify("  React 19 & Next.js: What's New?!  "));
  console.log("Slug 2:", slugify("---Hello   World---"));

  // 2. Manual Query String Parser (very common interview question!)
  // Handles leading "?", URL-encoded spaces/symbols, and values containing "="
  function parseQueryParams(queryString) {
    const result = {};
    const clean = queryString.startsWith("?") ? queryString.slice(1) : queryString;
    if (!clean) return result;

    for (const pair of clean.split("&")) {
      if (!pair) continue;
      const eqIndex = pair.indexOf("=");
      if (eqIndex === -1) {
        // Key with no value (e.g., "?debug")
        result[decodeURIComponent(pair)] = "";
      } else {
        const key = decodeURIComponent(pair.slice(0, eqIndex).replaceAll("+", " "));
        const val = decodeURIComponent(pair.slice(eqIndex + 1).replaceAll("+", " "));
        result[key] = val;
      }
    }
    return result;
  }

  const rawQuery = "?search=react+hooks&page=2&redirect=https%3A%2F%2Fapp.dev%2Fhome%3Fa%3D1";
  console.log("Manual Query Parse:", parseQueryParams(rawQuery));

  // 3. Built-in modern equivalent using `URLSearchParams` (use this in real projects!)
  const builtInParsed = Object.fromEntries(new URLSearchParams(rawQuery));
  console.log("Built-in URLSearchParams:", builtInParsed);
}

/*
  =============================================================================
  G. STEP-BY-STEP EXECUTION
  =============================================================================
  Let's trace `slugify("  React 19 & Next.js: What's New?!  ")`:
  1. `.trim()` removes outer spaces -> `"React 19 & Next.js: What's New?!"`.
  2. `.toLowerCase()` -> `"react 19 & next.js: what's new?!"`.
  3. `.replaceAll(/[^a-z0-9]+/g, "-")` replaces every group of non-alphanumeric
     characters (`" "`, `" & "`, `"."`, `": "`, `"'"`, `"?!"`) with a single `"-"`:
     `"react-19-next-js-what-s-new-"`.
  4. `.replaceAll(/^-+|-+$/g, "")` strips the trailing `"-"` ->
     `"react-19-next-js-what-s-new"`.

  Expected Output (when running `node string-manipulation-patterns.js`):
  --- Example 1: Capitalize Title & Mask Card / Email ---
  Title Case 1: Javascript Is Awesome
  Title Case 2: 
  Masked Card: ************4444
  Masked Email: r***********@gmail.com

  --- Example 2: URL Slugify & Query Param Parser ---
  Slug 1: react-19-next-js-what-s-new
  Slug 2: hello-world
  Manual Query Parse: {
    search: 'react hooks',
    page: '2',
    redirect: 'https://app.dev/home?a=1'
  }
  Built-in URLSearchParams: {
    search: 'react hooks',
    page: '2',
    redirect: 'https://app.dev/home?a=1'
  }
*/

/*
  =============================================================================
  H. COMMON MISTAKES
  =============================================================================
*/
function commonMistakesDemo() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Using `word[0].toUpperCase()` without checking for empty string `""`
  const emptyWord = "";
  try {
    const broken = emptyWord[0].toUpperCase() + emptyWord.slice(1);
    console.log(broken);
  } catch (err) {
    console.log("Mistake 1 Caught Error:", err.name, "-", err.message);
  }
  // Fix: Use `word ? word[0].toUpperCase() + word.slice(1) : ""` or filter empty strings!

  // Mistake 2: Slugifying with `.replaceAll(" ", "-")` only
  // Punctuation like "?", "&", ":" and double spaces "--" break URLs!
  const badSlug = "Hello, World!".toLowerCase().replaceAll(" ", "-");
  console.log("Mistake 2 (bad slug):", badSlug); // "hello,-world!" (Ugly & unsafe!)

  // Mistake 3: Splitting query params with `.split("=")` inside `parseQueryParams`
  // If value has `=` (like a base64 token `token=abc==`), `.split("=")` drops `==`!
  const pair = "token=abc==";
  const [wrongKey, wrongVal] = pair.split("=");
  console.log("Mistake 3 (split('=')):", { wrongKey, wrongVal }); // wrongVal is "abc" (broken!)
  const eq = pair.indexOf("=");
  console.log("Mistake 3 (indexOf + slice):", { key: pair.slice(0, eq), val: pair.slice(eq + 1) });

  // Mistake 4: Forgetting `decodeURIComponent` when manually parsing URLs
  console.log("Mistake 4 (forgot decode):", "hello%20world");
  console.log("Mistake 4 (decoded):", decodeURIComponent("hello%20world"));
}

/*
  =============================================================================
  I. WHEN SHOULD I USE IT?
  =============================================================================
  - Use custom string pipelines (`toTitleCase`, `maskEmail`, `slugify`) when
    formatting UI display text, protecting user privacy, or creating readable URLs.
  - In real Next.js/Node.js production apps, ALWAYS prefer built-in `new URL(url)`
    and `new URLSearchParams(query)` for parsing/building query strings instead of
    rolling your own parser (only write manual parsing in interviews when asked!).
*/

/*
  =============================================================================
  J. IMPORTANT INTERVIEW POINTS
  =============================================================================
  1. "Why does `word[0].toUpperCase()` crash on `""`, while `word.charAt(0).toUpperCase()` doesn't?"
     -> `""[0]` is `undefined` (calling `.toUpperCase()` throws `TypeError`),
        whereas `"".charAt(0)` returns `""`, and `"".toUpperCase()` safely returns `""`!
  2. "How do you handle duplicate query keys like `?tag=js&tag=react`?"
     -> `Object.fromEntries(new URLSearchParams("?tag=js&tag=react"))` overwrites
        `"js"` with `"react"`. To keep all values, use `params.getAll("tag")` or
        group into an array when a key already exists!
  3. "What edge cases should `slugify` handle?"
     -> Leading/trailing spaces or punctuation (no leading/trailing `-`),
        consecutive symbols (`"a & b"` -> `"a-b"` not `"a---b"`), and accented
        letters (using `.normalize("NFD").replaceAll(/[\u0300-\u036f]/g, "")` before slugifying).
  4. "Why prefer `URLSearchParams` over manual string splitting in production?"
     -> It automatically handles `+` as space, percent-encoding (`%20`), missing
        values, multiple `=` signs, and special keys like `__proto__` safely.
*/

/*
  =============================================================================
  K. QUICK REVISION
  =============================================================================
  - Title Case: `trim().toLowerCase().split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")`.
  - Masking: `digits.slice(-4).padStart(digits.length, "*")`.
  - Slugify: `trim().toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replaceAll(/^-+|-+$/g, "")`.
  - Query params: use `indexOf("=")` + `slice()` + `decodeURIComponent()` manually, or `URLSearchParams` in production.
  - Guard against empty strings (`""[0]` is `undefined`) and values containing `=`.
*/

/*
  =============================================================================
  L. PRACTICE QUESTIONS
  =============================================================================
  Q1. Extend `maskEmail(email)` so that if the local part is 2+ chars, it keeps
      the first AND last character before `@` (e.g., `"rahul@gmail.com"` -> `"r***l@gmail.com"`),
      and if it is 1 char (`"a@b.com"`), it outputs `"*@b.com"`.

  Q2. Write `buildQueryString(obj)` — the reverse of `parseQueryParams`! Given
      `{ search: "node js", page: 2, tag: undefined }`, skip `undefined`/`null`
      values and return `"search=node%20js&page=2"`.
      Hint: Try both `encodeURIComponent` manually and `new URLSearchParams(...)`.

  Q3. Write `camelToKebab(str)` that converts `"backgroundColorPrimary"` into
      `"background-color-primary"`.
      Hint: `str.replaceAll(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()`.
*/

// =============================================================================
// RUN ALL EXAMPLES
// =============================================================================
capitalizeAndMaskExamples();
slugifyAndQueryParamsExamples();
commonMistakesDemo();
