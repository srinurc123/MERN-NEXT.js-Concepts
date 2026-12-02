// ============================================================
// A. CONCEPT NAME: Primitive vs Non-Primitive (Reference) Types + null vs undefined
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
In JavaScript, values behave in two fundamentally different ways depending on
whether they are Primitive or Non-Primitive (Reference) types:

1. PRIMITIVE TYPES (string, number, boolean, undefined, null, symbol, bigint):
   - Immutable: You cannot alter a primitive value itself (e.g., `"hi"[0] = "H"`
     does nothing). Operations return a NEW primitive value.
   - Copied by VALUE: Assigning `b = a` copies the actual value into `b`.
     Changing `b` never affects `a`.
   - Compared by VALUE: `"abc" === "abc"` is `true`.

2. NON-PRIMITIVE / REFERENCE TYPES (object, array, function, Date, Map, Set):
   - Mutable: You CAN modify their contents in place (`obj.name = "Asha"`, `arr.push(4)`).
   - Copied by REFERENCE: The variable stores a memory address (pointer) to the
     object, not the object itself. Assigning `b = a` copies the POINTER, so `a`
     and `b` point to the exact same object in memory.
   - Compared by REFERENCE: Two separate `{}` objects with identical properties
     are NOT equal (`{ a: 1 } === { a: 1 }` is `false`).

Stack vs Heap Intuition:
- Stack: Fast, fixed-size memory where primitive values and reference pointers
  (addresses) for local variables live.
- Heap: Larger, flexible memory pool where objects, arrays, and functions are
  allocated. The stack variable simply holds the heap address.
  (Note: JS engines like V8 optimize small values and closures under the hood,
   so stack vs heap is a mental model—the language guarantee is value vs reference semantics.)

`null` vs `undefined`:
- `undefined`: "Not assigned yet" (JS default for uninitialized variables, missing
  object keys, omitted function args, or functions with no `return`).
- `null`: "Intentionally empty" (explicitly set by the developer to mean "no value").
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
90% of tricky React, Redux, and Node.js bugs happen because of reference semantics:
1. React State Updates: React checks `prevState === nextState` (reference equality).
   If you mutate an array (`items.push("new")`) and pass the same `items` reference
   to `setItems(items)`, React thinks nothing changed and SKIPS re-rendering!
2. Accidental Side Effects: Passing a user object into a helper function and mutating
   `user.role = "guest"` silently corrupts the caller's object unless you copy it.
3. API & Database Handling: Knowing `null` vs `undefined` lets you distinguish
   "user explicitly cleared their bio (`null`)" from "user didn't send the `bio`
   field in the PATCH request (`undefined`)".
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
- Primitive (Copy by Value) = Photocopying a document:
  You write `100` on your page (`let a = 100`). Your friend photocopies it
  (`let b = a`). If your friend scribbles `200` on their copy (`b = 200`), your
  original page STILL says `100`.
- Non-Primitive (Copy by Reference) = Sharing a Google Doc link:
  You create a Google Doc (`const docA = { title: "Draft" }`). You send the link
  to your teammate (`const docB = docA`). If your teammate edits `docB.title = "Final"`,
  when YOU open `docA`, you see `"Final"` too—because there is only ONE document!
- `undefined` vs `null` = Toilet paper roll analogy:
  * `1` or `"full"` = has value
  * `0` / `""` = empty value
  * `null` = empty cardboard tube (someone deliberately left "nothing" there)
  * `undefined` = no holder installed on the wall at all (never assigned)
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
// Primitive copy by value
let a = 10;
let b = a;
b = 20; // a is still 10

// Object copy by reference
const obj1 = { count: 1 };
const obj2 = obj1;
obj2.count = 2; // obj1.count is now 2!

// Shallow copy to avoid shared mutation
const obj3 = { ...obj1 }; // new object reference in heap
obj3.count = 99;          // obj1.count stays 2
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple / Beginner-Friendly): Value Copy vs Reference Copy & Immutability
function example1ValueVsReference() {
  console.log("--- Example 1: Value Copy vs Reference Copy ---");

  // 1. Primitive immutability & copy by value
  let greeting = "hello";
  try {
    (() => {
      "use strict";
      greeting[0] = "H"; // Silently ignored in sloppy mode; throws TypeError in strict mode!
    })();
  } catch (err) {
    console.log("Strict mode mutation attempt threw:", err.name, "-", err.message);
  }
  console.log("Immutable primitive string:", greeting); // still "hello"

  let score1 = 50;
  let score2 = score1; // Copies the value 50
  score2 = 90;
  console.log("Primitives -> score1:", score1, "| score2:", score2);

  // 2. Non-primitive copy by reference
  const cart1 = ["Apple", "Banana"];
  const cart2 = cart1; // Copies the heap reference (pointer), NOT the array!
  cart2.push("Mango");

  console.log("Reference copy -> cart1:", cart1); // ["Apple", "Banana", "Mango"]!
  console.log("cart1 === cart2:", cart1 === cart2); // true (same heap object)

  // 3. Reference comparison trap
  const userA = { name: "Srinu" };
  const userB = { name: "Srinu" };
  console.log("Two separate objects with same data (userA === userB):", userA === userB); // false!
}

// Example 2 (Practical / Real-World Developer Example):
// Avoiding React/state mutation bugs + shallow vs deep copy + null vs undefined
function example2RealWorldStateAndNullUndefined() {
  console.log("\n--- Example 2: Immutable State Updates & null vs undefined ---");

  const currentUser = {
    name: "Asha",
    preferences: { theme: "dark" },
    bio: undefined, // Field never provided
    deletedAt: null, // Explicitly marked as "not deleted"
  };

  // Shallow copy with spread `{ ...currentUser }` creates a NEW outer object,
  // BUT nested objects like `preferences` STILL share the same reference!
  const updatedShallow = { ...currentUser, name: "Asha K." };
  updatedShallow.preferences.theme = "light"; // Mutates `currentUser.preferences.theme` too!

  console.log("Original user name (safe):", currentUser.name); // "Asha"
  console.log("Original nested theme (leaked!):", currentUser.preferences.theme); // "light"

  // Fix: Copy nested objects too, or use `structuredClone()` (built-in since Node 17+)
  const safeClone = structuredClone(currentUser);
  safeClone.preferences.theme = "ocean";
  console.log("After structuredClone -> original theme:", currentUser.preferences.theme); // "light"
  console.log("After structuredClone -> cloned theme:", safeClone.preferences.theme); // "ocean"

  // `null` vs `undefined` comparison
  console.log("null == undefined (loose):", null == undefined); // true
  console.log("null === undefined (strict):", null === undefined); // false
}

example1ValueVsReference();
example2RealWorldStateAndNullUndefined();

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================
How JavaScript executes `example1ValueVsReference()`:
1. `greeting = "hello"` stores the primitive string. `greeting[0] = "H"` tries to
   mutate a character in place—because primitives are immutable, `"hello"` does not change.
2. `score1 = 50` places `50` on the stack. `score2 = score1` duplicates `50` into
   a separate slot. Setting `score2 = 90` leaves `score1` untouched at `50`.
3. `cart1 = ["Apple", "Banana"]` allocates an Array in the heap (say at address `#0x01`)
   and stores `#0x01` in `cart1`.
4. `cart2 = cart1` copies `#0x01` into `cart2`. Both variables now point to `#0x01`.
5. `cart2.push("Mango")` modifies the heap array at `#0x01`, so reading `cart1` shows
   the added `"Mango"`, and `cart1 === cart2` is `true` (same address `#0x01`).
6. `userA` is allocated at `#0x02` and `userB` at `#0x03`. Even though their keys
   and values match, `#0x02 === #0x03` is `false`.

Expected Output (Summary):
--- Example 1: Value Copy vs Reference Copy ---
Immutable primitive string: hello
Primitives -> score1: 50 | score2: 90
Reference copy -> cart1: [ 'Apple', 'Banana', 'Mango' ]
cart1 === cart2: true
Two separate objects with same data (userA === userB): false

--- Example 2: Immutable State Updates & null vs undefined ---
Original user name (safe): Asha
Original nested theme (leaked!): light
After structuredClone -> original theme: light
After structuredClone -> cloned theme: ocean
null == undefined (loose): true
null === undefined (strict): false
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
function demonstrateCommonMistakes() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Mutating an array in place (`.sort()`, `.reverse()`, `.push()`)
  // thinking it returns a fresh copy
  const nums = [3, 1, 2];
  // Incorrect: `const sorted = nums.sort();` -> mutates `nums` too!
  // Correct: Copy first (`[...nums].sort()`) or use ES2023 `nums.toSorted()`
  const sortedSafely = [...nums].sort((a, b) => a - b);
  console.log("Mistake 1 Fixed -> original:", nums, "| sorted:", sortedSafely);

  // Mistake 2: Setting a variable to `undefined` manually instead of `null`
  // Incorrect: `let selectedUser = undefined;` (confuses "unset" with "empty")
  // Correct: Use `null` when you want to intentionally represent "no value"
  let selectedUser = null;
  console.log("Mistake 2 Fixed -> intentional empty:", selectedUser);

  // Mistake 3: Comparing two objects with `===` expecting deep equality
  // Incorrect: `{ id: 1 } === { id: 1 }` -> always false
  // Correct: Compare a primitive ID (`objA.id === objB.id`) or compare keys explicitly
  const a = { id: 1 };
  const b = { id: 1 };
  console.log("Mistake 3 Fixed (compare IDs):", a.id === b.id);
}
demonstrateCommonMistakes();

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Keep primitive-thinking for numbers/strings/booleans (cheap to pass and compare with `===`).
- When updating React state or Redux stores, ALWAYS create a new object/array reference
  (`{ ...user, name: "New" }`, `[...list, item]`, `.map()`, `.filter()`).
- When copying nested objects/arrays completely, use `structuredClone(obj)` instead of
  only top-level spread `{ ...obj }`.
- Use `null` when you deliberately clear a value or want a JSON-serializable "empty"
  value; let JS produce `undefined` for missing/optional values.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. "Is JavaScript pass-by-value or pass-by-reference?"
   Strictly speaking, JavaScript is ALWAYS pass-by-value! For primitives, the value
   copied into a function parameter is the primitive itself. For objects, the value
   copied is the *reference (memory address)*—which is why mutating `param.x = 1`
   affects the caller's object, while reassigning `param = { x: 2 }` does NOT!
2. "What is the difference between shallow copy and deep copy?"
   Shallow copy (`{ ...obj }`, `Object.assign`, `[...arr]`) copies only the top-level
   properties; nested objects still share references. Deep copy (`structuredClone(obj)`)
   recursively clones nested objects/arrays too.
3. "What happens if you reassign an object parameter inside a function?"
   Only the local parameter points to the new object; the original caller variable
   still points to the original object.
4. "Difference between `null` and `undefined`?"
   - `undefined`: default uninitialized value, `typeof` is `"undefined"`, omitted in
     `JSON.stringify`, triggers default function parameters (`fn(x = 10)`).
   - `null`: intentional empty value, `typeof` is `"object"` (historical bug), kept
     in `JSON.stringify`, does NOT trigger default function parameters!
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- Primitives are immutable and copied/compared by value; Objects (incl. arrays/functions) are mutable and copied/compared by reference.
- Stack holds primitives & reference pointers; Heap holds actual objects.
- Shallow copies (`...`) share nested references; use `structuredClone()` for deep copies.
- `undefined` = not yet assigned (JS default); `null` = intentionally empty (developer choice).
- `null == undefined` is `true`, `null === undefined` is `false`.
*/

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
/*
Exercise 1: What does `updateUser` log at the end?
  function updateUser(u) {
    u.name = "Ravi";
    u = { name: "Kiran" };
  }
  const person = { name: "Srinu" };
  updateUser(person);
  console.log(person.name);
  Hint: Mutating a property uses the shared reference; reassigning `u = ...` only
  changes the local parameter `u`.
  Expected behavior: Logs `"Ravi"`, NOT `"Kiran"`.

Exercise 2: What does `greet` print for each call?
  function greet(name = "Guest") {
    return `Hello, ${name}`;
  }
  console.log(greet(undefined));
  console.log(greet(null));
  Hint: Default parameters only trigger for `undefined`, not `null`.
  Expected behavior: Prints `"Hello, Guest"` and `"Hello, null"`.
*/
