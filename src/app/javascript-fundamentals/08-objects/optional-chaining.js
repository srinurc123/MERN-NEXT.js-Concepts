/*
================================================================================
A. CONCEPT NAME: Optional Chaining (?., ?.[], ?.())
================================================================================

B. WHAT IS IT?
Optional chaining (`?.`, introduced in ES2020) is a safe way to read nested
properties, access dynamic keys/array items, or call methods that might NOT exist.
If the value right before `?.` is `null` or `undefined` ("nullish"), JavaScript
immediately stops ("short-circuits") and returns `undefined` instead of throwing:
`TypeError: Cannot read properties of undefined` (or `null`).

Three syntax forms:
1. `obj?.prop`       -> safe property access
2. `obj?.[expr]`     -> safe bracket / dynamic key / array index access
3. `func?.(args)`    -> safe function / callback invocation

Combining with Nullish Coalescing (`??`):
`obj?.prop ?? "default"` gives a fallback ONLY when the result is `null` or `undefined`.

C. WHY DO WE NEED IT?
Before `?.`, reading deeply nested API data required long, ugly `&&` guards:
  `const city = user && user.address && user.address.city;`
If you forgot even one guard, your React page or Node.js endpoint would crash at
runtime whenever an optional field was missing or data hadn't loaded yet.

Real project usage:
- React: Safely reading fetched state before loading finishes (`data?.user?.name`),
  or calling optional event callbacks (`props.onClose?.()`).
- Next.js: Safely reading optional search params or CMS blocks
  (`pageData?.seo?.metaTitle ?? "My Site"`).
- Node.js: Safely inspecting nested webhook payloads or error responses
  (`err?.response?.data?.message ?? err.message`).

D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
Imagine asking a friend for the Wi-Fi password at their apartment:
`friend?.apartment?.router?.wifiPassword ?? "Use mobile hotspot"`
- Without `?.`, you storm straight through `friend.apartment.router.wifiPassword`.
  If your friend doesn't have a router yet (`undefined`), you walk straight into
  a wall and crash!
- With `?.`, you check politely at every step:
  "Do you have an apartment? Yes. Does it have a router? No (`undefined`)."
  You calmly stop right there and use `"Use mobile hotspot"` via `??`.

E. SYNTAX
--------------------------------------------------------------------------------
// 1. Property access
const city = user?.address?.city;

// 2. Dynamic property or array index access
const key = "theme";
const theme = user?.settings?.[key];
const firstTag = post?.tags?.[0];

// 3. Optional method / callback call
const result = config?.onSuccess?.("done");

// 4. Combining `?.` with Nullish Coalescing `??` for a fallback value
const displayCity = user?.address?.city ?? "Remote";
--------------------------------------------------------------------------------
*/

// ============================================================================
// F. EXAMPLES
// ============================================================================

// Example 1 (Beginner-friendly): Using `?.`, `?.[]`, `?.()`, and `??` safely
// on an incomplete user profile.
function basicOptionalChainingExample() {
  console.log("--- Example 1: Basic Optional Chaining ---");

  const user = {
    name: "Nikhil",
    address: null,          // Missing address (null!)
    scores: [88, 92],
    credits: 0,             // Important: 0 is a valid number, NOT null/undefined!
    preferences: {
      "dark-mode": true,
    },
    // `greet` method is intentionally omitted
  };

  // 1. `?.` safely returns `undefined` instead of crashing on `user.address.city`
  const city = user?.address?.city;
  console.log("City without fallback:", city);

  // 2. Combine with `??` to provide a clean fallback
  const cityWithFallback = user?.address?.city ?? "City not listed";
  console.log("City with `??` fallback:", cityWithFallback);

  // 3. `?.[]` for dynamic keys, hyphenated keys, and array indexes
  const prefKey = "dark-mode";
  console.log("Dark mode pref:", user?.preferences?.[prefKey]);
  console.log("First score:", user?.scores?.[0]);
  console.log("Missing 5th badge:", user?.badges?.[4] ?? "No badge");

  // 4. `?.()` for calling a method that might not exist
  const greeting = user.greet?.();
  console.log("Optional greet() call:", greeting);

  // 5. Why `??` pairs better with `?.` than `||`:
  // `credits` is 0. `??` keeps 0, whereas `||` would wrongly turn 0 into 100!
  console.log("Credits with `??`:", user?.credits ?? 100);
  console.log("Credits with `||` (buggy for 0!):", user?.credits || 100);
}

// Example 2 (Practical real-world): Handling partial API responses and optional
// React callback props cleanly.
function reactAndApiOptionalChainingExample() {
  console.log("\n--- Example 2: API Payloads & Optional React Callbacks ---");

  // Suppose a backend returns a list of orders, some missing shipping/items
  const apiResponse = {
    status: 200,
    data: {
      orders: [
        {
          id: "ord_1",
          shipping: { city: "Delhi", trackingId: "TRK001" },
          items: [{ title: "USB-C Hub", discount: 0 }],
        },
        {
          id: "ord_2",
          // `shipping` and `items` omitted!
        },
      ],
    },
  };

  apiResponse?.data?.orders?.forEach((order, index) => {
    const city = order?.shipping?.city ?? "Pickup in store";
    const firstItemTitle = order?.items?.[0]?.title ?? "Empty order";
    const discount = order?.items?.[0]?.discount ?? 0;

    console.log(
      `Order #${index + 1} (${order.id}): ${firstItemTitle} | Discount: ${discount}% | Delivery: ${city}`
    );
  });

  // React-style component helper with an optional `onSave` callback prop
  function saveProfileForm(formData, { onSave, onError } = {}) {
    if (!formData?.name) {
      onError?.("Name is required");
      return "Validation failed";
    }
    // Calls `onSave` ONLY if caller passed it; otherwise safely does nothing
    onSave?.(formData);
    return "Saved";
  }

  console.log("Save without callbacks:", saveProfileForm({ name: "Meera" }));
  console.log(
    "Save with onError callback:",
    saveProfileForm({}, { onError: (msg) => console.log("  Callback received error:", msg) })
  );
}

// ============================================================================
// G. STEP-BY-STEP EXECUTION (Tracing Example 1)
// ============================================================================
/*
Let's trace `basicOptionalChainingExample()`:
1. `user` has `address: null`, `credits: 0`, `scores: [88, 92]`, `preferences: { "dark-mode": true }`, and NO `greet` method.
2. `user?.address?.city`:
   - `user` is an object (not nullish) -> reads `user.address`, which is `null`.
   - Next operator is `?.city`. Since the left side (`null`) is nullish, JS
     short-circuits immediately and returns `undefined`. No `TypeError`!
3. `user?.address?.city ?? "City not listed"`:
   - Left side evaluates to `undefined`.
   - `??` sees `undefined` on the left, so it evaluates to `"City not listed"`.
4. `user?.preferences?.[prefKey]` evaluates `prefKey` (`"dark-mode"`) -> `true`.
5. `user?.scores?.[0]` -> `88`.
6. `user?.badges?.[4] ?? "No badge"`: `user.badges` is `undefined`, so `?.`
   short-circuits to `undefined`, and `??` returns `"No badge"`.
7. `user.greet?.()`: `user.greet` is `undefined`, so `?.()` does NOT attempt to
   invoke it and instead returns `undefined`.
8. `user?.credits ?? 100`: `user.credits` is `0`. Since `0` is neither `null`
   nor `undefined`, `??` keeps `0`! (`||` would treat `0` as falsy and return `100`.)

Expected Output (when running `node optional-chaining.js`):
--------------------------------------------------------------------------------
--- Example 1: Basic Optional Chaining ---
City without fallback: undefined
City with `??` fallback: City not listed
Dark mode pref: true
First score: 88
Missing 5th badge: No badge
Optional greet() call: undefined
Credits with `??`: 0
Credits with `||` (buggy for 0!): 100

--- Example 2: API Payloads & Optional React Callbacks ---
Order #1 (ord_1): USB-C Hub | Discount: 0% | Delivery: Delhi
Order #2 (ord_2): Empty order | Discount: 0% | Delivery: Pickup in store
Save without callbacks: Saved
  Callback received error: Name is required
Save with onError callback: Validation failed
--------------------------------------------------------------------------------
*/

// ============================================================================
// H. COMMON MISTAKES
// ============================================================================
function commonMistakesOptionalChaining() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Calling `?.()` on a property that EXISTS, but is NOT a function
  const config = {
    debug: true, // boolean, NOT a function!
  };
  try {
    // `?.()` ONLY guards against `null` or `undefined`!
    // Since `config.debug` is `true` (not nullish), JS tries `true()` -> TypeError!
    config.debug?.();
  } catch (err) {
    console.log("Mistake 1 Error:", err.name, "-", err.message);
  }

  // Mistake 2: Using `?.` on an UNDECLARED root variable
  try {
    // Optional chaining does NOT prevent ReferenceError if the root variable
    // itself was never declared with const/let/var!
    const readMissingRoot = () => notDeclaredVariable?.name;
    readMissingRoot();
  } catch (err) {
    console.log("Mistake 2 Error:", err.name, "-", err.message);
  }

  // Mistake 3: Thinking `?.` works on the left-hand side of an assignment (`=`)
  // Writing `user?.name = "Sam"` is a SYNTAX ERROR!
  // You can only READ or DELETE (`delete user?.temp`) with `?.`, never assign.
  const user = { name: "Sam" };
  if (user) {
    user.name = "Samira"; // Correct: check first before assigning
  }
  console.log("Mistake 3 (Safe conditional assignment):", user.name);

  // Mistake 4: Overusing `?.` on properties that MUST exist (hiding bugs)
  // If `order.id` is guaranteed by your API/TypeScript type, write `order.id`,
  // not `order?.id`—otherwise missing-data bugs silently turn into `undefined`.
  console.log("Mistake 4: Use `?.` only where null/undefined is genuinely possible.");
}

// ============================================================================
// I. WHEN SHOULD I USE IT?
// ============================================================================
/*
- Use `?.` when accessing nested properties on external API responses, CMS data,
  or React state that starts as `null` / `undefined` before data loads.
- Use `?.[index]` or `?.[key]` when reading from optional arrays or dynamic maps.
- Use `callback?.(arg)` in React components and utility functions to invoke
  optional callback props cleanly.
- Pair `?.` with `??` (`user?.plan ?? "free"`) whenever you need a default value
  (especially when `0`, `false`, or `""` are valid values).
- Do NOT spam `?.` everywhere on guaranteed objects (`user?.name` when `user` is
  already validated), as it can hide bugs where a bug leaves something `undefined`.
*/

// ============================================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================================
/*
1. Exact condition for short-circuiting:
   - `?.` checks ONLY for `null` or `undefined` (nullish values).
   - Falsy values like `0`, `""`, `false`, and `NaN` do NOT short-circuit!
2. Short-circuiting skips evaluation of the rest of the chain:
   - Example:
     ```js
     let count = 0;
     const obj = null;
     obj?.[count++]; // `count++` is NEVER executed because `obj` is null!
     // count is still 0
     ```
   - Watch out: `a?.b.c` short-circuits the whole chain ONLY if `a` is nullish!
     If `a` exists (`{}`), `a.b` is `undefined`, and `.c` WILL STILL THROW
     `TypeError` unless you also write `a?.b?.c`!
3. `?.()` still throws if the target is defined but not callable:
   - `{ fn: 123 }.fn?.()` throws `TypeError: ... is not a function`.
   - If you aren't sure whether a value is a function, check `typeof fn === "function"`.
4. Combining `?.` and `??` vs `&&` and `||`:
   - `user?.score ?? 0` safely handles missing `user`, missing `score`, AND `score: 0`.
   - `user && user.score || 0` is verbose and breaks if `score` is `0` or `false`.
5. Assignment restriction:
   - `obj?.prop = value` is invalid syntax (`SyntaxError`).
   - `delete obj?.prop` IS valid (returns `true` if `obj` is nullish).
*/

// ============================================================================
// K. QUICK REVISION
// ============================================================================
/*
- `?.` safely stops and returns `undefined` if the left side is `null` or `undefined`.
- Three forms: `obj?.prop`, `obj?.[key]`, and `fn?.(args)`.
- Pair with `??` (`a?.b ?? defaultVal`) so `0`, `false`, and `""` aren't overwritten.
- `a?.b.c` still crashes if `a` exists and `a.b` is `undefined`—put `?.` at each optional step.
- Never use `?.` on the left side of `=` (assignment).
*/

// ============================================================================
// L. PRACTICE QUESTIONS
// ============================================================================
/*
Question 1:
Given:
  const company = {
    name: "TechNova",
    departments: [{ name: "Engineering", lead: { name: "Asha" } }],
  };
Write safe expressions (using `?.` and `??`) to get:
1) The first department's lead name (fallback: `"Unassigned"`).
2) The second department's lead name (fallback: `"Unassigned"`).
Hint: Use `?.[0]` and `?.[1]` along the chain.
Expected behavior: 1) `"Asha"`, 2) `"Unassigned"`.

Question 2:
Predict what each line does and why:
  const x = null;
  let i = 0;
  console.log(x?.[i++]);
  console.log(i);
  const y = { count: 0 };
  console.log(y?.count ?? 50);
  console.log(y?.count || 50);
Hint: Remember short-circuiting and `??` vs `||`.
Expected behavior: Prints `undefined`, `0`, `0`, `50`.
*/

// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
basicOptionalChainingExample();
reactAndApiOptionalChainingExample();
commonMistakesOptionalChaining();
