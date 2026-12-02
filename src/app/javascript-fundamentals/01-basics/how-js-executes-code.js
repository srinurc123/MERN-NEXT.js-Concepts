// ============================================================
// A. CONCEPT NAME: How JavaScript Executes Code
// ============================================================

// ============================================================
// B. WHAT IS IT?
// ============================================================
/*
  Before a single line of your JavaScript produces output, the JS Engine
  executes your code through a clear pipeline and inside an "Execution Context":

  1. Parsing & Compilation (Inside V8 / Modern Engines):
     - Parsing: Source code is tokenized and turned into an AST (Abstract Syntax Tree).
     - Ignition (Interpreter): Converts AST into lightweight bytecode and starts running fast.
     - TurboFan (JIT Optimizing Compiler): Watches for "hot" functions (called
       many times with consistent types) and compiles them into super-fast
       machine code.

  2. Execution Context — Two Phases:
     Every time JS runs a script (Global Execution Context) or invokes a function
     (Function Execution Context), it executes in TWO phases:
     - Phase 1: Creation / Memory Phase (Hoisting setup)
       JS scans the scope BEFORE running line 1:
       * `var` declarations are allocated in memory and initialized to `undefined`.
       * `let` and `const` declarations are allocated in memory, but left
         uninitialized in the Temporal Dead Zone (TDZ) until their line runs.
       * Function declarations (`function foo() {}`) are stored with their full
         function body ready to call.
     - Phase 2: Execution Phase
       JS runs the code line by line from top to bottom, assigning actual
       values to variables and invoking functions.
*/

// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
/*
  Knowing how JS creates memory before executing lines explains some of the
  most confusing behaviors in real codebases:
  - Why calling a `function` declaration above where it's written works, while
    calling an arrow function assigned to `const` above its definition throws
    a `ReferenceError`.
  - Why `var` leaks `undefined` instead of crashing early, causing subtle bugs.
  - Why order matters in React components (e.g., declaring helper `const`
    arrow functions before using them inside effects or callbacks, and keeping
    object shapes consistent so JIT optimization stays fast).
*/

// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
/*
  Think of hosting a dinner party (Execution Context) in two phases:
  - Phase 1 (Creation / Prep Phase — before guests arrive):
    You read the whole recipe list and set up empty labeled bowls on the
    counter:
    * A `var` bowl gets filled with plain water (`undefined`) right away.
    * A `let`/`const` bowl has a name tag on it, and a "DO NOT TOUCH YET"
      sticky note (Temporal Dead Zone) until you actually reach that step.
    * A `function` declaration is like a pre-made dish—ready to serve anytime!
  - Phase 2 (Execution Phase — cooking step by step):
    You walk from step 1 to the end, putting real ingredients into each bowl
    when you reach its line, and removing the "DO NOT TOUCH" note on `let`/`const`.
*/

// ============================================================
// E. SYNTAX
// ============================================================
/*
  // Function Declaration -> Fully hoisted during Creation Phase:
  greet(); // Works!
  function greet() { return "Hello"; }

  // `var` -> Hoisted and initialized to `undefined`:
  console.log(a); // undefined (no error, often a bug!)
  var a = 10;

  // `let` / `const` -> Hoisted, but in Temporal Dead Zone until initialized:
  // console.log(b); // ReferenceError: Cannot access 'b' before initialization
  const b = 20;
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner-friendly): Creation Phase vs Execution Phase inside a Scope
function example1PhasesDemo() {
  console.log("--- Example 1: Memory Creation Phase vs Execution Phase ---");

  // 1. Calling a function declaration BEFORE its line in code works
  // because the entire function was stored in memory during Phase 1!
  console.log("Calling add(2, 3) before definition:", add(2, 3));

  // 2. Reading a `var` before its line gives `undefined` (allocated in Phase 1)
  // eslint-disable-next-line no-var, no-use-before-define
  console.log("Reading `legacyCount` (var) before assignment:", legacyCount);

  // 3. Reading a `let`/`const` before its line throws ReferenceError (TDZ)
  try {
    // eslint-disable-next-line no-use-before-define
    console.log(modernCount);
  } catch (err) {
    console.log("Reading `modernCount` (const) before init -> Error:", err.message);
  }

  // Now Phase 2 reaches the actual declarations/assignments:
  // eslint-disable-next-line no-var
  var legacyCount = 5;
  const modernCount = 10;

  console.log("After execution reaches lines -> legacyCount:", legacyCount, "| modernCount:", modernCount);

  function add(x, y) {
    return x + y;
  }
}

// Example 2 (Real-world Developer Example): Order Matters in Function Expressions
// & JIT-friendly consistent shapes
function example2OrderAndJit() {
  console.log("\n--- Example 2: Why Order Matters & JIT-Friendly Patterns ---");

  // In React/Node, developers often write helper functions with `const` arrow syntax.
  // Because `const` is in the TDZ during Phase 1, you MUST declare it before calling it.
  const formatUserBadge = (user) => `[${user.role.toUpperCase()}] ${user.name}`;

  const users = [
    { name: "Meera", role: "admin" },
    { name: "Kabir", role: "editor" },
  ];

  // Notice both objects have the exact same keys in the same order (`name`, `role`).
  // Modern JIT engines (like V8) optimize loops like `.map()` faster when objects
  // share a consistent structure ("hidden class" / shape).
  const badges = users.map(formatUserBadge);
  console.log("Formatted badges:", badges);

  // Nested Function Execution Contexts: each call gets its OWN Creation + Execution phase
  function createInvoice(amount) {
    const taxRate = 0.18; // Created fresh on each call
    const total = amount + amount * taxRate;
    return Number(total.toFixed(2));
  }

  console.log("Invoice 1 (100):", createInvoice(100));
  console.log("Invoice 2 (250):", createInvoice(250));
}

example1PhasesDemo();
example2OrderAndJit();

// ============================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================
/*
  Let's trace `example1PhasesDemo()` inside its Function Execution Context:

  --- PHASE 1: Creation / Memory Phase (before line 1 inside example1PhasesDemo) ---
  - `legacyCount` -> created in memory, initialized to `undefined`
  - `modernCount` -> created in memory, left UNINITIALIZED (in TDZ)
  - `add`         -> created in memory, pointing to `function add(x, y) { return x + y; }`

  --- PHASE 2: Execution Phase (line by line) ---
  1. `console.log(..., add(2, 3))` -> `add` already exists from Phase 1! Creates a new
     Function Execution Context for `add`, returns `5`, pops `add`'s context.
  2. `console.log(..., legacyCount)` -> finds `legacyCount` with value `undefined`.
  3. `try { console.log(modernCount); }` -> `modernCount` exists in memory, but is
     still uninitialized (TDZ), so JS throws `ReferenceError`. `catch` prints it.
  4. `var legacyCount = 5;` -> updates `legacyCount` from `undefined` to `5`.
  5. `const modernCount = 10;` -> initializes `modernCount` to `10` (leaves TDZ).
  6. `console.log(...)` -> prints `5` and `10`.

  Expected Output:
  --- Example 1: Memory Creation Phase vs Execution Phase ---
  Calling add(2, 3) before definition: 5
  Reading `legacyCount` (var) before assignment: undefined
  Reading `modernCount` (const) before init -> Error: Cannot access 'modernCount' before initialization
  After execution reaches lines -> legacyCount: 5 | modernCount: 10

  --- Example 2: Why Order Matters & JIT-Friendly Patterns ---
  Formatted badges: [ '[ADMIN] Meera', '[EDITOR] Kabir' ]
  Invoice 1 (100): 118
  Invoice 2 (250): 295
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
function demonstrateCommonMistakes() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Calling a `var` function expression before its assignment
  // Incorrect:
  try {
    // `sendEmail` is hoisted as `undefined` (because of `var`), NOT as a function!
    // eslint-disable-next-line no-use-before-define, no-var
    sendEmail();
  } catch (err) {
    console.log("Mistake 1 Caught (calling var fn expression early):", err.message);
  }
  // eslint-disable-next-line no-var
  var sendEmail = function () {
    return "Sent!";
  };

  // Mistake 2: Using `const` arrow functions before they are defined in a file/component
  // Incorrect:
  try {
    // eslint-disable-next-line no-use-before-define
    calculateDiscount(100);
  } catch (err) {
    console.log("Mistake 2 Caught (calling const fn before init):", err.message);
  }
  const calculateDiscount = (price) => price * 0.9;

  // Correct: Define `const` helpers BEFORE calling them (or use a `function` declaration)
  console.log("Mistake 2 Fixed (called after definition):", calculateDiscount(100));
}

demonstrateCommonMistakes();

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
/*
  - Always use `const` and `let` instead of `var` so the TDZ catches
    "used-before-defined" bugs immediately instead of silently using `undefined`.
  - Keep `const` arrow helpers declared ABOVE where they are called in your
    modules and React components.
  - Use `function` declarations if you intentionally want top-level helper
    functions readable at the bottom of a file (clean "step-down" readability).
  - Keep object property shapes consistent across iterations so the JIT
    compiler can optimize your hot loops.
*/

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
/*
  1. "Are `let` and `const` hoisted?"
     -> YES! Many candidates wrongly say "no". Both `let` and `const` ARE
        hoisted during the Creation Phase, but unlike `var` (which becomes
        `undefined`), they remain uninitialized in the Temporal Dead Zone (TDZ)
        until execution reaches their declaration line.
  2. "What is the difference between `ReferenceError` and `TypeError` when
     calling a function before its line?"
     -> Calling `const fn = () => {}` early throws `ReferenceError: Cannot access
        'fn' before initialization` (TDZ).
        Calling `var fn = () => {}` early throws `TypeError: fn is not a function`
        (because `fn` is `undefined`!).
  3. "How does V8 execute JS fast if it's dynamic?"
     -> Through JIT compilation: Ignition runs bytecode immediately, and TurboFan
        compiles hot code paths into optimized machine code (and de-optimizes if
        types suddenly change).
*/

// ============================================================
// K. QUICK REVISION
// ============================================================
/*
  - JS runs code in two Execution Context phases: Creation (Memory) -> Execution.
  - Creation Phase allocates variables & functions in memory before line 1 runs.
  - `var` = `undefined`; `let`/`const` = TDZ; `function` declaration = full body.
  - Each function call creates a brand-new Execution Context on the Call Stack.
  - Modern engines parse to AST -> bytecode (Ignition) -> JIT machine code (TurboFan).
*/

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
/*
  1. What will this print, and why?
     var x = 1;
     function test() {
       console.log(x);
       var x = 2;
     }
     test();
     Expected output: `undefined`! Inside `test()`, the local `var x` is hoisted
     to `undefined` during `test`'s Creation Phase, shadowing the outer `x = 1`.

  2. Why does `greet()` work before its definition if written as `function greet() {}`,
     but fail with `TypeError: greet is not a function` if written as
     `var greet = function () {}`?
     Hint: Compare what gets stored in memory during the Creation Phase for a
     function declaration vs a `var` variable.
*/
