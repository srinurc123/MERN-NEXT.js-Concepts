// ============================================================
// INTERVIEW PREPARATION: 03 - Functions
// ============================================================

/*
Q1. What is the difference between Function Declarations and Function Expressions?
- Difficulty: Easy
- What interviewer expects: Syntax + hoisting difference.
- Approach: Show syntax -> explain calling before definition works ONLY for declarations.
- Common Mistake: Thinking `var fn = function(){}` is hoisted like a function declaration (it's `undefined` until executed!).
- Speakable Answer: "A function declaration (`function greet() {}`) is fully hoisted, so it can be called before its line in the file. A function expression (`const greet = function() {}` or arrow function) assigns a function to a variable, so it follows variable hoisting/TDZ rules and cannot be called before it is initialized."
*/

/*
Q2. What are the key differences between Regular Functions and Arrow Functions?
- Difficulty: Medium
- What interviewer expects: `this`, `arguments`, `new`, implicit return.
- Approach: Cover the 4 exact differences clearly with practical React/method context.
- Common Mistake: Only mentioning shorter syntax and forgetting `this` and `arguments`.
- Speakable Answer: "Arrow functions have shorter syntax and implicit single-expression returns, but the key behavioral differences are: (1) arrow functions don't have their own `this`—they inherit `this` lexically from their outer scope and can't be rebound with `call/apply/bind`; (2) they don't have an `arguments` object (use `...rest`); and (3) they can't be used as constructors with `new`."
*/

/*
Q3. What are Higher-Order Functions and Callback Functions?
- Difficulty: Easy / Medium
- What interviewer expects: Functions as first-class citizens + real examples (`map`, `filter`, factories).
- Approach: Define callback -> define HOF -> give a quick runnable example.
- Common Mistake: Thinking only async functions use callbacks (`[1,2].map()` uses a synchronous callback!).
- Speakable Answer: "Because functions are values in JS, a callback is a function passed as an argument into another function to run later. A Higher-Order Function (HOF) is a function that takes a function as an argument, returns a function, or both—like `Array.prototype.map`, `filter`, or a middleware/debounce factory."
*/
const makeMultiplier = (factor) => (n) => n * factor; // HOF returning a function
console.log("Q3 HOF -> double(7):", makeMultiplier(2)(7));

/*
Q4. What is a Pure Function and why does React care about it?
- Difficulty: Easy / Medium
- What interviewer expects: Same input -> same output + no side effects.
- Approach: Give the 2 rules -> show impure vs pure -> connect to React rendering & testing.
- Common Mistake: Mutating an input array (`arr.push`) inside a function and calling it pure.
- Speakable Answer: "A pure function always returns the same output for the same inputs and causes zero side effects (doesn't mutate arguments, globals, or do I/O). React components and reducers are expected to be pure so UI renders stay predictable and easy to test."
*/

/*
Q5. What is the difference between Rest Parameters (`...args`) and Spread (`...arr`)?
- Difficulty: Easy
- What interviewer expects: Context-based distinction (collecting vs expanding).
- Approach: Rest collects in function params/destructuring -> Spread expands in calls/literals.
- Common Mistake: Putting a rest parameter before other parameters (`(...args, last)` is a SyntaxError).
- Speakable Answer: "Both use `...`, but Rest collects multiple remaining values into a single array (used in function parameters or destructuring, and must be last), while Spread expands an array or object into individual items (used in function calls, `[...a, ...b]`, or `{ ...obj }`)."
*/
