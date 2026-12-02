// ============================================================
// A. CONCEPT NAME: Conditional Statements (if/else, switch, Ternary, Early Return)
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
Conditionals let your code choose different paths based on true/false checks:
1. `if / else if / else`: Runs the first block whose condition is truthy.
2. Ternary (`cond ? a : b`): Short inline `if/else` expression that returns a value.
3. `switch`: Matches one value against exact cases using strict equality (`===`).
4. Early Return (Guard Clause): Return early on invalid/edge cases to keep the
   main logic flat instead of deeply nested.

Falsy values (only 8 in JS): `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`.
Everything else is truthy — including `"0"`, `"false"`, `[]`, and `{}`.
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Validate API inputs in Node.js/Next.js and return early on bad requests.
- Render conditional UI states in React (loading, error, empty, data).
- Handle business rules (user roles, pricing tiers, HTTP status codes).
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
Entering a movie theater:
- Early Return: No ticket? Stop at the door immediately.
- `if / else if / else`: VIP -> Section A, Student -> Discount, else -> Regular.
- `switch`: Snack machine button 1 = Popcorn, 2 = Soda, 3 = Nachos.
  (Forget `break`, and pressing button 1 dumps Popcorn AND Soda!)
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
// 1. if / else if / else
if (cond1) { ... } else if (cond2) { ... } else { ... }

// 2. Ternary (best for simple 1-line values)
const label = isOnline ? "Online" : "Offline";

// 3. switch (uses ===)
switch (value) {
  case "a":
  case "b":         // intentional grouping
    doSomething();
    break;          // prevents fallthrough!
  default:
    fallback();
}

// 4. Early return
function save(data) {
  if (!data) return "Missing data"; // guard clause
  return "Saved!";                  // happy path stays flat
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): if / else if / else + Ternary
function getTicketPrice(age, isStudent) {
  if (age < 0) return "Invalid age";          // guard clause
  if (age < 12) return 100;
  if (isStudent || age >= 60) return 150;
  return 250;
}

const isMember = true;
const badge = isMember ? "PRO" : "FREE";      // ternary expression

console.log("--- Example 1 ---");
console.log("Age 8:", getTicketPrice(8, false));
console.log("Age 22 (student):", getTicketPrice(22, true));
console.log("Badge:", badge);

// Example 2 (Practical): switch with break, grouping, and lookup alternative
function handleHttpStatus(code) {
  switch (code) {
    case 200:
    case 201: // grouped cases (intentional fallthrough)
      return "OK";
    case 401:
      return "Unauthorized";
    case 404:
      return "Not Found";
    default:
      return `Status ${code}`;
  }
}

// Modern clean alternative to long switch: Lookup Object
const ROLE_LABEL = { admin: "Full Access", editor: "Can Edit", viewer: "Read Only" };
const getRoleLabel = (role) => ROLE_LABEL[role] ?? "Guest";

console.log("\n--- Example 2 ---");
console.log("HTTP 201:", handleHttpStatus(201));
console.log("HTTP 500:", handleHttpStatus(500));
console.log("Role 'editor':", getRoleLabel("editor"));
console.log("Role 'unknown':", getRoleLabel("unknown"));

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Example 1: getTicketPrice(22, true))
// ============================================================
1. `age < 0` -> `22 < 0` is false.
2. `age < 12` -> `22 < 12` is false.
3. `isStudent || age >= 60` -> `true || false` is true -> returns `150` and exits.

Expected Output:
--- Example 1 ---
Age 8: 100
Age 22 (student): 150
Badge: PRO

--- Example 2 ---
HTTP 201: OK
HTTP 500: Status 500
Role 'editor': Can Edit
Role 'unknown': Guest
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Switch fallthrough trap (forgetting `break`)
function brokenSwitch(role) {
  let access = "";
  switch (role) {
    case "admin":
      access = "All"; // missing `break`! Falls into "user" below!
    case "user":
      access = "Limited";
      break;
  }
  return access;
}
console.log("Mistake 1 (missing break):", brokenSwitch("admin")); // "Limited" instead of "All"!

// 2. Treating 0 or "" as missing with `if (!val)`
const discount = 0; // valid 0% discount!
// Wrong: `if (!discount)` -> true!   Right: `if (discount == null)`
console.log("Mistake 2 (check nullish):", discount == null ? "Missing" : `${discount}%`);

// 3. `let`/`const` in switch cases without `{}` throws SyntaxError (shared block!)
switch ("ADD") {
  case "ADD": {
    const msg = "Added"; // `{}` scopes `msg` safely to this case
    console.log("Mistake 3 (scoped case):", msg);
    break;
  }
  case "DEL": {
    const msg = "Deleted";
    console.log(msg);
    break;
  }
}

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- `if / else if`: Ranges (`score >= 90`), complex boolean logic (`a && b`).
- Ternary `?:`: Simple inline value selection (e.g., JSX `isOpen ? <Modal /> : null`). Avoid nesting ternaries!
- `switch` (or Lookup Object): 3+ exact values for one variable.
- Early Return: Top of functions for validation/guards.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. `switch` uses strict equality (`===`): `"1"` will NOT match `case 1`.
2. All `case` blocks in a `switch` share one lexical scope — wrap in `{}` if using `let`/`const`.
3. Only 8 values are falsy; `[]`, `{}`, `"0"`, `"false"` are ALL truthy.
4. `&&`, `||`, `??` short-circuit: `user?.name ?? "Guest"` only falls back on `null`/`undefined` (not `0` or `""`).
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- Use early returns to avoid nested `if` pyramids.
- Always add `break` (or `return`) in `switch` unless intentionally grouping cases.
- Use `== null` (or `??`) instead of `!val` when `0` or `""` are valid values.
- Prefer lookup objects over long `switch` statements for static value mapping.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Write `getGrade(score)` with an early return for invalid scores (<0, >100, non-number),
    returning A (>=90), B (>=80), C (>=70), F (<70).
    Hint: Guard with `if (typeof score !== "number" || Number.isNaN(score) || score < 0 || score > 100)`.

Q2. What does `switch ("2") { case 2: x = "A"; case "2": x = "B"; case "3": x = "C"; break; }` set `x` to?
    Hint: `===` skips `case 2`, matches `case "2"`, and falls through to `case "3"`. Answer: `"C"`.
*/
