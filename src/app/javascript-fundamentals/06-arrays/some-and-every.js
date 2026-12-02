/*
================================================================================
A. CONCEPT NAME: Array.prototype.some() and Array.prototype.every()
================================================================================

B. WHAT IS IT?
--------------------------------------------------------------------------------
`some()` and `every()` are built-in array methods that test elements against a
condition and ALWAYS return a boolean (`true` or `false`).

Technical terms explained simply:
- Predicate: A callback function that returns `true` or `false` for each item.
- Short-circuiting: Stopping early as soon as the final true/false answer is
  already guaranteed.
- Vacuous truth: A mathematical/logical rule where an "all items match" check
  (`every`) on an EMPTY list (`[]`) automatically returns `true` because there
  is no counterexample to prove it false.

Quick mental model:
- `some()` = "Does AT LEAST ONE item pass?" (like logical OR `||`)
- `every()` = "Do ALL items pass?" (like logical AND `&&`)

C. WHY DO WE NEED IT?
--------------------------------------------------------------------------------
Without `some()` and `every()`, developers had to maintain boolean flag
variables (like `let hasError = false;`) inside `for` loops and remember to
`break` at the right moment.

Real project usage:
- React / Next.js:
  - Checking if any form field has a validation error (`errors.some(...)`) to
    disable the Submit button.
  - Checking if all required checkboxes are checked (`terms.every(...)`).
- Node.js / Backend:
  - Authorization middleware: checking if a user's roles include at least one
    permitted role (`user.roles.some(...)`).
  - Batch validation: ensuring every item in a checkout payload is valid and in
    stock (`items.every(...)`).

D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
--------------------------------------------------------------------------------
Imagine a group of 5 friends trying to enter a movie theater:
- `some()` is like asking: "Does ANYONE in this group have a VIP pass?"
  As soon as the 2nd friend shows a VIP pass, the guard says "Yes (`true`)!"
  and doesn't need to check friends 3, 4, and 5.
- `every()` is like asking: "Does EVERYONE in this group have a ticket?"
  If friend 1 has a ticket, friend 2 has a ticket, and friend 3 does NOT,
  the guard immediately says "No (`false`)!" without checking friends 4 and 5.

E. SYNTAX
--------------------------------------------------------------------------------
const hasAtLeastOneMatch = array.some((element, index, array) => {
  return condition; // true if any element returns truthy
});

const allMatch = array.every((element, index, array) => {
  return condition; // true if all elements return truthy
});
*/

// ============================================================================
// F. EXAMPLES
// ============================================================================

// Example 1: Beginner-friendly example (Short-circuiting with temperatures)
function beginnerSomeAndEveryExample() {
  console.log("--- Example 1: Beginner some() and every() ---");

  const dailyTemps = [22, 25, 39, 28, 41];

  // `some()` stops on the FIRST truthy result (39 > 35)
  let someChecks = 0;
  const hasHeatwaveDay = dailyTemps.some((temp) => {
    someChecks++;
    return temp > 35;
  });
  console.log("Any day above 35C?", hasHeatwaveDay, "| Checked:", someChecks, "of", dailyTemps.length);

  // `every()` stops on the FIRST falsy result (39 < 30 is false)
  let everyChecks = 0;
  const allMildDays = dailyTemps.every((temp) => {
    everyChecks++;
    return temp < 30;
  });
  console.log("All days below 30C?", allMildDays, "| Checked:", everyChecks, "of", dailyTemps.length);
}

// Example 2: Practical real-world developer example (Permissions, Form Validation & Empty Array Trap)
function realWorldValidationAndPermissionsExample() {
  console.log("\n--- Example 2: Permissions, Validation & Empty Array Trap ---");

  // 1. Role-based access check using `some()`
  const allowedRoles = ["admin", "moderator"];
  const currentUser = { name: "Neha", roles: ["author", "moderator"] };

  const canDeletePost = currentUser.roles.some((role) =>
    allowedRoles.includes(role)
  );
  console.log("User can delete post:", canDeletePost); // true

  // 2. Order validation using `every()`
  const cartItems = [
    { name: "Notebook", qty: 2, inStock: true },
    { name: "Pen", qty: 5, inStock: true },
  ];

  // Guard against empty cart before calling `every()`!
  const isCartReadyForCheckout =
    cartItems.length > 0 &&
    cartItems.every((item) => item.inStock && item.qty > 0);
  console.log("Cart ready for checkout:", isCartReadyForCheckout); // true

  // 3. The Empty Array Vacuous Truth Trap
  const emptyCart = [];
  console.log("emptyCart.every(inStock) WITHOUT length guard:", emptyCart.every((item) => item.inStock)); // true!
  console.log("emptyCart.some(inStock):", emptyCart.some((item) => item.inStock)); // false
}

/*
// ============================================================================
// G. STEP-BY-STEP EXECUTION (Tracing Example 1 & Empty Array Trap)
// ============================================================================
1. `dailyTemps` is `[22, 25, 39, 28, 41]`.
2. `dailyTemps.some(temp => temp > 35)`:
   - Index 0 (`22`): `22 > 35` -> `false` (`someChecks = 1`). Keeps checking.
   - Index 1 (`25`): `25 > 35` -> `false` (`someChecks = 2`). Keeps checking.
   - Index 2 (`39`): `39 > 35` -> `true` (`someChecks = 3`). SHORT-CIRCUITS and returns `true`!
     Items `28` and `41` are skipped.
3. `dailyTemps.every(temp => temp < 30)`:
   - Index 0 (`22`): `22 < 30` -> `true` (`everyChecks = 1`). Keeps checking.
   - Index 1 (`25`): `25 < 30` -> `true` (`everyChecks = 2`). Keeps checking.
   - Index 2 (`39`): `39 < 30` -> `false` (`everyChecks = 3`). SHORT-CIRCUITS and returns `false`!
     Items `28` and `41` are skipped.
4. For `emptyCart = []`:
   - `every()` loops 0 times, finds zero falsy items, and returns `true` (vacuous truth).
   - `some()` loops 0 times, finds zero truthy items, and returns `false`.

Expected Output (when running `node some-and-every.js`):
--- Example 1: Beginner some() and every() ---
Any day above 35C? true | Checked: 3 of 5
All days below 30C? false | Checked: 3 of 5

--- Example 2: Permissions, Validation & Empty Array Trap ---
User can delete post: true
Cart ready for checkout: true
emptyCart.every(inStock) WITHOUT length guard: true
emptyCart.some(inStock): false
*/

// ============================================================================
// H. COMMON MISTAKES
// ============================================================================
function commonMistakesExample() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Empty array vacuous truth bug in `every()`
  const uploadedFiles = [];
  const allScannedWrong = uploadedFiles.every((file) => file.virusFree);
  console.log("Mistake 1 (empty array every):", allScannedWrong); // true! Dangerous if submitting empty form

  // Correct approach: Check `length > 0` first when an empty list should NOT pass
  const allScannedSafe =
    uploadedFiles.length > 0 && uploadedFiles.every((file) => file.virusFree);
  console.log("Correct (with length > 0 guard):", allScannedSafe); // false

  // Mistake 2: Forgetting `return` inside curly braces `{ ... }` in arrow functions
  const ages = [21, 25, 30];
  const wrongEvery = ages.every((age) => {
    age >= 18; // Missing `return` -> returns `undefined` (falsy)!
  });
  console.log("Mistake 2 (missing return):", wrongEvery); // false!

  // Correct approach: Use implicit return or explicit `return`
  const correctEvery = ages.every((age) => age >= 18);
  console.log("Correct (explicit/implicit return):", correctEvery); // true

  // Mistake 3: Guarding against non-array input before calling `some`/`every`
  const maybeItems = null;
  try {
    maybeItems.some((x) => x > 0);
  } catch (err) {
    console.log("Error:", err.name, "-", err.message);
  }
}

/*
// ============================================================================
// I. WHEN SHOULD I USE IT?
// ============================================================================
Use `some()` when:
- You need a boolean (`true`/`false`) to know if ANY item meets a condition.
- You want a cleaner, faster replacement for `arr.filter(...).length > 0`.

Use `every()` when:
- You need a boolean (`true`/`false`) to know if ALL items meet a condition.
- You are validating lists of inputs, permissions, or statuses (remembering to
  check `arr.length > 0` if an empty array should be invalid!).

Do NOT use `some()`/`every()` when:
- You need the actual matching item -> use `find()`.
- You need to transform items -> use `map()`.

// ============================================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================================
1. Empty array behavior (VERY common interview question!):
   - `[].every(fn)` ALWAYS returns `true` (vacuous truth — nothing failed).
   - `[].some(fn)` ALWAYS returns `false` (nothing matched).
2. Short-circuiting:
   - `some()` stops on the first `true` (truthy) return.
   - `every()` stops on the first `false` (falsy) return.
3. Return value is always a strict boolean (`true` or `false`), even if your
   callback returns truthy/falsy values like `1`, `"yes"`, `0`, or `null`.
4. Sparse arrays:
   - Both `some()` and `every()` SKIP empty slots in sparse arrays (e.g., `[1, , 3]`),
     unlike `find()` which visits them as `undefined`.
5. Performance comparison:
   - `arr.some(fn)` is much faster than `arr.filter(fn).length > 0` because
     `some()` short-circuits and allocates no new array.

// ============================================================================
// K. QUICK REVISION
// ============================================================================
- `some()` returns `true` if AT LEAST ONE element passes; stops on first `true`.
- `every()` returns `true` if ALL elements pass; stops on first `false`.
- Both always return a boolean (`true` or `false`) and never mutate the array.
- Watch out for the empty-array trap: `[].every(...)` is `true`, `[].some(...)` is `false`.
- Prefer `some()` over `filter().length > 0` for existence checks.

// ============================================================================
// L. PRACTICE QUESTIONS
// ============================================================================
1. Given `const passwords = ["abc12345", "hunter2", "superSecure99"]`:
   Write a check using `every()` to verify all passwords are at least 8 characters
   long, and a check using `some()` to see if any password contains `"99"`.
   - Hint: Use `pw.length >= 8` and `pw.includes("99")`.
   - Expected behavior: `every()` returns `false` (`"hunter2"` has length 7),
     `some()` returns `true`.

2. You are writing a backend function `areAllInvoicesPaid(invoices)`. If `invoices`
   is `[]`, your business rule says it should return `false` (no invoices exist).
   Write the function cleanly avoiding the vacuous truth trap.
   - Hint: Combine `Array.isArray(invoices)`, `invoices.length > 0`, and `invoices.every(...)`.
   - Expected behavior: `areAllInvoicesPaid([])` returns `false`;
     `areAllInvoicesPaid([{ paid: true }, { paid: true }])` returns `true`.
*/

// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
function main() {
  beginnerSomeAndEveryExample();
  realWorldValidationAndPermissionsExample();
  commonMistakesExample();
}

main();
