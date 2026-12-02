// ============================================================
// A. CONCEPT NAME: Prototypes, Prototype Chain, and Inheritance
// ============================================================

/*
B. WHAT IS IT?
- Prototype: Every JavaScript object has a hidden link (`[[Prototype]]`) to
  another object from which it can borrow properties and methods.
- Prototype Chain: If JS cannot find a property on an object, it checks its
  prototype, then the prototype's prototype, until it reaches `Object.prototype`
  and finally `null`.
- Prototypal Inheritance: Sharing behavior between objects through this chain.

C. WHY DO WE NEED IT?
That's how `[1, 2].map()` and `"hi".toUpperCase()` work! Arrays don't each carry
their own copy of `.map()`—they inherit it from `Array.prototype`.

D. REAL-LIFE EXAMPLE
If you don't know a recipe, you ask your parent; if they don't know, they ask
your grandparent (`Object.prototype`). If nobody knows (`null`), you give up (`undefined`).

E. SYNTAX
const parentObj = { greet() { return "Hello!"; } };
const childObj = Object.create(parentObj); // childObj's prototype is parentObj
childObj.greet(); // Found via prototype chain!
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Prototype Chain Lookup with `Object.create`
const basePermissions = {
  canRead: true,
  describe() {
    return `Read: ${this.canRead}, Write: ${Boolean(this.canWrite)}`;
  },
};

const editor = Object.create(basePermissions); // `editor` inherits from `basePermissions`
editor.canWrite = true; // Own property on `editor`

console.log("editor.canWrite (own):", editor.canWrite);       // true
console.log("editor.canRead (inherited):", editor.canRead);   // true
console.log("editor.describe():", editor.describe());
console.log("hasOwn canRead?", Object.hasOwn(editor, "canRead")); // false

// Example 2 (Real-World): Constructor Prototypal Inheritance
function Animal(name) {
  this.name = name;
}
Animal.prototype.eat = function () {
  return `${this.name} is eating`;
};

function Dog(name, breed) {
  Animal.call(this, name); // Inherit instance properties
  this.breed = breed;
}
// Link Dog.prototype -> Animal.prototype so Dogs inherit `eat()`
Dog.prototype = Object.create(Animal.prototype);
Dog.prototype.constructor = Dog;

Dog.prototype.bark = function () {
  return `${this.name} (${this.breed}) says Woof!`;
};

const rex = new Dog("Rex", "Labrador");
console.log(rex.eat());
console.log(rex.bark());
console.log("Chain ends at null:", Object.getPrototypeOf(Object.prototype));

/*
G. STEP-BY-STEP EXECUTION
1. `Object.create(basePermissions)` creates `{}` whose `[[Prototype]]` is `basePermissions`.
2. Reading `editor.canRead` checks `editor` (not found) -> walks to `basePermissions` (found!).
3. `rex.eat()` checks `rex` -> `Dog.prototype` -> `Animal.prototype` (found `eat()`!).
4. Walking past `Object.prototype` reaches `null`, ending the chain.

Expected Output:
editor.canWrite (own): true
editor.canRead (inherited): true
editor.describe(): Read: true, Write: true
hasOwn canRead? false
Rex is eating
Rex (Labrador) says Woof!
Chain ends at null: null
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Confusing `.prototype` (property on Constructor functions) with
//            `Object.getPrototypeOf(obj)` / `__proto__` (actual link on instances).
// Mistake 2: Modifying `Array.prototype` directly (causes bugs across all libraries).

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// Use ES6 `class` and `extends` for inheritance in real projects—they build this
// exact prototype chain under the hood with cleaner syntax!

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. What is at the top/end of the prototype chain? `Object.prototype`, whose prototype is `null`.
// 2. Difference between `Object.hasOwn(obj, key)` and `"key" in obj`: `hasOwn` checks
//    ONLY own properties; `in` searches the entire prototype chain!
// 3. `Object.getPrototypeOf(obj)` is the standard alternative to legacy `__proto__`.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Objects inherit properties/methods via `[[Prototype]]`.
// - Property lookup walks up the chain until found or `null` (`undefined`).
// - `Object.hasOwn(obj, prop)` checks own properties without walking the chain.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. What is `Object.getPrototypeOf([]) === Array.prototype`? (true)
// 2. Does `"toString" in {}` return `true` or `false`? Why? (true, inherited from `Object.prototype`)
