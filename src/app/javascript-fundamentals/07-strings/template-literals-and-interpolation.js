/*
  =============================================================================
  A. CONCEPT NAME: Template Literals and String Interpolation
  =============================================================================
*/

/*
  =============================================================================
  B. WHAT IS IT?
  =============================================================================
  Template literals are strings wrapped in backticks (`...`) instead of single
  ('...') or double ("...") quotes.

  They give JavaScript strings three superpowers:
  1. String Interpolation: Embedding variables or any JS expression directly
     inside a string using `${expression}` (replacing clunky `+` concatenation).
  2. Multi-line Strings: Pressing Enter inside backticks creates real newlines
     without needing `\n`.
  3. Tagged Templates: Calling a function right before a backtick string
     (e.g., `tag\`hello \${name}\``) so the function can inspect or transform the
     static parts and dynamic values separately.
*/

/*
  =============================================================================
  C. WHY DO WE NEED IT?
  =============================================================================
  Before ES6 (2015), building dynamic strings in JavaScript was painful and
  error-prone. You had to join pieces with `+`, carefully manage spaces, and
  use `\n` everywhere for multi-line text.

  Real project usage:
  - React / Next.js: Conditional Tailwind CSS class names:
    `className={\`btn \${isActive ? "bg-blue-600" : "bg-gray-200"}\`}`
  - API Fetch URLs:
    `fetch(\`/api/users/\${userId}/orders?status=\${status}\`)`
  - Node.js / Emails / Logs: Building clean error messages, SQL/GraphQL queries
    (via tagged templates like `gql\`...\``), or styled-components (`styled.div\`...\``).
*/

/*
  =============================================================================
  D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
  =============================================================================
  Think of a fill-in-the-blank wedding invitation or boarding pass template:
  "Hello __________, your flight __________ departs at __________."

  With old `+` concatenation, it's like cutting paper strips with scissors and
  taping them together one piece at a time:
  "Hello " + name + ", your flight " + flight + " departs at " + time + "."

  With template literals, you write ONE smooth card with clearly marked slots:
  `Hello ${name}, your flight ${flight} departs at ${time}.`
  JavaScript automatically fills every `${...}` slot for you!
*/

/*
  =============================================================================
  E. SYNTAX
  =============================================================================
  // 1. Variable & Expression Interpolation
  const msg = `Hello, ${name}! Next year you turn ${age + 1}.`;

  // 2. Multi-line String (preserves newlines and indentation!)
  const email = `Hi Team,
  Deployment succeeded.
  Thanks!`;

  // 3. Tagged Template
  function myTag(strings, ...values) {
    // `strings` = array of static text chunks
    // `values`  = array of evaluated ${...} expressions
    return "...";
  }
  const result = myTag`Static ${dynamic1} more static ${dynamic2}`;
*/

/*
  =============================================================================
  F. EXAMPLES
  =============================================================================
*/

// Example 1: Beginner-Friendly - Interpolation, Expressions, and Multi-line Strings
function templateLiteralBasics() {
  console.log("--- Example 1: Interpolation, Expressions & Multi-line ---");

  const user = "Kiran";
  const itemsInCart = 3;
  const pricePerItem = 450;

  // Any valid JS expression can go inside `${...}`: math, ternary, function calls
  const summary = `Hi ${user}! You have ${itemsInCart} items.
Total: ₹${itemsInCart * pricePerItem} (${itemsInCart > 2 ? "Free shipping!" : "₹50 shipping"})`;

  console.log(summary);

  // Notice you can also use single & double quotes freely inside backticks without escaping!
  const quoteExample = `She said, "It's super clean!"`;
  console.log("Quotes inside backticks:", quoteExample);
}

// Example 2: Practical Real-World Developer Example - Dynamic API URL + Tagged Template Escaper
function realWorldApiAndTaggedTemplate() {
  console.log("\n--- Example 2: API URL Builder & Safe HTML Tagged Template ---");

  // Part A: Building dynamic React/Next.js API endpoints & Tailwind classes
  const baseUrl = "https://api.example.com";
  const resource = "products";
  const page = 2;
  const isAdmin = true;

  const endpoint = `${baseUrl}/v1/${resource}?page=${page}&role=${isAdmin ? "admin" : "user"}`;
  console.log("Generated API URL:", endpoint);

  // Part B: Tagged template function that safely escapes HTML special characters
  // (This is how libraries prevent XSS attacks when interpolating user input!)
  function safeHTML(strings, ...values) {
    const escape = (val) =>
      String(val)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");

    // Combine static string pieces with escaped dynamic values
    return strings.reduce((acc, str, idx) => {
      const val = idx < values.length ? escape(values[idx]) : "";
      return acc + str + val;
    }, "");
  }

  const untrustedUsername = '<script>alert("hack")</script>';
  const renderedCard = safeHTML`<div class="user">Welcome, ${untrustedUsername}!</div>`;

  console.log("Safe HTML output:", renderedCard);
}

/*
  =============================================================================
  G. STEP-BY-STEP EXECUTION
  =============================================================================
  Let's trace `safeHTML\`<div class="user">Welcome, \${untrustedUsername}!</div>\``:
  1. JS splits the template literal around `${...}` into two arrays:
     - `strings`: `['<div class="user">Welcome, ', '!</div>']` (length 2)
     - `values`:  `['<script>alert("hack")</script>']` (length 1)
  2. JS invokes `safeHTML(strings, ...values)`.
  3. Inside `.reduce()`:
     - Iteration `idx = 0`: `str` is `'<div class="user">Welcome, '`.
       `values[0]` is escaped to `'&lt;script&gt;alert("hack")&lt;/script&gt;'`.
       `acc` becomes `'<div class="user">Welcome, &lt;script&gt;alert("hack")&lt;/script&gt;'`.
     - Iteration `idx = 1`: `str` is `'!</div>'`. Since `idx` (1) is not `< values.length` (1),
       `val` is `""`.
       `acc` becomes `'<div class="user">Welcome, &lt;script&gt;alert("hack")&lt;/script&gt;!</div>'`.
  4. `renderedCard` holds the safe, escaped HTML string.

  Expected Output (when running `node template-literals-and-interpolation.js`):
  --- Example 1: Interpolation, Expressions & Multi-line ---
  Hi Kiran! You have 3 items.
  Total: ₹1350 (Free shipping!)
  Quotes inside backticks: She said, "It's super clean!"

  --- Example 2: API URL Builder & Safe HTML Tagged Template ---
  Generated API URL: https://api.example.com/v1/products?page=2&role=admin
  Safe HTML output: <div class="user">Welcome, &lt;script&gt;alert("hack")&lt;/script&gt;!</div>
*/

/*
  =============================================================================
  H. COMMON MISTAKES
  =============================================================================
*/
function commonMistakesDemo() {
  console.log("\n--- Common Mistakes ---");

  const name = "Riya";

  // Mistake 1: Using single or double quotes with `${...}` (it does NOT interpolate!)
  const wrongQuotes = "Hello ${name}";
  console.log("Mistake 1 (double quotes):", wrongQuotes); // Prints literal "Hello ${name}"

  // Correct: use backticks
  const rightQuotes = `Hello ${name}`;
  console.log("Mistake 1 (backticks):", rightQuotes);     // Prints "Hello Riya"

  // Mistake 2: Putting a statement (like `if` or `for`) inside `${...}`
  // `${...}` ONLY accepts EXPRESSIONS (things that evaluate to a value), NOT statements!
  // Example of invalid syntax (commented out because it causes a SyntaxError at parse time):
  // const bad = `Status: ${if (true) { "OK" }}`; // SyntaxError!
  // Correct: use a ternary expression `condition ? a : b`:
  const isOk = true;
  const good = `Status: ${isOk ? "OK" : "FAIL"}`;
  console.log("Mistake 2 (ternary instead of if):", good);

  // Mistake 3: Accidental extra leading spaces in multi-line template literals
  function buildIndentedBlock() {
    const text = `Line 1
      Line 2 has unwanted spaces!`;
    return text;
  }
  console.log("Mistake 3 (indentation preserved):\n" + buildIndentedBlock());

  // Mistake 4: Interpolating an undefined variable throws ReferenceError
  try {
    // @ts-ignore - intentional runtime ReferenceError demonstration
    const broken = `User: ${nonExistentUser}`;
    console.log(broken);
  } catch (err) {
    console.log("Mistake 4 Caught Error:", err.name, "-", err.message);
  }
}

/*
  =============================================================================
  I. WHEN SHOULD I USE IT?
  =============================================================================
  - ALWAYS prefer template literals when combining strings with variables or
    expressions (cleaner than `"a" + b + "c"`).
  - Use for multi-line messages, logs, markdown, or SQL/HTML templates.
  - Use plain `'...'` or `"..."` when the string has NO variables and is a single
    line (e.g., object keys, import paths, simple action constants).
  - Use tagged templates when building reusable DSLs (GraphQL `gql`, CSS-in-JS
    `styled`, sanitization, or localization/i18n).
*/

/*
  =============================================================================
  J. IMPORTANT INTERVIEW POINTS
  =============================================================================
  1. "What can go inside `${...}`?"
     -> Any valid JavaScript EXPRESSION (variables, math, ternary `?:`, function
        calls, even nested template literals!). Statements (`if`, `for`, `let`)
        are NOT allowed and throw a `SyntaxError`.
  2. "How does JavaScript convert non-strings inside `${...}`?"
     -> It implicitly coerces the expression result to a string (similar to
        `String(value)`). Objects without custom `toString()` become `"[object Object]"`.
        Note: `Symbol("id")` inside `${sym}` throws a `TypeError`!
  3. "What are the arguments received by a tagged template function?"
     -> First argument: an array of static string segments (`strings`), which also
        has a special `strings.raw` property containing unescaped backslashes (`\n` stays `\n`).
        Remaining arguments: the evaluated values from each `${...}` placeholder.
  4. "Does `strings` always have length `values.length + 1`?"
     -> Yes! Even if the template starts or ends with `${val}`, `strings` has an
        empty string `""` at the start or end.
*/

/*
  =============================================================================
  K. QUICK REVISION
  =============================================================================
  - Backticks `` `...` `` enable `${expression}` interpolation and true multi-line strings.
  - `${...}` accepts expressions (like ternaries and function calls), never `if`/`for` statements.
  - Using `${var}` inside `'...'` or `"..."` prints literal `${var}` — always check for backticks.
  - Multi-line template literals keep all indentation spaces and newline characters.
  - Tagged templates (`fn\`a \${x} b\``) pass `(stringsArray, ...values)` for custom formatting or escaping.
*/

/*
  =============================================================================
  L. PRACTICE QUESTIONS
  =============================================================================
  Q1. Write a function `formatOrderBadge(orderId, amount, isPaid)` using a
      single template literal that returns:
      `"Order #104 | ₹799 | Status: PAID"` (or `"UNPAID"` if `isPaid` is false).
      Hint: Use a ternary operator inside `${...}`.

  Q2. Write a tagged template function `highlight(strings, ...values)` that wraps
      every interpolated value in `**` (markdown bold).
      Example: `highlight\`User \${"Ananya"} logged in from \${"Pune"}\``
      Expected output: `"User **Ananya** logged in from **Pune**"`.

  Q3. What does `` `Value: ${[1, 2, 3]} and ${{ a: 1 }}` `` produce?
      Expected output: `"Value: 1,2,3 and [object Object]"`. Why? Because JS
      calls `.toString()` on arrays and plain objects during interpolation.
*/

// =============================================================================
// RUN ALL EXAMPLES
// =============================================================================
templateLiteralBasics();
realWorldApiAndTaggedTemplate();
commonMistakesDemo();
