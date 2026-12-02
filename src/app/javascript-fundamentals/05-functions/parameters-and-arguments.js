/*
===============================================================================
  A. CONCEPT NAME: Parameters and Arguments
===============================================================================
*/

/*
===============================================================================
  B. WHAT IS IT?
===============================================================================
Although developers often use these words casually, they mean two different things:
- "Parameters": The named placeholder variables listed in a function's definition
  (e.g., `a` and `b` in `function add(a, b) {}`).
- "Arguments": The actual concrete values you pass into the function when you
  call it (e.g., `10` and `20` in `add(10, 20)`).

Key terms made simple:
- "Missing Arguments": Passing FEWER arguments than parameters. Unfilled parameters
  automatically become `undefined`.
- "Extra Arguments": Passing MORE arguments than parameters. JavaScript does NOT
  throw an error; extra arguments are simply ignored by named parameters (though
  still accessible via `arguments` or `...rest`).
- "`arguments` Object": A special built-in, array-like object available inside
  regular functions that holds every argument passed during that call.
- "Array-like": Has numeric indices (`arguments[0]`) and `.length`, but is NOT
  a real Array (so it lacks `.map()`, `.filter()`, `.reduce()`).
*/

/*
===============================================================================
  C. WHY DO WE NEED IT?
===============================================================================
1. Flexible, Reusable Functions:
   Parameters let one function work with any data instead of hardcoding values.
2. Safe Handling of Optional Inputs:
   Knowing that missing arguments default to `undefined` helps you guard against
   `NaN` or `TypeError` crashes when callers omit optional inputs.
3. Legacy Code & Variadic Functions:
   Older JS codebases and interviews still test the `arguments` object in regular
   functions vs why arrow functions don't have their own `arguments`.
4. Real Project Usage (React / Next.js / Node.js):
   - React components receive a single `props` parameter (`function Button({ label, onClick })`).
   - Node.js utilities accept flexible options objects (`fetchUsers(filters, options)`).
*/

/*
===============================================================================
  D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
===============================================================================
Think of a coffee shop order slip vs the actual coffee order:
- Parameters are the blank boxes printed on the order slip: `[Drink]`, `[Size]`, `[Milk]`.
- Arguments are what the customer actually says at the counter: `"Latte"`, `"Large"`.
  - If the customer forgets to say `[Milk]`, that box stays blank (`undefined`).
  - If the customer also shouts `"extra hot!"` even though there is no 4th box,
    the barista still heard it (`arguments[3]`), even though there's no named box
    for it on the slip!
*/

/*
===============================================================================
  E. SYNTAX
===============================================================================
  // `param1` and `param2` are PARAMETERS (placeholders):
  function logOrder(param1, param2) {
    console.log(param1, param2);
    console.log("All passed args count:", arguments.length);
  }

  // `"Coffee"` and `"Small"` are ARGUMENTS (actual values):
  logOrder("Coffee", "Small");          // param1 = "Coffee", param2 = "Small"
  logOrder("Coffee");                   // param1 = "Coffee", param2 = undefined
  logOrder("Coffee", "Small", "Oat");   // param1 = "Coffee", param2 = "Small", arguments[2] = "Oat"
*/

/*
===============================================================================
  F. EXAMPLES
===============================================================================
*/

// --- Example 1: Beginner-Friendly (Missing, Extra, and `arguments` Object) ---
function runBeginnerExample() {
  console.log("--- Example 1: Beginner-Friendly ---");

  function introduce(name, city) {
    console.log(
      `name=${name}, city=${city} | total args passed=${arguments.length}`
    );
  }

  // Exact match (2 arguments for 2 parameters)
  introduce("Riya", "Bengaluru");

  // Missing argument (1 argument for 2 parameters -> `city` becomes `undefined`)
  introduce("Kabir");

  // Extra arguments (3 arguments for 2 parameters -> no error! `"India"` is in `arguments[2]`)
  introduce("Ananya", "Mumbai", "India");
}

// --- Example 2: Practical Real-World Developer Example (`arguments` in Regular vs Arrow) ---
function runRealWorldExample() {
  console.log("\n--- Example 2: `arguments` in Regular vs Arrow Functions ---");

  // Regular function HAS its own `arguments` object
  function inspectRegular(first) {
    console.log("Regular first param:", first);
    console.log("Regular arguments[1]:", arguments[1]);
    console.log("Is `arguments` a real Array?", Array.isArray(arguments));

    // Converting `arguments` to a real array so we can use `.join()` or `.map()`
    const realArray = Array.from(arguments);
    console.log("Converted via Array.from:", realArray.join(" | "));
  }
  inspectRegular("GET", "/api/users", 200);

  // Arrow function does NOT have its own `arguments`!
  // If nested inside a regular function, an arrow function reads the OUTER
  // regular function's `arguments` object (lexical scoping).
  function outerRegular(a, b) {
    const innerArrow = (x) => {
      // `arguments` here belongs to `outerRegular`, NOT `innerArrow`!
      return {
        arrowParamX: x,
        inheritedOuterArg0: arguments[0],
        inheritedOuterArg1: arguments[1],
      };
    };
    return innerArrow("only-arrow-arg");
  }

  console.log(
    "Arrow inside regular reads outer `arguments`:",
    outerRegular("outer-1", "outer-2")
  );
}

/*
===============================================================================
  G. STEP-BY-STEP EXECUTION
===============================================================================
Let's trace `runBeginnerExample()` and `outerRegular("outer-1", "outer-2")`:

1. `introduce("Riya", "Bengaluru")`:
   - `name = "Riya"`, `city = "Bengaluru"`, `arguments.length = 2`.
2. `introduce("Kabir")`:
   - `name = "Kabir"`. Since no 2nd argument was passed, `city` is `undefined`.
   - `arguments.length = 1`.
3. `introduce("Ananya", "Mumbai", "India")`:
   - `name = "Ananya"`, `city = "Mumbai"`. The 3rd argument `"India"` has no
     named parameter, so it is ignored by named parameters, but `arguments.length`
     is `3` (`arguments[2] === "India"`).
4. `outerRegular("outer-1", "outer-2")`:
   - Inside `outerRegular`, `arguments` is `{ 0: "outer-1", 1: "outer-2", length: 2 }`.
   - `innerArrow("only-arrow-arg")` runs with `x = "only-arrow-arg"`.
   - Because arrow functions have NO own `arguments`, referencing `arguments` inside
     `innerArrow` resolves to `outerRegular`'s `arguments` (`"outer-1"`, `"outer-2"`).

Expected Output (when running `node parameters-and-arguments.js`):
--- Example 1: Beginner-Friendly ---
name=Riya, city=Bengaluru | total args passed=2
name=Kabir, city=undefined | total args passed=1
name=Ananya, city=Mumbai | total args passed=3

--- Example 2: `arguments` in Regular vs Arrow Functions ---
Regular first param: GET
Regular arguments[1]: /api/users
Is `arguments` a real Array? false
Converted via Array.from: GET | /api/users | 200
Arrow inside regular reads outer `arguments`: {
  arrowParamX: 'only-arrow-arg',
  inheritedOuterArg0: 'outer-1',
  inheritedOuterArg1: 'outer-2'
}

--- Common Mistakes Demo ---
1. Calling arguments.map() directly -> Error: TypeError - arguments.map is not a function
2. Mutating a primitive parameter does NOT change caller variable -> outerPrice: 100
3. Mutating an object parameter DOES change caller object -> outerUser.role: admin
===============================================================================
*/

/*
===============================================================================
  H. COMMON MISTAKES
===============================================================================
*/
function runCommonMistakes() {
  console.log("\n--- Common Mistakes Demo ---");

  // MISTAKE 1: Calling Array methods like `.map()` or `.reduce()` directly on `arguments`
  function sumIncorrect() {
    try {
      // Incorrect: `arguments` is array-like, NOT a real Array!
      return arguments.map((n) => n * 2);
    } catch (err) {
      console.log(
        "1. Calling arguments.map() directly -> Error:",
        err.name,
        "-",
        err.message
      );
    }
  }
  sumIncorrect(1, 2, 3);
  // Correct: use rest parameters `(...nums)` or `Array.from(arguments)`.

  // MISTAKE 2: Expecting reassigning a primitive parameter to update the caller's variable,
  // OR forgetting that mutating a passed object mutates the original object!
  function applyDiscount(price) {
    price = price - 20; // Only reassigns local parameter `price`
    return price;
  }
  const outerPrice = 100;
  applyDiscount(outerPrice);
  console.log(
    "2. Mutating a primitive parameter does NOT change caller variable -> outerPrice:",
    outerPrice
  );

  function promoteUser(userObj) {
    userObj.role = "admin"; // Mutates the shared object reference!
  }
  const outerUser = { name: "Dev", role: "viewer" };
  promoteUser(outerUser);
  console.log(
    "3. Mutating an object parameter DOES change caller object -> outerUser.role:",
    outerUser.role
  );
}

/*
===============================================================================
  I. WHEN SHOULD I USE IT?
===============================================================================
1. Keep functions to 1-3 named parameters whenever possible.
2. When a function needs more than 3 parameters, switch to a single "options object"
   parameter with destructuring (e.g., `function createUser({ name, email, role }) {}`)
   so callers don't have to memorize argument order!
3. Never write new code using the legacy `arguments` object—use ES6 Rest Parameters
   (`...args`) instead, which gives you a real Array and works in arrow functions too.
*/

/*
===============================================================================
  J. IMPORTANT INTERVIEW POINTS
===============================================================================
1. Pass-by-Value in JS (Primitives vs Object References):
   JavaScript ALWAYS passes arguments by value. For primitives (number, string,
   boolean), the value is copied. For objects/arrays, the REFERENCE (memory address)
   is copied—so mutating `obj.prop = ...` affects the caller's object, while
   reassigning `obj = {}` does NOT affect the caller's variable.
2. `arguments` in Regular vs Arrow Functions:
   Regular functions bind their own `arguments` object. Arrow functions do NOT have
   `arguments` (in top-level/module scope, accessing `arguments` inside an arrow
   function throws `ReferenceError: arguments is not defined`, unless nested inside
   a regular function).
3. `fn.length`:
   A function's `.length` property returns the number of parameters BEFORE the first
   parameter with a default value (and excludes `...rest`).
*/

/*
===============================================================================
  K. QUICK REVISION
===============================================================================
- Parameters = placeholders in definition; Arguments = actual values passed on call.
- Missing arguments become `undefined`; extra arguments do not throw errors.
- `arguments` exists in regular functions, is array-like (NOT a real Array), and
  does not exist on arrow functions.
- Reassigning a parameter never changes the caller's variable, but mutating a passed
  object's properties DOES mutate the caller's object.
- Prefer `...rest` parameters over `arguments` in modern JavaScript.
*/

/*
===============================================================================
  L. PRACTICE QUESTIONS
===============================================================================
Question 1:
What does the following code print?
  function demo(a, b, c) {
    console.log(a, b, c, arguments.length);
  }
  demo(10);
Hint: What value do missing parameters receive, and what does `arguments.length` count?
Expected Behavior: Prints `10 undefined undefined 1` (`arguments.length` counts
the arguments actually passed, NOT the parameter count).

Question 2:
What happens if you define a top-level arrow function `const test = () => console.log(arguments);`
inside an ES module (or strict-mode global wrapper without an outer function) and call `test(1, 2)`?
Hint: Do arrow functions create their own `arguments` binding?
Expected Behavior: Throws `ReferenceError: arguments is not defined` because arrow
functions have no `arguments` object and there is no outer regular function to
inherit from.
*/

// === RUN ALL EXAMPLES ===
runBeginnerExample();
runRealWorldExample();
runCommonMistakes();
