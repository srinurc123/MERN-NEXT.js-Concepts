// ============================================================
// A. CONCEPT NAME: Logical (&&, ||, !) and Ternary (? :) Operators
// ============================================================
// Covers: &&, ||, !, short-circuit evaluation, returning operand values, ternary ? :, React conditional rendering

// ============================================================
// B. WHAT IS IT?
// ============================================================
/*
1. Truthy & Falsy:
   In JavaScript, any value placed in a boolean position is treated as either
   falsy or truthy.
   The ONLY 8 falsy values in JS are:
   `false`, `0`, `-0`, `0n` (BigInt zero), `""` (empty string), `null`, `undefined`, `NaN`.
   EVERYTHING else is truthy (including `"0"`, `"false"`, `[]`, `{}`).

2. Logical Operators (`!`, `&&`, `||`):
   - `!`  (Logical NOT): Flips truthy -> `false`, falsy -> `true`. Always returns a boolean.
   - `&&` (Logical AND): Evaluates left-to-right. Stops at and returns the FIRST
     falsy operand; if all are truthy, returns the LAST operand.
   - `||` (Logical OR): Evaluates left-to-right. Stops at and returns the FIRST
     truthy operand; if all are falsy, returns the LAST operand.

   CRITICAL RULE: `&&` and `||` do NOT always return `true` or `false` — they
   return the actual value of whichever operand decided the result!

   Short-Circuit Evaluation:
   If the left operand already determines the result (`false && ...` or `true || ...`),
   JavaScript NEVER evaluates the right operand.

3. Ternary Operator (`condition ? exprIfTrue : exprIfFalse`):
   The only operator in JS with 3 operands. It is an inline expression (meaning it
   produces a value), unlike an `if/else` statement.
*/

// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
/*
- React Conditional Rendering:
  Inside React JSX, you cannot write `if/else` statements directly. Developers use:
  - Ternary (`isLoggedIn ? <Dashboard /> : <Login />`) for either/or UI.
  - Logical AND (`isAdmin && <DeleteButton />`) to show/hide a piece of UI.
- Node.js / Config Defaults:
  `const port = process.env.PORT || 3000;` sets a fallback value cleanly.
- Safe Guarding (Short-Circuiting):
  `user && user.profile` avoids crashing when `user` is `null` (modern JS also has `user?.profile`).
*/

// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
/*
- `&&` (Two-step security check):
  "Show badge AND scan fingerprint." If you don't even have a badge (falsy),
  the guard stops right there and doesn't bother scanning your fingerprint (short-circuit!).
- `||` (Backup plan):
  "Use Wi-Fi OR mobile data." If Wi-Fi works (truthy), use it and ignore mobile data.
  If Wi-Fi is down (falsy), fall back to mobile data.
- `? :` (Fork in the road):
  "Is it raining ? take umbrella : wear sunglasses." You pick one outcome and move on.
*/

// ============================================================
// E. SYNTAX
// ============================================================
/*
!value          // Boolean negation (!!value converts any value to strict boolean)
a && b          // Returns `a` if `a` is falsy, otherwise evaluates and returns `b`
a || b          // Returns `a` if `a` is truthy, otherwise evaluates and returns `b`

condition ? valueIfTrue : valueIfFalse   // Ternary expression
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1: Beginner-friendly operand return values, short-circuiting, and ternary
function runBasicLogicalAndTernaryExample() {
  console.log("--- Example 1: Logical & Ternary Basics ---");

  // 1. `!` and `!!` (double NOT to coerce to boolean)
  console.log("!'hello':", !"hello");     // false
  console.log("!!'hello':", !!"hello");   // true
  console.log("!!0:", !!0);               // false

  // 2. `&&` and `||` return the actual operand value, NOT always true/false!
  console.log("'User' && 42:", "User" && 42);     // 42 (left is truthy -> returns right)
  console.log("0 && 'Done':", 0 && "Done");       // 0  (left is falsy -> returns left)
  console.log("'' || 'Guest':", "" || "Guest");   // "Guest" (left is falsy -> returns right)
  console.log("'Admin' || 'Guest':", "Admin" || "Guest"); // "Admin" (left is truthy -> returns left)

  // 3. Short-circuit evaluation proof (right function only runs when needed)
  function expensiveCheck() {
    console.log("  [expensiveCheck() ran!]");
    return true;
  }

  console.log("Short-circuit false && fn():", false && expensiveCheck()); // fn() skipped!
  console.log("Short-circuit true || fn():", true || expensiveCheck());   // fn() skipped!
  console.log("No short-circuit true && fn():", true && expensiveCheck()); // fn() runs!

  // 4. Ternary operator returns a value directly into a variable
  const age = 20;
  const ticketType = age >= 18 ? "Adult" : "Child";
  console.log("Ticket type:", ticketType); // "Adult"
}

// Example 2: Simulating React conditional rendering & Node config fallbacks
// (Written in pure JS without JSX so Node runs this file directly!)
function runReactAndNodeExample() {
  console.log("\n--- Example 2: React-Style Conditional Rendering & Node Config ---");

  // Simulating a React component function:
  // In JSX you would write:
  //   {isLoading ? <Spinner /> : <UserList />}
  //   {isAdmin && <DeleteButton />}
  function renderUserPanel({ isLoading, isAdmin, username, notifications }) {
    const displayName = username || "Anonymous User"; // Fallback if username is "" or null
    const statusView = isLoading ? "<Spinner />" : `<Welcome name="${displayName}" />`;
    const adminAction = isAdmin && "<DeleteButton />"; // Returns false if not admin (React ignores false)

    // Classic React trap fix: use `notifications.length > 0` instead of `notifications.length`!
    const badge = notifications.length > 0 ? `(${notifications.length} unread)` : null;

    return { statusView, adminAction, badge };
  }

  console.log(
    "Admin loaded state:",
    renderUserPanel({ isLoading: false, isAdmin: true, username: "Maya", notifications: ["msg1"] })
  );
  console.log(
    "Guest loading state:",
    renderUserPanel({ isLoading: true, isAdmin: false, username: "", notifications: [] })
  );
}

// ============================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================
/*
Let's trace Example 1 line by line:

1. `!"hello"` -> `"hello"` is non-empty (truthy). `!` flips it to `false`.
2. `!!"hello"` -> First `!` gives `false`, second `!` flips `false` to `true`.
3. `!!0` -> `0` is falsy. First `!` gives `true`, second `!` gives `false`.
4. `"User" && 42` -> Left side `"User"` is truthy, so `&&` cannot stop; it evaluates and
   returns the right operand: `42`.
5. `0 && "Done"` -> Left side `0` is falsy, so `&&` stops immediately and returns `0`.
6. `"" || "Guest"` -> Left side `""` is falsy, so `||` moves to and returns `"Guest"`.
7. `"Admin" || "Guest"` -> Left side `"Admin"` is truthy, so `||` stops and returns `"Admin"`.
8. `false && expensiveCheck()` -> Left side is `false`, so `expensiveCheck` is NEVER called;
   the expression returns `false`.
9. `true || expensiveCheck()` -> Left side is `true`, so `expensiveCheck` is NEVER called;
   the expression returns `true`.
10. `true && expensiveCheck()` -> Left side is `true`, so `expensiveCheck()` IS called,
    logs `  [expensiveCheck() ran!]`, and returns `true`.
11. `const ticketType = age >= 18 ? "Adult" : "Child";` -> `20 >= 18` is `true`, so
    the ternary evaluates to `"Adult"`.

Expected Output for Example 1:
--- Example 1: Logical & Ternary Basics ---
!'hello': false
!!'hello': true
!!0: false
'User' && 42: 42
0 && 'Done': 0
'' || 'Guest': Guest
'Admin' || 'Guest': Admin
Short-circuit false && fn(): false
Short-circuit true || fn(): true
  [expensiveCheck() ran!]
No short-circuit true && fn(): true
Ticket type: Adult
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
function runCommonMistakes() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: The React `{items.length && "<ItemList />"}` renders `0` bug!
  // Because `0` is falsy, `0 && "<ItemList />"` returns `0`. React ignores `false`,
  // `null`, and `undefined`, but React RENDERS the number `0` on the screen!
  const items = [];
  console.log("Incorrect (items.length && '<List />'):", items.length && "<List />"); // 0 (renders '0' in UI!)
  console.log("Correct (items.length > 0 && '<List />'):", items.length > 0 && "<List />"); // false (safe!)

  // Mistake 2: Using `||` for defaults when `0`, `""`, or `false` are valid values
  const userRetries = 0; // User explicitly chose 0 retries!
  const bugRetries = userRetries || 3; // BUG: 0 is falsy, so || overwrites 0 with 3!
  const safeRetries = userRetries ?? 3; // Correct: Nullish coalescing (??) only falls back for null/undefined
  console.log("Incorrect (0 || 3):", bugRetries);  // 3 (wrong!)
  console.log("Correct (0 ?? 3):", safeRetries);   // 0

  // Mistake 3: Deeply nested ternaries (hard to read and debug)
  const score = 78;
  // Incorrect style: `score >= 90 ? "A" : score >= 75 ? "B" : score >= 60 ? "C" : "F"`
  // Better: use a small helper function with early `if` returns
  function getGrade(val) {
    if (val >= 90) return "A";
    if (val >= 75) return "B";
    if (val >= 60) return "C";
    return "F";
  }
  console.log("Readable grade helper:", getGrade(score)); // "B"
}

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
/*
- Use `? :` (ternary) when choosing between TWO values/components inline
  (e.g., `isOpen ? "Close" : "Open"`). If you have 3+ branches, use `if/else` or a helper.
- Use `&&` for conditional rendering ONLY when the left side is strictly a boolean
  (e.g., `items.length > 0 && ...` or `Boolean(error) && ...`).
- Use `||` when you want to fall back for ANY falsy value (`""`, `0`, `null`, `undefined`).
  Use `??` (nullish coalescing) instead when `0`, `""`, or `false` are valid inputs!
- Never rely on `&&` / `||` just to run side effects (like `isValid && save()`):
  prefer an explicit `if (isValid) { save(); }` statement for clarity.
*/

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
function runInterviewTraps() {
  console.log("\n--- Interview Traps ---");

  // 1. Operator Precedence: `!` > `&&` > `||` > `? :`
  // `true || false && false` is evaluated as `true || (false && false)` -> `true`!
  console.log("true || false && false:", true || false && false); // true

  // 2. Empty array `[]` and empty object `{}` are TRUTHY!
  console.log("Boolean([]) && Boolean({}):", Boolean([]) && Boolean({})); // true

  // 3. What do `&&` and `||` actually return?
  // Interviewers love: `console.log(null || "hi" && 123)`
  // `&&` has higher precedence than `||`: `"hi" && 123` -> `123`, then `null || 123` -> `123`.
  console.log("null || 'hi' && 123:", null || "hi" && 123); // 123

  // 4. Short-circuit assignment trap:
  let x = 1;
  const result = true || (x = 99);
  console.log("Short-circuited assignment (x stays 1):", result, "| x =", x); // true | x = 1
}

// ============================================================
// K. QUICK REVISION
// ============================================================
/*
- There are 8 falsy values: `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`. Everything else (`[]`, `{}`) is truthy.
- `&&` returns the first falsy value (or the last value if all are truthy); `||` returns the first truthy value (or the last value if all are falsy).
- Both `&&` and `||` short-circuit: the right side is skipped if the left side already decides the result.
- Ternary (`cond ? a : b`) is an expression that returns a value — ideal for 2-way inline choices and React JSX.
- In React, guard numeric counts with `count > 0 && ...` so `0` is not rendered on screen.
*/

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
/*
Q1. Predict what each expression returns:
    a) "React" && "" && "Next"
    b) 0 || undefined || "Fallback" || "Last"
    c) !"" && 10
    Hint: Remember `&&` stops at the first falsy value, `||` stops at the first truthy
    value, and `!` runs before `&&`.
    Expected: `""`, `"Fallback"`, `10`.

Q2. In a React component, why does `{unreadCount && <Badge count={unreadCount} />}`
    display `0` in the UI when `unreadCount` is `0`, and what are two ways to fix it?
    Hint: `0 && anything` evaluates to `0`, which React renders as text.
    Fix 1: `{unreadCount > 0 && <Badge count={unreadCount} />}`
    Fix 2: `{unreadCount > 0 ? <Badge count={unreadCount} /> : null}`

Q3. Why is `const timeout = config.timeout || 5000` risky if a caller passes
    `{ timeout: 0 }`, and which operator fixes it?
    Hint: `0` is falsy, so `||` replaces it with `5000`. Use `??` instead.
*/

// Run all sections when executed with `node logical-and-ternary-operators.js`
runBasicLogicalAndTernaryExample();
runReactAndNodeExample();
runCommonMistakes();
runInterviewTraps();
