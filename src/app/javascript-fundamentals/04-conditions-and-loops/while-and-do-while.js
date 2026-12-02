// ============================================================
// A. CONCEPT NAME: while and do...while Loops
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
Both repeat code based on a condition when you don't know the iteration count upfront:
1. `while` (entry-controlled): Checks condition FIRST -> runs 0 or more times.
2. `do...while` (exit-controlled): Runs body FIRST, checks condition AFTER -> runs at least 1 time.

Infinite loop: A loop whose condition never becomes false (freezes the app).
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- API cursor pagination: keep fetching while `nextCursor !== null`.
- Network retries: keep trying while `!success && attempts < maxRetries`.
- DSA patterns: two pointers (`while (left < right)`), binary search, BFS queues,
  linked lists (`while (node !== null)`).
- `do...while`: tasks that must run once before testing (menu prompt, unique ID generation).
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
- `while`: Look out the window BEFORE walking. If it's raining already, take 0 steps.
- `do...while`: Taste the soup FIRST (`do`), then ask: "Need more salt?" (`while`).
  You ALWAYS take at least 1 spoonful!
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
while (condition) {
  // runs 0+ times (no semicolon after `while`)
}

do {
  // runs 1+ times
} while (condition); // semicolon required at the end!
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): while vs do...while when condition starts false
console.log("--- Example 1 ---");
let battery = 0;

while (battery > 0) {
  console.log("while ran"); // skipped completely (0 > 0 is false)
}
console.log("while finished (ran 0 times)");

let runs = 0;
do {
  runs++;
  console.log(`do...while ran #${runs} (battery=${battery})`);
} while (battery > 0);

// Example 2 (Practical): Cursor pagination with a safety cap
function fetchAllPages(pages) {
  const result = [];
  let cursor = "p1";
  let safetyCount = 0; // prevents infinite loop if API returns bad cursor

  while (cursor !== null && safetyCount < 10) {
    const page = pages[cursor];
    if (!page) break;
    result.push(...page.items);
    cursor = page.next;
    safetyCount++;
  }
  return result;
}

const mockApi = {
  p1: { items: ["A", "B"], next: "p2" },
  p2: { items: ["C"], next: null },
};

console.log("\n--- Example 2 ---");
console.log("Paginated items:", fetchAllPages(mockApi));

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Example 2)
// ============================================================
1. Start: `cursor = "p1"`, `safetyCount = 0`.
2. Pass 1: `"p1" !== null` is true -> pushes `"A", "B"` -> `cursor = "p2"`, `safetyCount = 1`.
3. Pass 2: `"p2" !== null` is true -> pushes `"C"` -> `cursor = null`, `safetyCount = 2`.
4. Pass 3: `cursor !== null` is false -> loop stops, returns `["A", "B", "C"]`.

Expected Output:
--- Example 1 ---
while finished (ran 0 times)
do...while ran #1 (battery=0)

--- Example 2 ---
Paginated items: [ 'A', 'B', 'C' ]
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Forgetting to update the condition (Infinite Loop)
let retries = 0;
const maxRetries = 3;
while (retries < maxRetries) {
  retries++; // without this, retries stays 0 forever!
}
console.log("Mistake 1 (updated counter): retries =", retries);

// 2. Stray semicolon after `while (cond);`
// Wrong: `while (n < 3); { n++; }` -> the `;` is an empty loop body -> infinite loop!
let n = 0;
while (n < 3) {
  n++;
}
console.log("Mistake 2 (no semicolon before `{`): n =", n);

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- `while`: Unknown iteration count (pagination, retries, binary search, queues, linked lists).
- `do...while`: Must execute at least once before checking the condition.
- Don't use either for simple array iteration — use `for...of` or `for` instead.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. Core difference: `while` runs 0+ times (pre-check); `do...while` runs 1+ times (post-check).
2. Always add a `maxIterations` / `maxRetries` guard when looping on external API state.
3. `do...while` ends with `;`, while `while (cond) {}` must NOT have `;` before `{`.
4. Used heavily in DSA: `while (left < right)`, `while (lo <= hi)`, `while (queue.length)`.
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- `while` = check first, then run (0+ times).
- `do...while` = run first, then check (1+ times).
- Always update condition variables inside the loop to prevent infinite loops.
- Add a safety limit for network/cursor loops.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Reverse digits of `1234` using a `while` loop without converting to a string.
    Hint: `rev = rev * 10 + (num % 10); num = Math.floor(num / 10);` -> `4321`.

Q2. If `x = 50`, how many times does `do { x *= 2; } while (x < 20);` run, and what is `x`?
    Hint: Runs once before checking `100 < 20` (false), so `x` becomes `100`.
*/
