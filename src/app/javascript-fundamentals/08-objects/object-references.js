/*
 * ============================================================================
 * A. CONCEPT NAME: Object References in Memory
 * ============================================================================
 */

/*
 * ============================================================================
 * B. WHAT IS IT?
 * ============================================================================
 * In JavaScript, data types behave differently when stored and copied:
 *
 * - Primitives (`number`, `string`, `boolean`, `null`, `undefined`, `symbol`, `bigint`):
 *   Stored and copied BY VALUE. Each variable holds its own independent copy.
 *
 * - Objects (plain objects `{}`, arrays `[]`, functions, `Date`, `Map`, `Set`):
 *   Stored and copied BY REFERENCE. The object itself lives in the "heap"
 *   (a large region of memory), and a variable only holds a MEMORY ADDRESS
 *   (a reference / pointer) to where that object lives!
 *
 * Because of this:
 * - Assigning `const b = a` for objects does NOT copy the object — it copies the
 *   memory address, so both `a` and `b` point to the EXACT SAME object.
 * - Comparing `{ a: 1 } === { a: 1 }` is `false` because `===` compares memory
 *   addresses for objects, not their contents!
 */

/*
 * ============================================================================
 * C. WHY DO WE NEED IT?
 * ============================================================================
 * - Why JS Works This Way:
 *   Objects can be huge (thousands of nested fields or array items). Copying an
 *   entire object every time you assign a variable or pass it to a function
 *   would waste massive memory and CPU time. Passing a tiny memory address is fast.
 *
 * - Problem / Bugs It Causes If Misunderstood:
 *   Accidental "mutation side effects" — changing a property on one variable
 *   silently breaks data elsewhere in your app!
 *
 * - Real Project Usage (React / Next.js / Node.js):
 *   - React State & Re-renders: React uses `Object.is(prevState, nextState)`
 *     (reference equality). If you mutate `state.items.push(x)` and pass the
 *     same reference to `setState(state)`, React thinks NOTHING changed and
 *     SKIPS re-rendering! You must return a new reference (`[...state.items, x]`).
 *   - `useEffect` / `useMemo` dependencies: Inline `{}` or `[]` creates a brand
 *     new reference on every render, causing infinite `useEffect` loops!
 *   - Node.js: Modifying an object passed into a helper function mutates the
 *     caller's object unless you clone it first.
 */

/*
 * ============================================================================
 * D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
 * ============================================================================
 * Imagine a Google Doc stored in the cloud (the Heap):
 * - You share the URL link (the Reference) with your teammate.
 * - Now BOTH of you have variables (`yourLink` and `teammateLink`) pointing to
 *   the SAME Google Doc.
 * - If your teammate edits paragraph 2, you see the change immediately when
 *   you open `yourLink` — because there is only ONE document!
 * - Now imagine two separate people each create a brand-new blank doc and type
 *   the exact same word `"Hello"`. Even though the text inside is identical,
 *   they have DIFFERENT Google Doc URLs, so `doc1Url === doc2Url` is `false`!
 */

/*
 * ============================================================================
 * E. SYNTAX
 * ============================================================================
 *
 * // Primitives -> copied by value
 * let x = 10;
 * let y = x; // y gets its own 10
 * y = 20;    // x is still 10
 *
 * // Objects -> copied by reference (shared memory address)
 * const obj1 = { count: 1 };
 * const obj2 = obj1; // obj2 points to the SAME object in heap
 * obj2.count = 99;   // obj1.count is ALSO 99!
 *
 * // Reference equality check
 * obj1 === obj2;            // true  (same memory address)
 * ({ a: 1 } === { a: 1 });  // false (two different objects in memory)
 */

/*
 * ============================================================================
 * F. EXAMPLES
 * ============================================================================
 */

// Example 1: Beginner-Friendly — Shared Reference vs Reference Equality
function exampleBasicReferences() {
  console.log("--- Example 1: Object References & Equality ---");

  // 1. Two variables pointing to the SAME object
  const original = { name: "Neha", score: 50 };
  const alias = original; // Copies the reference, NOT the object!

  alias.score = 100; // Mutates the single shared object in memory
  console.log("original.score after mutating alias:", original.score); // 100
  console.log("original === alias:", original === alias); // true (same address)

  // 2. Two separate objects with identical contents
  const boxA = { a: 1 };
  const boxB = { a: 1 };
  console.log("{ a: 1 } === { a: 1 } ->", boxA === boxB); // false (different addresses!)
  console.log("{ a: 1 } == { a: 1 }  ->", boxA == boxB); // false (even loose == checks reference for two objects)
}

// Example 2: Practical Real-World — Function Parameter Mutation & React-style Reference Check
function exampleRealWorldSideEffects() {
  console.log("\n--- Example 2: Function Mutation Side Effects & State Check ---");

  const cart = {
    userId: "u1",
    items: ["Keyboard"],
    total: 50,
  };

  // BAD helper: mutates the caller's object directly
  function addItemMutating(cartObj, item, price) {
    cartObj.items.push(item);
    cartObj.total += price;
    return cartObj; // Same reference returned!
  }

  // GOOD helper (immutable update): returns a NEW object reference
  function addItemImmutable(cartObj, item, price) {
    return {
      ...cartObj,
      items: [...cartObj.items, item],
      total: cartObj.total + price,
    };
  }

  const nextCartSafe = addItemImmutable(cart, "Mouse", 25);
  console.log("Original cart (untouched by immutable helper):", cart);
  console.log("New cart (new reference):", nextCartSafe);
  console.log("Did reference change? (cart !== nextCartSafe):", cart !== nextCartSafe); // true -> React re-renders!

  // Now see what happens with the mutating helper:
  const sameRefResult = addItemMutating(cart, "USB Cable", 10);
  console.log("Original cart AFTER mutating helper:", cart); // Mutated!
  console.log("Did reference change? (cart !== sameRefResult):", cart !== sameRefResult); // false -> React would NOT re-render!
}

/*
 * ============================================================================
 * G. STEP-BY-STEP EXECUTION (Tracing Example 1)
 * ============================================================================
 * 1. `const original = { name: "Neha", score: 50 };`
 *    - JS allocates an object `{ name: "Neha", score: 50 }` in the heap (say at address `#0x100`).
 *    - Variable `original` stores `#0x100`.
 * 2. `const alias = original;`
 *    - JS reads the value in `original` (`#0x100`) and stores `#0x100` in `alias`.
 *    - No new object is created in the heap.
 * 3. `alias.score = 100;`
 *    - JS follows `alias` -> `#0x100` and changes `score` from `50` to `100`.
 * 4. `original.score` follows `original` -> `#0x100` -> reads `100`.
 * 5. `original === alias` compares `#0x100 === #0x100` -> `true`.
 * 6. `boxA` is allocated at `#0x200`; `boxB` is allocated at `#0x300`.
 *    `boxA === boxB` compares `#0x200 === #0x300` -> `false`.
 *
 * Expected Output when running `node object-references.js`:
 * --- Example 1: Object References & Equality ---
 * original.score after mutating alias: 100
 * original === alias: true
 * { a: 1 } === { a: 1 } -> false
 * { a: 1 } == { a: 1 }  -> false
 *
 * --- Example 2: Function Mutation Side Effects & State Check ---
 * Original cart (untouched by immutable helper): { userId: 'u1', items: [ 'Keyboard' ], total: 50 }
 * New cart (new reference): { userId: 'u1', items: [ 'Keyboard', 'Mouse' ], total: 75 }
 * Did reference change? (cart !== nextCartSafe): true
 * Original cart AFTER mutating helper: { userId: 'u1', items: [ 'Keyboard', 'Mouse' ... ] }
 * (Wait: let's trace carefully! `nextCartSafe` didn't mutate `cart`, so `cart` had ['Keyboard'].
 *  Then `addItemMutating(cart, "USB Cable", 10)` mutated `cart` to ['Keyboard', 'USB Cable'], total: 60!)
 * Original cart AFTER mutating helper: { userId: 'u1', items: [ 'Keyboard', 'USB Cable' ], total: 60 }
 * Did reference change? (cart !== sameRefResult): false
 */

/*
 * ============================================================================
 * H. COMMON MISTAKES
 * ============================================================================
 */
function exampleCommonMistakes() {
  console.log("\n--- Common Mistakes ---");

  // MISTAKE 1: Thinking `const` makes an object immutable
  const user = { role: "viewer" };
  user.role = "admin"; // ALLOWED! `const` only locks the variable's reference, not properties inside.
  console.log("Mutated const object:", user);

  // Trying to reassign the `const` variable itself DOES throw a TypeError:
  try {
    // eslint-disable-next-line no-const-assign
    eval("const u = { role: 'viewer' }; u = { role: 'admin' };");
  } catch (err) {
    console.log("Error:", err.name, "-", err.message);
  }

  // MISTAKE 2: Passing an object into a function and assuming reassignment affects caller
  function resetUserWrong(u) {
    u = { name: "Reset" }; // Reassigns LOCAL parameter `u` to a new reference; caller unaffected!
    return u;
  }
  const person = { name: "Sam" };
  resetUserWrong(person);
  console.log("Person after reassigning parameter inside function:", person); // Still { name: 'Sam' }

  // MISTAKE 3: Comparing objects with `===` expecting deep content equality
  const apiRes1 = { status: 200 };
  const apiRes2 = { status: 200 };
  console.log("apiRes1 === apiRes2:", apiRes1 === apiRes2); // false! Compare specific fields instead:
  console.log("apiRes1.status === apiRes2.status:", apiRes1.status === apiRes2.status); // true
}

/*
 * ============================================================================
 * I. WHEN SHOULD I USE IT?
 * ============================================================================
 * - Rely on shared references intentionally when managing a singleton service
 *   (like a database pool or event emitter) where all modules should talk to
 *   the same instance.
 * - AVOID shared mutation when working with React/Redux state, pure utility
 *   functions, or config objects passed across modules — create new object
 *   references (shallow or deep copies) instead.
 */

/*
 * ============================================================================
 * J. IMPORTANT INTERVIEW POINTS
 * ============================================================================
 * 1. Is JavaScript "pass-by-value" or "pass-by-reference"?
 *    Technically, JavaScript is ALWAYS "pass-by-value" — for objects, the
 *    "value" being passed is a copy of the memory reference ("pass-by-sharing").
 *    That's why mutating `param.x = 2` affects the caller's object, while
 *    reassigning `param = {}` does NOT affect the caller's variable!
 *
 * 2. Why is `{ a: 1 } === { a: 1 }` false?
 *    Each `{ a: 1 }` object literal allocates a separate object at a distinct
 *    memory address. `===` checks if both operands point to the exact same
 *    object identity (reference), not whether their properties match.
 *
 * 3. How do you check if two objects have the same content?
 *    Compare specific properties (`a.id === b.id`), write a recursive deep-equal
 *    function, or use a tested utility (e.g. `assert.deepStrictEqual` in Node
 *    or Lodash `isEqual`). (Avoid `JSON.stringify(a) === JSON.stringify(b)` in
 *    interviews unless noting key-order sensitivity!)
 *
 * 4. Why does React require immutable state updates?
 *    React checks `Object.is(oldState, newState)` in O(1) time. Mutating an
 *    object in place keeps the same reference, so React cannot detect the change.
 */

/*
 * ============================================================================
 * K. QUICK REVISION
 * ============================================================================
 * - Primitives are copied by value; Objects (including arrays/functions) are copied by reference.
 * - `const b = a` on an object creates two names pointing to the exact same object in heap memory.
 * - `{ a: 1 } === { a: 1 }` is `false` because they live at different memory addresses.
 * - Reassigning a function parameter (`obj = {}`) never changes the caller's variable; mutating its properties (`obj.x = 1`) does.
 * - In React, always create a new object/array reference so state changes trigger re-renders.
 */

/*
 * ============================================================================
 * L. PRACTICE QUESTIONS
 * ============================================================================
 * Q1. What will be logged?
 *     let a = { x: 1 };
 *     let b = a;
 *     a = { x: 2 };
 *     console.log(b.x);
 *     // Hint: Reassigning `a` creates a new object for `a`; `b` still holds the old reference!
 *     // Expected behavior: `1`.
 *
 * Q2. What will `change(obj)` output?
 *     function change(item) {
 *       item.count = 10;
 *       item = { count: 99 };
 *     }
 *     const data = { count: 1 };
 *     change(data);
 *     console.log(data.count);
 *     // Hint: First line mutates the shared object; second line rebinds only local `item`.
 *     // Expected behavior: `10`.
 */

// Run all examples
function runAll() {
  exampleBasicReferences();
  exampleRealWorldSideEffects();
  exampleCommonMistakes();
}

runAll();
