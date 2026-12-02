/*
 * ============================================================================
 * A. CONCEPT NAME: JSON.stringify and JSON.parse
 * ============================================================================
 */

/*
 * ============================================================================
 * B. WHAT IS IT?
 * ============================================================================
 * JSON (JavaScript Object Notation) is a lightweight, text-based data format
 * used to store and exchange data between systems (e.g., frontend <-> backend).
 *
 * - `JSON.stringify(value, replacer?, space?)`:
 *   Converts (SERIALIZES) a JavaScript object/array/value into a JSON-formatted
 *   string so it can be sent over the network or saved to disk / `localStorage`.
 *
 * - `JSON.parse(jsonString, reviver?)`:
 *   Converts (DESERIALIZES / parses) a valid JSON string back into a live
 *   JavaScript value (object, array, string, number, boolean, or null).
 *
 * Remember: JSON is a LANGUAGE-INDEPENDENT string format, NOT JavaScript code!
 * It only supports 6 data types: strings, numbers, booleans, `null`, arrays,
 * and plain key-value objects (with double-quoted `"keys"`).
 */

/*
 * ============================================================================
 * C. WHY DO WE NEED IT?
 * ============================================================================
 * - Problem Solved:
 *   An in-memory JavaScript object lives inside RAM with pointers and methods.
 *   You cannot directly send RAM memory addresses over HTTP or store raw JS
 *   objects in `localStorage` (which only stores strings!). You need a standard
 *   way to turn objects into text and back again.
 *
 * - Real Project Usage (React / Next.js / Node.js):
 *   - Fetch / REST APIs: Sending `body: JSON.stringify(payload)` in `POST`
 *     requests and reading JSON responses (`await res.json()`).
 *   - Browser Storage: `localStorage.setItem("cart", JSON.stringify(cart))` and
 *     reading it back with `JSON.parse(...)` wrapped in `try/catch`.
 *   - Node.js / Logging: Reading `package.json` or config files, formatting logs
 *     with `JSON.stringify(data, null, 2)`.
 */

/*
 * ============================================================================
 * D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
 * ============================================================================
 * Think of shipping a fully assembled LEGO castle across the country:
 * - You can't easily slide the 3D castle through a mail slot as-is.
 * - `JSON.stringify` is like breaking it down and writing step-by-step flat
 *   text instructions on paper (serializing) — though note: battery-powered
 *   motors (`functions`) or invisible stickers (`Symbols` / `undefined`) can't
 *   be written on standard LEGO paper, so they get left behind!
 * - `JSON.parse` is the receiver reading that text paper and rebuilding a fresh
 *   3D castle on their desk (deserializing). If the paper is torn or has typos
 *   (invalid JSON), the builder stops and throws a `SyntaxError`.
 */

/*
 * ============================================================================
 * E. SYNTAX
 * ============================================================================
 *
 * // Serialize JS value -> JSON string
 * const jsonText = JSON.stringify(obj);
 * const prettyText = JSON.stringify(obj, null, 2); // Pretty-print with 2-space indent
 * const filteredText = JSON.stringify(obj, ["id", "name"]); // Whitelist keys
 *
 * // Deserialize JSON string -> JS value (ALWAYS wrap untrusted input in try/catch!)
 * try {
 *   const data = JSON.parse(jsonText);
 * } catch (err) {
 *   // Handle malformed JSON SyntaxError
 * }
 */

/*
 * ============================================================================
 * F. EXAMPLES
 * ============================================================================
 */

// Example 1: Beginner-Friendly — Serialization, Deserialization & What Gets Dropped
function exampleBasicJsonAndDroppedTypes() {
  console.log("--- Example 1: JSON.stringify, JSON.parse & Dropped Types ---");

  const userProfile = {
    id: 42,
    name: "Kabir",
    isActive: true,
    middleName: null, // Kept as `null`
    joinedAt: new Date("2026-03-01T12:00:00Z"), // Converted via .toJSON() -> ISO string!
    bio: undefined, // DROPPED from objects!
    secretSymbol: Symbol("id"), // DROPPED from objects!
    greet() {
      return "Hello!";
    }, // Functions are DROPPED from objects!
    specialNumbers: [1, undefined, NaN, Infinity], // Inside ARRAYS, non-JSON values become `null`!
  };

  // Pretty-print with 2 spaces of indentation
  const jsonString = JSON.stringify(userProfile, null, 2);
  console.log("Serialized JSON string:\n" + jsonString);

  // Parse back into a fresh JS object
  const parsedUser = JSON.parse(jsonString);
  console.log("Parsed object:", parsedUser);
  console.log("Notice joinedAt is now a string, not Date:", typeof parsedUser.joinedAt);
}

// Example 2: Practical Real-World — Safe Storage Helper, Replacer Masking & Reviver
function exampleRealWorldSafeJson() {
  console.log("\n--- Example 2: Safe JSON Parse Helper, Replacer & Reviver ---");

  // 1. Safe parser helper (essential for localStorage, API payloads, cookies, URL params)
  function safeJsonParse(rawText, fallbackValue = null) {
    try {
      return JSON.parse(rawText);
    } catch (err) {
      console.log("safeJsonParse caught invalid JSON ->", err.name, "-", err.message);
      return fallbackValue;
    }
  }

  console.log("Valid parse:", safeJsonParse('{"theme":"dark","page":2}', {}));
  console.log("Corrupt parse fallback:", safeJsonParse("{bad json!}", { theme: "light" }));

  // 2. Using a `replacer` function to hide sensitive fields in server logs
  const authPayload = {
    userId: "u_77",
    email: "dev@example.com",
    password: "SuperSecret123!",
    apiToken: "tok_live_999",
  };

  const redactedLog = JSON.stringify(authPayload, (key, value) => {
    if (key === "password" || key === "apiToken") {
      return "[REDACTED]";
    }
    return value;
  });
  console.log("Redacted log string:", redactedLog);

  // 3. Using a `reviver` function to restore ISO date strings back into Date objects
  const apiResponseText = '{"event":"Launch","date":"2026-12-01T09:30:00.000Z"}';
  const parsedEvent = JSON.parse(apiResponseText, (key, value) => {
    if (key === "date" && typeof value === "string") {
      return new Date(value);
    }
    return value;
  });
  console.log("Revived Date instanceof Date:", parsedEvent.date instanceof Date, "| Year:", parsedEvent.date.getUTCFullYear());
}

/*
 * ============================================================================
 * G. STEP-BY-STEP EXECUTION (Tracing Example 1)
 * ============================================================================
 * 1. `JSON.stringify(userProfile, null, 2)` walks every own enumerable string-keyed
 *    property of `userProfile`:
 *    - `id: 42`, `name: "Kabir"`, `isActive: true`, `middleName: null` -> kept as-is.
 *    - `joinedAt`: `Date` has a built-in `.toJSON()` method, so `stringify` calls
 *      `joinedAt.toJSON()`, producing `"2026-03-01T12:00:00.000Z"`.
 *    - `bio: undefined`, `secretSymbol: Symbol("id")`, `greet: [Function]` ->
 *      all three have no JSON representation, so `stringify` OMITS their keys.
 *    - `specialNumbers: [1, undefined, NaN, Infinity]` -> in arrays, indices
 *      cannot simply vanish without shifting positions, so `undefined`, `NaN`,
 *      and `Infinity` are serialized as `null` -> `[1, null, null, null]`.
 * 2. `JSON.parse(jsonString)` reads the valid JSON text and allocates a brand-new
 *    object in memory with `"joinedAt"` as a plain string.
 *
 * Expected Output when running `node json-stringify-and-parse.js`:
 * --- Example 1: JSON.stringify, JSON.parse & Dropped Types ---
 * Serialized JSON string:
 * {
 *   "id": 42,
 *   "name": "Kabir",
 *   "isActive": true,
 *   "middleName": null,
 *   "joinedAt": "2026-03-01T12:00:00.000Z",
 *   "specialNumbers": [
 *     1,
 *     null,
 *     null,
 *     null
 *   ]
 * }
 * Parsed object: {
 *   id: 42,
 *   name: 'Kabir',
 *   isActive: true,
 *   middleName: null,
 *   joinedAt: '2026-03-01T12:00:00.000Z',
 *   specialNumbers: [ 1, null, null, null ]
 * }
 * Notice joinedAt is now a string, not Date: string
 *
 * --- Example 2: Safe JSON Parse Helper, Replacer & Reviver ---
 * safeJsonParse caught invalid JSON -> SyntaxError - ...
 * Valid parse: { theme: 'dark', page: 2 }
 * Corrupt parse fallback: { theme: 'light' }
 * Redacted log string: {"userId":"u_77","email":"dev@example.com","password":"[REDACTED]","apiToken":"[REDACTED]"}
 * Revived Date instanceof Date: true | Year: 2026
 */

/*
 * ============================================================================
 * H. COMMON MISTAKES
 * ============================================================================
 */
function exampleCommonMistakes() {
  console.log("\n--- Common Mistakes ---");

  // MISTAKE 1: Calling JSON.parse() WITHOUT try/catch on untrusted or stored data
  // Single quotes, trailing commas, unquoted keys, or empty strings crash the app!
  const invalidJsonSamples = [
    "{ name: 'Asha' }", // Single quotes & unquoted key (valid JS, INVALID JSON!)
    '{"a": 1,}', // Trailing comma (valid JS, INVALID JSON!)
    "", // Empty string
  ];

  for (const sample of invalidJsonSamples) {
    try {
      JSON.parse(sample);
    } catch (err) {
      console.log(`Error on ${JSON.stringify(sample)}:`, err.name, "-", err.message);
    }
  }

  // MISTAKE 2: Passing an object with a circular reference to JSON.stringify()
  const nodeA = { name: "Node A" };
  const nodeB = { name: "Node B", parent: nodeA };
  nodeA.child = nodeB; // Circular link: A -> B -> A

  try {
    JSON.stringify(nodeA);
  } catch (err) {
    console.log("Circular reference Error:", err.name, "-", err.message);
  }

  // MISTAKE 3: Passing BigInt directly to JSON.stringify()
  const bigData = { largeId: 9007199254740993n };
  try {
    JSON.stringify(bigData);
  } catch (err) {
    console.log("BigInt Error:", err.name, "-", err.message);
  }

  // MISTAKE 4: Expecting Map or Set to serialize their entries automatically
  const mySet = new Set([1, 2, 3]);
  console.log("Set stringified directly (lost data!):", JSON.stringify(mySet)); // "{}"!
  console.log("Set converted to array first (correct):", JSON.stringify([...mySet])); // "[1,2,3]"
}

/*
 * ============================================================================
 * I. WHEN SHOULD I USE IT?
 * ============================================================================
 * - Use `JSON.stringify` / `JSON.parse` whenever sending data over HTTP APIs,
 *   saving data to `localStorage` / `sessionStorage`, or reading/writing `.json` files.
 * - ALWAYS wrap `JSON.parse()` in `try/catch` when parsing external input
 *   (user input, `localStorage`, query params, third-party webhooks).
 * - Do NOT rely on `JSON.parse(JSON.stringify(obj))` as a general-purpose deep
 *   clone when your objects contain `Date`, `undefined`, `Map`, `Set`, functions,
 *   or circular references — use `structuredClone()` instead.
 */

/*
 * ============================================================================
 * J. IMPORTANT INTERVIEW POINTS
 * ============================================================================
 * 1. What types/properties get dropped or altered by `JSON.stringify`?
 *    - Object properties with values `undefined`, `Function`, or `Symbol` are
 *      completely omitted (and Symbol keys are always ignored).
 *    - Inside arrays, `undefined`, functions, Symbols, `NaN`, and `Infinity`
 *      become `null`.
 *    - `NaN` and `Infinity` in object properties also become `null`.
 *    - `Date` calls `.toJSON()` and becomes an ISO-8601 string.
 *    - `Map` and `Set` have no enumerable own properties, so they serialize as `"{}"`!
 *    - Non-enumerable properties are ignored.
 *
 * 2. What errors can `JSON.stringify` throw?
 *    `TypeError` on circular references OR on `BigInt` values (unless you define
 *    `toJSON` or use a custom replacer). Also throws if a custom `toJSON()` throws.
 *
 * 3. How does custom `.toJSON()` work?
 *    If an object has a `toJSON()` method, `JSON.stringify` calls it first and
 *    serializes whatever `toJSON()` returns (that's how `Date` works!).
 *
 * 4. Why should `JSON.parse` always be wrapped in `try/catch`?
 *    Any malformed JSON (trailing comma, single quotes, truncated network data,
 *    HTML error page returned instead of JSON) throws a synchronous `SyntaxError`
 *    that will crash your program or React render if uncaught.
 */

/*
 * ============================================================================
 * K. QUICK REVISION
 * ============================================================================
 * - `JSON.stringify(val, replacer, space)` turns JS data into a JSON string; `space` pretty-prints.
 * - `JSON.parse(str, reviver)` turns a valid JSON string back into JS values.
 * - Object keys with `undefined`, functions, or `Symbol` values are silently dropped; in arrays they become `null`.
 * - `JSON.stringify` throws `TypeError` on circular references and `BigInt`.
 * - Always wrap `JSON.parse()` in `try/catch` because invalid JSON throws `SyntaxError`.
 */

/*
 * ============================================================================
 * L. PRACTICE QUESTIONS
 * ============================================================================
 * Q1. What will `JSON.stringify({ a: undefined, b: null, c: [undefined, 5], d: () => 1 })` return?
 *     // Hint: Keys with `undefined` and functions are dropped; array elements become `null`.
 *     // Expected behavior: `'{"b":null,"c":[null,5]}'`.
 *
 * Q2. Write a function `toSafeJSON(obj)` that serializes an object WITHOUT
 *     crashing on `BigInt` values (convert `BigInt` to string) and handles
 *     circular references safely (replace repeated reference with `"[Circular]"`).
 *     // Hint: Use a `WeakSet` inside a custom `replacer` passed as the 2nd argument to `JSON.stringify`.
 */

// Run all examples
function runAll() {
  exampleBasicJsonAndDroppedTypes();
  exampleRealWorldSafeJson();
  exampleCommonMistakes();
}

runAll();
