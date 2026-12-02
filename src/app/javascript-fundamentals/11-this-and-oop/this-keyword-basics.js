// ============================================================
// A. CONCEPT NAME: The `this` Keyword and Global `this`
// ============================================================

/*
B. WHAT IS IT?
`this` is a special keyword inside a function that refers to the object
currently executing (calling) that function.
Unlike normal variables (which depend on where code is written), `this` in a
regular function depends on HOW the function is called.

C. WHY DO WE NEED IT?
`this` lets a single method or constructor work on many different objects (for
example, `user1.greet()` and `user2.greet()` share the same `greet` function).

D. REAL-LIFE EXAMPLE
Think of the word "I" in English: whoever is speaking ("I am hungry") determines
who "I" refers to. Similarly, whichever object calls `obj.speak()` becomes `this`.

E. SYNTAX
const user = {
  name: "Riya",
  greet() {
    console.log("Hi, I am", this.name); // `this` -> `user`
  }
};
user.greet();
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Method Call vs Standalone Function Call
const user = {
  name: "Kiran",
  sayName() {
    console.log("Method call this.name:", this?.name);
  },
};

user.sayName(); // Called as `user.sayName()` -> `this` is `user`

// Losing `this` when extracting a method into a standalone variable:
const detached = user.sayName;
detached(); // In strict mode `this` is `undefined`; in sloppy mode `globalThis`

// Example 2 (Real-World): Global `this` (`globalThis`) Across Environments
function checkGlobalThis() {
  // `globalThis` is the standard ES2020 way to access the global object
  // (`window` in Browser, `global` in Node.js)
  console.log("globalThis is defined:", typeof globalThis === "object");

  function strictCheck() {
    "use strict";
    return this; // Always `undefined` in strict mode standalone calls
  }
  console.log("Standalone call in strict mode:", strictCheck());
}

checkGlobalThis();

/*
G. STEP-BY-STEP EXECUTION
1. `user.sayName()` -> Look to the left of the dot (`.`) -> `user` is the caller,
   so `this === user`, logging `"Kiran"`.
2. `const detached = user.sayName; detached();` -> There is NO object before the
   dot when called! So `this` is `undefined` (or global object), logging `undefined`.
3. `strictCheck()` runs in strict mode without a caller object -> returns `undefined`.

Expected Output:
Method call this.name: Kiran
Method call this.name: undefined
globalThis is defined: true
Standalone call in strict mode: undefined
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake: Passing `user.sayName` directly as a callback:
//   setTimeout(user.sayName, 100); // `this` is lost!
// Correct: Wrap in an arrow function or bind it:
//   setTimeout(() => user.sayName(), 100);

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Inside object methods, classes, and constructors to access the instance.
// - In React functional components, you rarely need `this` (hooks replaced class `this`).

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 4 Rules of `this` (in order of priority):
// 1. `new Fn()` -> `this` is the newly created object.
// 2. `fn.call(obj)` / `apply` / `bind` -> `this` is `obj`.
// 3. `obj.fn()` -> `this` is `obj` (left of the dot).
// 4. `fn()` standalone -> `undefined` in strict mode, `globalThis` in non-strict.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Regular `this` is determined at CALL time, not write time.
// - Look at what is to the LEFT of the dot when calling the function.
// - `globalThis` works in both browsers and Node.js.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. const a = { x: 10, getX() { return this.x; } };
//    const b = { x: 20, getX: a.getX };
//    What does `b.getX()` return? (Answer: 20, because `b` is left of the dot!)
// 2. What is `this` inside `"use strict"; function f() { return this; } f();`?
