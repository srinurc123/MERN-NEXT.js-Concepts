/**
 * ============================================================================
 * A. CONCEPT NAME
 * ============================================================================
 * Arithmetic, Increment (`++`), and Logical Assignment (`&&=`, `||=`, `??=`) Operators
 *
 * ============================================================================
 * B. WHAT IS IT?
 * ============================================================================
 * Essential everyday operators covering math (`%`, `**`), prefix vs postfix increment
 * (`++i` vs `i++`), and modern ES2021 logical assignment operators (`&&=`, `||=`, `??=`).
 *
 * ============================================================================
 * C. WHY DO WE NEED IT?
 * ============================================================================
 * Modulo (`%`) powers pagination, even/odd checks, and circular indexes; prefix vs
 * postfix `++` is a common interview output trap; logical assignment updates objects
 * and fallback defaults cleanly in one line.
 *
 * ============================================================================
 * D. REAL-LIFE ANALOGY
 * ============================================================================
 * - `i++` (postfix): Hand the ticket to the customer FIRST, then click the counter up.
 * - `++i` (prefix): Click the counter up FIRST, then hand over the new number.
 * - `obj.role ??= "user"`: Fill in a blank form box ONLY if it was left empty (`null`/`undefined`).
 *
 * ============================================================================
 * E. SYNTAX
 * ============================================================================
 * 10 % 3          // 1 (remainder)
 * 2 ** 4          // 16 (exponentiation)
 * let a = ++x;    // increments x, then returns NEW value
 * let b = x++;    // returns OLD value, then increments x
 * a ||= b;        // assigns ONLY if a is falsy
 * a &&= b;        // assigns ONLY if a is truthy
 * a ??= b;        // assigns ONLY if a is null or undefined
 */

// ============================================================================
// F. EXAMPLES
// ============================================================================

// Example 1: Prefix vs Postfix & Remainder/Exponentiation
let post = 5;
const afterPost = post++;
let pre = 5;
const afterPre = ++pre;
console.log("Example 1 -> afterPost:", afterPost, "post:", post, "| afterPre:", afterPre, "pre:", pre);
console.log("10 % 3:", 10 % 3, "| 2 ** 5:", 2 ** 5);

// Example 2: Logical Assignment Operators (`??=`, `||=`, `&&=`)
const config = { timeout: 0, retries: undefined, apiKey: "secret_123" };
config.timeout ??= 3000;        // Keeps 0! (not null/undefined)
config.retries ??= 3;           // Assigns 3 (was undefined)
config.apiKey &&= "REDACTED";   // Updates ONLY because apiKey was truthy

let label = "";
label ||= "Untitled";           // Assigns because "" is falsy
console.log("Example 2 -> config:", config, "| label:", label);

/*
 * ============================================================================
 * G. STEP-BY-STEP EXECUTION & OUTPUT
 * ============================================================================
 * Example 1 -> afterPost: 5 post: 6 | afterPre: 6 pre: 6
 * 10 % 3: 1 | 2 ** 5: 32
 * Example 2 -> config: { timeout: 0, retries: 3, apiKey: 'REDACTED' } | label: Untitled
 *
 * ============================================================================
 * H. COMMON MISTAKES & INTERVIEW POINTS
 * ============================================================================
 * - Using `timeout ||= 3000` when `0` is a valid timeout—it overwrites `0`! Use `??=`.
 * - Operator precedence: `*`, `/`, `%`, `**` run before `+` and `-`; `??` cannot mix
 *   with `&&` or `||` without parentheses `(...)`.
 */
