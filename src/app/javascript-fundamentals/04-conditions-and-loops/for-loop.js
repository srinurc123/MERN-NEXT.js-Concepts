// ============================================================
// A. CONCEPT NAME: The for Loop
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
A `for` loop repeats a block of code using 3 header parts:
1. Initialization: Runs ONCE at the start (`let i = 0`).
2. Condition: Checked BEFORE every pass (`i < arr.length`). Stops when falsy.
3. Update: Runs AFTER every pass (`i++`).

A nested `for` loop is a loop inside another loop (used for 2D grids or pairs).
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Run code an exact number of times (retry 3 times, render 5 stars).
- Access array indices directly (`arr[i - 1]`, `arr[i + 1]`).
- Loop backwards (`i--`), skip items (`i += 2`), or use two pointers (`i++, j--`).
- Work with 2D matrices/tables using nested loops.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
Doing 5 push-ups:
- Start count at 1 (`let rep = 1`).
- Before each push-up, check: `rep <= 5`?
- Do the push-up, then add 1 (`rep++`).
- Nested loop = A week-by-day calendar: for each week (outer), go Mon–Sun (inner).
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
for (initialization; condition; update) {
  // loop body
}

// Forward:  for (let i = 0; i < arr.length; i++)
// Reverse:  for (let i = arr.length - 1; i >= 0; i--)
// Two-var:  for (let l = 0, r = arr.length - 1; l < r; l++, r--)
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Forward, reverse, and custom step
console.log("--- Example 1 ---");
const steps = ["Login", "OTP", "Home"];
for (let i = 0; i < steps.length; i++) {
  console.log(`Step ${i + 1}: ${steps[i]}`);
}

const evenNums = [];
for (let i = 0; i <= 6; i += 2) {
  evenNums.push(i);
}
console.log("Step by 2:", evenNums);

// Example 2 (Practical): Comparing neighbors + Nested loop on a 2D matrix
function countPriceDrops(prices) {
  let drops = 0;
  for (let i = 1; i < prices.length; i++) {
    if (prices[i] < prices[i - 1]) drops++; // needs index `i - 1`
  }
  return drops;
}

function sumMatrix(grid) {
  let total = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      total += grid[r][c];
    }
  }
  return total;
}

console.log("\n--- Example 2 ---");
console.log("Price drops:", countPriceDrops([100, 120, 90, 150, 140])); // 2
console.log("2D Grid sum:", sumMatrix([[1, 2], [3, 4]]));               // 10

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Forward loop in Example 1)
// ============================================================
1. `let i = 0` runs once.
2. `0 < 3` (true) -> logs `"Step 1: Login"` -> `i++` (i=1).
3. `1 < 3` (true) -> logs `"Step 2: OTP"`   -> `i++` (i=2).
4. `2 < 3` (true) -> logs `"Step 3: Home"`  -> `i++` (i=3).
5. `3 < 3` (false) -> loop ends.

Expected Output:
--- Example 1 ---
Step 1: Login
Step 2: OTP
Step 3: Home
Step by 2: [ 0, 2, 4, 6 ]

--- Example 2 ---
Price drops: 2
2D Grid sum: 10
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Off-by-one (`i <= arr.length` reads `undefined` at the end)
const items = ["a", "b"];
for (let i = 0; i < items.length; i++) {
  // Use `<`, NOT `<=`
}
console.log("Mistake 1: Valid indices are 0 to length - 1; items[2] is", items[2]);

// 2. Classic `var` vs `let` closure trap in loops
const varFns = [];
for (var i = 0; i < 3; i++) varFns.push(() => i); // `var` shares ONE `i`!

const letFns = [];
for (let j = 0; j < 3; j++) letFns.push(() => j); // `let` creates fresh `j` per pass!

console.log("Mistake 2 (var):", varFns.map((fn) => fn())); // [3, 3, 3]
console.log("Mistake 2 (let):", letFns.map((fn) => fn())); // [0, 1, 2]

// 3. Mutating an array with `.splice()` while looping forward skips elements
const nums = [1, 2, 3, 4];
for (let k = nums.length - 1; k >= 0; k--) {
  if (nums[k] % 2 === 1) nums.splice(k, 1); // looping backwards is safe!
}
console.log("Mistake 3 (reverse splice):", nums); // [2, 4]

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Use `for` when you need the index `i`, reverse order, custom steps, or 2D nested loops.
- Use `for...of` or `.map`/`.filter` when you just need each item without index math.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. `var` vs `let` in `for` + `setTimeout`: `var` prints `3, 3, 3`; `let` prints `0, 1, 2`.
2. Execution order: `init` (once) -> `condition` -> `body` -> `update` -> `condition`...
3. All 3 header parts are optional: `for (;;) {}` is an infinite loop.
4. `let i` in the header is scoped ONLY to the loop (not accessible outside).
5. Nested loops over `n` items are O(n^2); interviewers often ask to optimize to O(n) with a `Map`/`Set`.
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- Order: `init` -> `check` -> `body` -> `update`.
- Always use `let` (never `var`) for loop counters.
- Use `i < arr.length` forward, `i = arr.length - 1; i >= 0; i--` backward.
- Loop backward (or use `.filter`) when removing items from an array.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Use a two-pointer `for` loop (`l = 0, r = arr.length - 1`) to reverse `[1, 2, 3, 4]` in-place.
    Hint: Swap `arr[l]` and `arr[r]` while `l < r`, then `l++, r--`.

Q2. Print a 4-row star triangle (`*`, `**`, `***`, `****`) using nested `for` loops.
    Hint: Outer loop `r = 1..4`, inner loop `c = 1..r` builds the row string.
*/
