// ============================================================
// A. CONCEPT NAME: The for Loop
// ============================================================

// ============================================================
// B. WHAT IS IT?
// ============================================================
/*
The `for` loop is JavaScript's classic counting loop. It repeats a block of
code a specific number of times using three parts in its header:
1. Initialization: Runs ONCE before the loop starts (e.g., `let i = 0`).
2. Condition: Checked BEFORE every iteration. If truthy, the body runs; if
   falsy, the loop stops (e.g., `i < arr.length`).
3. Update (final expression): Runs AFTER every iteration body finishes (e.g., `i++`).

Key Terms:
- Iteration: One single pass/execution of the loop body.
- Loop counter / index (`i`): A variable (commonly named `i`, `j`, `k`) used
  to track which step or array position you are currently on.
- Nested loop: A `for` loop placed inside another `for` loop, useful for 2D
  grids, matrices, or comparing pairs of items.
*/

// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
/*
We need the `for` loop whenever we want fine-grained control over repetition:
1. Running code an exact number of times (e.g., retrying 3 times, rendering 5
   star icons, generating pagination buttons).
2. Iterating arrays when the numeric index matters (e.g., comparing `arr[i]`
   with `arr[i + 1]`, stepping backwards from the end, or stepping by 2).
3. Working with 2D data like spreadsheets, seating charts, or image pixels
   using nested `for` loops.
4. Performance-critical loops (e.g., parsing large buffers or algorithm problems
   in interviews) where avoiding callback overhead matters.
*/

// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
/*
Think of doing 10 push-ups:
- Initialization: Set your counter to 1 (`let rep = 1`).
- Condition: Check "Is `rep <= 10`?" before doing the next push-up.
- Body: Do 1 push-up.
- Update: Add 1 to your count (`rep++`).
When `rep` reaches 11, the condition `11 <= 10` is false, so you stop!

And a nested loop is like a calendar week-by-day grid:
- Outer loop goes through each row (Week 1 to Week 4).
- For EVERY single week, the inner loop goes through all 7 days (Mon to Sun).
*/

// ============================================================
// E. SYNTAX
// ============================================================
/*
for (initialization; condition; update) {
  // code to execute on each iteration
}

// Common array forward loop:
for (let i = 0; i < items.length; i++) {
  console.log(i, items[i]);
}

// Common array backward loop:
for (let i = items.length - 1; i >= 0; i--) {
  console.log(i, items[i]);
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

console.log("=== F1. Simple Example: Iterating an Array by Index (Forward & Reverse) ===");
{
  const steps = ["Login", "Verify OTP", "Dashboard"];

  for (let i = 0; i < steps.length; i++) {
    console.log(`Step ${i + 1}: ${steps[i]}`);
  }

  // Stepping backwards is easy with a classic `for` loop
  console.log("Countdown:");
  for (let i = 3; i >= 1; i--) {
    console.log(i);
  }
}

console.log("\n=== F2. Practical Example: Comparing Adjacent Elements (Check Sorted / Duplicates) ===");
function findConsecutiveDuplicates(events) {
  const duplicates = [];

  // Start at index 1 so `i - 1` is always valid (index 0)
  for (let i = 1; i < events.length; i++) {
    if (events[i] === events[i - 1]) {
      duplicates.push({ index: i, event: events[i] });
    }
  }
  return duplicates;
}

const clickStream = ["view", "click", "click", "scroll", "buy", "buy"];
console.log("Consecutive duplicates:", findConsecutiveDuplicates(clickStream));

console.log("\n=== F3. Nested for Loops: Finding Pairs That Sum to Target (Two-Sum) ===");
function findPairWithSum(nums, target) {
  // Outer loop picks the first number
  for (let i = 0; i < nums.length; i++) {
    // Inner loop starts at `i + 1` so we never pair an element with itself or repeat pairs
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] + nums[j] === target) {
        return [i, j];
      }
    }
  }
  return null;
}

console.log("Indices summing to 9 in [2, 7, 11, 15]:", findPairWithSum([2, 7, 11, 15], 9));

// ============================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================
/*
Tracing the forward loop in F1 (`steps = ["Login", "Verify OTP", "Dashboard"]`):
1. Initialization: `let i = 0` runs once.
2. Check condition: `0 < 3` is `true`.
   - Body runs: logs `"Step 1: Login"`.
   - Update runs: `i++` makes `i = 1`.
3. Check condition: `1 < 3` is `true`.
   - Body runs: logs `"Step 2: Verify OTP"`.
   - Update runs: `i++` makes `i = 2`.
4. Check condition: `2 < 3` is `true`.
   - Body runs: logs `"Step 3: Dashboard"`.
   - Update runs: `i++` makes `i = 3`.
5. Check condition: `3 < 3` is `false`.
   - Loop terminates immediately; body does NOT run for `i = 3`.

Expected Output for F1 forward loop:
Step 1: Login
Step 2: Verify OTP
Step 3: Dashboard
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================

console.log("\n=== H. Common Mistakes ===");

// Mistake 1: Off-by-one error (`i <= arr.length` instead of `i < arr.length`)
{
  const arr = ["a", "b"];
  // Incorrect: `i <= arr.length` runs when i = 2, giving `arr[2] === undefined`!
  console.log("Mistake 1 (Wrong `<=` reads out-of-bounds):");
  for (let i = 0; i <= arr.length; i++) {
    console.log(`  i=${i}:`, arr[i]); // prints undefined on last iteration
  }

  // Correct:
  console.log("Mistake 1 (Correct `<` stays in bounds):");
  for (let i = 0; i < arr.length; i++) {
    console.log(`  i=${i}:`, arr[i]);
  }
}

// Mistake 2: Using `var` instead of `let` with async callbacks inside a loop
{
  // Classic JS interview trap!
  // With `var`, `i` is function-scoped (one shared variable for all iterations).
  // When callbacks run later, all of them see the final value `i = 3`.
  const varCallbacks = [];
  for (var i = 0; i < 3; i++) {
    varCallbacks.push(() => i);
  }
  console.log("Mistake 2 (var loop callbacks):", varCallbacks.map((fn) => fn())); // [3, 3, 3]

  // With `let`, JS creates a fresh block-scoped binding of `j` for EACH iteration!
  const letCallbacks = [];
  for (let j = 0; j < 3; j++) {
    letCallbacks.push(() => j);
  }
  console.log("Mistake 2 (let loop callbacks):", letCallbacks.map((fn) => fn())); // [0, 1, 2]
}

// Mistake 3: Mutating an array (like `.splice()`) while looping forward
{
  // Removing items while incrementing `i` causes the loop to skip the next item!
  const nums = [1, 2, 3, 4];
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] % 2 === 1) {
      nums.splice(i, 1);
      i--; // Without `i--` (or looping backwards), the shifted element gets skipped!
    }
  }
  console.log("Mistake 3 (Safe removal or prefer .filter):", nums);
}

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
/*
- Use a classic `for` loop when:
  - You need the numeric index (`i`), especially to access `arr[i - 1]` or `arr[i + 1]`.
  - You want to iterate backwards, skip elements (`i += 2`), or iterate N times without an array.
  - You need nested loops (2D matrix, pairwise comparisons).
- Prefer `for...of` or array methods (`map`, `filter`, `reduce`) when:
  - You simply want every item in an array and don't need index arithmetic.
*/

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
/*
1. The `var` vs `let` in `for` loop question (VERY common!):
   `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0)` prints
   `3, 3, 3` because `var` creates ONE binding shared across all iterations.
   Replacing `var` with `let` prints `0, 1, 2` because `let` creates a new
   lexical environment per iteration.
2. All 3 header parts are optional:
   `for (;;) { ... }` is an infinite loop (equivalent to `while (true)`).
3. Nested loop time complexity:
   Two nested loops over an array of size `n` typically run in O(n^2) time.
   Interviewers often ask if you can optimize O(n^2) nested loops (like Two-Sum)
   down to O(n) using a `Map` or `Set`.
4. `let` scope inside the `for` header:
   `i` declared with `let` inside `for (let i = 0; ...)` does NOT exist outside
   the loop (trying to access it outside throws `ReferenceError`).
*/

// ============================================================
// K. QUICK REVISION
// ============================================================
/*
- Order of execution: `init` (once) -> `condition` -> `body` -> `update` -> `condition` -> ...
- Always use `let` (not `var`) for the loop counter to avoid closure bugs.
- Array indices go from `0` to `arr.length - 1`, so use `i < arr.length`.
- Use `i = arr.length - 1; i >= 0; i--` to loop in reverse safely.
- Nested loops multiply iteration counts (outer * inner), so watch performance on large arrays.
*/

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
/*
Q1. Write a `for` loop that prints a right-angled triangle of `*` with 4 rows:
    *
    **
    ***
    ****
    Hint: Use an outer loop from `row = 1` to `4` and either `"*".repeat(row)`
    or an inner loop building the string.

Q2. Given `const prices = [100, 120, 90, 150, 140];`, use a single `for` loop
    to count how many times the price DROPPED compared to the previous day.
    Hint: Start at `i = 1` and check `if (prices[i] < prices[i - 1])`.
    Expected answer: 2 drops (120 -> 90, and 150 -> 140).
*/
