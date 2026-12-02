// ============================================================
// A. CONCEPT NAME: Variables — var vs let vs const
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
A variable is a named container in memory used to store data (values) that your
program can read or change later.

In JavaScript, there are three keywords to declare variables:
1. `var`   - The original keyword (ES5, 1995). Function-scoped, hoisted with
             `undefined`, allows redeclaration and reassignment.
2. `let`   - Introduced in ES6 (2015). Block-scoped, hoisted into the Temporal
             Dead Zone (TDZ), allows reassignment, forbids redeclaration in the
             same scope.
3. `const` - Introduced in ES6 (2015). Block-scoped, hoisted into the TDZ,
             forbids both redeclaration and reassignment of the binding itself
             (though objects/arrays held by `const` can still be mutated).

Quick definitions of technical terms:
- Scope: Where a variable is visible and accessible in your code.
  * Function scope: Accessible anywhere inside the function where it was declared.
  * Block scope: Accessible only inside the nearest `{ ... }` pair (if, for, while, etc.).
- Hoisting: JavaScript's compile-time phase where variable and function declarations
  are registered in memory before code runs line by line.
- TDZ (Temporal Dead Zone): The time between entering a block scope and the line
  where a `let` or `const` variable is declared. Accessing it in this zone throws
  a `ReferenceError`.
- Reassignment vs Mutation:
  * Reassignment = pointing the variable name to a brand-new value (`x = 10`).
  * Mutation = changing the internal contents of an existing object or array
    (`user.name = "Asha"` or `items.push("book")`) without changing the reference.
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
Why did JavaScript add `let` and `const` when `var` already existed?
`var` caused subtle bugs in larger codebases:
1. It leaked out of `if` and `for` blocks because it ignored `{ ... }` block scope.
2. It allowed accidental redeclaration of the same variable name without any error.
3. Accessing a `var` before its declaration silently returned `undefined` instead
   of failing fast with an error, hiding bugs.

Real project usage (React / Next.js / Node.js):
- In the existing `Variables.js` file in the parent folder (`../Variables.js`), the
  component currently writes:
      let name = "srinu";
  Because `name` is never reassigned inside `Variables()`, `const name = "srinu";`
  is preferred! Using `const` signals to teammates and linters (like ESLint's
  `prefer-const`) that this reference will not change.
- In React/Next.js: Use `const` for props destructuring, hooks (`const [count, setCount] = useState(0)`),
  API responses, and helper functions.
- In Node.js: Use `const` for imported modules, Express app instances, config values,
  and database clients. Use `let` only for loop counters, accumulators, or values
  that genuinely get reassigned (like retry counts).
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
Think of variables like labeled storage boxes in an office:
- `var` is a sticky-note box placed in the main office hallway. Anyone in the
  entire department (function) can walk up, erase the label, or even put a
  duplicate box with the exact same label next to it—causing confusion.
- `let` is a personal locker inside one specific room (block `{}`). You can swap
  what is inside the locker (`let score = 0; score = 10;`), but nobody outside
  that room can touch it, and you can't create two lockers with the same name
  in that room.
- `const` is a locked glass display case in that room. You cannot replace the
  entire display case with a different one (no reassignment). However, if the
  case holds a whiteboard (an object or array), you can still write new items
  on that whiteboard (mutation) unless you lock the whiteboard too (`Object.freeze`).
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
var oldStyle = "avoid in modern JS";   // function-scoped, redeclarable, reassignable
let counter = 0;                       // block-scoped, reassignable
counter = 1;                           // valid reassignment

const API_URL = "https://api.example.com"; // block-scoped, must be initialized immediately
// API_URL = "other";                  // TypeError: Assignment to constant variable

const user = { role: "dev" };
user.role = "senior dev";              // valid mutation of object property
// user = { role: "admin" };           // TypeError: Assignment to constant variable
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple / Beginner-Friendly): Scope, Hoisting, and TDZ
function example1ScopeAndHoisting() {
  console.log("--- Example 1: Scope, Hoisting, and TDZ ---");

  // `var` is hoisted and initialized to `undefined`
  console.log("Before var declaration, city =", city); // undefined (no error!)
  var city = "Hyderabad";
  console.log("After var declaration, city =", city);

  // `let` and `const` are hoisted too, but stay in the TDZ until initialized
  try {
    console.log(country); // Accessing inside TDZ throws ReferenceError
  } catch (err) {
    console.log("Accessing `let` in TDZ threw:", err.name, "-", err.message);
  }
  let country = "India";
  console.log("After let declaration, country =", country);

  // Block scope test inside an `if` block
  if (true) {
    var leakedVar = "I escaped the if-block!";
    let blockLet = "I stay inside the if-block";
    const blockConst = "I also stay inside";
    console.log("Inside block:", blockLet, "|", blockConst);
  }

  console.log("Outside block, leakedVar =", leakedVar); // Accessible!
  try {
    // `blockLet` does not exist outside the `if` block
    console.log(blockLet);
  } catch (err) {
    console.log("Outside block, blockLet threw:", err.name, "-", err.message);
  }
}

// Example 2 (Practical / Real-World Developer Example):
// Reassignment vs Mutation in an API / React-style state update + why `const` is preferred
function example2RealWorldConstVsLet() {
  console.log("\n--- Example 2: Practical Reassignment vs Mutation ---");

  // Just like `Variables.js` in the parent folder:
  // `let name = "srinu";` works, but since `name` is never reassigned, `const` is better:
  const developerName = "srinu";
  console.log("Developer:", developerName);

  // `const` prevents accidental reassignment of configuration or state references
  const apiConfig = {
    baseUrl: "https://api.myapp.com",
    retries: 3,
  };

  // Mutating a property inside `const` object IS allowed (reference didn't change)
  apiConfig.retries = 5;
  console.log("Mutated apiConfig:", apiConfig);

  // Reassigning the whole `const` binding is NOT allowed
  try {
    apiConfig = { baseUrl: "https://evil.example.com", retries: 0 };
  } catch (err) {
    console.log("Reassigning const object threw:", err.name, "-", err.message);
  }

  // When SHOULD you use `let`? When the binding itself must change (e.g., retry loop / total)
  let remainingRetries = apiConfig.retries;
  let totalWaitMs = 0;

  for (let attempt = 1; attempt <= 3; attempt++) {
    remainingRetries -= 1;
    totalWaitMs += attempt * 200; // backoff calculation
  }

  console.log("After loop -> remainingRetries:", remainingRetries, "totalWaitMs:", totalWaitMs);
}

example1ScopeAndHoisting();
example2RealWorldConstVsLet();

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================
How JavaScript executes `example1ScopeAndHoisting()`:
1. Creation (Hoisting) Phase inside `example1ScopeAndHoisting`:
   - `var city` is registered and initialized to `undefined`.
   - `var leakedVar` (from the `if` block) is ALSO hoisted to the function scope
     and initialized to `undefined`.
   - `let country` is registered in the function scope, but left UNINITIALIZED (in TDZ).
2. Execution Phase (line by line):
   - Line `console.log(..., city)` prints `undefined` because `city` was pre-initialized.
   - `city = "Hyderabad"` assigns the string; next log prints `"Hyderabad"`.
   - Inside `try`, accessing `country` hits the TDZ, so JS immediately throws a
     `ReferenceError` and jumps to `catch (err)`.
   - `let country = "India"` initializes `country`, ending its TDZ.
   - Entering `if (true) { ... }` creates a new block scope. `blockLet` and
     `blockConst` exist only inside `{ ... }`.
   - `leakedVar` updates the function-scoped variable.
   - After the `if` block closes, `blockLet` and `blockConst` are gone, so reading
     `blockLet` throws `ReferenceError: blockLet is not defined`, while `leakedVar`
     still prints `"I escaped the if-block!"`.

Expected Output (Summary):
--- Example 1: Scope, Hoisting, and TDZ ---
Before var declaration, city = undefined
After var declaration, city = Hyderabad
Accessing `let` in TDZ threw: ReferenceError - Cannot access 'country' before initialization
Inside block: I stay inside the if-block | I also stay inside
Outside block, leakedVar = I escaped the if-block!
Outside block, blockLet threw: ReferenceError - blockLet is not defined

--- Example 2: Practical Reassignment vs Mutation ---
Developer: srinu
Mutated apiConfig: { baseUrl: 'https://api.myapp.com', retries: 5 }
Reassigning const object threw: TypeError - Assignment to constant variable.
After loop -> remainingRetries: 2 totalWaitMs: 1200
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
function demonstrateCommonMistakes() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Using `var` inside a `for` loop with async callbacks (classic bug!)
  // Incorrect:
  // for (var i = 0; i < 3; i++) {
  //   setTimeout(() => console.log("var i:", i), 10); // prints 3, 3, 3!
  // }
  // Why: All 3 callbacks share the SAME function-scoped `i`, which ends at 3.

  // Correct: `let` creates a fresh binding for EACH iteration of the loop
  const simulatedSyncCallbacks = [];
  for (let i = 0; i < 3; i++) {
    simulatedSyncCallbacks.push(() => i);
  }
  console.log("Mistake 1 Fixed (let per iteration):", simulatedSyncCallbacks.map((fn) => fn()));
  // [0, 1, 2]

  // Mistake 2: Declaring `const` without an initial value
  // Incorrect: `const token;` -> SyntaxError: Missing initializer in const declaration
  // Correct:
  const token = null; // or use `let token;` if assigned later
  console.log("Mistake 2 Fixed (initialized const):", token);

  // Mistake 3: Thinking `const` makes an object or array immutable
  const skills = ["JS", "React"];
  skills.push("Next.js"); // Allowed! `const` locks the binding, NOT the array contents
  console.log("Mistake 3 Note (const array mutated):", skills);
  // If you need shallow immutability, use `Object.freeze(["JS", "React"])`.

  // Mistake 4: Using `let` when a variable is never reassigned (like `let name = "srinu"` in Variables.js)
  // Incorrect (noisy intent): `let appTitle = "Dashboard";`
  // Correct (clear intent):
  const appTitle = "Dashboard";
  console.log("Mistake 4 Fixed (prefer const):", appTitle);
}
demonstrateCommonMistakes();

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
Follow this simple 3-step rule in modern JavaScript (React, Next.js, Node.js):
1. Default to `const` for ~90% of your variables (objects, arrays, functions,
   imports, config, React props/state getters). It prevents accidental reassignment
   and makes your intent immediately clear.
2. Switch to `let` ONLY when you know the variable must be reassigned (loop
   counters `for (let i = 0; ...)`, accumulators, flags like `let isLoading = false`,
   or conditional initialization before an `if/else`).
3. Never use `var` in new code. You only need to recognize `var` when reading
   legacy codebases or answering JavaScript interview questions.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. "Are `let` and `const` hoisted?"
   YES! A very common trap is saying "only `var` is hoisted." All three (`var`,
   `let`, `const`) are hoisted during creation. The difference is initialization:
   `var` is initialized to `undefined`, whereas `let` and `const` remain
   uninitialized in the Temporal Dead Zone (TDZ) until execution reaches their line.
2. "What is the Temporal Dead Zone (TDZ)?"
   The zone from the start of the enclosing block until the `let`/`const`
   declaration is evaluated. Even `typeof undeclaredLetVar` throws a `ReferenceError`
   inside the TDZ (whereas `typeof completelyUndeclaredVar` safely returns `"undefined"`!).
3. "What happens with `var` vs `let` in a `for` loop with `setTimeout`?"
   `var` creates one shared variable across all iterations -> logs `3, 3, 3`.
   `let` creates a new lexical binding per iteration -> logs `0, 1, 2`.
4. "Does `const` make an object immutable?"
   No. `const` only prevents reassigning the variable's reference. Properties of
   a `const` object or elements of a `const` array can still be modified. Use
   `Object.freeze()` (shallow) or deep freeze / immutable patterns if needed.
5. "Global `var` attaches to `window` (in browsers), while `let`/`const` do not."
   In browser global scope, `var x = 1` sets `window.x = 1`, whereas `let y = 2`
   lives in the script scope without polluting `window`. (In Node.js modules,
   top-level `var` is module-scoped, not attached to `global`.)
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- `var`: function-scoped, hoisted as `undefined`, redeclarable, avoid in modern code.
- `let`: block-scoped, hoisted in TDZ, reassignable, not redeclarable in same scope.
- `const`: block-scoped, hoisted in TDZ, cannot reassign binding (use by default).
- `const` protects the reference, NOT the contents inside an object or array.
- In `../Variables.js`, `let name = "srinu"` should be `const name = "srinu"` because `name` is never reassigned.
*/

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
/*
Exercise 1: Predict the output BEFORE running it in your head:
  function test() {
    console.log(a);
    // console.log(b); // What happens if uncommented?
    var a = 10;
    let b = 20;
    if (true) {
      var a = 30;
      let b = 40;
      console.log(a, b);
    }
    console.log(a, b);
  }
  Hint: Track which variables share function scope (`var a`) vs block scope (`let b`).
  Expected behavior: Logs `undefined`, then `30 40`, then `30 20`. Uncommenting
  `console.log(b)` at the top throws `ReferenceError` due to TDZ.

Exercise 2: Fix this `const` bug in a mini shopping cart helper:
  const total = 0;
  const items = ["shirt", "shoes"];
  // Task: Add "hat" to `items` and update `total` to 1500 without causing TypeError.
  Hint: Decide which variable needs `let` (reassignment) and which can stay `const` (mutation).
  Expected behavior: `items` stays `const` and uses `.push("hat")`; `total` uses `let`.
*/
