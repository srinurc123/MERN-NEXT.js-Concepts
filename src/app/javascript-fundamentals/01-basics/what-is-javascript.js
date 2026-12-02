// ============================================================
// A. CONCEPT NAME: What is JavaScript?
// ============================================================

// ============================================================
// B. WHAT IS IT?
// ============================================================
/*
  JavaScript (often shortened to JS) is a high-level, single-threaded,
  dynamically typed, and JIT-compiled programming language.

  Let's break down every technical term in plain English:
  1. High-level:
     You do not manually manage computer memory (like allocating bytes in C).
     JavaScript handles memory management and garbage collection for you.

  2. Single-threaded:
     JavaScript has ONE main call stack and executes ONE command at a time,
     in order. It cannot run two lines of regular JS code simultaneously on
     the same thread.

  3. Dynamically typed:
     You do not declare variable types ahead of time (unlike Java or TypeScript).
     A variable holds a value, and that value has a type (string, number, boolean,
     etc.). The same variable can hold a number now and a string later.

  4. Interpreted / JIT-compiled (Just-In-Time):
     Traditionally called an "interpreted" language (run line by line without
     a separate build step), modern JS engines like Google's V8 use a JIT
     compiler. They parse code quickly and compile hot (frequently run) parts
     into fast machine code while the program is running.

  5. Browser vs Node.js:
     - In the Browser: JS controls the webpage (DOM manipulation, button clicks,
       fetch requests, animations). It runs inside Chrome (V8), Firefox
       (SpiderMonkey), or Safari (JavaScriptCore).
     - In Node.js: JS runs outside the browser on a server or your terminal.
       It uses Chrome's V8 engine plus C++ bindings to read files, talk to
       databases, and build backend APIs.
*/

// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
/*
  Originally (in 1995), HTML gave a webpage structure, CSS gave it styling,
  and JavaScript was created to make webpages interactive (validate forms,
  show alerts, react to clicks).

  Today, JavaScript is the universal language of full-stack web development:
  - Frontend (React / Next.js):
    Every React component, state update (`useState`), effect (`useEffect`),
    event handler (`onClick`), and client-side routing is JavaScript (or
    TypeScript, which compiles to JavaScript).
  - Backend (Node.js / Express / Next.js API Routes & Server Actions):
    Handles HTTP requests, authentication, database queries, and file I/O
    using the exact same language as the frontend.
  - Why it matters for interviews:
    Understanding JS fundamentals (single-threaded nature, dynamic typing,
    browser vs Node globals) helps you avoid UI freezes, runtime type bugs,
    and Next.js SSR ("window is not defined") errors.
*/

// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
/*
  Think of JavaScript like a single chef working at a small food stall:
  - Single-threaded:
    There is only ONE chef (one call stack). The chef can only chop one
    onion or flip one burger at a time.
  - Asynchronous help (Runtime):
    If a dish needs 10 minutes in the oven, the chef does not stand staring
    at the oven doing nothing (that would block all other customers!).
    Instead, the chef puts it in the oven, sets a timer (Web/Node API),
    and immediately serves the next customer. When the timer rings, the chef
    finishes plating that dish.
  - Dynamically typed:
    Think of a reusable container labeled `orderItem`. Right now you put
    soup in it; later you wash it and put rice in it. The container itself
    does not force only one kind of food—though in a big restaurant, you
    still need to be careful what you pour into it!
*/

// ============================================================
// E. SYNTAX
// ============================================================
/*
  JavaScript statements end with a semicolon (optional in most cases due to
  Automatic Semicolon Insertion, though recommended for clarity).

  // Dynamic typing:
  let data = 42;          // Currently holds a number
  data = "Hello JS";      // Reassigned to a string (valid in JS)

  // Detecting the runtime environment (Browser vs Node.js):
  const isBrowser = typeof window !== "undefined";
  const isNode = typeof process !== "undefined" && process.versions?.node;
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner-friendly): Dynamic Typing & Single-Threaded Order
function example1DynamicAndSequential() {
  console.log("--- Example 1: Dynamic Typing & Single-Threaded Order ---");

  // 1. Dynamic typing: `value` changes type at runtime without any error.
  let value = 100;
  console.log("Step 1 -> value:", value, "| type:", typeof value);

  value = "100";
  console.log("Step 2 -> value:", value, "| type:", typeof value);

  value = true;
  console.log("Step 3 -> value:", value, "| type:", typeof value);

  // 2. Single-threaded execution: JS always runs top-to-bottom synchronously.
  console.log("Task A: Start");
  console.log("Task B: Middle");
  console.log("Task C: End");
}

// Example 2 (Real-world Developer Example): Environment Detection (SSR-safe check)
// In Next.js, components can run on the Node.js server AND in the browser.
// Checking `typeof window` prevents "ReferenceError: window is not defined".
function example2EnvironmentDetection() {
  console.log("\n--- Example 2: Browser vs Node.js Environment Check ---");

  function getClientStorageSummary(key) {
    // `typeof window` is safe even when `window` does not exist!
    if (typeof window !== "undefined" && typeof window.localStorage !== "undefined") {
      return `Browser detected -> can read localStorage for "${key}"`;
    }

    if (typeof process !== "undefined" && process.versions && process.versions.node) {
      return `Node.js (${process.version}) detected -> skipping localStorage for "${key}"`;
    }

    return "Unknown JS runtime";
  }

  console.log(getClientStorageSummary("authToken"));

  // Practical dynamic-type validation before processing API data
  function formatPrice(rawPrice) {
    // Because JS is dynamically typed, an API might send "49.99" instead of 49.99
    const numericPrice = Number(rawPrice);
    if (Number.isNaN(numericPrice)) {
      return "Invalid price";
    }
    return `$${numericPrice.toFixed(2)}`;
  }

  console.log("Numeric input 49.9:", formatPrice(49.9));
  console.log('String input "49.9":', formatPrice("49.9"));
  console.log('Bad input "free":', formatPrice("free"));
}

// Run examples
example1DynamicAndSequential();
example2EnvironmentDetection();

// ============================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================
/*
  Let's trace `example1DynamicAndSequential()` line by line:
  1. `let value = 100;`
     JS allocates a variable named `value` and stores the number `100`.
  2. `console.log("Step 1 -> value:", value, "| type:", typeof value);`
     `typeof 100` evaluates to `"number"`. Prints: `Step 1 -> value: 100 | type: number`.
  3. `value = "100";`
     `value` now points to the string `"100"`. No type error occurs because JS is dynamically typed.
  4. `console.log("Step 2 -> value:", value, "| type:", typeof value);`
     `typeof "100"` evaluates to `"string"`.
  5. `value = true;`
     `value` now holds the boolean `true`.
  6. The three `console.log("Task ...")` lines execute one after another on the single Call Stack.

  Expected Output (when running `node what-is-javascript.js`):
  --- Example 1: Dynamic Typing & Single-Threaded Order ---
  Step 1 -> value: 100 | type: number
  Step 2 -> value: 100 | type: string
  Step 3 -> value: true | type: boolean
  Task A: Start
  Task B: Middle
  Task C: End

  --- Example 2: Browser vs Node.js Environment Check ---
  Node.js (vXX.X.X) detected -> skipping localStorage for "authToken"
  Numeric input 49.9: $49.90
  String input "49.9": $49.90
  Bad input "free": Invalid price
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
function demonstrateCommonMistakes() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Assuming Browser globals (like `window` or `document`) exist in Node.js / Next.js SSR
  // Incorrect:
  // if (window) { ... }  // Throws ReferenceError: window is not defined in Node.js!
  try {
    // Trying to access `window` directly without `typeof`
    // eslint-disable-next-line no-undef
    console.log(window);
  } catch (err) {
    console.log("Mistake 1 Caught (direct window access in Node):", err.message);
  }

  // Correct: Always use `typeof` when checking whether a global exists
  if (typeof window !== "undefined") {
    console.log("Running in Browser");
  } else {
    console.log("Mistake 1 Fixed: Safely detected non-browser environment via typeof window");
  }

  // Mistake 2: Forgetting JS is dynamically typed and accidentally concatenating instead of adding
  const qtyFromInput = "2"; // HTML <input> values are always strings!
  const bonus = 1;

  // Incorrect: "2" + 1 becomes "21" (string concatenation)
  const wrongTotal = qtyFromInput + bonus;
  console.log("Mistake 2 Incorrect ('2' + 1):", wrongTotal, typeof wrongTotal);

  // Correct: Convert string to number explicitly
  const rightTotal = Number(qtyFromInput) + bonus;
  console.log("Mistake 2 Fixed (Number('2') + 1):", rightTotal, typeof rightTotal);
}

demonstrateCommonMistakes();

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
/*
  - Use plain JavaScript for quick scripts, small Node.js utilities, browser
    snippets, and understanding core runtime behavior (because TypeScript
    compiles down to JS anyway!).
  - Always remember JS is single-threaded when writing React or Node.js code:
    never run heavy synchronous loops (like sorting 5 million items or doing
    synchronous `fs.readFileSync` inside an API request handler) on the main
    thread, or you will freeze the UI / block all incoming users.
  - Because JS is dynamically typed, validate external inputs (API payloads,
    form inputs, `process.env` variables) at runtime—or pair JS with TypeScript
    for compile-time safety in larger React/Next.js projects.
*/

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
/*
  1. "Is JavaScript single-threaded or multi-threaded?"
     -> JavaScript itself is single-threaded (one Call Stack). However, the
        environment/runtime (Browser or Node.js) provides background threads
        (Web APIs, libuv thread pool, Web Workers / Worker Threads) so async I/O
        does not block the main thread.
  2. "Is JavaScript interpreted or compiled?"
     -> Modern JavaScript is JIT-compiled (Just-In-Time). Engines like V8
        interpret bytecode quickly at startup (Ignition) and compile hot
        functions into optimized machine code (TurboFan) during execution.
  3. "What is the difference between JavaScript and Node.js?"
     -> JavaScript is the programming language (ECMAScript specification).
        Node.js is a runtime environment that executes JavaScript outside the
        browser and adds server capabilities (`fs`, `http`, `process`, etc.).
  4. "If JS is dynamically typed, is it weakly or strongly typed?"
     -> Dynamically AND weakly typed: variables don't have fixed types, and JS
        performs implicit type coercion (e.g., `"5" - 2 === 3`, `"5" + 2 === "52"`).
*/

// ============================================================
// K. QUICK REVISION
// ============================================================
/*
  - JS is single-threaded: one Call Stack, one synchronous task at a time.
  - JS is dynamically typed: types belong to values, not variable declarations.
  - Modern JS uses JIT compilation (fast startup + optimized machine code).
  - Browser JS has `window`/`document`; Node.js has `global`/`process`/`fs`.
  - Always check `typeof window !== "undefined"` in SSR frameworks like Next.js.
*/

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
/*
  1. Write a function `identifyInput(input)` that accepts any value, logs both
     the value and its runtime `typeof`, and returns `"number-like"` if it is
     a valid number or numeric string (e.g., `42` or `"42"`), otherwise `"other"`.
     Hint: Beware of `typeof NaN === "number"` and empty strings `Number("") === 0`!

  2. Why does running `document.querySelector("#app")` inside a Next.js Server
     Component or Node.js script throw a `ReferenceError`?
     Expected answer: `document` is a Browser Web API (DOM), not part of the
     ECMAScript language or the Node.js runtime.
*/
