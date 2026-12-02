// ============================================================
// A. CONCEPT NAME: Comments in JavaScript
// ============================================================

// ============================================================
// B. WHAT IS IT?
// ============================================================
// Comments are human-readable notes written inside source code that the
// JavaScript engine completely ignores during execution.
//
// JavaScript has three common comment styles:
// 1. Single-line comment (`//`):
//    Everything after `//` on that same line is ignored.
// 2. Multi-line / Block comment (`/* ... */`):
//    Everything between `/*` and `*/` (across one or many lines) is ignored.
// 3. JSDoc comment (`/** ... */`):
//    A special multi-line comment starting with `/**`. Code editors (like VS Code)
//    and TypeScript/documentation tools read it to show autocomplete tooltips,
//    parameter types, and return descriptions!
//
// Golden Rule of Senior Engineers:
// Comment **WHY** something is done (business rules, edge cases, workarounds),
// NOT **WHAT** the syntax already says!

// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
// Code is read by humans far more often than it is written. Six months from now,
// you or a teammate will look at a tricky line and ask "Why on earth did we do
// this?" Good comments answer that question in seconds.
//
// Real project usage in React / Next.js / Node.js:
// - Explaining non-obvious workarounds (e.g., why a `setTimeout` or `useEffect`
//   cleanup is needed for a third-party library bug).
// - Documenting business rules (e.g., "Payment gateway expects amounts in
//   paise/cents, not rupees/dollars").
// - Adding JSDoc (`/** ... */`) on shared utility functions in plain JS projects
//   so every developer gets IntelliSense parameter hints without needing full TypeScript.
// - Temporarily disabling a line while debugging locally (though never leave
//   dead commented-out code in a final Pull Request!).

// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
/*
  Imagine leaving sticky notes inside a shared office kitchen:
  - Bad note (commenting WHAT):
    Sticking a label on a microwave that says "This is a microwave. Press Start
    to start." Everyone already sees that!
  - Good note (commenting WHY):
    "Do not use outlet #2 with the kettle—it trips the main breaker."
    That saves everyone from an unexpected crash!
*/

// ============================================================
// E. SYNTAX
// ============================================================
// 1. Single-line comment:
//    const taxRate = 0.18; // Inline comment after code
//
// 2. Multi-line comment:
//    /*
//       Useful for longer explanations or section dividers.
//       Note: Never put another `*/` inside a `/* ... */` block!
//    */
//
// 3. JSDoc comment (editors show this on hover!):
//    /**
//     * @param {number} price - Base price in USD
//     * @returns {number} Final price after discount
//     */
//    function applyDiscount(price) { return price * 0.9; }

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner-friendly): Single-line, Multi-line, and JSDoc in Action
function example1CommentStyles() {
  console.log("--- Example 1: Comment Styles & Proving JS Ignores Them ---");

  // Single-line comment: JS skips this line completely.
  const basePrice = 200;

  /*
    Multi-line comment:
    Useful when a quick one-liner is not enough to explain the context.
  */
  const discount = 25;

  /**
   * Calculates final checkout price.
   * @param {number} price - Original item price
   * @param {number} off - Flat discount amount
   * @returns {number} Never drops below 0
   */
  function getFinalPrice(price, off) {
    // Business rule: prevent negative invoice totals if coupon > price
    return Math.max(0, price - off);
  }

  console.log("Final price (200 - 25):", getFinalPrice(basePrice, discount));
  console.log("Final price (20 - 50):", getFinalPrice(20, 50));
}

// Example 2 (Real-world Developer Example): Commenting WHY, not WHAT
function example2CommentingWhyNotWhat() {
  console.log("\n--- Example 2: Good Comments (WHY) vs Bad Comments (WHAT) ---");

  // BAD: Comments the obvious syntax
  // Loop through items and multiply price by 100
  const cartItems = [
    { name: "Notebook", priceDollars: 12.5 },
    { name: "Pen", priceDollars: 1.99 },
  ];

  // GOOD: Explains the non-obvious WHY (floating-point + payment gateway rule)
  // Convert dollars to integer cents before summing:
  // 1. Prevents floating-point errors like 0.1 + 0.2 === 0.30000000000000004
  // 2. Stripe/Razorpay APIs require amounts in the smallest currency unit (cents/paise).
  const totalInCents = cartItems.reduce((sum, item) => {
    return sum + Math.round(item.priceDollars * 100);
  }, 0);

  console.log("Total in cents (safe for Stripe):", totalInCents);

  // GOOD: Explains a tricky edge case / workaround
  function normalizeUsername(rawName) {
    // Trim first, then lowercase: some mobile keyboards auto-append a trailing
    // space after autocomplete, which causes login mismatches if not trimmed.
    return rawName.trim().toLowerCase();
  }

  console.log('Normalized "  Ananya_Dev ": ', normalizeUsername("  Ananya_Dev "));
}

example1CommentStyles();
example2CommentingWhyNotWhat();

// ============================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================
// 1. During Parsing (before Execution), the JS Engine strips out all `//`,
//    `/* ... */`, and `/** ... */` comments completely. They take zero CPU
//    time at runtime!
// 2. `example1CommentStyles()` runs:
//    - `basePrice` is `200`, `discount` is `25`.
//    - `getFinalPrice(200, 25)` returns `175`.
//    - `getFinalPrice(20, 50)` returns `0` thanks to `Math.max(0, ...)`.
// 3. `example2CommentingWhyNotWhat()` runs:
//    - `12.5 * 100` -> `1250`, `1.99 * 100` -> `199`.
//    - Sum is `1449` cents (exact integer, no `14.490000000000002` bug).
//    - `normalizeUsername("  Ananya_Dev ")` trims spaces and lowercases -> `"ananya_dev"`.
//
// Expected Output:
// --- Example 1: Comment Styles & Proving JS Ignores Them ---
// Final price (200 - 25): 175
// Final price (20 - 50): 0
//
// --- Example 2: Good Comments (WHY) vs Bad Comments (WHAT) ---
// Total in cents (safe for Stripe): 1449
// Normalized "  Ananya_Dev ":  ananya_dev

// ============================================================
// H. COMMON MISTAKES
// ============================================================
function demonstrateCommonMistakes() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Nesting multi-line comments (`/* ... /* ... */ ... */`)
  // In JavaScript, `/*` does NOT nest! The FIRST `*/` closes the entire comment,
  // leaving the rest as invalid syntax (SyntaxError) if uncommented!
  // Incorrect (would crash with SyntaxError if active):
  // /* Outer comment /* Inner comment */ still commented? NO -> SyntaxError! */
  console.log("Mistake 1 Note: Never nest /* ... */ inside another /* ... */.");

  // Mistake 2: Stale / misleading comments (comment says one thing, code does another)
  // Incorrect:
  // Give a 10% discount to VIPs
  const discountMultiplier = 0.8; // Actually gives 20% off! Misleading comment!

  // Correct: Keep comments synced with code, or better yet, use self-explanatory names:
  const VIP_DISCOUNT_RATE = 0.2; // 20% VIP discount per Q4 pricing policy
  const price = 100 * (1 - VIP_DISCOUNT_RATE);
  console.log("Mistake 2 Fixed (clear naming + accurate WHY comment):", price, "| old:", 100 * discountMultiplier);

  // Mistake 3: Writing noisy comments that repeat the code
  // Bad:
  // Increment i by 1
  let i = 0;
  i += 1;
  console.log("Mistake 3 Note: Avoid comments that just translate syntax into English. i =", i);
}

demonstrateCommonMistakes();

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Use `//` for short inline notes, `// TODO:` reminders (with ticket IDs), or
//   brief "why" explanations above a tricky block.
// - Use `/** ... */` (JSDoc) for exported utility functions, React helper hooks,
//   and API service functions so teammates see docs on hover in VS Code.
// - Prefer clear variable/function names (`isUserEligibleForRefund`) instead of
//   writing comments to explain messy names (`check(u)`).
// - Delete commented-out dead code before committing—Git history already saves
//   old code!

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. "Do comments slow down JavaScript execution?"
//    -> No at runtime—the parser strips comments before bytecode/machine-code
//       execution (and production bundlers like Webpack/Vite/Next.js minify
//       them out of browser bundles completely). Only unminified file download
//       size would be slightly larger.
// 2. "Can you nest `/* ... */` comments in JavaScript?"
//    -> No. The first `*/` terminates the block comment, causing a `SyntaxError`
//       for whatever follows. Use `//` when commenting out a block that already
//       contains `/* ... */`.
// 3. "What is JSDoc and why do teams use it in JS projects?"
//    -> Structured `/** @param ... @returns ... */` comments that give editors
//       type checking (`// @ts-check`), hover docs, and auto-generated API docs
//       without migrating the whole project to TypeScript.
// 4. "What makes a comment 'good' vs 'bad' in code reviews?"
//    -> Good comments explain WHY (intent, constraints, edge cases, external API
//       quirks). Bad comments explain WHAT (paraphrasing obvious syntax) or lie
//       because they weren't updated.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - `//` = single-line; `/* ... */` = multi-line (cannot be nested!).
// - `/** ... */` = JSDoc for IDE IntelliSense, types, and documentation.
// - Comments are ignored by the JS engine and stripped by production bundlers.
// - Comment the WHY (business logic, workarounds), not the WHAT (syntax).
// - Clean code with clear names needs fewer comments; delete dead commented code.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. Rewrite this poorly commented snippet so the code is self-documenting and
//    the comment explains WHY instead of WHAT:
//    // Check if age is greater than or equal to 18
//    if (u.a >= 18) { allow(); }
//    Hint: Rename `u.a` to `user.age`, extract `const LEGAL_DRIVING_AGE = 18`,
//    and explain any region-specific business rule if needed.
//
// 2. Add a valid JSDoc comment (`/** ... */`) for a function
//    `formatCurrency(amount, currency = "USD")` that describes both parameters
//    and the string return value.
//    Hint: Use `@param {number} amount`, `@param {string} [currency="USD"]`,
//    and `@returns {string}`.
