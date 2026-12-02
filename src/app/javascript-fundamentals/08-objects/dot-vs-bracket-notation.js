/*
================================================================================
A. CONCEPT NAME: Dot Notation vs Bracket Notation
================================================================================

B. WHAT IS IT?
JavaScript gives us two ways to access, add, or update properties on an object:
1. Dot notation (`obj.name`):
   Used when you know the exact property name at coding time AND that name is a
   "valid JavaScript identifier" (starts with a letter, `_`, or `$`, and has
   no spaces, hyphens, or special symbols).
2. Bracket notation (`obj["name"]` or `obj[keyVariable]`):
   Used when the property name is stored in a variable (dynamic key), or when
   the key contains spaces, hyphens, starts with a digit, or comes from an
   expression.

C. WHY DO WE NEED IT?
In real apps, property names are NOT always clean words like `user.name`:
- HTTP headers look like `"content-type"` or `"x-auth-token"` (contain hyphens).
- CSS / design-system tokens look like `"2xl"` or `"primary-500"` (start with numbers or have hyphens).
- Form inputs in React use ONE shared change handler for 10 fields:
  `setForm({ ...form, [event.target.name]: event.target.value })`.
Without bracket notation, none of these would be possible in JavaScript.

D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
Imagine a wall of numbered lockers at a gym:
- Dot notation is like calling out a fixed, labeled room by name:
  "Open `gym.reception`!" (You must know the exact label beforehand, and the
  label must be a simple single word.)
- Bracket notation is like holding a sticky note in your hand that has a locker
  number or weird label written on it:
  `const note = "Locker #12";` -> `gym[note]`
  Or asking directly for `"Lost & Found"`: `gym["Lost & Found"]`.
  Dot notation can't handle spaces (`gym.Lost & Found` breaks!) or read what's
  written on your sticky note (`gym.note` looks for a locker literally named "note").

E. SYNTAX
--------------------------------------------------------------------------------
const item = {
  title: "Keyboard",
  "in-stock": true,
  "1stTag": "electronics",
};

// Dot notation (static, valid identifier only)
item.title;             // "Keyboard"
item.price = 1999;      // Add/update property

// Bracket notation with string literal (handles spaces, hyphens, leading digits)
item["in-stock"];       // true
item["1stTag"];         // "electronics"

// Bracket notation with a variable (dynamic lookup)
const field = "title";
item[field];            // "Keyboard" (evaluates `field` -> "title")

// Computed property name when creating an object literal
const dynamicKey = "discount";
const promo = { [dynamicKey]: 20 }; // { discount: 20 }
--------------------------------------------------------------------------------
*/

// ============================================================================
// F. EXAMPLES
// ============================================================================

// Example 1 (Beginner-friendly): Static keys vs special-character keys vs
// dynamic key variables.
function basicDotVsBracketExample() {
  console.log("--- Example 1: Basic Dot vs Bracket Notation ---");

  const profile = {
    username: "rohan_dev",
    "full name": "Rohan Mehta",     // Has a space -> MUST use bracket notation
    "favorite-language": "JS",      // Has a hyphen -> MUST use bracket notation
    "1stBadge": "Early Adopter",    // Starts with digit -> MUST use bracket notation
  };

  // 1. Dot notation for clean static keys
  console.log("Dot notation (username):", profile.username);

  // 2. Bracket notation for keys with spaces, hyphens, or leading numbers
  console.log("Bracket (full name):", profile["full name"]);
  console.log("Bracket (favorite-language):", profile["favorite-language"]);
  console.log("Bracket (1stBadge):", profile["1stBadge"]);

  // 3. Dynamic lookup using a variable
  const requestedField = "username";
  console.log("Dynamic bracket `profile[requestedField]`:", profile[requestedField]);

  // Notice what happens if you accidentally use dot notation with the variable name:
  // It looks for a literal property called "requestedField", which doesn't exist!
  console.log("Accidental dot `profile.requestedField`:", profile.requestedField);
}

// Example 2 (Practical real-world): React-style dynamic form state updater,
// HTTP header reader, and locale translation lookup.
function reactFormAndHeadersExample() {
  console.log("\n--- Example 2: React Dynamic Form & HTTP Headers ---");

  // Part A: Simulating a React form state update `[fieldName]: value`
  let formState = {
    email: "",
    fullName: "",
    role: "developer",
  };

  function handleInputChange(state, fieldName, fieldValue) {
    // Computed property `[fieldName]` dynamically updates whichever input changed
    return {
      ...state,
      [fieldName]: fieldValue,
    };
  }

  formState = handleInputChange(formState, "email", "ananya@tech.io");
  formState = handleInputChange(formState, "fullName", "Ananya Verma");
  console.log("Updated formState:", formState);

  // Part B: Reading HTTP headers in Node.js / Next.js Route Handlers
  // HTTP headers use lowercase hyphenated names like "content-type"
  const requestHeaders = {
    "content-type": "application/json",
    "x-request-id": "req_98765",
    accept: "*/*",
  };

  console.log("Content-Type:", requestHeaders["content-type"]);
  console.log("Request ID:", requestHeaders["x-request-id"]);

  // Part C: i18n greeting lookup table using dynamic language code
  const greetings = {
    en: "Welcome back!",
    hi: "Namaste!",
    es: "¡Bienvenido!",
  };

  const userLocale = "hi";
  console.log("Localized greeting:", greetings[userLocale] || greetings.en);
}

// ============================================================================
// G. STEP-BY-STEP EXECUTION (Tracing Example 1)
// ============================================================================
/*
Let's trace `basicDotVsBracketExample()`:
1. `profile` is created with 4 own properties: `"username"`, `"full name"`,
   `"favorite-language"`, and `"1stBadge"`.
2. `profile.username` looks up the literal key `"username"` -> `"rohan_dev"`.
3. `profile["full name"]` evaluates the string `"full name"` and finds `"Rohan Mehta"`.
4. `profile["favorite-language"]` finds `"JS"`.
5. `profile["1stBadge"]` finds `"Early Adopter"`.
6. `const requestedField = "username";` assigns the string `"username"` to `requestedField`.
7. `profile[requestedField]` first evaluates `requestedField` -> `"username"`,
   then reads `profile["username"]` -> `"rohan_dev"`.
8. `profile.requestedField` does NOT evaluate the variable; it looks for the
   literal key `"requestedField"` on `profile`. Since it doesn't exist, JS returns `undefined`.

Expected Output (when running `node dot-vs-bracket-notation.js`):
--------------------------------------------------------------------------------
--- Example 1: Basic Dot vs Bracket Notation ---
Dot notation (username): rohan_dev
Bracket (full name): Rohan Mehta
Bracket (favorite-language): JS
Bracket (1stBadge): Early Adopter
Dynamic bracket `profile[requestedField]`: rohan_dev
Accidental dot `profile.requestedField`: undefined

--- Example 2: React Dynamic Form & HTTP Headers ---
Updated formState: { email: 'ananya@tech.io', fullName: 'Ananya Verma', role: 'developer' }
Content-Type: application/json
Request ID: req_98765
Localized greeting: Namaste!
--------------------------------------------------------------------------------
*/

// ============================================================================
// H. COMMON MISTAKES
// ============================================================================
function commonMistakesDotVsBracket() {
  console.log("\n--- Common Mistakes ---");

  const user = { name: "Kabir", age: 28 };

  // Mistake 1: Using dot notation when the key is inside a variable
  const key = "name";
  console.log("Mistake 1 (WRONG `user.key`):", user.key); // undefined!
  console.log("Mistake 1 (CORRECT `user[key]`):", user[key]); // "Kabir"

  // Mistake 2: Forgetting quotes around a literal key inside brackets
  try {
    // JS treats `age` inside `user[age]` as a variable name, not the string "age"
    // Since `age` variable does not exist, this throws ReferenceError!
    // (Using eval-free reference: accessing an undeclared variable throws ReferenceError)
    const lookup = () => user[undeclaredKey];
    lookup();
  } catch (err) {
    console.log("Mistake 2 Error:", err.name, "-", err.message);
  }
  console.log("Mistake 2 (CORRECT `user['age']`):", user["age"]);

  // Mistake 3: Forgetting that numeric keys are converted to strings
  const statusMessages = {
    200: "OK",
    "404": "Not Found",
  };
  // Both 200 and "200" access the exact same property key `"200"`!
  console.log("Mistake 3 (`statusMessages[200]`):", statusMessages[200]);
  console.log("Mistake 3 (`statusMessages['200']`):", statusMessages["200"]);

  // Mistake 4: Using dot notation with hyphens or spaces causes a SyntaxError.
  // For example: `headers.content-type` is parsed by JS as subtraction:
  // `(headers.content) - (type)`! Always use `headers["content-type"]`.
  const headers = { "content-type": "text/html" };
  console.log("Mistake 4 (CORRECT `headers['content-type']`):", headers["content-type"]);
}

// ============================================================================
// I. WHEN SHOULD I USE IT?
// ============================================================================
/*
- Use DOT notation (`obj.prop`) by default whenever the key name is fixed and
  is a valid JS identifier (cleaner, shorter, easier for editors/TypeScript
  to autocomplete and type-check).
- Use BRACKET notation (`obj[expr]`) whenever:
  1. The property name comes from a variable or expression (`obj[key]`, `obj["user_" + id]`).
  2. The key has spaces, hyphens, dots, or special characters (`headers["content-type"]`).
  3. The key starts with a number (`scores["1st"]` or `httpCodes[404]`).
  4. You are creating a dynamic key inside an object literal (`{ [field]: value }`).
*/

// ============================================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================================
/*
1. Expression evaluation inside `[...]`:
   - Anything inside brackets is evaluated as a JavaScript expression and then
     converted to a string (unless it is a `Symbol`).
   - Classic interview trick:
     ```js
     const a = {};
     const b = { key: "b" };
     const c = { key: "c" };
     a[b] = 123;
     a[c] = 456;
     console.log(a[b]); // 456!
     ```
     Why? Because both `b` and `c` convert to `"[object Object]"` when coerced
     to a string key, so `a[c]` overwrites `a["[object Object]"]`!
2. Performance & Engine Optimization:
   - In modern JS engines (like V8), dot and bracket notation have virtually the
     same speed for constant strings, though dot notation is the standard style
     for static properties.
3. Computed Property Names (ES6):
   - `{ [key]: value }` works directly inside object literals, which is the
     backbone of dynamic form handling in React (`[e.target.name]: e.target.value`).
*/

// ============================================================================
// K. QUICK REVISION
// ============================================================================
/*
- `obj.key` reads the literal property `"key"` (valid identifiers only).
- `obj["my-key"]` reads keys with hyphens, spaces, symbols, or leading numbers.
- `obj[variable]` evaluates `variable` first and uses its string value as the key.
- Never write `obj[key]` without quotes if you meant the literal string `"key"`.
- Object keys (except Symbols) are always converted to strings under the hood.
*/

// ============================================================================
// L. PRACTICE QUESTIONS
// ============================================================================
/*
Question 1:
Given:
  const prices = { apple: 30, "green-tea": 120, "2kg Rice": 180 };
Write code to:
1) Print the price of `apple` using dot notation.
2) Print the price of `"green-tea"` and `"2kg Rice"` using the right notation.
3) Given `const item = "apple";`, print its price dynamically.
Hint: Only valid single-word identifiers work with dot notation.
Expected behavior: Prints `30`, `120`, `180`, and `30`.

Question 2:
Write a function `buildQueryObject(key, value)` that returns a new object with
one dynamic property whose name is `key` and value is `value`.
Hint: Use ES6 computed property syntax `{ [key]: value }`.
Expected behavior:
- `buildQueryObject("category", "books")` -> `{ category: "books" }`
- `buildQueryObject("in-stock", true)` -> `{ "in-stock": true }`
*/

// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
basicDotVsBracketExample();
reactFormAndHeadersExample();
commonMistakesDotVsBracket();
