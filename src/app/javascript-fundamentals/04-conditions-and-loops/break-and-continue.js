// ============================================================
// A. CONCEPT NAME: break and continue (and Why forEach Cannot break)
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
Loop-control statements for `for`, `while`, `do...while`, `for...of`, `for...in`:
1. `break`: Exits the **innermost** enclosing loop (or `switch`) immediately.
2. `continue`: Skips the rest of the **current** iteration and jumps to the next pass.

Why `.forEach()` cannot `break`:
`.forEach(callback)` calls a separate **function** for each item. `break` and
`continue` cannot cross function boundaries (they throw a `SyntaxError`).
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- `break`: Stop searching large lists as soon as you find the match (saves time).
- `continue`: Skip invalid/empty items at the top of a loop without deep `if` nesting.
- Knowing `.forEach()`'s limitation prevents bugs where `return` only skips one item.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
Checking 20 apples in a basket:
- `continue`: Apple #4 is bruised -> toss it aside and keep checking #5–20.
- `break`: Looking for one golden ticket -> found it in #4 -> stop checking completely!
- `.forEach`: A worker hired separately for each apple. Saying `return` on #4 only
  finishes apple #4 early — they still get called for #5!
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
for (const item of items) {
  if (isInvalid(item)) continue; // skip this item
  if (isMatch(item)) break;      // stop entire loop
}

// Labeled break/continue for nested loops:
outer: for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    if (found) break outer; // exits BOTH loops
  }
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): continue vs break + Labeled nested break
console.log("--- Example 1 ---");
const logs = ["INFO", "DEBUG", "WARN", "ERROR", "INFO"];

const important = [];
for (const lvl of logs) {
  if (lvl === "INFO" || lvl === "DEBUG") continue; // skip noise
  if (lvl === "ERROR") {
    important.push("STOPPED_AT_ERROR");
    break; // exit immediately
  }
  important.push(lvl);
}
console.log("Filtered until ERROR:", important); // ["WARN", "STOPPED_AT_ERROR"]

// Labeled break exits outer + inner loop together
let foundAt = null;
gridLoop: for (let r = 0; r < 2; r++) {
  for (let c = 0; c < 3; c++) {
    if (r === 0 && c === 2) {
      foundAt = [r, c];
      break gridLoop;
    }
  }
}
console.log("Labeled break foundAt:", foundAt);

// Example 2 (Practical): Why `.forEach` cannot `break` vs `for...of` / `.some()`
console.log("\n--- Example 2: forEach vs for...of / .some() ---");
const nums = [1, 2, 3, 4];

// `return` inside `.forEach` behaves like `continue` — it does NOT stop at 2!
const seenForEach = [];
nums.forEach((n) => {
  if (n === 2) return; // skips 2 only!
  seenForEach.push(n);
});
console.log("forEach with `return` at 2:", seenForEach); // [1, 3, 4]

// Use `for...of` + `break` (or `.some` / `.find`) to truly stop early:
const seenForOf = [];
for (const n of nums) {
  if (n === 2) break;
  seenForOf.push(n);
}
console.log("for...of with `break` at 2:", seenForOf); // [1]
console.log(".some() stops on first match:", nums.some((n) => n === 2)); // true

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Example 2: forEach vs for...of)
// ============================================================
1. `.forEach` invokes callback(1) -> pushes 1; callback(2) -> `return` exits ONLY
   callback(2); `.forEach` keeps going and runs callback(3) and callback(4) -> `[1, 3, 4]`.
2. `for...of` runs `n=1` -> pushes 1; `n=2` -> `break` exits loop completely -> `[1]`.

Expected Output:
--- Example 1 ---
Filtered until ERROR: [ 'WARN', 'STOPPED_AT_ERROR' ]
Labeled break foundAt: [ 0, 2 ]

--- Example 2: forEach vs for...of / .some() ---
forEach with `return` at 2: [ 1, 3, 4 ]
for...of with `break` at 2: [ 1 ]
.some() stops on first match: true
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Writing `break` inside `.forEach()` -> SyntaxError: Illegal break statement
// [1, 2].forEach((n) => { if (n === 2) break; }); // cannot even parse!
console.log("Mistake 1: `break`/`continue` in `.forEach` is a SyntaxError.");

// 2. Using `continue` BEFORE incrementing in a `while` loop (Infinite Loop!)
let i = 0;
const kept = [];
while (i < 4) {
  i++; // MUST increment BEFORE `continue`! (A `for` loop does `i++` automatically)
  if (i === 2) continue;
  kept.push(i);
}
console.log("Mistake 2 (safe `continue` in while):", kept); // [1, 3, 4]

// 3. Thinking `break` exits an outer nested loop without a label
let outerCount = 0;
for (let r = 0; r < 3; r++) {
  outerCount++;
  for (let c = 0; c < 3; c++) break; // only breaks inner `c` loop!
}
console.log("Mistake 3 (inner break still ran outer 3x):", outerCount);

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- `break`: Stop early on first match or error (use `for...of`, `.find()`, `.some()`, `.every()`).
- `continue`: Skip invalid/unwanted items cleanly at the top of a loop.
- Labeled `break`: Rarely needed — extracting nested loops into a function and using `return` is usually cleaner!
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. Why can't `.forEach` break? `break`/`continue` only target enclosing loop/switch syntax,
   not across a callback function boundary; `return` in `.forEach` acts like `continue`.
2. Alternatives to `.forEach` for early exit: `for...of` (`break`), `.find()`, `.some()`, `.every()`.
   (Throwing an error to abort `.forEach` works technically, but is an anti-pattern.)
3. `continue` in `for` vs `while`: `for` still executes the `update` (`i++`); `while` jumps
   straight to the condition check (easy infinite-loop bug if `i++` is after `continue`).
4. `break` only exits the innermost loop unless labeled (`break outer;`) or inside a function (`return`).
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- `break` = exit loop; `continue` = skip current iteration only.
- `.forEach()` cannot `break`/`continue`; `return` inside it acts like `continue`.
- Use `for...of`, `.find()`, `.some()`, or `.every()` when you need early exit.
- In `while` loops, always update the counter BEFORE `continue`.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Given `["10", "", "abc", "25", "STOP", "30"]`, sum valid numbers using `for...of`,
    skipping `""`/`NaN` with `continue` and stopping at `"STOP"` with `break`.
    Hint: Check `"STOP"` first, then `val === "" || Number.isNaN(Number(val))`. Expected: `35`.

Q2. Refactor a `.forEach` loop checking if any user is banned into `.some()` so it stops on the first match.
    Hint: `const hasBanned = users.some((u) => u.isBanned);`
*/
