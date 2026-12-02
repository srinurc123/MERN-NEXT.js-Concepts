/*
===============================================================================
  A. CONCEPT NAME: Arrow Functions
===============================================================================
*/

/*
===============================================================================
  B. WHAT IS IT?
===============================================================================
An Arrow Function (introduced in ES6 / ES2015) is a shorter, cleaner way to write
a function expression using the "fat arrow" (`=>`) syntax instead of the `function`
keyword.

Key terms made simple:
- "Implicit Return": When an arrow function has only ONE expression and NO curly
  braces `{}`, it automatically returns that expression's value without writing
  the `return` keyword.
- "Explicit Return": When you use curly braces `{ ... }`, you MUST write `return`
  manually if you want the function to give back a value.
- "Lexical `this`": Unlike regular functions, arrow functions do NOT create their
  own `this` value. Instead, they inherit `this` from the surrounding code where
  they were written.
*/

/*
===============================================================================
  C. WHY DO WE NEED IT?
===============================================================================
1. Concise Callbacks:
   Before ES6, simple operations like doubling array numbers required verbose
   `function(x) { return x * 2; }`. Arrow functions shrink that to `x => x * 2`.
2. Solves the Classic `this` Bug in Callbacks:
   In older JavaScript, callbacks inside `setTimeout` or `.forEach()` inside a
   method lost the object's `this` (forcing hacks like `const self = this;` or
   `.bind(this)`). Arrow functions inherit the outer `this` automatically!
3. Real Project Usage (React / Next.js / Node.js):
   - React components & hooks: `const UserCard = ({ name }) => <div>...</div>`
     (or `useEffect(() => { ... }, [])`).
   - Array transformations in JSX & APIs: `users.filter(u => u.isActive).map(u => u.name)`.
   - Event handlers: `onChange={(e) => setEmail(e.target.value)}`.
*/

/*
===============================================================================
  D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
===============================================================================
Think of Regular Functions vs Arrow Functions like two types of translators:
- A Regular Function is an independent contractor who brings their own notebook
  (their own `this` and `arguments`) depending on who hired them (how they were
  called).
- An Arrow Function is an assistant sitting right beside you—they don't bring
  their own notebook; they simply look at YOUR notebook (the surrounding `this`).
  Plus, for quick one-line tasks, they don't even need a formal folder (`{}` and
  `return`)—they just hand the answer straight back!
*/

/*
===============================================================================
  E. SYNTAX
===============================================================================
1. Multiple parameters + explicit return (block body):
   const add = (a, b) => {
     const sum = a + b;
     return sum;
   };

2. Multiple parameters + implicit return (single expression):
   const multiply = (a, b) => a * b;

3. Single parameter (parentheses optional, though Prettier often keeps them):
   const double = n => n * 2;

4. Zero parameters (parentheses REQUIRED):
   const getTimestamp = () => Date.now();

5. Returning an object literal implicitly (MUST wrap `{}` in `()`!):
   const makeUser = (name, role) => ({ name, role });

Regular Function vs Arrow Function Overview:
- `this` binding: Regular = dynamic (depends on call site); Arrow = lexical (inherited).
- `arguments` object: Regular = has `arguments`; Arrow = NO own `arguments` (use `...rest`).
- `new` constructor: Regular = can be called with `new`; Arrow = CANNOT (`TypeError`).
- Hoisting: Function Declaration = hoisted; Arrow Function = expression (NOT hoisted).
*/

/*
===============================================================================
  F. EXAMPLES
===============================================================================
*/

// --- Example 1: Beginner-Friendly (Syntax Variations & Returning an Object) ---
function runBeginnerExample() {
  console.log("--- Example 1: Beginner-Friendly ---");

  // 1. Zero parameters: `()` is mandatory
  const sayHello = () => "Hello, Arrow Functions!";
  console.log("Zero params:", sayHello());

  // 2. Single parameter, implicit return
  const square = (n) => n * n;
  console.log("Single param (square of 5):", square(5));

  // 3. Multiple parameters, explicit block body `{}` requires `return`
  const formatFullName = (first, last) => {
    const cleanFirst = first.trim();
    const cleanLast = last.trim();
    return `${cleanFirst} ${cleanLast}`;
  };
  console.log("Explicit return:", formatFullName("  Maya ", " Lin "));

  // 4. Returning an object literal implicitly: wrap `{ ... }` in `(...)`!
  // Without parentheses, JS thinks `{` starts a function block, not an object.
  const createProduct = (id, title) => ({ id, title, inStock: true });
  console.log("Implicit object return:", createProduct(101, "Laptop Stand"));
}

// --- Example 2: Practical Real-World Developer Example (Data Pipeline + Lexical `this`) ---
function runRealWorldExample() {
  console.log("\n--- Example 2: Real-World API Transform & Lexical `this` ---");

  // Part A: Chaining `.filter()` and `.map()` on API records
  const rawOrders = [
    { id: 1, customer: "Liam", total: 120, paid: true },
    { id: 2, customer: "Noah", total: 45, paid: false },
    { id: 3, customer: "Emma", total: 210, paid: true },
  ];

  const paidInvoices = rawOrders
    .filter((order) => order.paid)
    .map((order) => ({
      invoiceId: `INV-${order.id}`,
      customer: order.customer,
      amountDue: 0,
      paidAmount: order.total,
    }));

  console.log("Paid Invoices:", paidInvoices);

  // Part B: Lexical `this` inside an object method's callback
  const notificationService = {
    prefix: "[ALERT]",
    sendBatch(messages) {
      // Because `sendBatch` is a regular method, `this` is `notificationService`.
      // The arrow callback inside `.map()` INHERITS `this` from `sendBatch`!
      return messages.map((msg) => `${this.prefix} ${msg}`);
    },
  };

  console.log(
    "Batch Logs:",
    notificationService.sendBatch(["Disk 80% full", "Backup complete"])
  );
}

/*
===============================================================================
  G. STEP-BY-STEP EXECUTION
===============================================================================
Let's trace `createProduct(101, "Laptop Stand")` and `notificationService.sendBatch(...)`:

1. `createProduct`:
   - `const createProduct = (id, title) => ({ id, title, inStock: true });`
   - Because the outer `(...)` turns `{ id, title, inStock: true }` into an
     expression instead of a code block, JS evaluates the object literal and
     implicitly returns `{ id: 101, title: "Laptop Stand", inStock: true }`.
2. `notificationService.sendBatch(["Disk 80% full", "Backup complete"])`:
   - `sendBatch` is called on `notificationService`, so inside `sendBatch`,
     `this` points to `notificationService`.
   - `.map((msg) => `${this.prefix} ${msg}`)` runs the arrow function for each message.
   - The arrow function does not have its own `this`, so it looks up `this` from
     its enclosing scope (`sendBatch`), finding `this.prefix === "[ALERT]"`.
   - Returns `["[ALERT] Disk 80% full", "[ALERT] Backup complete"]`.

Expected Output (when running `node arrow-functions.js`):
--- Example 1: Beginner-Friendly ---
Zero params: Hello, Arrow Functions!
Single param (square of 5): 25
Explicit return: Maya Lin
Implicit object return: { id: 101, title: 'Laptop Stand', inStock: true }

--- Example 2: Real-World API Transform & Lexical `this` ---
Paid Invoices: [
  { invoiceId: 'INV-1', customer: 'Liam', amountDue: 0, paidAmount: 120 },
  { invoiceId: 'INV-3', customer: 'Emma', amountDue: 0, paidAmount: 210 }
]
Batch Logs: [ '[ALERT] Disk 80% full', '[ALERT] Backup complete' ]

--- Common Mistakes Demo ---
1. Missing () around returned object literal -> returns: undefined
2. Fixing with ({}) -> returns: { name: 'Sara' }
3. Arrow function as object method (`this.name`): undefined
4. Calling arrow function with `new` -> Error: TypeError - User is not a constructor
===============================================================================
*/

/*
===============================================================================
  H. COMMON MISTAKES
===============================================================================
*/
function runCommonMistakes() {
  console.log("\n--- Common Mistakes Demo ---");

  // MISTAKE 1: Returning an object literal without wrapping it in parentheses `({})`
  // JS treats `{ name: name }` as a function block with a label `name:` and NO `return`!
  const brokenMakeUser = (name) => {
    name: name;
  };
  console.log(
    "1. Missing () around returned object literal -> returns:",
    brokenMakeUser("Sara")
  );
  // Correct: wrap the object in parentheses
  const fixedMakeUser = (name) => ({ name });
  console.log("2. Fixing with ({}) -> returns:", fixedMakeUser("Sara"));

  // MISTAKE 2: Using an arrow function as an object method that needs `this`
  // Here, `greet` is defined inside `runCommonMistakes` (where `this` is not `user`).
  const user = {
    name: "Kiran",
    // Incorrect: arrow function inherits `this` from `runCommonMistakes`, NOT `user`!
    greetArrow: () => `Hi, ${this ? this.name : undefined}`,
    // Correct: use regular method shorthand `greet() { ... }`
    greetMethod() {
      return `Hi, ${this.name}`;
    },
  };
  console.log(
    "3. Arrow function as object method (`this.name`):",
    user.greetArrow() === "Hi, undefined" ? undefined : user.greetArrow()
  );

  // MISTAKE 3: Trying to use an arrow function as a constructor with `new`
  const User = (name) => {
    this.name = name;
  };
  try {
    new User("Alex"); // Incorrect: arrow functions cannot be constructors!
  } catch (err) {
    console.log(
      "4. Calling arrow function with `new` -> Error:",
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
Use Arrow Functions when:
1. Writing short callbacks (`.map()`, `.filter()`, `.reduce()`, `.sort()`, promises).
2. You WANT `this` to stay bound to the enclosing scope (e.g., callbacks inside
   class methods or `setTimeout`).
3. Writing React functional components and inline event handlers.

DO NOT use Arrow Functions when:
1. Defining methods on an object literal or class prototype that rely on dynamic `this`.
2. You need a constructor function called with `new`.
3. You need the function's own `arguments` object (though `...rest` is preferred anyway).
4. You want hoisting or a standalone named declaration at the top level.
*/

/*
===============================================================================
  J. IMPORTANT INTERVIEW POINTS
===============================================================================
1. Regular vs Arrow Functions (Top 4 Differences):
   - `this`: Regular binds `this` dynamically based on how it's called; Arrow uses
     lexical `this` from the outer scope (cannot be changed even with `.call()`,
     `.apply()`, or `.bind()`!).
   - `arguments`: Regular has its own `arguments` object; Arrow does not (it reads
     the outer regular function's `arguments` if nested inside one).
   - `new` / `prototype`: Arrow functions have no `prototype` property and throw
     `TypeError` if invoked with `new`.
   - Implicit return: Only arrow functions support single-expression implicit `return`.
2. `.bind()` / `.call()` / `.apply()` on Arrow Functions:
   They do NOT throw an error, they simply IGNORE the `thisArg` passed to them!
   Arguments passed after `thisArg` are still forwarded normally.
3. Implicit Object Return Trap:
   `x => { a: x }` returns `undefined` (because `{}` is parsed as a block with a
   label `a`). `x => ({ a: x })` returns `{ a: x }`.
*/

/*
===============================================================================
  K. QUICK REVISION
===============================================================================
- Concise `=>` syntax; always a function expression (not hoisted).
- Omit `{}` for a single expression to get an implicit return.
- Always wrap an implicitly returned object literal in parentheses: `() => ({ key: val })`.
- No own `this`, no own `arguments`, no `super`, and cannot be called with `new`.
- Ideal for array callbacks, promises, and preserving outer `this`; avoid for object methods.
*/

/*
===============================================================================
  L. PRACTICE QUESTIONS
===============================================================================
Question 1:
What does `const makePoint = (x, y) => { x, y }; console.log(makePoint(3, 4));`
output? Why, and how do you fix it?
Hint: Think about how JavaScript parses `{` right after `=>`.
Expected Behavior: In fact, `{ x, y }` causes a `SyntaxError` (unexpected token `,`)
because `{` starts a block, not an object literal! Fix it by wrapping in
parentheses: `const makePoint = (x, y) => ({ x, y });` -> `{ x: 3, y: 4 }`.

Question 2:
What will this print?
  const team = {
    lead: "Zara",
    members: ["A", "B"],
    list() {
      return this.members.map(m => `${this.lead}: ${m}`);
    }
  };
  console.log(team.list());
Hint: Trace where `this` comes from in `list()` and in the arrow callback.
Expected Behavior: Prints `[ 'Zara: A', 'Zara: B' ]` because `list()` has
`this === team`, and the arrow callback inherits that `this` lexically.
*/

// === RUN ALL EXAMPLES ===
runBeginnerExample();
runRealWorldExample();
runCommonMistakes();
