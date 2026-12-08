/*
===============================================================================
  A. CONCEPT NAME: Function Declarations
===============================================================================
*/

/*
===============================================================================
  B. WHAT IS IT?
===============================================================================
A Function Declaration (also called a Function Statement) is the classic way to
define a named, reusable block of code in JavaScript using the `function` keyword
at the start of the statement.

Key terms made simple:
- "Function": A named recipe or mini-program you write once and run ("call" or
  "invoke") whenever you need it.
- "Declaration": Creating and naming the function as a standalone statement.
- "Hoisting": JavaScript's behavior of moving declarations to the top of their
  scope (the current file or enclosing function) during the memory-creation
  phase, BEFORE any code runs line-by-line. Because a Function Declaration is
  hoisted WITH its body, you can call it BEFORE the line where it is written!
*/

/*
===============================================================================
  C. WHY DO WE NEED IT?
===============================================================================
1. Reusability (DRY - Don't Repeat Yourself):
   Instead of copy-pasting the same tax calculation or validation logic in 10
   places, you write one function and call it wherever needed.
2. Readability & Top-Down File Organization:
   Because Function Declarations are hoisted, senior developers often put high-level
   "main" logic at the top of a file and helper Function Declarations at the
   bottom. Readers immediately see what the file does without scrolling past
   dozens of helper functions.
3. Real Project Usage (React / Next.js / Node.js):
   - React / Next.js: Defining top-level components (`export default function HomePage() {}`)
     or pure helper utilities (`function formatPrice(cents) {}`).
   - Node.js / Express: Route handlers or service helpers (`async function fetchUserById(id) {}`).
   - Debugging: Function Declarations always have a clear name in error stack
     traces, making bugs much easier to trace.
*/

/*
===============================================================================
  D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
===============================================================================
Imagine a restaurant kitchen's Recipe Binder:
Before the restaurant opens for dinner (the "creation phase" before execution),
the head chef puts ALL recipe cards into the binder and memorizes them.

During dinner service (the "execution phase"), if a waiter shouts "Make Pasta!"
on line 1, the kitchen already knows the full recipe—even if the written Pasta
recipe card is on page 20 of the binder!

That is exactly how Function Declarations and hoisting work in JavaScript.
*/

/*
===============================================================================
  E. SYNTAX
===============================================================================
Basic syntax:

  function functionName(parameter1, parameter2) {
    // body: code to execute when the function is called
    return result; // optional; returns undefined if omitted
  }

  // Calling (invoking) the function:
  const value = functionName(arg1, arg2);

Rules:
- Starts directly with the `function` keyword (not assigned to a variable).
- Must have a name (except `export default function() {}` in ES modules).
- Hoisted completely (both name AND body) to the top of its function/global scope.
*/

/*
===============================================================================
  F. EXAMPLES
===============================================================================
*/

// --- Example 1: Beginner-Friendly (Calling Before Definition via Hoisting) ---
function runBeginnerExample() {
  console.log("--- Example 1: Beginner-Friendly (Hoisting) ---");

  // We call `greetCustomer` BEFORE its declaration line below!
  // This works because JavaScript hoisted the entire function declaration
  // to the top of `runBeginnerExample`'s scope before running line 1.
  const morningGreeting = greetCustomer("Aarav", "morning");
  console.log(morningGreeting);

  // You can reuse the same function with different inputs:
  const eveningGreeting = greetCustomer("Priya", "evening");
  console.log(eveningGreeting);

  // Function Declaration written AFTER the calls above:
  function greetCustomer(name, timeOfDay) {
    return `Good ${timeOfDay}, ${name}! Welcome to our store.`;
  }
}

// --- Example 2: Practical Real-World Developer Example (Order Total Calculator) ---
// In real React/Node apps, developers put the main workflow at the top
// and keep clean helper Function Declarations below for readability.
function runRealWorldExample() {
  console.log("\n--- Example 2: Real-World Checkout Calculator ---");

  const cartItems = [
    { name: "Mechanical Keyboard", price: 120, qty: 1 },
    { name: "USB-C Cable", price: 15, qty: 2 },
  ];

  // Top-level readable flow calling helper functions declared further down:
  const summary = buildCheckoutSummary(cartItems, 0.18);
  console.log("Checkout Summary:", summary);

  function buildCheckoutSummary(items, taxRate) {
    const subtotal = calculateSubtotal(items);
    const tax = roundToTwoDecimals(subtotal * taxRate);
    const total = roundToTwoDecimals(subtotal + tax);
    return { subtotal, tax, total };
  }

  function calculateSubtotal(items) {
    let sum = 0;
    for (const item of items) {
      sum += item.price * item.qty;
    }
    return sum;
  }

  function roundToTwoDecimals(amount) {
    return Math.round(amount * 100) / 100;
  }
}

/*
===============================================================================
  G. STEP-BY-STEP EXECUTION
===============================================================================
Let's trace `runBeginnerExample()` line by line:

1. Creation Phase (inside `runBeginnerExample` before any line executes):
   - JS scans `runBeginnerExample` and finds `function greetCustomer(name, timeOfDay) { ... }`.
   - JS creates `greetCustomer` in memory with its FULL function body ready to run.
2. Execution Phase (line by line):
   - Line 1: `console.log("--- Example 1: Beginner-Friendly (Hoisting) ---");` prints the header.
   - Line 2: `greetCustomer("Aarav", "morning")` is called. Even though the written
     declaration is lower in the function, `greetCustomer` already exists in memory!
     JS enters `greetCustomer` with `name = "Aarav"`, `timeOfDay = "morning"`,
     builds `"Good morning, Aarav! Welcome to our store."`, and returns it.
   - `morningGreeting` receives that string and `console.log(morningGreeting)` prints it.
   - Line 3: `greetCustomer("Priya", "evening")` runs the same function with new inputs
     and prints `"Good evening, Priya! Welcome to our store."`.
   - Line 4: The parser reaches `function greetCustomer(...)` and skips over it since
     it was already registered during the Creation Phase.

Expected Output (when running `node function-declaration.js`):
--- Example 1: Beginner-Friendly (Hoisting) ---
Good morning, Aarav! Welcome to our store.
Good evening, Priya! Welcome to our store.

--- Example 2: Real-World Checkout Calculator ---
Checkout Summary: { subtotal: 150, tax: 27, total: 177 }

--- Common Mistakes Demo ---
1. Reference without () prints function: [Function: sayHi]
2. Calling with () executes function: Hi!
3. Block-scoped in strict mode (outer type): undefined
4. Same-name declaration overwrote earlier one: Version 2 (wins!)
===============================================================================
*/

/*
===============================================================================
  H. COMMON MISTAKES
===============================================================================
*/
function runCommonMistakes() {
  console.log("\n--- Common Mistakes Demo ---");

  // MISTAKE 1: Referencing a function without `()` when you meant to call it
  function sayHi() {
    return "Hi!";
  }
  // Incorrect: passing `sayHi` without `()` gives the function object itself, not `"Hi!"`
  console.log("1. Reference without () prints function:", sayHi);
  // Correct: add `()` to invoke the function
  console.log("2. Calling with () executes function:", sayHi());

  // MISTAKE 2: Assuming Function Declarations inside an `if` block are always hoisted globally
  // In ES6+ strict mode (and Node ESM / modern JS), function declarations inside `{}`
  // blocks are block-scoped. Avoid declaring functions conditionally inside `if` blocks!
  (function testBlockScope() {
    "use strict";
    if (true) {
      function hiddenHelper() {
        return "Inside if block";
      }
    }
    // Incorrect expectation: thinking `hiddenHelper` exists outside the `if` block.
    // Checking with `typeof` safely avoids crashing:
    console.log("3. Block-scoped in strict mode (outer type):", typeof hiddenHelper);
    // Correct approach: declare a `let` variable outside and assign a function expression,
    // or declare the function at the top level of the enclosing function/module.
  })();

  // MISTAKE 3: Accidentally declaring two functions with the same name in the same scope
  // The later declaration silently overwrites the earlier one (even for calls ABOVE both!).
  console.log("4. Same-name declaration overwrote earlier one:", getVersion());
  function getVersion() {
    return "Version 1";
  }
  function getVersion() {
    return "Version 2 (wins!)";
  }
}

/*
===============================================================================
  I. WHEN SHOULD I USE IT?
===============================================================================
Use a Function Declaration when:
1. You want top-level, named, reusable functions or React/Next.js components:
   `function UserProfileCard({ user }) { ... }`
2. You want to organize a file top-down (main logic at the top, helpers below)
   by taking advantage of hoisting.
3. You want clear, named stack traces in debugging tools without needing a wrapper
   variable.

Prefer Function Expressions or Arrow Functions instead when:
- You are passing a short callback (`.map()`, `.filter()`, event listeners).
- You need to conditionally define a function inside an `if`/`else` block.
- You want lexical `this` binding (arrow functions).
*/

/*
===============================================================================
  J. IMPORTANT INTERVIEW POINTS
===============================================================================
1. Hoisting Difference (Classic Interview Question):
   Function Declarations are hoisted completely (name + function body), so they
   can be invoked before their line of definition. `var` function expressions
   hoist only the variable as `undefined` (TypeError if called early), and `const`/
   `let` function expressions stay in the Temporal Dead Zone (ReferenceError).
2. Duplicate Declarations:
   Declaring two Function Declarations with the exact same name in the same scope
   is allowed in non-module scripts (unlike `const`/`let` which throw SyntaxError),
   and the LAST declaration wins—even for calls written before both!
3. Block Scoping in Strict Mode vs Sloppy Mode:
   In ES6 strict mode, a Function Declaration inside an `if` block is scoped to
   that block. In non-strict (sloppy) mode, legacy browser behavior can be quirky
   and inconsistent. Best practice: never put Function Declarations inside blocks.
4. `typeof` Check on Uncalled Hoisted Function:
   Calling `typeof myFunc` before `function myFunc() {}` returns `"function"`.
*/

/*
===============================================================================
  K. QUICK REVISION
===============================================================================
- Starts directly with `function name(params) { ... }`.
- Fully hoisted (name + body) to the top of its enclosing function or module/global scope.
- Can be called BEFORE the line where it is written in the same scope.
- Always has a function name (great for readable stack traces and top-down code).
- Supports default parameters directly: `function greet(name = "Guest") { ... }`.
- Avoid placing Function Declarations inside `if` / `for` blocks (use `const` + function expression instead).
*/

/*
===============================================================================
  L. PRACTICE QUESTIONS
===============================================================================
Question 1:
What will the following code print, and why?
  console.log(double(5));
  function double(n) {
    return n * 2;
  }
Hint: Think about what JavaScript does during the creation phase before running line 1.
Expected Behavior: Prints `10` because `double` is a Function Declaration and is
fully hoisted with its body.

Question 2:
What happens if two Function Declarations share the same name in the same scope?
  console.log(status());
  function status() { return "pending"; }
  function status() { return "ready"; }
Hint: Which one wins during the creation phase?
Expected Behavior: Prints `"ready"`. The second declaration overwrites the first
during hoisting before `console.log(status())` executes.

Question 3 (Coding Exercise):
Write a function `runPractice()` containing a call to `formatCurrency(49.5)`
BEFORE declaring `function formatCurrency(amount)` that returns `"$49.50"`.
Hint: Use `amount.toFixed(2)` inside the declaration.
*/

// === RUN ALL EXAMPLES ===
runBeginnerExample();
runRealWorldExample();
runCommonMistakes();
