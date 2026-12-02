// ============================================================
// A. CONCEPT NAME: this in Regular Functions vs Arrow Functions
// ============================================================

/*
B. WHAT IS IT?
- Regular Function: Gets its OWN `this` dynamically based on WHO calls it.
- Arrow Function (`=>`): Does NOT have its own `this`. It borrows (inherits)
  `this` lexically from the surrounding outer scope where it was written.

C. WHY DO WE NEED IT?
In callbacks (like `setTimeout`, `.map()`, or event handlers inside an object or
class method), regular functions lose `this`. Arrow functions keep the outer `this`!

D. REAL-LIFE EXAMPLE
- Regular function = A freelancer who asks "Who called me today?"
- Arrow function = A loyal assistant who always works for the same boss they
  were hired next to.

E. SYNTAX
const team = {
  name: "Frontend",
  showMembers() {
    // Regular method: `this` is `team`
    ["Asha", "Ravi"].forEach((m) => {
      // Arrow callback: inherits `this` (`team`) from `showMembers`
      console.log(`${this.name}: ${m}`);
    });
  }
};
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Arrow Function Callback Keeping `this`
const timerApp = {
  label: "Pomodoro",
  start() {
    // Inside `start()`, `this` is `timerApp`
    setTimeout(() => {
      console.log("Arrow inside method ->", this.label); // "Pomodoro"
    }, 10);

    setTimeout(function () {
      // Regular callback loses `timerApp`!
      console.log("Regular inside method ->", this?.label); // undefined
    }, 15);
  },
};

timerApp.start();

// Example 2 (Real-World Trap): Arrow Function as an Object Method
const profile = {
  username: "bhanu_dev",
  // WRONG: Arrow function inherits `this` from module/global scope, NOT `profile`!
  greetWrong: () => {
    console.log("greetWrong:", this?.username);
  },
  // RIGHT: Regular method shorthand gets `this === profile`
  greetRight() {
    console.log("greetRight:", this.username);
  },
};

profile.greetWrong();
profile.greetRight();

/*
G. STEP-BY-STEP EXECUTION
1. `timerApp.start()` sets `this = timerApp` inside `start()`.
2. The arrow callback inside `setTimeout` has no `this`, so it reads `start`'s
   `this` (`timerApp`), printing `"Pomodoro"`.
3. The regular callback inside `setTimeout` is invoked by the timer without an
   object, so `this.label` is `undefined`.
4. `profile.greetWrong()` is an arrow function defined in outer scope, so `this`
   is NOT `profile` -> `undefined`. `greetRight()` prints `"bhanu_dev"`.

Expected Output:
greetWrong: undefined
greetRight: bhanu_dev
Arrow inside method -> Pomodoro
Regular inside method -> undefined
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Using arrow functions for top-level object methods (`obj = { fn: () => this.x }`).
// Mistake 2: Using `.bind()` or `.call()` on an arrow function—it has NO effect!

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Use REGULAR methods for object methods (`greet() {}`).
// - Use ARROW functions for callbacks inside methods (`.map()`, `.filter()`, `setTimeout`).

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Can you change an arrow function's `this` with `call`, `apply`, or `bind`?
//    NO—arrow functions permanently use lexical `this`.
// 2. Can an arrow function be used with `new`? NO (`TypeError: not a constructor`).

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Regular functions = dynamic `this` (depends on caller).
// - Arrow functions = lexical `this` (inherits from parent scope).
// - Never use arrow functions directly as object methods when you need `this`.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. What does `const obj = { a: 1, fn: () => this.a }; obj.fn();` return? (undefined)
// 2. Why did `arr.map(item => this.prefix + item)` work inside a class method?
