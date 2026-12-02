/*
  =============================================================================
  A. CONCEPT NAME: trim, trimStart, trimEnd, toLowerCase, toUpperCase
  =============================================================================
*/

/*
  =============================================================================
  B. WHAT IS IT?
  =============================================================================
  These five built-in string methods clean and standardize text (known as
  "input normalization"):

  Whitespace-trimming methods:
  - `str.trim()`      -> Removes whitespace from BOTH ends of a string.
  - `str.trimStart()` -> Removes whitespace ONLY from the beginning (left).
  - `str.trimEnd()`   -> Removes whitespace ONLY from the end (right).
  (Whitespace includes spaces `" "`, tabs `"\t"`, newlines `"\n"`, etc.)

  Case-conversion methods:
  - `str.toLowerCase()` -> Returns a new string with all letters lowercased.
  - `str.toUpperCase()` -> Returns a new string with all letters uppercased.

  All five return a NEW string and leave the original string untouched.
*/

/*
  =============================================================================
  C. WHY DO WE NEED IT?
  =============================================================================
  Users never type perfectly clean data! In real forms, people accidentally
  leave trailing spaces after emails (`"alex@mail.com "`), turn on Caps Lock
  (`"ALEX@MAIL.COM"`), or paste multi-line text with leading tabs.

  Real project usage:
  - Authentication / Signup: Always `.trim().toLowerCase()` emails before saving
    to a database or comparing at login, so `"User@Test.com "` matches `"user@test.com"`.
  - Search Bars: Normalize both the query and product titles with `.trim().toLowerCase()`
    for case-insensitive search filtering.
  - Validation: Checking if a comment is blank (`comment.trim() === ""`) so
    `"   "` is rejected just like `""`.
  - Formatting Codes: Uppercasing coupon codes (`"save20"` -> `"SAVE20"`) or
    currency/country codes (`"inr"` -> `"INR"`).
*/

/*
  =============================================================================
  D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
  =============================================================================
  Imagine a mailroom worker sorting handwritten envelopes:
  - `trim()` is like neatly trimming off extra blank margins around an address
    label before scanning it (while keeping the spaces INSIDE `"New York"`!).
  - `toLowerCase()` / `toUpperCase()` is like printing everything in uniform
    block letters so `"pune"`, `"Pune"`, and `"PUNE"` all land in the exact same
    sorting bin!
*/

/*
  =============================================================================
  E. SYNTAX
  =============================================================================
  const cleaned = rawText.trim();       // Removes leading & trailing whitespace
  const leftClean = rawText.trimStart(); // Alias: trimLeft() (prefer trimStart)
  const rightClean = rawText.trimEnd();  // Alias: trimRight() (prefer trimEnd)

  const lower = text.toLowerCase();
  const upper = text.toUpperCase();

  // Chaining (very common!):
  const normalizedEmail = rawEmail.trim().toLowerCase();
*/

/*
  =============================================================================
  F. EXAMPLES
  =============================================================================
*/

// Example 1: Beginner-Friendly - Trimming Edges and Changing Case
function basicTrimAndCase() {
  console.log("--- Example 1: trim(), trimStart(), trimEnd(), Case Methods ---");

  const messy = "   \tHello   World!\n  ";

  // Notice: spaces IN THE MIDDLE ("Hello   World!") are NEVER removed by trim!
  console.log("Original:", JSON.stringify(messy));
  console.log("trim():", JSON.stringify(messy.trim()));
  console.log("trimStart():", JSON.stringify(messy.trimStart()));
  console.log("trimEnd():", JSON.stringify(messy.trimEnd()));

  const greeting = "Good Morning, India";
  console.log("toLowerCase():", greeting.toLowerCase());
  console.log("toUpperCase():", greeting.toUpperCase());
  console.log("Original untouched:", greeting);
}

// Example 2: Practical Real-World Developer Example - Login Normalization & Search Filter
function realWorldFormAndSearch() {
  console.log("\n--- Example 2: Form Validation & Case-Insensitive Search ---");

  // 1. User login comparison in a Next.js / Node.js auth handler
  const storedEmail = "priya.sharma@company.com";
  const userEnteredEmail = "  Priya.Sharma@Company.COM \n";

  const normalizedInput = userEnteredEmail.trim().toLowerCase();
  const isLoginMatch = normalizedInput === storedEmail;
  console.log("Normalized email:", JSON.stringify(normalizedInput));
  console.log("Email matches stored record?", isLoginMatch);

  // 2. Rejecting whitespace-only comments/inputs
  const commentInput = "     ";
  const isBlank = commentInput.trim().length === 0;
  console.log("Is whitespace-only comment blank?", isBlank);

  // 3. Case-insensitive product search in React
  const products = ["MacBook Pro", "Mechanical Keyboard", "USB-C Hub", "Mouse Pad"];
  const searchQuery = "  mAc  ";
  const cleanQuery = searchQuery.trim().toLowerCase();

  const matches = products.filter((item) => item.toLowerCase().includes(cleanQuery));
  console.log(`Search results for ${JSON.stringify(searchQuery)}:`, matches);
}

/*
  =============================================================================
  G. STEP-BY-STEP EXECUTION
  =============================================================================
  Let's trace `realWorldFormAndSearch()`:
  1. `userEnteredEmail` is `"  Priya.Sharma@Company.COM \n"`.
  2. `.trim()` removes leading `"  "` and trailing `" \n"`, returning
     `"Priya.Sharma@Company.COM"`.
  3. `.toLowerCase()` converts all uppercase letters to lowercase, returning
     `"priya.sharma@company.com"`.
  4. `normalizedInput === storedEmail` compares two identical strings -> `true`.
  5. `commentInput.trim()` turns `"     "` into `""`, whose `.length` is `0` -> `isBlank = true`.
  6. `searchQuery.trim().toLowerCase()` becomes `"mac"`.
  7. `.filter()` checks each product lowercased (`"macbook pro".includes("mac")`)
     and returns `["MacBook Pro"]`.

  Expected Output (when running `node trim-and-case-methods.js`):
  --- Example 1: trim(), trimStart(), trimEnd(), Case Methods ---
  Original: "   \tHello   World!\n  "
  trim(): "Hello   World!"
  trimStart(): "Hello   World!\n  "
  trimEnd(): "   \tHello   World!"
  toLowerCase(): good morning, india
  toUpperCase(): GOOD MORNING, INDIA
  Original untouched: Good Morning, India

  --- Example 2: Form Validation & Case-Insensitive Search ---
  Normalized email: "priya.sharma@company.com"
  Email matches stored record? true
  Is whitespace-only comment blank? true
  Search results for "  mAc  ": [ 'MacBook Pro' ]
*/

/*
  =============================================================================
  H. COMMON MISTAKES
  =============================================================================
*/
function commonMistakesDemo() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Assuming `.trim()` removes spaces INSIDE the string
  const spacedName = "  John    Doe  ";
  console.log("Mistake 1 (trim only):", JSON.stringify(spacedName.trim())); // "John    Doe"
  // To collapse inner spaces too, combine with regex:
  console.log("Mistake 1 (fixed inner spaces):", JSON.stringify(spacedName.trim().replace(/\s+/g, " ")));

  // Mistake 2: Checking `if (!userInput)` without `.trim()` for blank forms
  const onlySpaces = "   ";
  console.log("Mistake 2 (!onlySpaces):", !onlySpaces);         // false! ("   " is TRUTHY!)
  console.log("Mistake 2 (!onlySpaces.trim()):", !onlySpaces.trim()); // true! (Correct)

  // Mistake 3: Forgetting that `.trim()` / `.toLowerCase()` do NOT mutate in place
  let coupon = "  save50 ";
  coupon.trim().toUpperCase(); // Return value ignored!
  console.log("Mistake 3 (ignored return):", JSON.stringify(coupon)); // Still "  save50 "

  // Mistake 4: Calling `.trim()` on `null` or `undefined` from an API response
  const missingField = undefined;
  try {
    missingField.trim(); // Crashes!
  } catch (err) {
    console.log("Mistake 4 Caught Error:", err.name, "-", err.message);
  }
  // Safe pattern with optional chaining + nullish coalescing:
  const safeValue = missingField?.trim() ?? "";
  console.log("Mistake 4 (safe optional chaining):", JSON.stringify(safeValue));
}

/*
  =============================================================================
  I. WHEN SHOULD I USE IT?
  =============================================================================
  - Use `.trim()` on almost EVERY text field submitted by users (emails, names,
    search bars, promo codes) before validating or storing.
  - Use `.trimStart()` / `.trimEnd()` when one side matters (for example,
    preserving indentation at the start of a code snippet while stripping trailing
    spaces with `.trimEnd()`).
  - Use `.toLowerCase()` for case-insensitive comparisons, search filtering,
    and canonicalizing emails/usernames.
  - Use `.toUpperCase()` for display codes (currencies, country codes, coupons).
*/

/*
  =============================================================================
  J. IMPORTANT INTERVIEW POINTS
  =============================================================================
  1. "Why is `"   "` truthy in JavaScript, and how do you check for empty input?"
     -> Any non-empty string (even `"   "` or `"false"`) is truthy in JS!
        Always check `str.trim().length === 0` or `!str.trim()`.
  2. "What characters does `.trim()` remove?"
     -> All Unicode whitespace characters (spaces, `\t`, `\n`, `\r`, non-breaking
        space `\u00A0`, etc.) from the start and end only — never from the middle.
  3. "What is the difference between `toLowerCase()` and `toLocaleLowerCase()`?"
     -> `toLowerCase()` uses standard Unicode case mapping. `toLocaleLowerCase("tr")`
        respects language-specific rules (famous example: Turkish `"I".toLocaleLowerCase("tr")`
        becomes dotless `"ı"`, whereas `"I".toLowerCase()` becomes `"i"`).
  4. "Are `trimLeft` and `trimRight` still used?"
     -> They exist as legacy aliases, but `trimStart()` and `trimEnd()` are the
        official modern names (matching `padStart` / `padEnd`).
*/

/*
  =============================================================================
  K. QUICK REVISION
  =============================================================================
  - `trim()`, `trimStart()`, and `trimEnd()` strip whitespace from edges, never the middle.
  - `"   "` is truthy in JS — always use `input.trim()` before checking if input is empty.
  - Chain `email.trim().toLowerCase()` when normalizing user emails or search queries.
  - Guard nullable strings with `value?.trim() ?? ""` to prevent `TypeError`.
  - Use `toLocaleLowerCase()` / `toLocaleUpperCase()` when handling locale-sensitive text.
*/

/*
  =============================================================================
  L. PRACTICE QUESTIONS
  =============================================================================
  Q1. Write a function `isValidCoupon(input, validCode)` that returns `true` if
      `input` matches `validCode` regardless of extra spaces or letter casing.
      Example: `isValidCoupon("  welcome10  ", "WELCOME10")` -> `true`.

  Q2. Write a function `cleanParagraph(text)` that trims outer whitespace AND
      collapses multiple internal spaces/newlines into a single space.
      Hint: `text.trim().replace(/\s+/g, " ")`.

  Q3. Given `const names = ["  alice ", "BOB", "  ", "Charlie"]`, write one
      pipeline that returns `["alice", "bob", "charlie"]` (trimmed, lowercased,
      and empty/whitespace-only entries removed).
*/

// =============================================================================
// RUN ALL EXAMPLES
// =============================================================================
basicTrimAndCase();
realWorldFormAndSearch();
commonMistakesDemo();
