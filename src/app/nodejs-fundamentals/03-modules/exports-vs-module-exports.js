// ============================================================
// 1. CONCEPT NAME: `exports` vs `module.exports`
// ============================================================

/*
2. WHAT IS IT?
When Node starts a CommonJS file, it creates ONE `module` object (`{ exports: {} }`)
and passes a shortcut variable `exports` pointing to the SAME empty object:
  `let exports = module.exports;`
**CRITICAL RULE:** `require()` ALWAYS returns **`module.exports`**, NOT `exports`!

3. WHY DO WE NEED IT?
One of the most famous beginner bugs (and interview questions!) is reassigning
`exports = myFunction;` and wondering why `require()` receives `{}` instead!

4. WHAT PROBLEM DOES IT SOLVE?
Understanding object reference sharing prevents broken empty `{}` exports.

5. SIMPLE REAL-LIFE ANALOGY
`module.exports` is the official delivery box. `exports` is just a pointer sticker
pointing at that box.
- Putting an item IN the box (`exports.add = add`) works!
- Throwing away the sticker and pointing it at a new bag (`exports = add`) leaves
  the official delivery box (`module.exports`) completely empty `{}`!

6. BASIC SYNTAX
// WORKS (mutates shared object):
exports.add = (a, b) => a + b;

// WORKS (replaces the actual export):
module.exports = (a, b) => a + b;

// BROKEN! (re-points local `exports` variable only; `module.exports` stays `{}`):
// exports = (a, b) => a + b;
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1 (Simple): Demonstrating the Exact Reference Behavior in Plain JS
function simulateModuleWrapper() {
  const mod = { exports: {} };
  let exp = mod.exports; // Initially both point to `{}`

  // Case A: Adding properties to `exp` updates `mod.exports` too!
  exp.greet = () => "Hello";
  console.log("Case A (exp.greet):", mod.exports);

  // Case B: Reassigning `exp = ...` breaks the link—`mod.exports` is unchanged!
  exp = function brokenSingleExport() {};
  console.log("Case B (exp = fn) -> mod.exports still:", mod.exports);

  // Case C: Assigning `mod.exports = ...` works for single-value exports!
  mod.exports = function workingSingleExport() { return "Works!"; };
  console.log("Case C (mod.exports = fn):", mod.exports());
}
simulateModuleWrapper();

/*
8. LINE-BY-LINE EXPLANATION
- `exp.greet = ...` mutates the shared `{}` object, so `mod.exports.greet` exists.
- `exp = function...` only reassigns the local parameter `exp`, leaving `mod.exports`
  pointing to the old object!
- `mod.exports = ...` replaces what `require()` actually returns.

9. EXPECTED OUTPUT
Case A (exp.greet): { greet: [Function (anonymous)] }
Case B (exp = fn) -> mod.exports still: { greet: [Function (anonymous)] }
Case C (mod.exports = fn): Works!

10. HOW NODE.JS EXECUTES THIS
Node's `require()` returns `module.exports` after executing the module wrapper.
Reassigning the `exports` parameter only changes a local variable inside the wrapper.

11. COMMON MISTAKES
- Mistake: Mixing `exports.a = 1` and then `module.exports = { b: 2 }` at the
  bottom—the `module.exports = ...` line completely overwrites `exports.a`!

12. WHEN TO USE IT IN REAL PROJECTS
Pick ONE clean habit across your team: always use `module.exports = { ... }` or
`module.exports = myFn`, and avoid mixing `exports.*` with `module.exports =`.

13. IMPORTANT INTERVIEW POINTS
1. What is the difference between `exports` and `module.exports`?
   `exports` is merely a reference to `module.exports` initially; `require()`
   always returns `module.exports`. Reassigning `exports = ...` breaks the reference.

14. QUICK REVISION NOTES
- `require()` always returns `module.exports`.
- `exports.foo = ...` works because it mutates `module.exports`.
- `exports = ...` NEVER works—use `module.exports = ...` to export a single item.

15. PRACTICE EXERCISES
1. Predict what `require("./a")` returns if `a.js` has `exports = () => 42;`. (Answer: `{}`)
2. Fix `a.js` in one line so it properly exports `() => 42`.
*/
