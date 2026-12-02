// ============================================================
// A. CONCEPT NAME: while and do...while Loops
// ============================================================

// ============================================================
// B. WHAT IS IT?
// ============================================================
/*
`while` and `do...while` are condition-driven loops used when you do NOT know
in advance how many iterations you will need.

1. `while` (condition-first / entry-controlled):
   Checks the condition BEFORE running the loop body. If the condition is false
   at the very start, the body runs ZERO times.
2. `do...while` (run-at-least-once / exit-controlled):
   Runs the loop body FIRST, and checks the condition AFTER. Even if the
   condition is false from the beginning, the body always executes at least ONCE.

Key Term:
- Infinite loop: A loop whose condition never becomes false (and has no `break`),
  causing the program or browser tab to freeze until killed.
*/

// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
/*
A `for` loop works great when you know the count ("loop 10 times" or "loop over
this array"). But many real-world tasks stop based on an unpredictable state:
1. Pagination / Cursor fetching: "Keep fetching the next page WHILE `nextCursor !== null`."
2. Retrying failed network calls: "Keep retrying WHILE attempts < maxRetries and request failed."
3. Tree / Linked-List traversal: "Keep moving `current = current.next` WHILE `current !== null`."
4. `do...while` for user prompts or token generation: "Generate an OTP / ask for
   valid input at least once, and repeat WHILE it collides or is invalid."
*/

// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
/*
- `while` loop = Checking rain before going outside:
  "While it is NOT raining, keep walking." If it's already pouring when you look
  out the window, you take 0 steps.
- `do...while` loop = Tasting soup before deciding to add salt:
  You ALWAYS take at least 1 spoonful FIRST (`do`), and then check:
  "Is it still bland? (`while`)" If yes, add salt and taste again!
*/

// ============================================================
// E. SYNTAX
// ============================================================
/*
// 1. while loop (0 or more executions)
while (condition) {
  // runs while condition is truthy
  // MUST update something so condition eventually becomes falsy!
}

// 2. do...while loop (1 or more executions)
do {
  // runs at least once
} while (condition);
*/

// ============================================================
// F. EXAMPLES
// ============================================================

console.log("=== F1. Simple Example: Comparing while vs do...while when condition is initially false ===");
{
  let battery = 0;

  // `while` checks FIRST: 0 > 0 is false -> runs 0 times
  while (battery > 0) {
    console.log("while: Running device...");
    battery -= 10;
  }
  console.log("After `while` (battery=0): loop body ran 0 times.");

  // `do...while` runs FIRST, checks AFTER: runs 1 time even though battery is 0
  let checks = 0;
  do {
    checks++;
    console.log(`do...while: Ran check #${checks} even though battery is ${battery}`);
  } while (battery > 0);
}

console.log("\n=== F2. Practical Developer Example: Cursor-Based Pagination with while ===");
function fetchAllPages(mockPages) {
  const allItems = [];
  let cursor = "page1"; // start at first page cursor

  // We don't know how many pages exist ahead of time — stop when cursor is null
  while (cursor !== null) {
    const response = mockPages[cursor];
    if (!response) break; // safety guard against missing/corrupt cursor

    allItems.push(...response.items);
    console.log(`Fetched ${cursor}: got [${response.items.join(", ")}], nextCursor=${response.nextCursor}`);

    // Update condition variable — forgetting this causes an infinite loop!
    cursor = response.nextCursor;
  }

  return allItems;
}

const apiMock = {
  page1: { items: ["Task A", "Task B"], nextCursor: "page2" },
  page2: { items: ["Task C"], nextCursor: "page3" },
  page3: { items: ["Task D", "Task E"], nextCursor: null },
};

console.log("All paginated items:", fetchAllPages(apiMock));

console.log("\n=== F3. Practical Example: Generating a Unique Code with do...while ===");
function generateUniqueCode(existingCodes) {
  const candidates = ["A10", "B20", "C30"]; // deterministic demo pool
  let idx = 0;
  let code;

  // Must generate at least one candidate BEFORE checking if it already exists
  do {
    code = candidates[idx];
    idx++;
    console.log("Trying code:", code);
  } while (existingCodes.has(code) && idx < candidates.length);

  return code;
}

const usedCodes = new Set(["A10", "B20"]);
console.log("Selected unique code:", generateUniqueCode(usedCodes));

// ============================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================
/*
Tracing `generateUniqueCode(new Set(["A10", "B20"]))` in F3:
1. `idx = 0`, `code` is `undefined`.
2. Enter `do` block (NO condition check yet):
   - `code = candidates[0]` -> `"A10"`
   - `idx` becomes `1`
   - Logs: `Trying code: A10`
3. Check `while (existingCodes.has("A10") && 1 < 3)`:
   - `true && true` -> `true`. Loop repeats!
4. Run `do` block again:
   - `code = candidates[1]` -> `"B20"`
   - `idx` becomes `2`
   - Logs: `Trying code: B20`
5. Check `while (existingCodes.has("B20") && 2 < 3)`:
   - `true && true` -> `true`. Loop repeats!
6. Run `do` block again:
   - `code = candidates[2]` -> `"C30"`
   - `idx` becomes `3`
   - Logs: `Trying code: C30`
7. Check `while (existingCodes.has("C30") && 3 < 3)`:
   - `existingCodes.has("C30")` is `false` -> stops immediately!
8. Returns `"C30"`.

Expected Output for F3:
Trying code: A10
Trying code: B20
Trying code: C30
Selected unique code: C30
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================

console.log("\n=== H. Common Mistakes ===");

// Mistake 1: Forgetting to update the condition variable (Infinite Loop)
{
  let count = 3;
  // Incorrect:
  // while (count > 0) {
  //   console.log(count); // `count` never changes -> freezes forever!
  // }

  // Correct: Always ensure progress toward the exit condition (+ optional safety cap)
  let safetyLimit = 0;
  while (count > 0 && safetyLimit < 100) {
    console.log("Mistake 1 (Safe countdown):", count);
    count--;
    safetyLimit++;
  }
}

// Mistake 2: Putting a semicolon right after `while (condition);`
{
  let n = 0;
  // Incorrect: `while (n < 3); { n++; }` -> the `;` acts as an EMPTY loop body,
  // so `n` never increments and it loops forever!
  // Correct (no semicolon after `while (...)`):
  while (n < 3) {
    n++;
  }
  console.log("Mistake 2 (No stray semicolon): n =", n);
}

// Mistake 3: Off-by-one retry logic without a max-attempts cap
{
  // In real network code, a server might stay down forever.
  // Never write `while (!success)` without a `maxRetries` limit!
  let attempt = 0;
  const maxRetries = 3;
  let connected = false;

  while (!connected && attempt < maxRetries) {
    attempt++;
    // simulate connection succeeding on 3rd try
    if (attempt === 3) connected = true;
  }
  console.log(`Mistake 3 (Bounded retry): connected=${connected} after ${attempt} attempts`);
}

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
/*
- Use `while` when:
  - You don't know the exact iteration count upfront (pagination cursors,
    linked-list traversal `while (node)`, binary search `while (low <= high)`,
    queue draining `while (queue.length > 0)`).
- Use `do...while` when:
  - An action MUST run once before you can even test the result (menu prompts,
    generating random unique IDs, reading at least one chunk).
- Avoid `while` / `do...while` when:
  - You are looping over an array or fixed range — `for` or `for...of` is
    cleaner and less prone to infinite-loop bugs.
*/

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
/*
1. Key difference between `while` and `do...while`:
   `while` evaluates the condition BEFORE the first iteration (0+ runs).
   `do...while` evaluates the condition AFTER each iteration (1+ runs).
2. Classic DSA uses of `while`:
   Two pointers (`while (left < right)`), Binary Search (`while (lo <= hi)`),
   BFS queue (`while (queue.length > 0)`), Linked list (`while (curr !== null)`).
3. Preventing infinite loops in production:
   Always combine external state checks (`while (cursor)`) with a max-iteration
   safety guard (`&& pagesFetched < MAX_PAGES`) so bad API data cannot hang a
   Node.js server!
4. Semicolon syntax rule:
   `do { ... } while (cond);` ends with a semicolon, whereas `while (cond) { ... }`
   must NOT have a semicolon before `{`.
*/

// ============================================================
// K. QUICK REVISION
// ============================================================
/*
- `while` checks first -> runs 0 or more times.
- `do...while` runs first -> runs 1 or more times.
- Always update the loop condition inside the body to avoid infinite loops.
- Add a `maxIterations` safety cap when looping on external/API conditions.
- Great for binary search, two pointers, queues, and cursor-based pagination.
*/

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
/*
Q1. Using a `while` loop, reverse the digits of a positive integer `1234`
    mathematically (using `% 10` and `Math.floor(num / 10)`), without converting
    it to a string.
    Hint: `while (num > 0) { reversed = reversed * 10 + (num % 10); num = Math.floor(num / 10); }`
    Expected result: `4321`.

Q2. Write a `do...while` loop that doubles `value = 10` until `value > 100`.
    How many times does the loop run if `value` starts at `200`?
    Hint: With `do...while`, starting at `200` STILL runs once and becomes `400`!
*/
