// ============================================================
// A. CONCEPT NAME: Strict Equality (===), Loose Equality (==), and Object.is()
// ============================================================
// Covers: === vs ==, coercion traps (0 == '', null == undefined), Object.is(), why === is standard

// ============================================================
// B. WHAT IS IT?
// ============================================================
/*
JavaScript provides three ways to check if two values are equal:

1. Strict Equality (`===`):
   Checks BOTH the data type AND the value without any type conversion (coercion).
   If the types are different, it immediately returns `false`.

2. Loose Equality (`==`):
   If the two values have different types, JavaScript tries to convert (coerce)
   one or both values into a common type before comparing them. This causes many
   surprising edge cases.

3. `Object.is(a, b)` (SameValue equality):
   Works almost identically to `===`, EXCEPT it fixes two IEEE-754 edge cases:
   - `Object.is(NaN, NaN)` is `true`  (whereas `NaN === NaN` is `false`)
   - `Object.is(+0, -0)` is `false`   (whereas `+0 === -0` is `true`)

Note on Objects & Arrays:
For objects, arrays, and functions, ALL three (`===`, `==`, `Object.is`) compare
memory references (whether both variables point to the exact same object), NOT
their contents!
*/

// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
/*
- Preventing Silent Bugs in Forms & APIs:
  If an input field is empty (`""`) and you compare `discount == 0`, `"" == 0` is
  `true`! Strict equality (`===`) prevents empty strings, `false`, and `0` from
  accidentally matching each other.
- React State Updates (`Object.is`):
  React's `useState`, `useReducer`, and `useEffect` dependency checks use `Object.is`
  under the hood to decide whether state actually changed and needs a re-render.
- Intentional Nullish Checks:
  The one widely accepted use of `==` in real codebases is `value == null`, which
  cleanly matches both `null` and `undefined` (and nothing else).
*/

// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
/*
Think of three security guards checking IDs at an office building:
- `==` (Loose Guard): Tries to be "helpful" by guessing. Sees an empty form `""`
  and treats it the same as `0` or `false`. Often lets the wrong person in!
- `===` (Strict Guard — the industry standard): Checks that the ID type AND the
  number match exactly. `"101"` (text) does NOT match `101` (number).
- `Object.is()` (Forensic Scanner): Just like the strict guard, except it can even
  tell `+0` apart from `-0` and recognizes that two `NaN` values are both `NaN`.
*/

// ============================================================
// E. SYNTAX
// ============================================================
/*
a === b          // Strict equality (preferred standard)
a !== b          // Strict inequality (preferred standard)

a == b           // Loose equality (coerces types — avoid except `a == null`)
a != b           // Loose inequality (coerces types — avoid except `a != null`)

Object.is(a, b)  // SameValue equality (handles NaN and -0/+0 precisely)
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1: Beginner-friendly comparison of ===, ==, and Object.is()
function runEqualityBasicsExample() {
  console.log("--- Example 1: === vs == vs Object.is() ---");

  // 1. String vs Number
  console.log("5 === '5':", 5 === "5"); // false (number vs string)
  console.log("5 == '5':", 5 == "5");   // true  ('5' coerced to 5)

  // 2. Coercion traps with ==
  console.log("0 == '':", 0 == "");         // true! ('' coerces to 0)
  console.log("0 === '':", 0 === "");       // false
  console.log("0 == false:", 0 == false);   // true! (false coerces to 0)
  console.log("0 === false:", 0 === false); // false

  // 3. null and undefined
  console.log("null == undefined:", null == undefined);   // true (special rule in ==)
  console.log("null === undefined:", null === undefined); // false (different types)

  // 4. Where Object.is() differs from ===
  console.log("NaN === NaN:", NaN === NaN);               // false
  console.log("Object.is(NaN, NaN):", Object.is(NaN, NaN)); // true!
  console.log("+0 === -0:", +0 === -0);                   // true
  console.log("Object.is(+0, -0):", Object.is(+0, -0));   // false!
}

// Example 2: Real-world form validation & React-style state change detection
function runRealWorldEqualityExample() {
  console.log("\n--- Example 2: Form Discount Check & React-Style State Check ---");

  // Scenario A: User leaves discount input blank (""), vs explicitly entering 0
  function applyDiscount(rawDiscountInput) {
    // Using `== 0` here would wrongly treat "" as 0% discount!
    if (rawDiscountInput === "") {
      return "No discount entered (use default pricing)";
    }
    if (rawDiscountInput === 0 || rawDiscountInput === "0") {
      return "Explicit 0% discount applied";
    }
    if (rawDiscountInput == null) {
      // Matches ONLY null or undefined (common idiomatic check)
      return "Discount field missing";
    }
    return `Applied ${rawDiscountInput}% discount`;
  }

  console.log('Input "":', applyDiscount(""));
  console.log("Input 0:", applyDiscount(0));
  console.log("Input undefined:", applyDiscount(undefined));

  // Scenario B: How React `useState` decides whether to re-render
  function shouldStateUpdate(prevState, nextState) {
    // React uses Object.is(prevState, nextState).
    // If prevState is NaN and nextState is NaN, Object.is returns true -> NO infinite re-render!
    return !Object.is(prevState, nextState);
  }

  console.log("Should re-render (NaN -> NaN):", shouldStateUpdate(NaN, NaN)); // false (safe!)
  console.log("Should re-render (10 -> 10):", shouldStateUpdate(10, 10));     // false
  console.log("Should re-render (10 -> 20):", shouldStateUpdate(10, 20));     // true
}

// ============================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================
/*
Let's trace Example 1 step by step:

1. `5 === "5"` -> Types are `number` and `string`. Different types -> immediately `false`.
2. `5 == "5"` -> Types differ. `==` converts `"5"` to `5`. `5 === 5` -> `true`.
3. `0 == ""` -> Types differ. `==` converts empty string `""` to number `0`. `0 === 0` -> `true`.
4. `0 === ""` -> Types differ (`number` vs `string`) -> `false`.
5. `0 == false` -> `==` converts boolean `false` to `0`. `0 === 0` -> `true`.
6. `0 === false` -> Types differ (`number` vs `boolean`) -> `false`.
7. `null == undefined` -> Built-in spec rule: `null` and `undefined` are loosely equal
   ONLY to each other (and to nothing else) -> `true`.
8. `null === undefined` -> Different types (`null` vs `undefined`) -> `false`.
9. `NaN === NaN` -> Strict equality always treats `NaN` as unequal to itself -> `false`.
10. `Object.is(NaN, NaN)` -> SameValue algorithm specifically treats `NaN` as equal to `NaN` -> `true`.
11. `+0 === -0` -> Strict equality treats signed zeros as equal -> `true`.
12. `Object.is(+0, -0)` -> SameValue distinguishes positive and negative zero -> `false`.

Expected Output for Example 1:
--- Example 1: === vs == vs Object.is() ---
5 === '5': false
5 == '5': true
0 == '': true
0 === '': false
0 == false: true
0 === false: false
null == undefined: true
null === undefined: false
NaN === NaN: false
Object.is(NaN, NaN): true
+0 === -0: true
Object.is(+0, -0): false
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
function runCommonMistakes() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Assuming `==` is transitive (if a == b and b == c, then a == c)
  // Actually, "0" == 0 (true) and 0 == "" (true), YET "0" == "" is FALSE!
  console.log("'0' == 0:", "0" == 0);   // true
  console.log("0 == '':", 0 == "");     // true
  console.log("'0' == '':", "0" == ""); // false! (Both are strings, so no numeric coercion!)

  // Mistake 2: Comparing objects or arrays with `===` expecting deep equality
  const a = [1, 2];
  const b = [1, 2];
  console.log("Incorrect ([1, 2] === [1, 2]):", a === b); // false (two separate arrays in memory)
  const sameRef = a;
  console.log("Same reference (a === sameRef):", a === sameRef); // true
  // For simple arrays/values, compare elements (or length + every)
  console.log(
    "Element-wise check:",
    a.length === b.length && a.every((val, idx) => val === b[idx])
  ); // true

  // Mistake 3: Thinking `null == false` or `null == 0`
  console.log("null == false:", null == false); // false (null only == null or undefined)
  console.log("null == 0:", null == 0);         // false
}

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
/*
- Use `===` and `!==` as your default 99% of the time (enforced by ESLint `eqeqeq`).
  It is predictable, self-documenting, and prevents subtle type-coercion bugs.
- Use `x == null` ONLY when you intentionally want to check for both `null` and
  `undefined` at once (or write `x === null || x === undefined` if your team forbids `==`).
- Use `Object.is(a, b)` when building utility functions, custom React hooks, memoization
  caches, or polyfills where `NaN` must equal `NaN` and `+0` must not equal `-0`.
*/

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
function runInterviewTraps() {
  console.log("\n--- Interview Traps ---");

  // 1. Classic JS brain-teaser: `[] == ![]`
  // Step 1: `![]` evaluates first. `[]` is truthy, so `![]` is `false`. Now: `[] == false`
  // Step 2: `false` converts to `0`. Now: `[] == 0`
  // Step 3: `[]` converts to primitive `""`, then to number `0`. Now: `0 == 0` -> `true`!
  console.log("[] == ![]:", [] == ![]); // true!

  // 2. `[] == false` vs `if ([])`
  console.log("[] == false:", [] == false);         // true (coerces [] -> "" -> 0)
  console.log("Boolean([]):", Boolean([]));         // true! (An empty array is TRUTHY in if())

  // 3. `Object.is` vs `===` — Interviewers love asking:
  // "What are the ONLY two differences between === and Object.is()?"
  // Answer: (1) NaN vs NaN (`Object.is` is true, `===` is false)
  //         (2) +0 vs -0   (`Object.is` is false, `===` is true)
  console.log("Object.is({}, {}):", Object.is({}, {})); // false (still checks reference!)

  // 4. Reference equality in React:
  // Mutating an array (`arr.push(4); setItems(arr)`) fails to trigger a React re-render
  // because `Object.is(prevArr, arr)` is `true` (same reference!). Always return a new copy `[...arr, 4]`.
}

// ============================================================
// K. QUICK REVISION
// ============================================================
/*
- `===` checks type and value with zero coercion — always use it by default.
- `==` coerces differing types (`0 == ""` is `true`, `0 == false` is `true`, `null == undefined` is `true`).
- `Object.is(a, b)` matches `===` except `Object.is(NaN, NaN)` is `true` and `Object.is(+0, -0)` is `false`.
- Objects and arrays are compared by memory reference under `===`, `==`, and `Object.is`.
- React uses `Object.is` internally to compare previous and next state values.
*/

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
/*
Q1. What will each expression evaluate to?
    a) "0" == false
    b) "0" === false
    c) undefined == 0
    d) Object.is(0 / 0, Number("abc"))
    Hint: For (a), `false` -> `0`, then `"0"` -> `0`. For (d), both expressions produce `NaN`.
    Expected: `true`, `false`, `false`, `true`.

Q2. Why does `setUser(user)` after `user.name = "Asha"` NOT cause a React component
    to re-render?
    Hint: Think about `Object.is(prevUser, nextUser)` and object memory references.
    Expected: Both point to the same object reference, so `Object.is` returns `true` (no change detected).

Q3. Write a single condition using `===` (and without `==`) that checks whether
    `response.data` is neither `null` nor `undefined`.
    Expected: `response.data !== null && response.data !== undefined`
*/

// Run all sections when executed with `node strict-vs-loose-equality.js`
runEqualityBasicsExample();
runRealWorldEqualityExample();
runCommonMistakes();
runInterviewTraps();
