/*
===============================================================================
  A. CONCEPT NAME: Rest Parameters
===============================================================================
*/

/*
===============================================================================
  B. WHAT IS IT?
===============================================================================
Rest Parameters (introduced in ES6 / ES2015) use three dots (`...paramName`) in a
function's parameter list to gather "the rest" of the passed arguments into a
single, real JavaScript Array.

Key terms made simple:
- "Rest (`...`) in Function Parameters": Collects multiple individual arguments
  into ONE array inside the function (`function sum(...nums)`).
- "Variadic Function": A function that can accept any number of arguments (0, 1,
  5, or 100), like `Math.max(1, 5, 3)` or `console.log("a", "b", "c")`.
- "Rest vs Spread": They look identical (`...`), but work in opposite directions!
  - REST gathers many separate items INTO one array (in function parameters or
    destructuring).
  - SPREAD unpacks one array/object OUT into separate items (in function calls
    or array/object literals).
*/

/*
===============================================================================
  C. WHY DO WE NEED IT?
===============================================================================
1. Real Array Instead of Legacy `arguments`:
   Before ES6, handling unlimited arguments required the weird array-like
   `arguments` object (no `.map()`, no `.reduce()`, didn't work in arrow functions).
   Rest parameters give you a genuine `Array` directly and work in arrow functions!
2. Clean Separation of Required vs Extra Arguments:
   `function log(level, ...messages)` cleanly puts the first arg in `level` and
   collects ONLY the remaining arguments in `messages` (unlike `arguments`, which
   mixed them all together).
3. Real Project Usage (React / Next.js / Node.js):
   - Wrapper / logger functions: `function logError(context, ...details) {}`
   - React / component prop forwarding (object rest): `function Button({ variant, ...restProps })`
   - Middleware / event emitters / utility math helpers (`sum(...numbers)`).
*/

/*
===============================================================================
  D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
===============================================================================
Imagine packing for a trip with a checklist:
- Fixed slots: `Passport`, `Ticket`.
- A zippered pouch labeled `...otherItems`.
Whatever extra items you hand over after your passport and ticket (charger,
snacks, headphones) all get zipped together into the `otherItems` pouch (an Array).
If you hand over no extra items, the pouch isn't missing—it's just an empty pouch (`[]`)!
*/

/*
===============================================================================
  E. SYNTAX
===============================================================================
  // Gather ALL arguments:
  function collectAll(...items) {
    // `items` is a real Array (e.g. [1, 2, 3] or [])
  }

  // Gather REMAINING arguments after named parameters:
  function announce(winner, runnerUp, ...participants) {
    // `participants` contains everything from the 3rd argument onward
  }

  // Works identically in arrow functions:
  const sum = (...nums) => nums.reduce((acc, n) => acc + n, 0);

  Rule: The rest parameter MUST be the LAST parameter in the list!
*/

/*
===============================================================================
  F. EXAMPLES
===============================================================================
*/

// --- Example 1: Beginner-Friendly (Gathering Numbers & Empty Rest) ---
function runBeginnerExample() {
  console.log("--- Example 1: Beginner-Friendly ---");

  // Rest parameter works seamlessly in an arrow function and gives a real Array
  const sumAll = (...numbers) => {
    console.log("Is `numbers` a real Array?", Array.isArray(numbers), "| values:", numbers);
    return numbers.reduce((total, n) => total + n, 0);
  };

  console.log("Sum of 10, 20, 30:", sumAll(10, 20, 30));
  // If no arguments are passed, `numbers` is an empty array `[]` (never `undefined`!)
  console.log("Sum with 0 args:", sumAll());
}

// --- Example 2: Practical Real-World Developer Example (Rest + Spread Together) ---
function runRealWorldExample() {
  console.log("\n--- Example 2: Real-World Logger & Rest vs Spread ---");

  // Part A: Named parameter + Rest parameter for structured app logging
  function logWithTag(tag, ...messages) {
    const formatted = messages.map((m) => `[${tag}] ${m}`);
    return formatted.join(" | ");
  }
  console.log(logWithTag("AUTH", "Token verified", "User=42", "Role=admin"));

  // Part B: Rest vs Spread in action!
  // Suppose we have an array of scores and want to pass them into a function
  // that uses a rest parameter:
  function buildScoreReport(studentName, ...scores) {
    const highest = Math.max(...scores); // SPREAD: unpacks `scores` array into arguments
    const average = scores.reduce((a, b) => a + b, 0) / scores.length;
    return { studentName, count: scores.length, highest, average };
  }

  const mathScores = [88, 95, 79, 92];
  // SPREAD in the call `...mathScores` unpacks the array -> REST `...scores` packs it back!
  console.log("Score Report:", buildScoreReport("Neha", ...mathScores));
}

/*
===============================================================================
  G. STEP-BY-STEP EXECUTION
===============================================================================
Let's trace `buildScoreReport("Neha", ...mathScores)` step by step:

1. In the function call `buildScoreReport("Neha", ...mathScores)`:
   - `...mathScores` is the SPREAD operator. It expands `[88, 95, 79, 92]` into
     four separate arguments: `buildScoreReport("Neha", 88, 95, 79, 92)`.
2. Inside `buildScoreReport(studentName, ...scores)`:
   - `studentName` receives `"Neha"`.
   - `...scores` is the REST parameter. It gathers the remaining arguments
     (`88, 95, 79, 92`) into a new Array `[88, 95, 79, 92]`.
3. `Math.max(...scores)` uses SPREAD again to pass `88, 95, 79, 92` to `Math.max`,
   returning `95`.
4. `scores.reduce(...)` works directly because `scores` is a real Array, giving
   average `88.5`.
5. Returns `{ studentName: 'Neha', count: 4, highest: 95, average: 88.5 }`.

Expected Output (when running `node rest-parameters.js`):
--- Example 1: Beginner-Friendly ---
Is `numbers` a real Array? true | values: [ 10, 20, 30 ]
Sum of 10, 20, 30: 60
Is `numbers` a real Array? true | values: []
Sum with 0 args: 0

--- Example 2: Real-World Logger & Rest vs Spread ---
[AUTH] Token verified | [AUTH] User=42 | [AUTH] Role=admin
Score Report: { studentName: 'Neha', count: 4, highest: 95, average: 88.5 }

--- Common Mistakes Demo ---
1. Rest parameter rule: must be LAST (e.g., `(first, ...rest)` not `(...rest, last)`)
2. Function.length ignores rest parameter -> length of (a, b, ...rest) is: 2
3. Rest vs arguments: rest excludes named params -> rest: [ 'b', 'c' ] | arguments.length: 3
===============================================================================
*/

/*
===============================================================================
  H. COMMON MISTAKES
===============================================================================
*/
function runCommonMistakes() {
  console.log("\n--- Common Mistakes Demo ---");

  // MISTAKE 1: Placing a rest parameter before another parameter, or having two rest parameters
  // Incorrect syntax (would cause SyntaxError at parse time, so shown in eval/Function):
  //   function bad(...first, last) {}   -> SyntaxError: Rest parameter must be last formal parameter
  //   function bad2(...a, ...b) {}      -> SyntaxError: Rest parameter must be last formal parameter
  try {
    new Function("...first, last", "return first;");
  } catch (err) {
    console.log(
      "1. Rest parameter rule: must be LAST (e.g., `(first, ...rest)` not `(...rest, last)`)"
    );
  }

  // MISTAKE 2: Expecting `fn.length` to include the rest parameter
  function exampleFn(a, b, ...rest) {
    return rest;
  }
  // `fn.length` counts only named parameters before any default or rest parameter!
  console.log(
    "2. Function.length ignores rest parameter -> length of (a, b, ...rest) is:",
    exampleFn.length
  );

  // MISTAKE 3: Confusing what `...rest` holds vs what `arguments` holds
  function compareRestAndArgs(first, ...rest) {
    console.log(
      "3. Rest vs arguments: rest excludes named params -> rest:",
      rest,
      "| arguments.length:",
      arguments.length
    );
  }
  compareRestAndArgs("a", "b", "c");
}

/*
===============================================================================
  I. WHEN SHOULD I USE IT?
===============================================================================
Use Rest Parameters when:
1. Your function can accept a variable number of arguments (`sum(...nums)`,
   `log(level, ...msgs)`).
2. You need Array methods (`.map`, `.filter`, `.reduce`, `.slice`) on incoming
   arguments without converting `arguments`.
3. You are writing an arrow function that needs to accept unlimited arguments.

Prefer a single array parameter `sumArray(numbers)` instead of `sum(...numbers)`
when callers already have an array and never pass individual arguments directly.
*/

/*
===============================================================================
  J. IMPORTANT INTERVIEW POINTS
===============================================================================
1. Rest Parameters vs `arguments` Object (Classic Interview Question):
   - `...rest` is a true `Array` instance (supports `.map`, `.reduce`, etc.);
     `arguments` is an array-like object (`Array.isArray(arguments) === false`).
   - `...rest` contains ONLY the remaining un-named arguments; `arguments` contains
     ALL arguments passed to the function.
   - `...rest` works in arrow functions; `arguments` does not exist in arrow functions.
2. Rest vs Spread (`...`):
   - Rest: in parameter list `function f(...a)` or destructuring `const [x, ...y] = arr`
     -> PACKS items into an array/object.
   - Spread: in function calls `f(...arr)` or literals `[...arr, 4]`
     -> UNPACKS an iterable/object into individual items.
3. Rest Parameter Constraints:
   - Must be the LAST parameter.
   - Cannot have a default value (`function f(...a = []) {}` is a `SyntaxError`).
   - Does NOT count toward `function.length`.
*/

/*
===============================================================================
  K. QUICK REVISION
===============================================================================
- `...rest` collects all remaining arguments into a real Array (empty `[]` if none passed).
- Must be the LAST parameter in the function signature and cannot have a `= default`.
- Works in both regular functions and arrow functions.
- Superior replacement for the legacy `arguments` object.
- Rest PACKS values into a collection; Spread UNPACKS a collection into values.
*/

/*
===============================================================================
  L. PRACTICE QUESTIONS
===============================================================================
Question 1:
What does the following code output?
  function test(a, ...rest) {
    return { a, rest, len: test.length };
  }
  console.log(test("onlyOne"));
Hint: What is `rest` when no extra arguments are passed, and does `.length` count `...rest`?
Expected Behavior: `{ a: 'onlyOne', rest: [], len: 1 }`.

Question 2:
Identify which `...` is REST and which `...` is SPREAD:
  function joinWith(sep, ...words) {
    return [...words].join(sep);
  }
  joinWith("-", ...["a", "b", "c"]);
Hint: Look at where `...` appears: parameter list vs array literal vs function call.
Expected Behavior:
- `...words` in the parameter list is REST (gathers `"a", "b", "c"` into `["a", "b", "c"]`).
- `...words` inside `[...words]` is SPREAD (shallow-copies elements into a new array).
- `...["a", "b", "c"]` in the call is SPREAD (unpacks the array into 3 arguments).
*/

// === RUN ALL EXAMPLES ===
runBeginnerExample();
runRealWorldExample();
runCommonMistakes();
