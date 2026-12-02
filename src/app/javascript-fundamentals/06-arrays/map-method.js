/*
================================================================================
06-ARRAYS: THE map METHOD
================================================================================
*/

// ============================================================================
// A. CONCEPT NAME
// ============================================================================
// The map Method (1-to-1 Transformation, Returning a New Array of the Same
// Length, Immutability, and React `.map()` List Rendering Concept)


// ============================================================================
// B. WHAT IS IT?
// ============================================================================
/*
`Array.prototype.map()` creates and returns a BRAND-NEW array populated with the
results of calling a callback function on every element in the calling array.

Key properties:
- 1-to-1 Transformation: Every input element produces exactly ONE output element.
- Same Length: If the input array has 5 items, the returned array ALWAYS has 5
  items (unless the array is sparse).
- Immutable (Non-Mutating): `map()` does NOT modify the original array itself
  (as long as your callback doesn't manually mutate nested objects inside it).
- Chainable: Because it returns a new array, you can chain `.filter()`, `.sort()`,
  `.slice()`, or `.join()` directly after it.
*/


// ============================================================================
// C. WHY DO WE NEED IT?
// ============================================================================
/*
In modern JavaScript (especially React, Next.js, and Node.js APIs), we rarely
render or store raw data in the exact shape it arrives. We constantly reshape data:
- Formatting API user records (`{ first, last }` -> `{ fullName }`).
- Adding tax/discounts to product prices.
- Extracting IDs or labels for dropdown options.

Real project usage:
- React / Next.js: Transforming an array of data objects into UI elements or
  component props (e.g., rendering a list of product cards where each item maps
  to one card with a unique `key`).
- Node.js / Backend: Converting database models into safe DTOs (Data Transfer
  Objects) before sending JSON to the client (stripping passwords, formatting dates).
*/


// ============================================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================================
/*
Imagine a factory assembly line with a stamping machine:
- You feed 4 blank metal plates (`[plate1, plate2, plate3, plate4]`) into the
  machine.
- The machine transforms each plate one by one (stamping a serial number on it)
  and outputs 4 finished plates on a new tray.
- Input count === Output count (4 in -> 4 out).
- The original blank plates are not overwritten; you get a new tray of stamped
  plates.
*/


// ============================================================================
// E. SYNTAX
// ============================================================================
/*
const newArray = originalArray.map(function (element, index, array) {
  return transformedElement; // MUST return a value!
});

// Concise arrow function (implicit return):
const doubled = [1, 2, 3].map((n) => n * 2); // [2, 4, 6]

// Returning an object literal with arrow function (wrap `{}` in `()`!):
const wrapped = [1, 2].map((n) => ({ id: n }));
*/


// ============================================================================
// F. EXAMPLES
// ============================================================================

// Example 1: Beginner-Friendly — Transforming Numbers & Verifying Immutability
function beginnerMapExample() {
  console.log("--- Example 1: Beginner map Basics ---");

  const pricesUSD = [10, 25, 50, 100];
  const exchangeRate = 83; // e.g., USD -> INR

  // 1-to-1 transformation: each USD price maps to one INR price
  const pricesINR = pricesUSD.map(function (price) {
    return price * exchangeRate;
  });

  console.log("Prices in INR:", pricesINR); // [830, 2075, 4150, 8300]
  console.log("Original USD intact:", pricesUSD); // [10, 25, 50, 100]
  console.log("Same length?", pricesUSD.length === pricesINR.length); // true
}

// Example 2: Practical Developer Example — API DTO Shaping & React List Rendering Pattern
function practicalReactAndApiMapExample() {
  console.log("\n--- Example 2: API DTO & React List Rendering Pattern ---");

  // Raw users from a Node.js database query (contains sensitive passwordHash!)
  const dbUsers = [
    { id: "u1", firstName: "Aarav", lastName: "Sharma", role: "admin", passwordHash: "secret1" },
    { id: "u2", firstName: "Maya", lastName: "Patel", role: "editor", passwordHash: "secret2" },
    { id: "u3", firstName: "Liam", lastName: "Chen", role: "viewer", passwordHash: "secret3" },
  ];

  // A) Backend DTO mapping: return new safe objects WITHOUT mutating `dbUsers`
  const publicUsers = dbUsers.map(function (user) {
    return {
      id: user.id,
      fullName: user.firstName + " " + user.lastName,
      isAdmin: user.role === "admin",
    };
  });
  console.log("Safe Public DTOs:", publicUsers);

  // B) React `.map()` list-rendering pattern (simulated without JSX):
  // In React, you write: `users.map((user) => <li key={user.id}>{user.fullName}</li>)`
  // Here is the exact same 1-to-1 transformation into virtual UI descriptor strings/objects:
  const renderedListItems = publicUsers.map(function (user, index) {
    return {
      key: user.id, // Always use a stable unique ID (prefer user.id over index!)
      position: index + 1,
      html: `<li data-key="${user.id}">${user.fullName}${user.isAdmin ? " (Admin)" : ""}</li>`,
    };
  });

  console.log("Simulated React list items:", renderedListItems);

  // C) Immutable state update in React: updating ONE item by id using map()
  const updatedUsers = publicUsers.map(function (user) {
    // Return a new object for the matching id; keep other references untouched
    if (user.id === "u2") {
      return { ...user, isAdmin: true };
    }
    return user;
  });
  console.log("After promoting u2 immutably:", updatedUsers);
  console.log("Original publicUsers[1].isAdmin still:", publicUsers[1].isAdmin); // false
}


// ============================================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================================
/*
Let's trace `beginnerMapExample()` line by line:
1. `const pricesUSD = [10, 25, 50, 100];` -> Input array of length 4.
2. `const exchangeRate = 83;`
3. `pricesUSD.map(callback)` creates a brand-new empty result array `[]` of size 4 internally:
   - Index 0: Calls `callback(10, 0, pricesUSD)` -> returns `10 * 83 = 830` -> stored at `result[0]`.
   - Index 1: Calls `callback(25, 1, pricesUSD)` -> returns `25 * 83 = 2075` -> stored at `result[1]`.
   - Index 2: Calls `callback(50, 2, pricesUSD)` -> returns `50 * 83 = 4150` -> stored at `result[2]`.
   - Index 3: Calls `callback(100, 3, pricesUSD)` -> returns `100 * 83 = 8300` -> stored at `result[3]`.
4. `map` returns `[830, 2075, 4150, 8300]`, assigned to `pricesINR`.
5. `pricesUSD` remains `[10, 25, 50, 100]`, proving immutability.

Expected Output for `beginnerMapExample()`:
--- Example 1: Beginner map Basics ---
Prices in INR: [ 830, 2075, 4150, 8300 ]
Original USD intact: [ 10, 25, 50, 100 ]
Same length? true
*/


// ============================================================================
// H. COMMON MISTAKES
// ============================================================================

function commonMistakesExample() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Forgetting `return` inside curly braces `{ ... }` -> produces [undefined, ...]
  const nums = [1, 2, 3];
  const forgotReturn = nums.map((n) => {
    n * 2; // Missing `return`!
  });
  console.log("Mistake 1 (forgot return):", forgotReturn); // [undefined, undefined, undefined]
  // Correct: either add `return` or omit `{}` for implicit return
  const correctMap = nums.map((n) => n * 2);
  console.log("Mistake 1 (correct):", correctMap); // [2, 4, 6]

  // Mistake 2: Arrow function returning an object literal without parentheses `()`
  // `n => { id: n }` parses `{}` as a function block with a label `id:`, returning undefined!
  const brokenObjects = nums.map((n) => {
    id: n;
  });
  console.log("Mistake 2 (missing parens around object):", brokenObjects); // [undefined, undefined, undefined]
  // Correct: wrap the object literal in parentheses `({ ... })`
  const validObjects = nums.map((n) => ({ id: n }));
  console.log("Mistake 2 (correct with parens):", validObjects); // [{ id: 1 }, { id: 2 }, { id: 3 }]

  // Mistake 3: Mutating existing objects inside `.map()`!
  // `map()` creates a new outer array, NOT copies of inner objects.
  const originalItems = [{ name: "Book", price: 10 }, { name: "Pen", price: 2 }];
  // Incorrect: `item.price = item.price * 2` mutates `originalItems`!
  // Correct: Spread `{ ...item, price: item.price * 2 }` into a new object!
  const doubledItems = originalItems.map((item) => ({
    ...item,
    price: item.price * 2,
  }));
  console.log("Mistake 3 (doubled):", doubledItems);
  console.log("Mistake 3 (original preserved):", originalItems);

  // Mistake 4: Using `.map()` when you actually wanted `.filter()` or `.forEach()`
  // Bad: `arr.map(x => { if (x > 2) return x; })` leaves `undefined` holes in the array!
  const badFilterWithMap = [1, 2, 3, 4].map((x) => {
    if (x > 2) return x;
  });
  console.log("Mistake 4 (map instead of filter):", badFilterWithMap); // [undefined, undefined, 3, 4]

  // Mistake 5: Famous Interview Classic — `["1", "2", "3"].map(parseInt)`!
  // `map` passes (value, index, array), so `parseInt` receives index as `radix`!
  // parseInt("1", 0) -> 1 | parseInt("2", 1) -> NaN (base 1 invalid) | parseInt("3", 2) -> NaN ('3' invalid in binary)
  console.log("Mistake 5 (['1','2','3'].map(parseInt)):", ["1", "2", "3"].map(parseInt)); // [1, NaN, NaN]
  console.log("Mistake 5 (correct with Number):", ["1", "2", "3"].map(Number)); // [1, 2, 3]
}


// ============================================================================
// I. WHEN SHOULD I USE IT?
// ============================================================================
/*
Use `.map()` when:
- You want a NEW array of the SAME length where every element is transformed
  1-to-1 into a new value or shape.
- You are rendering a list of components/items in React (`items.map(...)`).
- You want to update a single item in a React/Redux state array immutably
  (`items.map(item => item.id === targetId ? { ...item, ...patch } : item)`).

Do NOT use `.map()` when:
- You want fewer elements (use `.filter()`).
- You want a single combined result like a sum or object (use `.reduce()`).
- You only want side effects like `console.log` and don't use the returned array
  (use `.forEach()` or `for...of`).
*/


// ============================================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================================
/*
1. `map()` always returns a NEW array of the exact same `.length` as the input
   (does not skip elements unless the input is a sparse array).
2. `map()` does NOT deep-clone objects inside the array. If you do
   `item.active = true; return item;`, you mutate the original objects! Always
   return `{ ...item, active: true }` for immutability.
3. `["1", "2", "3"].map(parseInt)` returns `[1, NaN, NaN]` because `map` invokes
   `parseInt(element, index, array)`, turning `index` into the radix argument!
   Fix with `arr.map((s) => parseInt(s, 10))` or `arr.map(Number)`.
4. React `.map()` rule: Always provide a stable unique `key` (like `item.id`),
   not the array `index`, if items can be reordered, inserted, or deleted.
5. `map()` vs `forEach()`: `map` returns the transformed array and is chainable;
   `forEach` returns `undefined` and is for side effects.
*/


// ============================================================================
// K. QUICK REVISION
// ============================================================================
/*
- `map()` = 1-to-1 transformation returning a NEW array of the SAME length.
- Always `return` a value inside the callback (watch out for `=> { ... }` vs `=> ({ ... })`).
- Keep it pure: return new objects (`{ ...item, ... }`) rather than mutating `item`.
- In React, `.map()` is the standard way to render lists of UI elements with unique `key`s.
*/


// ============================================================================
// L. PRACTICE QUESTIONS
// ============================================================================
/*
Question 1:
Given `const words = ["react", "next", "node"];`, use `.map()` to produce:
`["REACT (5)", "NEXT (4)", "NODE (4)"]`.
Hint: Return `${w.toUpperCase()} (${w.length})`.

Question 2:
Without mutating `cart`, use `.map()` to give a 20% discount ONLY to items
whose `category === "clothing"`, leaving other items unchanged.
  const cart = [
    { id: 1, name: "Shirt", category: "clothing", price: 50 },
    { id: 2, name: "Mug", category: "home", price: 20 },
  ];
Hint: Check `item.category === "clothing"` and return `{ ...item, price: item.price * 0.8 }`
otherwise return `item`.
*/


// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
beginnerMapExample();
practicalReactAndApiMapExample();
commonMistakesExample();
