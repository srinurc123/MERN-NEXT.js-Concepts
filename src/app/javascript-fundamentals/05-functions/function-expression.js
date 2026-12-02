/*
===============================================================================
  A. CONCEPT NAME: Function Expressions
===============================================================================
*/

/*
===============================================================================
  B. WHAT IS IT?
===============================================================================
A Function Expression is when you create a function as part of a larger
expression—most commonly by assigning it to a `const` or `let` variable, passing
it as an argument to another function, or storing it inside an object.

Key terms made simple:
- "Expression": Any piece of code that produces a value (like `2 + 3`, `"hi"`,
  or `function(x) { return x * 2; }`).
- "Anonymous Function Expression": A function expression without an explicit
  name after `function`, e.g., `const add = function(a, b) { ... }`.
- "Named Function Expression (NFE)": A function expression that ALSO has an
  internal name, e.g., `const fact = function compute(n) { ... }`. The internal
  name `compute` is only visible INSIDE the function (useful for recursion!).
- "Temporal Dead Zone (TDZ)": The period between entering a scope and the line
  where a `const` or `let` variable is initialized. Accessing the variable in
  the TDZ throws a `ReferenceError`.
*/

/*
===============================================================================
  C. WHY DO WE NEED IT?
===============================================================================
1. Predictable Execution Order (No Surprising Hoisting):
   With `const`, a function cannot be accidentally called before it is defined
   and initialized, and it cannot be accidentally overwritten by a duplicate name.
2. Conditional Function Creation:
   You can assign different implementations to a `let` variable inside an `if/else`
   block cleanly and safely.
3. Passing Functions as Values (Callbacks & Higher-Order Functions):
   Because functions are "first-class citizens" in JavaScript, expressions let
   you pass functions directly into `.map()`, `setTimeout()`, event listeners,
   or Express middleware without polluting the outer scope with names.
4. Real Project Usage (React / Next.js / Node.js):
   - Node.js / Express: `const authMiddleware = function(req, res, next) { ... };`
   - React event handlers or callbacks: `onClick={function() { handleSave(); }}`
   - IIFEs (Immediately Invoked Function Expressions) for one-time setup scopes.
*/

/*
===============================================================================
  D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
===============================================================================
Think of a Function Expression like buying a pre-paid gift card and putting it
in your wallet (`const pay = function() { ... }`):
- Until you actually walk to the counter and load money onto the card (the line
  where the `=` assignment runs), you CANNOT spend it!
- Trying to swipe the card before you reach that line fails immediately.
- Once loaded onto `const pay`, you can hand that card to someone else (pass it
  as a callback) or keep it locked so nobody can swap it with another card (`const`).
*/

/*
===============================================================================
  E. SYNTAX
===============================================================================
1. Anonymous Function Expression (most common):
   const multiply = function(a, b) {
     return a * b;
   };

2. Named Function Expression (NFE):
   const countdown = function tick(n) {
     if (n <= 0) return "Done!";
     return tick(n - 1); // `tick` works inside, NOT outside!
   };

3. Function Expression vs Function Declaration (Quick Comparison):
   - Declaration: `function fn() {}` -> Hoisted with body; callable before line.
   - Expression:  `const fn = function() {}` -> Variable hoisted in TDZ (or `undefined`
     for `var`); NOT callable before the assignment line!
*/

/*
===============================================================================
  F. EXAMPLES
===============================================================================
*/

// --- Example 1: Beginner-Friendly (Assigning & Calling + Named Expression) ---
function runBeginnerExample() {
  console.log("--- Example 1: Beginner-Friendly ---");

  // Anonymous Function Expression stored in `const`
  const square = function (num) {
    return num * num;
  };
  console.log("Square of 6:", square(6));

  // Named Function Expression: `factorialCalc` is available inside itself for recursion,
  // even if the outer variable `factorial` were reassigned later.
  const factorial = function factorialCalc(n) {
    if (n <= 1) return 1;
    return n * factorialCalc(n - 1);
  };
  console.log("Factorial of 5:", factorial(5));
  console.log("External name of `square` (inferred by JS):", square.name);
  console.log("Internal name of `factorial`:", factorial.name);
}

// --- Example 2: Practical Real-World Developer Example (Dynamic Strategy & Callback) ---
// Selecting a discount strategy conditionally at runtime (not clean with Declarations)
// and passing a function expression as a callback.
function runRealWorldExample() {
  console.log("\n--- Example 2: Real-World Pricing Strategy ---");

  function getDiscountCalculator(customerTier) {
    let applyDiscount;

    if (customerTier === "VIP") {
      applyDiscount = function (price) {
        return price * 0.8; // 20% off
      };
    } else if (customerTier === "MEMBER") {
      applyDiscount = function (price) {
        return price * 0.9; // 10% off
      };
    } else {
      applyDiscount = function (price) {
        return price; // No discount
      };
    }

    return applyDiscount;
  }

  const vipPricing = getDiscountCalculator("VIP");
  const guestPricing = getDiscountCalculator("GUEST");

  const prices = [100, 50];
  // Passing a function expression directly as an argument to `.map()`:
  const vipPrices = prices.map(function (p) {
    return vipPricing(p);
  });

  console.log("VIP Prices:", vipPrices);
  console.log("Guest price for 100:", guestPricing(100));
}

/*
===============================================================================
  G. STEP-BY-STEP EXECUTION
===============================================================================
Let's trace `runBeginnerExample()` step by step:

1. Creation Phase (inside `runBeginnerExample`):
   - `square` and `factorial` are registered as `const` bindings, uninitialized
     in the Temporal Dead Zone (TDZ). Neither holds a function yet!
2. Execution Phase:
   - Line 1: Prints the Example 1 header.
   - Line 2: JS reaches `const square = function (num) { return num * num; };`.
     NOW the function object is created and assigned to `square`.
   - Line 3: `square(6)` runs, returning `36`, and prints `"Square of 6: 36"`.
   - Line 4: `const factorial = function factorialCalc(n) { ... };` creates a
     function named `factorialCalc` and stores it in `factorial`.
   - Line 5: `factorial(5)` calls `factorialCalc(5)` -> `5 * 4 * 3 * 2 * 1` -> `120`.
   - Line 6: JS automatically infers `square.name` as `"square"` from the variable
     name, while `factorial.name` is `"factorialCalc"`.

Expected Output (when running `node function-expression.js`):
--- Example 1: Beginner-Friendly ---
Square of 6: 36
Factorial of 5: 120
External name of `square` (inferred by JS): square
Internal name of `factorial`: factorialCalc

--- Example 2: Real-World Pricing Strategy ---
VIP Prices: [ 80, 40 ]
Guest price for 100: 100

--- Common Mistakes Demo ---
1. Calling `const` function expression before assignment -> Error: ReferenceError - Cannot access 'greetConst' before initialization
2. Calling `var` function expression before assignment -> Error: TypeError - greetVar is not a function
3. Accessing internal NFE name outside -> Error: ReferenceError - innerName is not defined
===============================================================================
*/

/*
===============================================================================
  H. COMMON MISTAKES
===============================================================================
*/
function runCommonMistakes() {
  console.log("\n--- Common Mistakes Demo ---");

  // MISTAKE 1: Calling a `const`/`let` Function Expression before its line
  // Unlike Function Declarations, expressions are NOT callable before assignment!
  try {
    greetConst(); // Incorrect: `greetConst` is still in the TDZ!
  } catch (err) {
    console.log(
      "1. Calling `const` function expression before assignment -> Error:",
      err.name,
      "-",
      err.message
    );
  }
  const greetConst = function () {
    return "Hello!";
  };

  // MISTAKE 2: Calling a `var` Function Expression before its line
  // `var` IS hoisted, but initialized to `undefined`—NOT the function!
  // Calling `undefined()` throws a TypeError (`... is not a function`).
  try {
    greetVar(); // Incorrect: `greetVar` is `undefined` here!
  } catch (err) {
    console.log(
      "2. Calling `var` function expression before assignment -> Error:",
      err.name,
      "-",
      err.message
    );
  }
  var greetVar = function () {
    return "Hello from var!";
  };

  // MISTAKE 3: Trying to call a Named Function Expression's internal name from outside
  const outerFn = function innerName() {
    return "Inside";
  };
  console.log("3. Valid call via outerFn():", outerFn());
  try {
    innerName(); // Incorrect: `innerName` only exists inside the function body!
  } catch (err) {
    console.log(
      "3. Accessing internal NFE name outside -> Error:",
      err.name,
      "-",
      err.message
    );
  }
}

/*
===============================================================================
  I. WHEN SHOULD I USE IT?
===============================================================================
Use a Function Expression when:
1. You want strict top-to-bottom execution order and immutability (`const fn = ...`)
   so the function cannot be called early or accidentally redeclared.
2. You need to assign a function conditionally inside `if/else` blocks.
3. You are passing a function as a callback, storing functions in an object/array
   (like a dispatch table), or returning a function from another function (closures).

Note: For short callbacks without needing their own `this` or `arguments`, modern
JS developers usually prefer Arrow Functions (a concise form of function expression).
*/

/*
===============================================================================
  J. IMPORTANT INTERVIEW POINTS
===============================================================================
1. Declaration vs Expression (Must-Know Comparison):
   - Syntax: Declaration starts with `function name()`; Expression appears where a
     value is expected (right side of `=`, inside `(...)`, etc.).
   - Hoisting: Declaration is hoisted with its body. `const`/`let` Expression stays
     in TDZ (`ReferenceError`). `var` Expression hoists as `undefined` (`TypeError`).
   - Redeclaration: Two `function foo()` in the same scope overwrite silently; two
     `const foo = function(){}` throw a `SyntaxError`.
2. Named Function Expression (NFE) Scope:
   In `const a = function b() {}`, `b` is ONLY in scope inside the function body,
   and `b` is read-only inside that body.
3. First-Class Functions:
   Function Expressions demonstrate that functions in JS are values (objects) that
   can be stored in variables, passed as arguments, and returned from other functions.
*/

/*
===============================================================================
  K. QUICK REVISION
===============================================================================
- A Function Expression creates a function as a value (e.g., `const fn = function() {}`).
- NOT hoisted with its body: calling before its line causes `ReferenceError` (`const`/`let`)
  or `TypeError` (`var`).
- Using `const` prevents accidental reassignment or duplicate declarations.
- Named Function Expressions (`function inner() {}`) expose `inner` only inside the function.
- Great for callbacks, conditional logic, closures, and lookup/strategy objects.
*/

/*
===============================================================================
  L. PRACTICE QUESTIONS
===============================================================================
Question 1:
What error type (`ReferenceError` or `TypeError`) occurs in each snippet?
  Snippet A:  sayA(); var sayA = function() {};
  Snippet B:  sayB(); const sayB = function() {};
Hint: Remember what `var` initializes to during hoisting vs `const` in the TDZ.
Expected Behavior:
- Snippet A throws `TypeError: sayA is not a function` (`sayA` is `undefined`).
- Snippet B throws `ReferenceError: Cannot access 'sayB' before initialization`.

Question 2:
In the code below, what does `typeof helper` log on the final line?
  const run = function helper() { return 42; };
  console.log(typeof helper);
Hint: Where is a Named Function Expression's internal name visible?
Expected Behavior: Logs `"undefined"`, because `helper` is only scoped inside the
function body itself, not in the outer scope.
*/

// === RUN ALL EXAMPLES ===
runBeginnerExample();
runRealWorldExample();
runCommonMistakes();
