/*
================================================================================
A. CONCEPT NAME: Object Destructuring
================================================================================

B. WHAT IS IT?
Object destructuring (introduced in ES6) is a concise syntax that lets you
"unpack" properties from an object directly into standalone variables in a
single statement.
Instead of writing:
  const name = user.name;
  const age = user.age;
You write:
  const { name, age } = user;

Key features you can combine in one destructuring pattern:
- Extracting keys: `{ name, age }`
- Renaming variables: `{ name: userName }` (creates `userName`, NOT `name`)
- Default values: `{ role = "guest" }` (used ONLY if property is `undefined`)
- Nested destructuring: `{ address: { city } }`
- Rest properties: `{ id, ...otherFields }` (collects remaining keys into a new object)

C. WHY DO WE NEED IT?
Without destructuring, functions and components become cluttered with repeated
`obj.` or `props.` prefixes.
Real project usage:
- React: Destructuring component props right in the parameter list:
  `function Button({ label, variant = "primary", onClick })`
- Next.js: Destructuring App Router page props & route parameters:
  `export default async function Page({ params, searchParams })`
- Node.js: Extracting environment variables with defaults:
  `const { PORT = 3000, NODE_ENV = "development" } = process.env;`
  and reading `const { email, password } = req.body;` in Express handlers.

D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
Imagine receiving a welcome kit box at a new job:
Inside `welcomeBox`, there are compartments labeled `laptop`, `badge`, and
`stickers`.
Instead of reaching into `welcomeBox.laptop` and `welcomeBox.badge` all day,
you unpack them onto your desk:
- Take `laptop` out -> variable `laptop`
- Take `badge` out, but on your desk you call it `idCard` -> `badge: idCard`
- Look for `waterBottle`, and if the box doesn't have one (`undefined`), grab
  a spare `"Standard Bottle"` -> `waterBottle = "Standard Bottle"`

E. SYNTAX
--------------------------------------------------------------------------------
const user = {
  id: 1,
  name: "Sana",
  role: undefined,
  address: { city: "Jaipur", country: "India" },
};

// 1. Basic extraction
const { id, name } = user;

// 2. Renaming (`sourceKey: localVariableName`)
const { name: userName } = user;

// 3. Default value (only triggers when value is `undefined`)
const { role = "member" } = user;

// 4. Combining rename + default value
const { name: displayName = "Anonymous" } = user;

// 5. Nested destructuring
const { address: { city } } = user; // creates `city`, NOT `address`!

// 6. Rest operator (collects remaining own enumerable properties)
const { id: userId, ...userDetails } = user;

// 7. Function parameter destructuring with safe `= {}` fallback
function greet({ name = "Guest" } = {}) {
  return `Hello, ${name}`;
}
--------------------------------------------------------------------------------
*/

// ============================================================================
// F. EXAMPLES
// ============================================================================

// Example 1 (Beginner-friendly): Extracting keys, renaming, defaults (including
// `undefined` vs `null`), and rest properties.
function basicDestructuringExample() {
  console.log("--- Example 1: Basic Object Destructuring ---");

  const product = {
    id: "prod_10",
    title: "Mechanical Keyboard",
    price: 4500,
    discount: undefined,
    rating: null,
    category: "Peripherals",
  };

  // Extract `title`, rename `price` -> `costInINR`, and set default for `discount`
  const {
    id,
    title,
    price: costInINR,
    discount = 0,     // Triggers because `product.discount` is `undefined`
    rating = 5,       // Does NOT trigger because `product.rating` is `null`!
    inStock = true,   // Triggers because `inStock` does not exist (`undefined`)
    ...remainingProps // Collects `{ category: "Peripherals" }` and unextracted keys
  } = product;

  console.log("ID:", id);
  console.log("Title:", title);
  console.log("Cost (renamed):", costInINR);
  console.log("Discount (defaulted):", discount);
  console.log("Rating (null stays null):", rating);
  console.log("In stock (missing -> default):", inStock);
  console.log("Remaining props (rest):", remainingProps);
}

// Example 2 (Practical real-world): React-style component props destructuring,
// nested API payload destructuring, and Node.js env config pattern.
function reactPropsAndNestedApiExample() {
  console.log("\n--- Example 2: React Props & Nested API Destructuring ---");

  // Simulating a React function component receiving a `props` object
  function renderUserCard({
    user: {
      name: fullName,
      email = "No email provided",
      location: { city = "Remote" } = {}, // Safe fallback if `location` is missing
    },
    showBadge = true,
    ...extraAttributes
  }) {
    const badgeText = showBadge ? "[VERIFIED]" : "";
    return `${fullName} ${badgeText} | ${email} | City: ${city} | Extra: ${JSON.stringify(extraAttributes)}`;
  }

  const cardProps = {
    user: {
      name: "Arjun Rao",
      // email omitted -> uses default "No email provided"
      // location omitted -> uses `= {}` then `city = "Remote"`
    },
    className: "profile-card",
    "data-testid": "user-card-1",
  };

  console.log("Card 1:", renderUserCard(cardProps));

  // Node.js configuration pattern with `process.env`-style object
  const mockEnv = {
    PORT: "8080",
    DB_HOST: "localhost",
  };

  const {
    PORT = "3000",
    NODE_ENV = "development",
    DB_HOST: databaseHost,
  } = mockEnv;

  console.log(`Server Config -> PORT: ${PORT}, ENV: ${NODE_ENV}, DB: ${databaseHost}`);
}

// ============================================================================
// G. STEP-BY-STEP EXECUTION (Tracing Example 1)
// ============================================================================
/*
Let's trace `basicDestructuringExample()`:
1. `product` is created with keys `id`, `title`, `price`, `discount: undefined`,
   `rating: null`, `category`.
2. In the destructuring assignment:
   - `id` reads `product.id` -> `"prod_10"`.
   - `title` reads `product.title` -> `"Mechanical Keyboard"`.
   - `price: costInINR` reads `product.price` (`4500`) and stores it in a new
     variable named `costInINR`. (No variable named `price` is created.)
   - `discount = 0` checks `product.discount === undefined`. It IS `undefined`,
     so `discount` gets `0`.
   - `rating = 5` checks `product.rating === undefined`. Since `rating` is `null`
     (`null !== undefined`), the default is skipped and `rating` becomes `null`.
   - `inStock = true` finds `product.inStock` is `undefined`, so `inStock` becomes `true`.
   - `...remainingProps` creates a NEW object containing every own enumerable
     key on `product` that was NOT already extracted (`discount`, `rating`, `category`).
     Wait—careful! `discount` and `rating` WERE matched in the pattern, so only
     `category` was NOT mentioned in the pattern! Therefore `remainingProps` is
     `{ category: "Peripherals" }`.

Expected Output (when running `node object-destructuring.js`):
--------------------------------------------------------------------------------
--- Example 1: Basic Object Destructuring ---
ID: prod_10
Title: Mechanical Keyboard
Cost (renamed): 4500
Discount (defaulted): 0
Rating (null stays null): null
In stock (missing -> default): true
Remaining props (rest): { category: 'Peripherals' }

--- Example 2: React Props & Nested API Destructuring ---
Card 1: Arjun Rao [VERIFIED] | No email provided | City: Remote | Extra: {"className":"profile-card","data-testid":"user-card-1"}
Server Config -> PORT: 8080, ENV: development, DB: localhost
--------------------------------------------------------------------------------
*/

// ============================================================================
// H. COMMON MISTAKES
// ============================================================================
function commonMistakesDestructuring() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Thinking `{ name: userName }` creates a variable called `name`
  const person = { name: "Isha" };
  const { name: userName } = person;
  console.log("Mistake 1 (`userName`):", userName);
  try {
    // `name` is the property key on `person`, NOT a declared variable!
    // Accessing `name` throws ReferenceError:
    const check = () => name;
    check();
  } catch (err) {
    console.log("Mistake 1 Error:", err.name, "-", err.message);
  }

  // Mistake 2: Destructuring a nested object when the parent property is undefined
  const apiResult = { status: 200 }; // `data` is missing
  try {
    // WRONG: Tries to destructure `user` from `undefined`
    const { data: { user } } = apiResult;
    console.log(user);
  } catch (err) {
    console.log("Mistake 2 Error:", err.name, "-", err.message);
  }
  // CORRECT: Provide `= {}` fallback for the parent level
  const { data: { user: safeUser = "Guest" } = {} } = apiResult;
  console.log("Mistake 2 (CORRECT with `= {}`):", safeUser);

  // Mistake 3: Calling a function with destructured params without `= {}` default
  function badGreet({ name = "Friend" }) {
    return `Hi ${name}`;
  }
  try {
    // WRONG: Calling badGreet() passes `undefined`, crashing destructuring!
    badGreet();
  } catch (err) {
    console.log("Mistake 3 Error:", err.name, "-", err.message);
  }
  // CORRECT: Add `= {}` after the parameter pattern
  function goodGreet({ name = "Friend" } = {}) {
    return `Hi ${name}`;
  }
  console.log("Mistake 3 (CORRECT `goodGreet()`):", goodGreet());

  // Mistake 4: Reassigning existing variables without wrapping in parentheses `(...)`
  // `{ a, b } = obj;` is a SyntaxError because JS thinks `{` starts a block!
  let host = "";
  let port = 0;
  const server = { host: "127.0.0.1", port: 5000 };
  ({ host, port } = server); // Parentheses are REQUIRED here
  console.log("Mistake 4 (Reassigned with parens):", host, port);
}

// ============================================================================
// I. WHEN SHOULD I USE IT?
// ============================================================================
/*
- Use destructuring whenever you read 2 or more properties from an object
  (API responses, config objects, React props).
- Use parameter destructuring in React components and utility functions with
  named options (`createServer({ port = 3000, cors = true } = {})`).
- Use `{ id, ...rest }` when you want to omit 1 or 2 keys from an object
  immutably (e.g., removing `password` or forwarding `...restProps` to a DOM element).
- Avoid deeply nested destructuring (3+ levels) if it hurts readability or if
  intermediate objects can be `null`—use optional chaining (`?.`) instead.
*/

// ============================================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================================
/*
1. Default values ONLY trigger on `undefined` (strictly `=== undefined`):
   - `null`, `0`, `""`, and `false` do NOT trigger default values!
   - Example: `const { count = 10 } = { count: 0 };` -> `count` is `0`.
   - Example: `const { role = "user" } = { role: null };` -> `role` is `null`.
2. Nested destructuring does NOT create a variable for the outer key:
   - `const { address: { city } } = user;` creates ONLY `city`. `address` is NOT
     defined as a variable (unless you also write `address` separately:
     `const { address, address: { city } } = user;`).
3. What if a nested property is `null` instead of `undefined`?
   - `const { data = {} } = { data: null };` -> `data` stays `null`! So
     `const { data: { user } = {} } = { data: null };` WILL STILL THROW a
     `TypeError` because `null` bypasses the `= {}` default!
4. Dynamic key destructuring:
   - You can destructure a computed key too:
     `const key = "name"; const { [key]: value } = user;`
5. Rest element rules:
   - `...rest` MUST be the last item in the destructuring pattern, and it
     creates a shallow copy of all remaining own enumerable properties.
*/

// ============================================================================
// K. QUICK REVISION
// ============================================================================
/*
- `{ a, b } = obj` extracts `obj.a` and `obj.b` into local variables.
- `{ a: newName }` renames `a` to `newName` (no `a` variable is created).
- `{ a = 10 }` sets a default ONLY when `obj.a === undefined` (not `null`).
- Always add `= {}` when destructuring function parameters (`fn({ a } = {})`)
  or nested levels that might be missing.
- `{ unwanted, ...kept } = obj` is a clean immutable way to omit keys.
*/

// ============================================================================
// L. PRACTICE QUESTIONS
// ============================================================================
/*
Question 1:
Given:
  const response = {
    status: 200,
    payload: { id: 99, title: "Learn JS", tags: ["es6", "objects"] },
  };
In a single destructuring statement:
- Extract `id` renamed as `postId`
- Extract `title`
- Extract `author` with a default value of `"Unknown"`
- Do NOT create a `payload` variable
Hint: Use nested destructuring `{ payload: { id: postId, ... } }`.
Expected behavior: `postId === 99`, `title === "Learn JS"`, `author === "Unknown"`.

Question 2:
Write a function `formatButton({ label, disabled = false, ...attrs } = {})`
that returns a string like: `"Button(Save, disabled=false, keys=className,type)"`.
Test it both with `{ label: "Save", className: "btn", type: "submit" }` AND
with no arguments `formatButton()` without throwing an error.
Hint: Provide a default for `label = "Submit"` inside the pattern too.
Expected behavior: `formatButton()` returns `"Button(Submit, disabled=false, keys=)"`.
*/

// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
basicDestructuringExample();
reactPropsAndNestedApiExample();
commonMistakesDestructuring();
