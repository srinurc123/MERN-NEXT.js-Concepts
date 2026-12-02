/*
================================================================================
A. CONCEPT NAME: Object.assign and Object Spread Operator ({ ...obj })
================================================================================

B. WHAT IS IT?
Both `Object.assign()` (ES6) and the Object Spread operator `{ ...obj }` (ES2018)
copy own enumerable properties from one or more source objects into an object.
- `Object.assign(target, source1, source2)`
  Copies properties from `source1`, `source2`, ... INTO `target`, MUTATING
  `target`, and returns `target`. (To avoid mutating existing objects, pass a
  fresh `{}` as the first argument: `Object.assign({}, source1, source2)`.)
- Object Spread `{ ...source1, ...source2 }`
  Creates a brand-new object and spreads the properties of `source1` and
  `source2` into it cleanly.

CRITICAL RULE FOR BOTH:
1. Order matters: If two objects share the same key, the LATER one wins!
2. Both perform a SHALLOW COPY: top-level primitive values are copied, while
   nested objects/arrays still share the same memory reference.

C. WHY DO WE NEED IT?
In modern JS apps, we constantly combine default settings with user overrides
or update state without mutating the original object:
- React: Updating state immutably (`setForm({ ...form, email: "a@b.com" })`)
  and forwarding props (`<Button {...props} variant="primary" />`).
- Next.js / Node.js: Merging `DEFAULT_CONFIG` with environment or per-request
  options (`const config = { ...DEFAULT_CONFIG, ...requestOptions }`).
- Libraries & polyfills: `Object.assign` is also used when you intentionally
  want to attach properties onto an existing target object.

D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
Imagine ordering a custom coffee at a café:
- The café has a standard recipe (`defaults`):
  `{ size: "Medium", milk: "Regular", sugarSpoons: 1, iced: false }`
- You give your custom preferences (`overrides`):
  `{ milk: "Oat", iced: true }`
When the barista combines them (`{ ...defaults, ...overrides }`):
- `size` and `sugarSpoons` keep the default values.
- `milk` and `iced` are overwritten by your choices because your choices came
  AFTER the defaults!
If the barista put `defaults` AFTER your choices (`{ ...overrides, ...defaults }`),
the defaults would erase your Oat milk and Iced preference!

E. SYNTAX
--------------------------------------------------------------------------------
const defaults = { theme: "light", retries: 3 };
const userPrefs = { theme: "dark" };

// 1. Object Spread (recommended for creating a new merged object)
const mergedSpread = { ...defaults, ...userPrefs };
// { theme: "dark", retries: 3 }

// 2. Object.assign with `{}` target (non-mutating merge)
const mergedAssign = Object.assign({}, defaults, userPrefs);
// { theme: "dark", retries: 3 }

// 3. Object.assign mutating an existing target
const target = { a: 1 };
Object.assign(target, { b: 2 }); // `target` is now { a: 1, b: 2 }

// 4. Conditional property spread
const isAdmin = true;
const user = {
  name: "Ritu",
  ...(isAdmin ? { role: "admin" } : {}),
};
--------------------------------------------------------------------------------
*/

// ============================================================================
// F. EXAMPLES
// ============================================================================

// Example 1 (Beginner-friendly): Merging defaults + overrides, seeing why order
// matters, and comparing Object.assign({}, ...) vs { ... }.
function basicAssignAndSpreadExample() {
  console.log("--- Example 1: Basic Object.assign & Spread ---");

  const defaultSettings = {
    volume: 70,
    quality: "1080p",
    subtitles: false,
  };

  const userSettings = {
    volume: 45,
    subtitles: true,
  };

  // Correct order: defaults FIRST, overrides SECOND
  const finalWithSpread = { ...defaultSettings, ...userSettings };
  console.log("Final (spread, correct order):", finalWithSpread);

  // Wrong order: overrides FIRST, defaults SECOND (defaults overwrite userSettings!)
  const wrongOrder = { ...userSettings, ...defaultSettings };
  console.log("Wrong order (defaults win!):", wrongOrder);

  // Same merge using Object.assign({}, ...)
  const finalWithAssign = Object.assign({}, defaultSettings, userSettings);
  console.log("Final (Object.assign):", finalWithAssign);

  // Notice defaultSettings was NOT mutated because `{}` was the target
  console.log("Original defaultSettings.volume:", defaultSettings.volume);
}

// Example 2 (Practical real-world): Node.js/Frontend API client config builder
// + conditional header spreading + shallow copy demonstration.
function apiClientConfigAndShallowCopyExample() {
  console.log("\n--- Example 2: API Config Merging & Shallow Copy Behavior ---");

  const DEFAULT_CLIENT_CONFIG = {
    baseUrl: "https://api.example.com",
    timeoutMs: 5000,
    retries: 2,
    headers: {
      "content-type": "application/json",
    },
  };

  function buildRequestConfig(customOptions = {}) {
    const { authToken, headers: customHeaders, ...otherOptions } = customOptions;

    return {
      ...DEFAULT_CLIENT_CONFIG,
      ...otherOptions,
      // Explicitly merge nested `headers` so we don't lose `"content-type"`!
      headers: {
        ...DEFAULT_CLIENT_CONFIG.headers,
        ...customHeaders,
        // Conditionally add Authorization header only if `authToken` is truthy
        ...(authToken ? { authorization: `Bearer ${authToken}` } : {}),
      },
    };
  }

  const reqConfig = buildRequestConfig({
    timeoutMs: 10000,
    authToken: "jwt_secret_123",
    headers: { "x-app-version": "2.1.0" },
  });

  console.log("Built request config:", reqConfig);

  // Shallow copy check:
  const source = { name: "Order #1", meta: { paid: false } };
  const shallowCopy = { ...source };
  shallowCopy.name = "Order #1 (Copy)"; // Primitive top-level: safe
  shallowCopy.meta.paid = true;         // Nested object: shares reference!

  console.log("Shallow copy check -> source.name:", source.name);
  console.log("Shallow copy check -> source.meta.paid (mutated!):", source.meta.paid);
}

// ============================================================================
// G. STEP-BY-STEP EXECUTION (Tracing Example 1)
// ============================================================================
/*
Let's trace `basicAssignAndSpreadExample()`:
1. `defaultSettings` is `{ volume: 70, quality: "1080p", subtitles: false }`.
2. `userSettings` is `{ volume: 45, subtitles: true }`.
3. `{ ...defaultSettings, ...userSettings }`:
   - Creates a fresh empty object `{}`.
   - Copies keys from `defaultSettings`: `volume: 70`, `quality: "1080p"`, `subtitles: false`.
   - Copies keys from `userSettings`: `volume: 45` (overwrites `70`), `subtitles: true` (overwrites `false`).
   - Result: `{ volume: 45, quality: '1080p', subtitles: true }`.
4. `{ ...userSettings, ...defaultSettings }`:
   - Starts with `userSettings` (`volume: 45`, `subtitles: true`).
   - Then `defaultSettings` overwrites `volume` back to `70` and `subtitles` back to `false`!
5. `Object.assign({}, defaultSettings, userSettings)` passes `{}` as the target,
   copies `defaultSettings` then `userSettings` onto `{}` and returns it, leaving
   `defaultSettings` untouched.

Expected Output (when running `node object-assign-and-spread.js`):
--------------------------------------------------------------------------------
--- Example 1: Basic Object.assign & Spread ---
Final (spread, correct order): { volume: 45, quality: '1080p', subtitles: true }
Wrong order (defaults win!): { volume: 70, subtitles: false, quality: '1080p' }
Final (Object.assign): { volume: 45, quality: '1080p', subtitles: true }
Original defaultSettings.volume: 70

--- Example 2: API Config Merging & Shallow Copy Behavior ---
Built request config: {
  baseUrl: 'https://api.example.com',
  timeoutMs: 10000,
  retries: 2,
  headers: {
    'content-type': 'application/json',
    'x-app-version': '2.1.0',
    authorization: 'Bearer jwt_secret_123'
  }
}
Shallow copy check -> source.name: Order #1
Shallow copy check -> source.meta.paid (mutated!): true
--------------------------------------------------------------------------------
*/

// ============================================================================
// H. COMMON MISTAKES
// ============================================================================
function commonMistakesAssignAndSpread() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Forgetting `{}` as the first argument to Object.assign
  const baseDefaults = { theme: "light", lang: "en" };
  // WRONG: Passing `baseDefaults` as the target mutates `baseDefaults` in place!
  const userA = Object.assign(baseDefaults, { theme: "dark" });
  console.log("Mistake 1 (userA):", userA);
  console.log("Mistake 1 (`baseDefaults` was accidentally mutated!):", baseDefaults);

  // Mistake 2: Passing `null` or `undefined` as target to Object.assign
  try {
    // Object.assign requires a non-nullish first argument (`target`)
    Object.assign(undefined, { a: 1 });
  } catch (err) {
    console.log("Mistake 2 Error:", err.name, "-", err.message);
  }
  // Meanwhile, Object Spread handles `null` and `undefined` sources gracefully!
  const maybeExtra = null;
  const safeSpread = { a: 1, ...maybeExtra, ...undefined };
  console.log("Mistake 2 (Spread ignores null/undefined):", safeSpread);

  // Mistake 3: Spreading a string or array into an object by accident
  // Strings and arrays are objects with index keys: `{ ..."hi" }` -> `{ '0': 'h', '1': 'i' }`
  const weirdSpread = { ..."hi" };
  console.log("Mistake 3 (`{ ...'hi' }`):", weirdSpread);

  // Mistake 4: Using `&&` with a falsy non-boolean in conditional spread? No,
  // in `{ ...(flag && { extra: 1 }) }`, if `flag` is `false`, `{ ...false }` is
  // safely `{}`! Still, `flag ? { extra: 1 } : {}` is clearer for beginners
  // because `0 && { extra: 1 }` evaluates to `0` (safe in `{ ...0 }`, risky in JSX!).
  const includeTax = false;
  const invoice = {
    subtotal: 100,
    ...(includeTax ? { tax: 18 } : {}),
  };
  console.log("Mistake 4 (Clean conditional spread):", invoice);
}

// ============================================================================
// I. WHEN SHOULD I USE IT?
// ============================================================================
/*
- Prefer `{ ...obj }` (object spread) in 95% of cases: cloning an object
  shallowly, merging defaults + overrides, and updating React state immutably.
- Use `Object.assign(target, source)` ONLY when you intentionally want to
  mutate an existing `target` object in place (for example, attaching methods to
  a prototype or merging into an already-referenced object).
- Remember: Neither `{ ...obj }` nor `Object.assign` performs a deep copy. If
  you have nested objects that need independent copies, spread each nested level
  manually or use `structuredClone(obj)`.
*/

// ============================================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================================
/*
1. `Object.assign({}, a, b)` vs `{ ...a, ...b }` (Subtle Differences!):
   - Both copy ONLY own enumerable properties (including Symbols).
   - Both perform a shallow copy.
   - `Object.assign(target, src)` triggers **setter functions** on `target`
     (it performs `target[key] = src[key]`).
   - `{ ...src }` uses **defineProperty semantics** on a brand-new object (no
     setters on `Object.prototype` are triggered, and `__proto__` is treated as
     a normal data property rather than changing the prototype).
   - If `src` has a getter (`get x() { return 1; }`), BOTH invoke the getter and
     store the returned value as a plain data property (`{ x: 1 }`).
2. `Object.assign` mutates its FIRST argument and returns it:
   - `const x = Object.assign(a, b);` -> `x === a` is `true`!
   - `const y = Object.assign({}, a, b);` -> `y === a` is `false`.
3. Handling `null` and `undefined`:
   - In `{ ...null, ...undefined }`, both are silently ignored (results in `{}`).
   - In `Object.assign(null, a)`, it throws a `TypeError` (target cannot be
     converted to object). However, `Object.assign({}, null, undefined)` works!
4. Time/Space Complexity:
   - Copying an object with spread or `Object.assign` is `O(n)` where `n` is the
     number of own enumerable keys. Avoid doing `{ ...acc, [k]: v }` inside a
     large `.reduce()` over 50,000 items (`O(n^2)`!)—mutate a fresh accumulator
     inside `.reduce()` or use `Object.fromEntries` instead.
*/

// ============================================================================
// K. QUICK REVISION
// ============================================================================
/*
- `{ ...a, ...b }` creates a new object; `Object.assign(target, a)` mutates `target`.
- Always put defaults FIRST and overrides SECOND: `{ ...defaults, ...overrides }`.
- Both do a SHALLOW copy—nested objects still share references.
- `{ ...null }` and `{ ...undefined }` are safe no-ops; `Object.assign(null, {})` throws.
- Use `...(condition ? { key: val } : {})` to add optional properties cleanly.
*/

// ============================================================================
// L. PRACTICE QUESTIONS
// ============================================================================
/*
Question 1:
Write a function `createUser(overrides)` that merges:
  const defaultUser = { role: "viewer", isActive: true, plan: "free" };
with `overrides` so that any property in `overrides` replaces the default.
Wait: What if someone passes `createUser({ role: undefined })`? Notice spread
will set `role` to `undefined`! Why does that happen?
Hint: Spread copies ALL own keys from `overrides`, even if the value is `undefined`.
Expected behavior: `createUser({ role: "admin" })` ->
`{ role: "admin", isActive: true, plan: "free" }`.

Question 2:
Predict the output of:
  const obj1 = { a: 1, nested: { count: 10 } };
  const obj2 = Object.assign({}, obj1, { a: 2 });
  obj2.nested.count = 99;
  console.log(obj1.a, obj1.nested.count);
Hint: Remember shallow copy!
Expected behavior: Prints `1 99` (`obj1.a` is untouched, `obj1.nested.count` is `99`).
*/

// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
basicAssignAndSpreadExample();
apiClientConfigAndShallowCopyExample();
commonMistakesAssignAndSpread();
