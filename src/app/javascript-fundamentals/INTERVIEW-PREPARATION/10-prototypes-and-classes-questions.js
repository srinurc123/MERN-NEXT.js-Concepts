// ============================================================
// INTERVIEW PREPARATION: 10 - Prototypes and Classes
// ============================================================

/*
Q1. What is the Prototype Chain and how does Prototypal Inheritance work?
- Difficulty: Medium
- What interviewer expects: `[[Prototype]]` lookup chain ending at `Object.prototype` -> `null`.
- Approach: Explain property lookup -> contrast own property vs inherited -> mention `Object.hasOwn`.
- Common Mistake: Confusing `Fn.prototype` (blueprint for instances) with `Object.getPrototypeOf(obj)`.
- Speakable Answer: "Every JS object has a hidden `[[Prototype]]` link to another object. When you access a property not found on the object itself, JS walks up the prototype chain until it finds it or reaches `Object.prototype` and finally `null`. That's how arrays inherit `.map()` from `Array.prototype` without duplicating it on every array."
*/
console.log("Q1:", Object.getPrototypeOf([]) === Array.prototype, "| end:", Object.getPrototypeOf(Object.prototype));

/*
Q2. What happens under the hood when you use the `new` keyword?
- Difficulty: Medium
- What interviewer expects: The 4 exact steps of `new`.
- Speakable Answer: "`new` does four things: creates a fresh empty object `{}`, links its prototype to `Constructor.prototype`, calls the constructor with `this` pointing to that object, and returns `this` (unless the constructor returns another object)."
*/

/*
Q3. Are ES6 Classes a new OOP model or syntactic sugar? What extra rules do they enforce?
- Difficulty: Easy / Medium
- What interviewer expects: Syntactic sugar over prototypes + strict mode + requires `new` + `super()`.
- Speakable Answer: "ES6 classes are cleaner syntactic sugar over prototype-based inheritance—`typeof MyClass` is still `'function'`. However, classes also enforce strict mode, throw a TypeError if called without `new`, are not hoisted (stay in TDZ), and require `super()` before using `this` in subclasses."
*/

/*
Q4. What are `static` methods and `#private` class fields?
- Difficulty: Easy / Medium
- What interviewer expects: Class-level utilities (`static`) vs instance methods, and true `#` encapsulation.
- Speakable Answer: "`static` methods belong to the class itself (like `Array.isArray`), not to instances. Private fields starting with `#` (like `#balance`) enforce true encapsulation at the engine level so outside code cannot read or mutate them directly."
*/
class Counter {
  #value = 0;
  inc() { return ++this.#value; }
  static info() { return "Counter utility"; }
}
const c = new Counter();
console.log("Q4:", Counter.info(), "| inc:", c.inc());
