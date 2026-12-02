/**
 * ============================================================================
 * A. CONCEPT NAME
 * ============================================================================
 * Currying and Partial Application in JavaScript
 *
 * ============================================================================
 * B. WHAT IS IT?
 * ============================================================================
 * - **Currying**: Transforming a function of multiple arguments `f(a, b, c)` into
 *   a chain of single-argument functions `f(a)(b)(c)`.
 * - **Partial Application**: Fixing a few arguments upfront and returning a function
 *   that expects the remaining arguments later.
 *
 * ============================================================================
 * C. WHY DO WE NEED IT?
 * ============================================================================
 * Powered by **closures**, currying lets you create specialized reusable helpers
 * (like `log("ERROR")(msg)` or React `handleChange("email")(e)`) and is a top
 * 1-year JavaScript coding interview question.
 *
 * ============================================================================
 * D. REAL-LIFE ANALOGY
 * ============================================================================
 * Ordering a custom coffee in steps: Pick Size (`"Large"`) -> Pick Milk (`"Oat"`) ->
 * Pick Syrup (`"Vanilla"`). Your Size+Milk choices stay remembered until the last step!
 *
 * ============================================================================
 * E. SYNTAX
 * ============================================================================
 * const multiply = (a) => (b) => a * b;
 * const double = multiply(2);
 * double(5); // 10
 */

// ============================================================================
// F. EXAMPLES
// ============================================================================

// Example 1: Practical Curried Logger & Discount Helper
const createLogger = (level) => (service) => (msg) => {
  console.log(`[${level}] (${service}): ${msg}`);
};
const authError = createLogger("ERROR")("AuthService");
authError("Token expired");

// Example 2: Generic `curry(fn)` helper (Classic Interview Problem)
function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) {
      return fn.apply(this, args);
    }
    return function (...nextArgs) {
      return curried.apply(this, [...args, ...nextArgs]);
    };
  };
}

function sumThree(a, b, c) {
  return a + b + c;
}
const curriedSum = curry(sumThree);
console.log("curriedSum(1)(2)(3):", curriedSum(1)(2)(3));
console.log("curriedSum(1, 2)(3):", curriedSum(1, 2)(3));

/*
 * ============================================================================
 * G. STEP-BY-STEP EXECUTION & EXPECTED OUTPUT
 * ============================================================================
 * [ERROR] (AuthService): Token expired
 * curriedSum(1)(2)(3): 6
 * curriedSum(1, 2)(3): 6
 *
 * ============================================================================
 * H. INTERVIEW POINTS
 * ============================================================================
 * - `curry` checks `args.length >= fn.length` (`fn.length` = declared parameter count,
 *   which excludes rest parameters `...args` and parameters with default values!).
 * - In React event handlers, currying like `onChange={handleField("email")}` avoids
 *   wrapping every input manually—though watch allocations inside huge lists.
 */
