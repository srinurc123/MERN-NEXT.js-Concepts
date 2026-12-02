/*
================================================================================
A. CONCEPT NAME
================================================================================
Pure and Impure Functions (Determinism, Side Effects & Immutability)

================================================================================
B. WHAT IS IT?
================================================================================
A **Pure Function** must satisfy TWO strict rules:
1. Deterministic (Same input -> Same output): Given the exact same arguments,
   it ALWAYS returns the exact same value—no matter when or how many times
   you call it.
2. No Side Effects: It does NOT modify anything outside itself. It does NOT
   mutate its input objects/arrays, reassign global variables, write to disk,
   make network calls, or depend on `Date.now()` / `Math.random()`.

An **Impure Function** breaks at least one of those two rules—for example,
pushing into an input array, updating a global counter, reading `Date.now()`,
or calling an API.

================================================================================
C. WHY DO WE NEED IT?
================================================================================
1. Problem solved:
   When functions silently mutate shared objects or depend on hidden global
   variables, bugs become hard to reproduce ("Why did this work in test A but
   fail after test B ran?"). Pure functions make data flow predictable.

2. Real project usage:
   - React Components & Hooks: React expects render logic and `useReducer`
     functions to be pure. React detects state changes by reference equality
     (`prevState !== nextState`). If you mutate state in place, React skips
     re-rendering!
   - Redux / Zustand Reducers: `(state, action) => newState` must be pure so
     state updates are traceable and bugs are easy to debug.
   - Unit Testing (Jest / Vitest): Pure functions need zero mocks or database
     setup—just pass input, assert output.
   - Performance (Memoization): Since output depends only on input, results can
     be safely cached (`useMemo`, `memoize`).

================================================================================
D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
================================================
Think of a pocket calculator vs a shared whiteboard:
- Pure function = Calculator: Press `2 + 3` today, tomorrow, or 100 times in
  a row -> you always get `5`, and pressing `=` doesn't secretly erase someone
  else's notes.
- Impure function = Shared Whiteboard: Asking "what is the total?" depends on
  who walked by and changed the numbers on the board earlier, and your marker
  might overwrite someone else's work.

================================================================================
E. SYNTAX
================================================================================
// PURE: depends only on arguments, returns a new value, mutates nothing
function addPure(a, b) {
  return a + b;
}

function appendItemPure(list, newItem) {
  return [...list, newItem]; // creates a brand new array
}

// IMPURE: reads/mutates external state or mutates inputs
let externalTax = 0.1;
function calcImpure(price) {
  return price + price * externalTax; // depends on mutable external variable
}

function appendItemImpure(list, newItem) {
  list.push(newItem); // side effect: mutates the caller's array!
  return list;
}
*/

// ============================================================================
// F. EXAMPLES
// ============================================================================

// ----------------------------------------------------------------------------
// Example 1: Beginner-Friendly — Pure vs Impure Price & Cart Helpers
// ----------------------------------------------------------------------------
function runSimplePureVsImpureExample() {
  console.log("=== Example 1: Pure vs Impure Helpers ===");

  // PURE: Always returns the same value for the same inputs; mutates nothing.
  function calculateFinalPrice(price, discountPercent) {
    return Number((price * (1 - discountPercent / 100)).toFixed(2));
  }

  console.log("Pure call 1:", calculateFinalPrice(1000, 15));
  console.log("Pure call 2:", calculateFinalPrice(1000, 15));

  // IMPURE 1: Depends on an external mutable variable.
  let globalDiscount = 10;
  function getPriceImpure(price) {
    return price * (1 - globalDiscount / 100);
  }
  console.log("Impure before global change:", getPriceImpure(1000));
  globalDiscount = 50; // Hidden external state changes!
  console.log("Impure after global change (same input!):", getPriceImpure(1000));

  // IMPURE 2 vs PURE: Adding to an array
  const originalCart = ["Laptop"];

  function addItemImpure(cart, item) {
    cart.push(item); // Side effect: mutates `originalCart`!
    return cart;
  }

  function addItemPure(cart, item) {
    return [...cart, item]; // Immutable: returns a new array
  }

  const pureCart = addItemPure(originalCart, "Mouse");
  console.log("After pure add - originalCart:", originalCart);
  console.log("After pure add - pureCart:", pureCart);

  addItemImpure(originalCart, "Keyboard");
  console.log("After impure add - originalCart mutated!:", originalCart);
  console.log("");
}

// ----------------------------------------------------------------------------
// Example 2: Practical Real-World — Pure React/Redux-Style Cart Reducer
// ----------------------------------------------------------------------------
function runPracticalReducerExample() {
  console.log("=== Example 2: Pure React/Redux Cart Reducer ===");

  // Initial immutable state
  const state0 = {
    items: [
      { id: "p1", name: "Mechanical Keyboard", qty: 1, price: 3000 },
      { id: "p2", name: "USB-C Hub", qty: 2, price: 1200 },
    ],
  };

  // PURE REDUCER: (state, action) -> brand new state object
  // Never mutates `state`, `state.items`, or any item inside `state.items`!
  function cartReducer(state, action) {
    switch (action.type) {
      case "INCREMENT_QTY":
        return {
          ...state,
          items: state.items.map((item) =>
            item.id === action.payload.id
              ? { ...item, qty: item.qty + 1 } // new item object
              : item
          ),
        };

      case "REMOVE_ITEM":
        return {
          ...state,
          items: state.items.filter((item) => item.id !== action.payload.id),
        };

      default:
        return state;
    }
  }

  // Simulate two React state dispatches:
  const state1 = cartReducer(state0, {
    type: "INCREMENT_QTY",
    payload: { id: "p1" },
  });
  const state2 = cartReducer(state1, {
    type: "REMOVE_ITEM",
    payload: { id: "p2" },
  });

  // React checks `state0 !== state1` by reference to decide whether to re-render.
  console.log("state0 === state1 (different ref?):", state0 === state1);
  console.log("Original state0 p1 qty (unchanged):", state0.items[0].qty);
  console.log("Updated state1 p1 qty:", state1.items[0].qty);
  console.log("Final state2 items:", state2.items);
  console.log("");
}

/*
================================================================================
G. STEP-BY-STEP EXECUTION
================================================================================
1. `runSimplePureVsImpureExample()` runs:
   - `calculateFinalPrice(1000, 15)` returns `850` every time.
   - `getPriceImpure(1000)` first returns `900`, then `500` with the exact
     same argument `1000`, proving it is non-deterministic.
   - `addItemPure(originalCart, "Mouse")` uses spread `[...cart, item]`, leaving
     `originalCart` as `["Laptop"]` and returning `["Laptop", "Mouse"]`.
   - `addItemImpure(originalCart, "Keyboard")` calls `.push()`, mutating
     `originalCart` in place to `["Laptop", "Keyboard"]`.

2. `runPracticalReducerExample()` runs:
   - `state0` holds 2 items.
   - `cartReducer(state0, { type: "INCREMENT_QTY", payload: { id: "p1" } })`
     returns a brand new object `state1` with a new `items` array and a new
     object for `p1` (`qty: 2`), while `state0.items[0].qty` stays `1`.
   - `state0 === state1` is `false`, which tells React/Redux that state changed.
   - `cartReducer(state1, { type: "REMOVE_ITEM", payload: { id: "p2" } })`
     returns `state2` containing only `p1`.

3. `runCommonMistakes()` runs:
   - Shows `.sort()` mutating the original array vs `[...arr].sort(...)`.
   - Shows shallow spread `{ ...user }` leaking nested mutations vs proper
     nested spread copy.
   - Shows `Object.freeze` catching accidental state mutation in strict mode.

Expected Output when running `node pure-and-impure-functions.js`:
=== Example 1: Pure vs Impure Helpers ===
Pure call 1: 850
Pure call 2: 850
Impure before global change: 900
Impure after global change (same input!): 500
After pure add - originalCart: [ 'Laptop' ]
After pure add - pureCart: [ 'Laptop', 'Mouse' ]
After impure add - originalCart mutated!: [ 'Laptop', 'Keyboard' ]

=== Example 2: Pure React/Redux Cart Reducer ===
state0 === state1 (different ref?): false
Original state0 p1 qty (unchanged): 1
Updated state1 p1 qty: 2
Final state2 items: [ { id: 'p1', name: 'Mechanical Keyboard', qty: 2, price: 3000 } ]

=== Common Mistakes ===
Mutated original scores with .sort(): [ 10, 40, 90 ]
Pure copy sort left original untouched: [ 40, 10, 90 ]
Shallow copy leaked nested mutation! user.address.city: Mumbai
Proper nested immutable update! original city: Pune | updated city: Delhi
Error: TypeError - Cannot assign to read only property 'count' of object '#<Object>'
*/

// ============================================================================
// H. COMMON MISTAKES
// ============================================================================
function runCommonMistakes() {
  console.log("=== Common Mistakes ===");

  // MISTAKE 1: Calling `.sort()` or `.reverse()` directly on an input array.
  // Unlike `.map()` and `.filter()`, `.sort()` MUTATES the original array!
  const scoresImpure = [40, 10, 90];
  scoresImpure.sort((a, b) => a - b); // Mutates scoresImpure in place!
  console.log("Mutated original scores with .sort():", scoresImpure);

  // CORRECT 1: Clone first with `[...arr].sort(...)` (or `.toSorted()` in Node 20+)
  const scoresPure = [40, 10, 90];
  const sortedPure = [...scoresPure].sort((a, b) => a - b);
  void sortedPure;
  console.log("Pure copy sort left original untouched:", scoresPure);

  // MISTAKE 2: Shallow copy trap with nested objects
  const userA = { name: "Neha", address: { city: "Pune" } };
  const shallowCopy = { ...userA }; // `address` still points to the SAME object!
  shallowCopy.address.city = "Mumbai";
  console.log(
    "Shallow copy leaked nested mutation! user.address.city:",
    userA.address.city
  );

  // CORRECT 2: Copy each nested level you modify
  const userB = { name: "Neha", address: { city: "Pune" } };
  const deepUpdatedUser = {
    ...userB,
    address: { ...userB.address, city: "Delhi" },
  };
  console.log(
    `Proper nested immutable update! original city: ${userB.address.city} | updated city: ${deepUpdatedUser.address.city}`
  );

  // MISTAKE 3: Mutating frozen state in strict mode (like Redux Toolkit dev checks)
  const frozenState = Object.freeze({ count: 0 });
  function mutateStateInStrictMode(state) {
    "use strict";
    state.count = 99;
  }

  try {
    mutateStateInStrictMode(frozenState);
  } catch (err) {
    console.log("Error:", err.name, "-", err.message);
  }
}

/*
================================================================================
I. WHEN SHOULD I USE IT?
================================================================================
Use Pure Functions for:
- Business calculations, formatting, validation, data transformations.
- React components (during render), selectors, and state reducers.
- Utility libraries that must be easy to unit-test and memoize.

Side effects (impure functions) are still necessary in every real app for:
- Database writes, HTTP requests (`fetch`), logging, DOM updates, reading
  current time, or generating UUIDs.
Best practice ("Functional Core, Imperative Shell"): keep 80% of your logic pure,
and push impure side effects to the outer edges (API handlers, `useEffect`).

================================================================================
J. IMPORTANT INTERVIEW POINTS
================================================================================
1. Two conditions for purity: (a) Referential transparency / determinism (same
   inputs -> same output) AND (b) No observable side effects.
2. Is `console.log()` inside a function a side effect? Technically YES—it writes
   to stdout (external I/O), though in learning/debugging we print in runners.
3. Why does React require pure reducers & immutable updates? Because React uses
   `Object.is(prevState, nextState)` shallow reference comparison; in-place
   mutation keeps the same reference so React won't re-render.
4. Mutating vs Non-mutating Array methods:
   - Mutating (impure): `.push()`, `.pop()`, `.shift()`, `.unshift()`,
     `.splice()`, `.sort()`, `.reverse()`.
   - Non-mutating (pure-friendly): `.map()`, `.filter()`, `.reduce()`,
     `.slice()`, `.concat()`, `[...arr]`, and ES2023 `.toSorted()` / `.toReversed()`.

================================================================================
K. QUICK REVISION
================================================================================
- Pure = same input always gives same output + zero side effects.
- Impure = mutates inputs/globals, performs I/O, or uses random/time values.
- Use spread `[...arr]` / `{ ...obj }` (at every modified nested level) to stay pure.
- Watch out for `.sort()`, `.reverse()`, and `.splice()`—they mutate in place!
- Pure functions make React rendering, state management, caching, and testing easy.

================================================================================
L. PRACTICE QUESTIONS
================================================================================
1. Exercise 1 (Easy):
   Convert this impure function into a pure function:
   `function toggleTodo(todos, index) { todos[index].done = !todos[index].done; return todos; }`
   Hint: Use `todos.map((todo, i) => i === index ? { ...todo, done: !todo.done } : todo)`.

2. Exercise 2 (Interview):
   Write a pure function `groupByCategory(products)` that takes an array of
   `{ name, category }` objects and returns `{ [category]: namesArray }` without
   mutating the input array or any product object.
   Hint: Use `.reduce(...)` creating new accumulator keys/arrays cleanly.
*/

// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
runSimplePureVsImpureExample();
runPracticalReducerExample();
runCommonMistakes();
