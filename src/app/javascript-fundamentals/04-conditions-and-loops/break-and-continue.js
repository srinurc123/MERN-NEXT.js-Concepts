// ============================================================
// A. CONCEPT NAME: break and continue (and Why forEach Cannot break)
// ============================================================

// ============================================================
// B. WHAT IS IT?
// ============================================================
/*
`break` and `continue` are loop-control statements that alter the normal flow
inside `for`, `while`, `do...while`, `for...of`, and `for...in` loops:

1. `break`: Immediately EXITS the entire loop (or `switch`), jumping to the
   first line after the loop.
2. `continue`: SKIPS the rest of the CURRENT iteration only, and jumps straight
   to the next iteration (running the loop update `i++` and condition check).

Key Term:
- Callback function: A function passed as an argument into another function,
  like `arr.forEach((item) => { ... })`. Because each iteration of `.forEach` is
  a separate function invocation, loop statements like `break` and `continue`
  are illegal inside it!
*/

// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
/*
We use `break` and `continue` to write faster, cleaner loops:
1. `break` stops wasted work early:
   If you are searching 10,000 log entries for the first `"CRITICAL"` error,
   stopping as soon as you find it saves 99% of the work.
2. `continue` filters out noise without deep `if` nesting:
   Skip invalid rows, deleted users, or empty lines at the top of a loop body
   (just like early return inside functions!).
3. Understanding why `.forEach()` cannot `break` prevents subtle production bugs
   where developers mistakenly write `return` thinking it stops the loop.
*/

// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
/*
Imagine inspecting 20 apples in a basket:
- `continue` (Skip this one): You pick up apple #4, see a bruise, toss it aside,
  and **move on to apple #5**. You still inspect the remaining apples.
- `break` (Stop everything): You are looking for ONE golden ticket hidden in the
  basket. As soon as you find it in apple #4, you **stop checking** apples #5–20
  and walk away!
- Why `.forEach()` cannot `break`: Imagine hiring a worker who is contractually
  called once per apple (`fn(apple1)`, `fn(apple2)`, ...). If the worker yells
  `return` on apple #4, they just finish inspecting apple #4 early — the manager
  still calls them again for apple #5!
*/

// ============================================================
// E. SYNTAX
// ============================================================
/*
for (const item of items) {
  if (shouldSkip(item)) {
    continue; // skips remaining body for THIS item, goes to next item
  }
  if (foundTarget(item)) {
    break;    // terminates the ENTIRE loop immediately
  }
  // process item
}

// Optional labeled break/continue for nested loops:
outerLoop: for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    if (grid[r][c] === target) break outerLoop; // breaks BOTH loops
  }
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

console.log("=== F1. Simple Example: break vs continue in One Loop ===");
{
  const logs = ["INFO", "DEBUG", "WARN", "ERROR", "INFO"];

  console.log("Using `continue` to skip DEBUG and INFO:");
  for (const level of logs) {
    if (level === "DEBUG" || level === "INFO") {
      continue; // jump to next log
    }
    console.log("  Important log:", level);
  }

  console.log("Using `break` to stop at the first ERROR:");
  for (const level of logs) {
    if (level === "ERROR") {
      console.log("  ALERT! Found ERROR — stopping scan.");
      break; // exit loop completely
    }
    console.log("  Scanned:", level);
  }
}

console.log("\n=== F2. Practical Example: Why Array.prototype.forEach() Cannot break ===");
{
  const numbers = [1, 2, 3, 4, 5];

  // Note: Writing `break;` inside `.forEach(...)` causes a SyntaxError at parse time!
  // Developers often try `return;` instead — let's see what `return;` ACTUALLY does:
  const visitedInForEach = [];
  numbers.forEach((num) => {
    if (num === 3) {
      return; // ONLY acts like `continue` (skips 3), does NOT stop the loop!
    }
    visitedInForEach.push(num);
  });
  console.log(".forEach with `return` at 3 (still ran 4 & 5!):", visitedInForEach);

  // Correct alternatives when you need to stop early:
  // 1) `for...of` with `break`
  const visitedInForOf = [];
  for (const num of numbers) {
    if (num === 3) break;
    visitedInForOf.push(num);
  }
  console.log("for...of with `break` at 3 (stopped!):", visitedInForOf);

  // 2) `.some()` or `.find()` (stops early automatically!)
  const found = numbers.find((num) => num === 3);
  console.log(".find() stops as soon as it finds:", found);
}

console.log("\n=== F3. Nested Loops: Inner break vs Labeled Outer break ===");
{
  const seatGrid = [
    ["taken", "taken", "taken"],
    ["taken", "free", "free"],
    ["free", "free", "free"],
  ];

  let firstFreeSeat = null;

  // Label `searchGrid:` lets us break out of BOTH loops at once
  searchGrid: for (let row = 0; row < seatGrid.length; row++) {
    for (let col = 0; col < seatGrid[row].length; col++) {
      if (seatGrid[row][col] === "free") {
        firstFreeSeat = { row, col };
        break searchGrid; // exits outer loop too! (Plain `break` would only exit inner loop)
      }
    }
  }

  console.log("First available seat:", firstFreeSeat);
}

// ============================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================
/*
Tracing `.forEach` vs `for...of` in F2 (`numbers = [1, 2, 3, 4, 5]`):
Part A — `.forEach`:
1. `.forEach` invokes callback(1): `1 === 3` is false -> pushes `1`.
2. `.forEach` invokes callback(2): `2 === 3` is false -> pushes `2`.
3. `.forEach` invokes callback(3): `3 === 3` is true -> `return;` exits ONLY
   callback(3)! `.forEach` has an internal loop that keeps going!
4. `.forEach` invokes callback(4): pushes `4`.
5. `.forEach` invokes callback(5): pushes `5`.
   Result: `[1, 2, 4, 5]`.

Part B — `for...of`:
1. `num = 1`: `1 === 3` is false -> pushes `1`.
2. `num = 2`: `2 === 3` is false -> pushes `2`.
3. `num = 3`: `3 === 3` is true -> `break` exits the `for...of` loop completely!
4. Never visits `4` or `5`.
   Result: `[1, 2]`.

Expected Output for F2:
.forEach with `return` at 3 (still ran 4 & 5!): [ 1, 2, 4, 5 ]
for...of with `break` at 3 (stopped!): [ 1, 2 ]
.find() stops as soon as it finds: 3
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================

console.log("\n=== H. Common Mistakes ===");

// Mistake 1: Trying to use `break` or `continue` inside `.forEach()` / `.map()`
{
  // Uncommenting `break;` below throws `SyntaxError: Illegal break statement`:
  // [1, 2, 3].forEach((n) => {
  //   if (n === 2) break;
  // });
  console.log("Mistake 1: `break`/`continue` inside `.forEach` is a SyntaxError (use `for...of`, `.some()`, or `.find()`).");
}

// Mistake 2: Using `continue` in a `while` loop BEFORE updating the counter!
{
  let i = 0;
  const collected = [];
  // Incorrect:
  // while (i < 5) {
  //   if (i === 2) continue; // jumps straight to `while (2 < 5)` forever! Infinite loop!
  //   i++;
  // }

  // Correct: Always increment BEFORE `continue` in a `while` loop (a `for` loop does this automatically!)
  while (i < 5) {
    i++;
    if (i === 3) continue; // skips 3 safely because `i++` already ran
    collected.push(i);
  }
  console.log("Mistake 2 (Safe `continue` in while loop):", collected); // [1, 2, 4, 5]
}

// Mistake 3: Thinking `break` exits an outer loop when used inside an inner loop
{
  let outerRuns = 0;
  for (let r = 0; r < 3; r++) {
    outerRuns++;
    for (let c = 0; c < 3; c++) {
      break; // ONLY breaks the inner `c` loop! The outer `r` loop STILL runs all 3 times.
    }
  }
  console.log("Mistake 3 (Inner `break` still ran outer loop 3 times): outerRuns =", outerRuns);
}

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
/*
- Use `break` when:
  - Searching for the first match or validating until the first failure.
- Use `continue` when:
  - Filtering out unwanted items cleanly at the top of a loop body (guard clause).
- Use `for...of` instead of `.forEach()` when:
  - You might need `break` or early `return` from the enclosing function.
- Use `.some()`, `.every()`, or `.find()` when:
  - You want expressive array methods that automatically short-circuit (`break`)
    as soon as the answer is known (`some` stops on first `true`, `every` stops
    on first `false`, `find` stops on first match).
*/

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
/*
1. Why can't you `break` out of `Array.prototype.forEach()`?
   - `break` is a syntactic statement that can only target an enclosing loop
     (`for`, `while`, `do...while`) or `switch` — NOT across a function boundary.
   - Inside `.forEach(cb)`, the body is a callback function, so `break` throws a
     `SyntaxError: Illegal break statement`, and `return` only exits that single
     callback call (behaving like `continue`).
   - (Note: Throwing an exception to abort `forEach` is an anti-pattern — use
     `for...of`, `.some()`, `.every()`, or `.find()` instead!)
2. `continue` in `for` vs `while`:
   In a `for (init; cond; update)` loop, `continue` STILL executes the `update`
   step (`i++`). In a `while` loop, `continue` jumps straight to `cond`, so any
   update written after `continue` gets skipped (common infinite-loop bug).
3. Nested loop `break`:
   `break` only exits the **innermost** enclosing loop (or `switch`). To exit an
   outer loop too, either extract the nested loops into a function and use
   `return`, or use a labeled `break labelName;`.
*/

// ============================================================
// K. QUICK REVISION
// ============================================================
/*
- `break` = stop the entire loop immediately; `continue` = skip only this iteration.
- `.forEach()` cannot `break` or `continue`; `return` inside `.forEach()` acts like `continue`.
- Replace `.forEach()` with `for...of` (or `.some()`/`.every()`/`.find()`) when early exit is needed.
- In `while` loops, update your counter BEFORE `continue` to avoid infinite loops.
- `break` only exits the innermost loop unless you use a `return` or labeled `break`.
*/

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
/*
Q1. Given `const inputs = ["10", "", "abc", "25", "STOP", "30"];`, write a `for...of`
    loop that converts valid numeric strings to numbers and adds them to `sum`,
    SKIPPING empty/non-numeric strings (using `continue`), and STOPPING completely
    when it hits `"STOP"` (using `break`).
    Hint: Check `if (val === "STOP") break;` first, then `const num = Number(val);`
    and `if (val.trim() === "" || Number.isNaN(num)) continue;`.
    Expected sum: `35` (10 + 25).

Q2. Rewrite a `.forEach()` loop that checks whether any user in `users` is banned:
    Currently it checks every user even after finding one banned user.
    Replace it cleanly with either `for...of` + `break` OR `users.some(...)`.
    Hint: `const hasBanned = users.some((u) => u.isBanned);` stops immediately on the first banned user!
*/
