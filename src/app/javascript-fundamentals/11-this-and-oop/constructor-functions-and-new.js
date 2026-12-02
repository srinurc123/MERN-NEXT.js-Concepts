// ============================================================
// A. CONCEPT NAME: Constructor Functions and the `new` Keyword
// ============================================================

/*
B. WHAT IS IT?
A Constructor Function is a regular function (named in `PascalCase` by convention)
used with the `new` keyword to create multiple similar objects (instances).

C. WHY DO WE NEED IT?
Instead of copy-pasting `{ name, role, greet }` object literals for 100 users,
a constructor acts as a blueprint to stamp out consistent objects cleanly.
(ES6 `class` is modern syntax built on top of constructor functions!)

D. REAL-LIFE EXAMPLE
A constructor function is like a cookie cutter, and `new User(...)` presses out
a fresh cookie (object) with the same shape but its own toppings (values).

E. SYNTAX
function User(name, role) {
  this.name = name;
  this.role = role;
}
const u1 = new User("Asha", "Developer");
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Building User Instances with `new`
function User(name, role) {
  // When called with `new`, `this` starts as a fresh `{}`
  this.name = name;
  this.role = role;
}

// Shared methods go on `.prototype` so all instances share ONE copy in memory
User.prototype.describe = function () {
  return `${this.name} (${this.role})`;
};

const user1 = new User("Vikram", "Backend");
const user2 = new User("Meera", "Frontend");

console.log(user1.describe());
console.log(user2.describe());
console.log("user1 instanceof User:", user1 instanceof User);

// Example 2 (Real-World): Custom Error / Product Model & Guarding Missing `new`
function Product(title, price) {
  // Defensive check (or just use ES6 `class`, which throws automatically without `new`)
  if (!new.target) {
    return new Product(title, price);
  }
  this.title = title;
  this.price = price;
}

const p1 = new Product("Keyboard", 1500);
const p2 = Product("Mouse", 700); // Safely auto-creates with `new` thanks to `new.target`
console.log("Products:", p1, p2);

/*
G. STEP-BY-STEP EXECUTION
When `new User("Vikram", "Backend")` runs, JavaScript automatically does 4 steps:
1. Creates a brand-new empty object `{}`.
2. Links that object's hidden prototype (`[[Prototype]]`) to `User.prototype`.
3. Calls `User` with `this` pointing to that new object (`this.name = "Vikram"`).
4. Automatically returns `this` (unless the constructor explicitly returns another object).

Expected Output:
Vikram (Backend)
Meera (Frontend)
user1 instanceof User: true
Products: Product { title: 'Keyboard', price: 1500 } Product { title: 'Mouse', price: 700 }
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Forgetting `new` (`const u = User("A")` -> returns `undefined` and pollutes `this`).
// Mistake 2: Defining methods inside `this.greet = function() {}` instead of on
//            `User.prototype.greet` (wastes memory creating a new function per instance).

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// In modern code, prefer ES6 `class` syntax instead of raw constructor functions—
// `class` enforces `new`, puts methods on `.prototype` automatically, and is cleaner.
// Still, understanding constructor functions is essential for interviews and legacy code!

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. What are the 4 exact things the `new` keyword does? (Create `{}`, link prototype,
//    bind `this`, return `this`.)
// 2. What if a constructor manually `return { x: 1 }` vs `return 42`? Returning an
//    object overrides `this`; returning a primitive is ignored and `this` is returned!

// ============================================================
// K. QUICK REVISION
// ============================================================
// - `new` creates `{}`, sets prototype, binds `this`, and returns the object.
// - Put shared methods on `Constructor.prototype`, not inside the constructor body.
// - Modern JS prefers `class`, which wraps this pattern safely.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. What does `function A() { this.x = 1; return { x: 99 }; } new A().x` return? (99)
// 2. What if it returns `return 99;` instead of `{ x: 99 }`? (1)
