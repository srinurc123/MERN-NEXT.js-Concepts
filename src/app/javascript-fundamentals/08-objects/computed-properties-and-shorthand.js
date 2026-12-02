/*
 * ============================================================================
 * A. CONCEPT NAME: Property Shorthand, Method Shorthand & Computed Properties
 * ============================================================================
 */

/*
 * ============================================================================
 * B. WHAT IS IT?
 * ============================================================================
 * ES6 (ES2015) introduced three clean syntax shortcuts inside object literals `{ ... }`:
 *
 * 1. Property Value Shorthand (`{ name }`):
 *    When a variable name is identical to the object key name you want to create,
 *    you can write `{ name }` instead of `{ name: name }`.
 *
 * 2. Method Shorthand (`greet() {}`):
 *    When defining a function as an object property, you can omit the `: function`
 *    keyword and write `greet() { ... }` instead of `greet: function() { ... }`.
 *
 * 3. Computed Property Names (`{ [keyExpr]: value }`):
 *    Wrapping an expression in square brackets `[ ... ]` inside an object literal
 *    lets JavaScript evaluate that expression dynamically at runtime and use its
 *    result as the property key!
 */

/*
 * ============================================================================
 * C. WHY DO WE NEED IT?
 * ============================================================================
 * - Problem Solved:
 *   1. Before ES6, building objects from variables required noisy repetition:
 *      `return { id: id, email: email, role: role };`
 *   2. Dynamic keys could NOT be written directly inside `{ ... }`. You had to
 *      create an empty object first, then mutate it:
 *      `const obj = {}; obj[dynamicKey] = value; return obj;`
 *
 * - Real Project Usage (React / Next.js / Node.js):
 *   - React Form Handlers: Updating state immutably for multiple inputs with one
 *     handler: `setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))`.
 *   - Redux / Zustand / API Payloads: Constructing payloads cleanly with `{ userId, token }`.
 *   - Node.js / Express: Building dynamic query filters, response maps, or
 *     service objects with concise methods.
 */

/*
 * ============================================================================
 * D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
 * ============================================================================
 * Think of packing labeled moving boxes:
 * - Property Shorthand: You already have items tagged `books`, `cups`, `laptop`.
 *   Instead of saying "Put `books` in the box labeled `books`", you just say
 *   "Pack `{ books, cups, laptop }`" — the label matches the variable name!
 * - Method Shorthand: Instead of attaching a separate sticky note saying
 *   "action: function open()", you just write "open()" right on the box.
 * - Computed Property: You have a blank label maker `[fieldName]`. Whatever name
 *   the customer types at the counter (e.g., `"shippingAddress"` or `"billingZip"`),
 *   the label maker prints that exact key onto the box at runtime.
 */

/*
 * ============================================================================
 * E. SYNTAX
 * ============================================================================
 *
 * 1. Property Shorthand:
 *    const name = "Asha";
 *    const age = 26;
 *    const user = { name, age }; // Same as { name: name, age: age }
 *
 * 2. Method Shorthand:
 *    const counter = {
 *      count: 0,
 *      increment() { this.count += 1; }, // Same behavior as `increment: function() {}`
 *    };
 *
 * 3. Computed Property Names:
 *    const field = "email";
 *    const record = {
 *      [field]: "asha@example.com",
 *      [`has_${field}`]: true, // Any valid JS expression works inside [ ]
 *    };
 */

/*
 * ============================================================================
 * F. EXAMPLES
 * ============================================================================
 */

// Example 1: Beginner-Friendly — Property Shorthand & Method Shorthand
function exampleBasicShorthand() {
  console.log("--- Example 1: Property & Method Shorthand ---");

  const username = "kiran_dev";
  const role = "frontend";
  const yearsExp = 1;

  // Property shorthand + Method shorthand combined
  const developer = {
    username, // same as username: username
    role, // same as role: role
    yearsExp, // same as yearsExp: yearsExp

    // Method shorthand (note: uses regular function binding for `this`, NOT arrow!)
    introduce() {
      return `Hi, I am ${this.username}, a ${this.role} dev with ${this.yearsExp} yr exp.`;
    },
  };

  console.log("Developer object:", developer);
  console.log("Greeting:", developer.introduce());
}

// Example 2: Practical Real-World — React-style Form State Handler & Dynamic Keys
function exampleRealWorldFormHandler() {
  console.log("\n--- Example 2: Computed Properties in a Form Handler ---");

  // Initial form state (like React's useState)
  let formState = {
    fullName: "",
    email: "",
    country: "India",
  };

  // Single reusable change handler for ALL form inputs
  function handleInputChange(currentState, fieldName, fieldValue) {
    // Spread keeps existing fields; [fieldName] dynamically overwrites only the changed key
    return {
      ...currentState,
      [fieldName]: fieldValue,
    };
  }

  // Simulate user typing into different fields
  formState = handleInputChange(formState, "fullName", "Priya Sharma");
  formState = handleInputChange(formState, "email", "priya@dev.io");

  console.log("Updated formState:", formState);

  // Another real-world use: Indexing an array of objects by ID into a lookup map
  const users = [
    { id: "u_101", name: "Rohan" },
    { id: "u_102", name: "Meera" },
  ];

  const usersById = users.reduce((acc, user) => {
    return {
      ...acc,
      [user.id]: user, // Computed key uses each user's dynamic `id`
    };
  }, {});

  console.log("Users lookup map:", usersById);
}

/*
 * ============================================================================
 * G. STEP-BY-STEP EXECUTION (Tracing Example 2)
 * ============================================================================
 * 1. `formState` starts as `{ fullName: "", email: "", country: "India" }`.
 * 2. First call: `handleInputChange(formState, "fullName", "Priya Sharma")`:
 *    - `...currentState` copies all existing properties into a brand-new object.
 *    - `[fieldName]` evaluates `fieldName` -> `"fullName"`.
 *    - `"fullName": "Priya Sharma"` overwrites the empty `fullName` copied earlier.
 *    - Returns `{ fullName: "Priya Sharma", email: "", country: "India" }`.
 * 3. Second call: `handleInputChange(formState, "email", "priya@dev.io")`:
 *    - Copies `formState` and dynamically sets key `"email"` to `"priya@dev.io"`.
 * 4. In `users.reduce(...)`:
 *    - Iteration 1: `acc` is `{}`; `[user.id]` evaluates to `"u_101"`, adding `"u_101": { id: "u_101", name: "Rohan" }`.
 *    - Iteration 2: `[user.id]` evaluates to `"u_102"`, adding `"u_102": { id: "u_102", name: "Meera" }`.
 *
 * Expected Output when running `node computed-properties-and-shorthand.js`:
 * --- Example 1: Property & Method Shorthand ---
 * Developer object: {
 *   username: 'kiran_dev',
 *   role: 'frontend',
 *   yearsExp: 1,
 *   introduce: [Function: introduce]
 * }
 * Greeting: Hi, I am kiran_dev, a frontend dev with 1 yr exp.
 *
 * --- Example 2: Computed Properties in a Form Handler ---
 * Updated formState: {
 *   fullName: 'Priya Sharma',
 *   email: 'priya@dev.io',
 *   country: 'India'
 * }
 * Users lookup map: {
 *   u_101: { id: 'u_101', name: 'Rohan' },
 *   u_102: { id: 'u_102', name: 'Meera' }
 * }
 */

/*
 * ============================================================================
 * H. COMMON MISTAKES
 * ============================================================================
 */
function exampleCommonMistakes() {
  console.log("\n--- Common Mistakes ---");

  const dynamicKey = "age";

  // MISTAKE 1: Forgetting square brackets `[ ]` for a dynamic key
  const wrongObj = { dynamicKey: 25 }; // Creates key literally named "dynamicKey"!
  const rightObj = { [dynamicKey]: 25 }; // Evaluates variable -> key named "age"
  console.log("Wrong (missing []):", wrongObj);
  console.log("Right (with []):", rightObj);

  // MISTAKE 2: Using an arrow function instead of method shorthand when you need `this`
  const userWithArrow = {
    name: "Vikram",
    sayHi: () => {
      // Arrow functions do NOT have their own `this`; `this` comes from outer scope
      return `Arrow this.name = ${this?.name}`;
    },
  };
  const userWithMethod = {
    name: "Vikram",
    sayHi() {
      // Method shorthand gets `this` bound to `userWithMethod` when called as `obj.sayHi()`
      return `Method this.name = ${this.name}`;
    },
  };
  console.log(userWithArrow.sayHi()); // undefined
  console.log(userWithMethod.sayHi()); // Vikram

  // MISTAKE 3: Using property shorthand with an undeclared variable
  try {
    // eslint-disable-next-line no-eval
    eval("const broken = { nonExistentVar };");
  } catch (err) {
    console.log("Error:", err.name, "-", err.message);
  }
}

/*
 * ============================================================================
 * I. WHEN SHOULD I USE IT?
 * ============================================================================
 * - Use Property Shorthand (`{ id, name }`) whenever your variable name already
 *   matches the desired object key — it makes code cleaner and less error-prone.
 * - Use Method Shorthand (`save() {}`) for object methods (unless you specifically
 *   want an arrow function to preserve an outer `this`, e.g., inside a class field).
 * - Use Computed Properties (`{ [key]: val }`) whenever the property name comes
 *   from a variable, parameter, template literal, or `Symbol`.
 */

/*
 * ============================================================================
 * J. IMPORTANT INTERVIEW POINTS
 * ============================================================================
 * 1. Can computed property names be Symbols or expressions?
 *    Yes! `[Symbol.iterator]() {}` or `[prefix + "_id"]: 123` are valid.
 *    If the expression evaluates to a non-string/non-Symbol (like a number or
 *    object), JS converts it to a string using `toString()` (e.g., `1` -> `"1"`,
 *    `{}` -> `"[object Object]"`).
 *
 * 2. What is the difference between method shorthand `fn() {}` and `fn: function() {}`?
 *    Both bind `this` dynamically based on the caller. However, true ES6
 *    method shorthand (`fn() {}`) is NOT a constructor (`new obj.fn()` throws a
 *    `TypeError`) and has an internal `[[HomeObject]]` allowing it to use `super`.
 *
 * 3. What happens if a computed property key duplicates an earlier key in the
 *    same object literal?
 *    The later property wins and overwrites the earlier one (in strict and
 *    non-strict mode in ES6+).
 *
 * 4. How is `{ [name]: value }` used in React state updates?
 *    It enables a single `handleChange(e)` function to handle dozens of form
 *    inputs via `{ ...state, [e.target.name]: e.target.value }`.
 */

/*
 * ============================================================================
 * K. QUICK REVISION
 * ============================================================================
 * - `{ a, b }` is shorthand for `{ a: a, b: b }` (requires `a` and `b` to be defined).
 * - `greet() {}` is method shorthand; binds `this` to the object, cannot be called with `new`.
 * - `{ [expr]: val }` evaluates `expr` dynamically to determine the property key.
 * - Forgetting `[ ]` creates a literal key with the variable's name instead of its value.
 * - Computed properties are essential for immutable dynamic updates in React/Redux.
 */

/*
 * ============================================================================
 * L. PRACTICE QUESTIONS
 * ============================================================================
 * Q1. What will this log?
 *     const a = "score";
 *     const obj = { a, [a]: 99 };
 *     console.log(obj);
 *     // Hint: One property uses shorthand `a`, the other uses computed `[a]`.
 *     // Expected behavior: `{ a: 'score', score: 99 }`.
 *
 * Q2. Write a function `createError(code, message)` that returns an object with:
 *     - `code` and `message` using property shorthand
 *     - a dynamic key `ERR_${code}` set to `true` using computed properties
 *     - a `format()` method using method shorthand that returns `"[code] message"`.
 *     // Hint: `{ code, message, [`ERR_${code}`]: true, format() { ... } }`.
 */

// Run all examples
function runAll() {
  exampleBasicShorthand();
  exampleRealWorldFormHandler();
  exampleCommonMistakes();
}

runAll();
