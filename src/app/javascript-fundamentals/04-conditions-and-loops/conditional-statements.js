// ============================================================
// A. CONCEPT NAME: Conditional Statements (if, else if, else, switch, Early Return)
// ============================================================

// ============================================================
// B. WHAT IS IT?
// ============================================================
/*
Conditional statements let your program make decisions and run different blocks
of code based on whether a condition evaluates to true or false.

In JavaScript, the primary conditional statements are:
1. `if / else if / else`: Evaluates conditions in order (using truthy/falsy
   rules) and runs the first block whose condition is truthy.
2. `switch`: Compares one value against multiple exact cases using strict
   equality (`===`).
3. Early Return Pattern: Returning from a function as soon as an invalid or
   special case is detected, instead of wrapping the main logic inside deeply
   nested `if / else` blocks.

Key Terms:
- Truthy / Falsy: Values that convert to `true` or `false` when tested in a
  condition. Falsy values in JS are only: `false`, `0`, `-0`, `0n`, `""`,
  `null`, `undefined`, and `NaN`. Everything else is truthy (even `"0"`, `[]`, `{}`).
- Fallthrough: In a `switch` statement, forgetting `break` causes execution to
  continue into the next `case` block automatically, even if that case doesn't match.
*/

// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
/*
Programs rarely run the same steps blindly for every user or input. We need
conditionals to:
1. Guard against bad or missing data (e.g., returning 400 Bad Request in a
   Node.js/Express/Next.js API route if `req.body.email` is missing).
2. Render different UI states in React/Next.js (loading spinner, error banner,
   empty state, or actual data).
3. Handle role-based access or business rules (e.g., admin vs member vs guest
   permissions, discount tiers, order status handling).
4. Keep functions readable using early returns ("guard clauses") instead of
   creating a "pyramid of doom" with 4 levels of nested `if` statements.
*/

// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
/*
Imagine entering a movie theater:
- Guard check (Early Return): "Do you have a ticket?" If no -> stop right at
  the door and turn away. No need to check seat number or 3D glasses.
- `if / else if / else`: "Is your ticket VIP, Premium, or Regular?"
  Check VIP first; if not, check Premium; otherwise send to Regular seating.
- `switch`: A ticket kiosk with buttons numbered 1, 2, 3, 4 for specific
  snacks. Pressing button 2 jumps straight to "Popcorn" (and without a `break`
  stopper, the machine would accidentally dump Soda and Nachos too!).
*/

// ============================================================
// E. SYNTAX
// ============================================================
/*
// 1. if / else if / else
if (condition1) {
  // runs if condition1 is truthy
} else if (condition2) {
  // runs if condition1 is falsy AND condition2 is truthy
} else {
  // runs if all above conditions are falsy
}

// 2. switch
switch (expression) {
  case value1:
    // runs if expression === value1
    break; // stops fallthrough
  case value2:
  case value3:
    // intentional grouping: runs for value2 OR value3
    break;
  default:
    // runs if no case matched
}

// 3. Early Return (Guard Clause)
function processOrder(order) {
  if (!order) return "Invalid order";      // guard 1
  if (order.items.length === 0) return "Empty cart"; // guard 2
  // happy path stays flat, un-indented, and easy to read
  return "Order confirmed";
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

console.log("=== F1. Simple Example: Ticket Pricing with if / else if / else ===");
function getTicketPrice(age, isStudent) {
  // Check most specific/lowest-age or highest-priority rules clearly
  if (age < 0) {
    return "Invalid age";
  } else if (age < 12) {
    return 100; // Child ticket
  } else if (isStudent || age >= 60) {
    return 150; // Student or Senior discount
  } else {
    return 250; // Standard adult price
  }
}

console.log("Age 8, student=false ->", getTicketPrice(8, false));
console.log("Age 21, student=true ->", getTicketPrice(21, true));
console.log("Age 35, student=false ->", getTicketPrice(35, false));

console.log("\n=== F2. Switch Statement: HTTP Status Handler + Intentional Grouping ===");
function handleApiStatus(statusCode) {
  switch (statusCode) {
    case 200:
    case 201:
      // Multiple cases sharing one block is a clean, intentional use of fallthrough
      return "Success: Request completed.";
    case 401:
      return "Unauthorized: Please log in again.";
    case 403:
      return "Forbidden: You do not have permission.";
    case 404:
      return "Not Found: Resource does not exist.";
    default:
      return `Unhandled status code: ${statusCode}`;
  }
}

console.log("201 ->", handleApiStatus(201));
console.log("403 ->", handleApiStatus(403));
console.log("500 ->", handleApiStatus(500));

console.log("\n=== F3. Real-World Developer Example: Early Return vs Nested Conditionals ===");
function createCheckoutSession(user, cart) {
  // Guard clauses handle edge cases at the top and return early
  if (!user) {
    return { ok: false, error: "Authentication required" };
  }
  if (!user.isVerified) {
    return { ok: false, error: "Please verify your email first" };
  }
  if (!Array.isArray(cart) || cart.length === 0) {
    return { ok: false, error: "Your cart is empty" };
  }

  // Happy path: no deep nesting needed!
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  return {
    ok: true,
    userId: user.id,
    totalAmount: total,
  };
}

console.log("No user ->", createCheckoutSession(null, []));
console.log("Unverified ->", createCheckoutSession({ id: 1, isVerified: false }, []));
console.log(
  "Valid checkout ->",
  createCheckoutSession({ id: 42, isVerified: true }, [
    { name: "Keyboard", price: 2000, qty: 1 },
    { name: "Mouse", price: 800, qty: 2 },
  ])
);

// ============================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================
/*
Tracing `createCheckoutSession({ id: 42, isVerified: true }, [{ price: 2000, qty: 1 }, { price: 800, qty: 2 }])`:
1. `if (!user)`: `user` is an object (truthy), so `!user` is `false`. Skips block.
2. `if (!user.isVerified)`: `user.isVerified` is `true`, so `!true` is `false`. Skips block.
3. `if (!Array.isArray(cart) || cart.length === 0)`:
   - `Array.isArray(cart)` is `true` -> negated is `false`.
   - `cart.length === 0` is `false` (length is 2).
   - `false || false` is `false`. Skips block.
4. `cart.reduce(...)` calculates `0 + 2000*1 + 800*2 = 3600`.
5. Returns `{ ok: true, userId: 42, totalAmount: 3600 }`.

Expected Output for F3:
Valid checkout -> { ok: true, userId: 42, totalAmount: 3600 }
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================

console.log("\n=== H. Common Mistakes ===");

// Mistake 1: Forgetting `break` in `switch` (the fallthrough trap!)
{
  function getRoleBadgeBroken(role) {
    let badge = "";
    switch (role) {
      case "admin":
        badge = "Full Access";
        // OOPS! Missing `break;` here! Execution falls through to "editor"
      case "editor":
        badge = "Can Edit";
        break;
      default:
        badge = "Read Only";
    }
    return badge;
  }

  function getRoleBadgeFixed(role) {
    switch (role) {
      case "admin":
        return "Full Access"; // `return` or `break` prevents fallthrough
      case "editor":
        return "Can Edit";
      default:
        return "Read Only";
    }
  }

  console.log("Mistake 1 (Broken switch fallthrough for 'admin'):", getRoleBadgeBroken("admin"));
  console.log("Mistake 1 (Fixed switch for 'admin'):", getRoleBadgeFixed("admin"));
}

// Mistake 2: Using assignment `=` instead of comparison `===` in `if`
{
  let isAdmin = false;
  // Incorrect: `if (isAdmin = true)` assigns true and always runs!
  // Correct:
  if (isAdmin === true) {
    console.log("Admin panel");
  } else {
    console.log("Mistake 2 (Proper === check): Regular user view");
  }
}

// Mistake 3: Forgetting that `0` and `""` are falsy when checking optional values
{
  const discount = 0; // Valid 0% discount, NOT missing!
  // Incorrect: `if (!discount)` treats 0 as missing
  // Correct: check specifically for `null` or `undefined`
  if (discount === null || discount === undefined) {
    console.log("No discount provided");
  } else {
    console.log("Mistake 3 (Check nullish properly): Discount is", discount + "%");
  }
}

// Mistake 4: Block-scoping variables inside `switch` cases without `{}`
{
  const action = "CREATE";
  switch (action) {
    case "CREATE": {
      // Wrapping case body in `{}` prevents `SyntaxError: Identifier 'msg' has already been declared`
      const msg = "Created item";
      console.log("Mistake 4 (Scoped case):", msg);
      break;
    }
    case "DELETE": {
      const msg = "Deleted item";
      console.log(msg);
      break;
    }
  }
}

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
/*
- Use `if / else if / else`:
  When testing ranges (`score >= 90`), boolean combinations (`isLoggedIn && isPaid`),
  or different conditions on different variables.
- Use `switch`:
  When matching ONE expression against 3+ exact discrete values (e.g., Redux
  action types, HTTP status codes, payment statuses, command names).
  (Tip: For simple value-to-value mapping, an object lookup like `STATUS_MAP[code]`
   is often even cleaner than a long `switch`.)
- Use Early Return:
  Almost always at the top of functions! Validate inputs and failure cases
  first, return early, and keep the main logic un-indented.
*/

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
/*
1. Strict equality in `switch`:
   `switch` always uses `===` (no type coercion). `switch ("1") { case 1: ... }`
   will NOT match `case 1`, it falls to `default`.
2. Switch fallthrough & `let`/`const` scoping:
   All `case` clauses in a `switch` share a single lexical block! Declaring
   `const x` in two different `case` blocks without `{ ... }` throws a
   `SyntaxError`.
3. Truthy/Falsy gotchas:
   `"false"`, `"0"`, `[]`, and `{}` are ALL truthy! Only 8 values are falsy:
   `false, 0, -0, 0n, "", null, undefined, NaN`.
4. `if (x)` vs `if (x != null)`:
   Checking `if (count)` fails when `count` is `0`. Use `count != null` (or
   `count !== null && count !== undefined`) when `0` or `""` are valid values.
5. Lookup object vs `switch`:
   Interviewers love seeing you replace a 30-line `switch` returning static
   values with a clean `const map = { ... }` + nullish fallback `??`.
*/

// ============================================================
// K. QUICK REVISION
// ============================================================
/*
- `if / else if / else` stops at the FIRST truthy condition.
- `switch` checks exact equality (`===`) and needs `break` (or `return`) to
  avoid falling through into the next `case`.
- Wrap `switch` case bodies in `{}` if declaring `let` or `const` variables.
- Prefer early returns (guard clauses) over deeply nested `if / else` pyramids.
- Be careful with `0` and `""` in `if (value)` checks — they are falsy!
*/

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
/*
Q1. Write a function `getGrade(score)` using early returns and `if / else if`:
    - Return "Invalid score" if score < 0 or score > 100 or typeof score !== "number"
    - 90+ -> "A", 80-89 -> "B", 70-79 -> "C", below 70 -> "F"
    Hint: Put the invalid check first as a guard clause.

Q2. Predict the output of this `switch` snippet before running it mentally:
    let x = "2";
    let result = "";
    switch (x) {
      case 2:
        result += "number-two ";
      case "2":
        result += "string-two ";
      case "3":
        result += "three";
        break;
      default:
        result += "default";
    }
    Hint: `switch` uses `===`, and notice there is NO `break` after `case "2"`.
    Expected output: "string-two three"
*/
