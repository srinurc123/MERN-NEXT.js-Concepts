/*
================================================================================
06-ARRAYS: THE forEach METHOD
================================================================================
*/

// ============================================================================
// A. CONCEPT NAME
// ============================================================================
// The forEach Method (Side-Effect Iteration, Always Returns `undefined`,
// Cannot `break` / `continue`, and `map` vs `forEach`)


// ============================================================================
// B. WHAT IS IT?
// ============================================================================
/*
`Array.prototype.forEach()` is a built-in array method that executes a provided
callback function once for every existing element in an array, in ascending
index order.

Key characteristics:
- Side-effect focused: Used to DO something with each item (log, save to DB,
  update a counter, send an email) rather than build a new array.
- Return value: ALWAYS returns `undefined`! You cannot chain `.filter()` or
  `.map()` after `.forEach()`.
- Callback arguments: `(element, index, array)` — `index` and `array` are optional.
- Control flow limitation: You CANNOT stop early with `break` or skip with
  `continue`. Using `return` inside the callback only exits that single
  iteration (like `continue`), NOT the whole loop!
*/


// ============================================================================
// C. WHY DO WE NEED IT?
// ============================================================================
/*
Before ES5 array methods, developers always wrote verbose `for (let i = 0; i < arr.length; i++)`
loops even for simple tasks, risking off-by-one bugs (`<=` vs `<`).

`forEach` gives a clean, readable way to perform an action for every element
without manually managing loop counter variables (`i`).

Real project usage:
- Node.js / Express: Registering multiple route handlers or logging audit entries
  for each item in a batch.
- Frontend / DOM: Attaching an event listener to each button in a `querySelectorAll`
  NodeList (`buttons.forEach(btn => ...)`).
- Analytics / Telemetry: Firing tracking events or accumulating counts into an
  external `Map` / object.
*/


// ============================================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================================
/*
Imagine a teacher taking attendance by calling every name on a clipboard list:
- For each student, the teacher performs an action ("Mark present" or "Hand out
  a worksheet").
- At the end of calling the roll, the clipboard does NOT turn into a brand-new
  clipboard (unlike `.map()`) — the teacher simply finishes the action and hands
  back nothing (`undefined`).
- Also, once the teacher starts calling names with `forEach`, they can't shout
  "break!" halfway through to walk out of the room cleanly — if you might need
  to stop early, use a regular `for...of` loop instead.
*/


// ============================================================================
// E. SYNTAX
// ============================================================================
/*
array.forEach(function (currentElement, index, fullArray) {
  // Perform a side effect with currentElement
});

// Arrow function (most common):
array.forEach((item, index) => {
  console.log(index, item);
});

// Return value is ALWAYS undefined:
const result = array.forEach((item) => item * 2); // result === undefined
*/


// ============================================================================
// F. EXAMPLES
// ============================================================================

// Example 1: Beginner-Friendly — Iterating Items, Using Index, Checking Return Value
function beginnerForEachExample() {
  console.log("--- Example 1: Beginner forEach Basics ---");

  const tasks = ["Check emails", "Review PR", "Fix bug"];

  // Run an action for each element; `index` is optional second parameter
  tasks.forEach(function (task, index) {
    console.log("Task #" + (index + 1) + ": " + task);
  });

  // Proving that forEach ALWAYS returns undefined
  const nums = [1, 2, 3];
  const returnValue = nums.forEach(function (n) {
    return n * 10; // This `return` is ignored by forEach!
  });
  console.log("forEach return value:", returnValue); // undefined
}

// Example 2: Practical Developer Example — Grouping Log Counts & `map` vs `forEach`
function practicalLoggingAndMapComparison() {
  console.log("\n--- Example 2: Side Effects & map vs forEach ---");

  const apiEvents = [
    { endpoint: "/login", status: 200 },
    { endpoint: "/orders", status: 500 },
    { endpoint: "/login", status: 401 },
    { endpoint: "/orders", status: 200 },
  ];

  // Use forEach for side effects: counting status categories into an external summary object
  const statusSummary = { success: 0, error: 0 };
  apiEvents.forEach(function (event) {
    if (event.status >= 400) {
      statusSummary.error += 1;
    } else {
      statusSummary.success += 1;
    }
  });
  console.log("API status summary (via forEach):", statusSummary);

  // Contrast: `forEach` vs `map` when transforming data
  const prices = [100, 200, 300];

  // With forEach: you'd have to manually create and push into an array (more boilerplate)
  const discountedViaForEach = [];
  prices.forEach(function (p) {
    discountedViaForEach.push(p * 0.9);
  });

  // With map: clean 1-to-1 transformation that returns the new array directly
  const discountedViaMap = prices.map(function (p) {
    return p * 0.9;
  });

  console.log("Discounted (forEach):", discountedViaForEach);
  console.log("Discounted (map):    ", discountedViaMap);
}

// Example 3: How `return` behaves inside forEach vs `break` in `for...of`
function controlFlowComparisonExample() {
  console.log("\n--- Example 3: Early Exit Behavior ---");

  const nums = [10, 20, 30, 40];

  // Inside forEach, `return` ONLY skips the current callback (acts like `continue`)!
  console.log("forEach with `return` on 20:");
  nums.forEach(function (n) {
    if (n === 20) {
      return; // Skips printing 20, but STILL runs for 30 and 40!
    }
    console.log("  visited:", n);
  });

  // If you need to STOP completely (`break`), use `for...of` (or `.some()`/`.find()`)
  console.log("for...of with `break` on 20:");
  for (const n of nums) {
    if (n === 20) {
      break; // Exits the entire loop immediately!
    }
    console.log("  visited:", n);
  }
}


// ============================================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================================
/*
Let's trace `beginnerForEachExample()` line by line:
1. `const tasks = ["Check emails", "Review PR", "Fix bug"];`
   - Creates a 3-element array.
2. `tasks.forEach(callback)` begins internal loop from `i = 0` to `tasks.length - 1`:
   - Iteration `i = 0`: Calls `callback("Check emails", 0, tasks)` -> prints `"Task #1: Check emails"`.
   - Iteration `i = 1`: Calls `callback("Review PR", 1, tasks)` -> prints `"Task #2: Review PR"`.
   - Iteration `i = 2`: Calls `callback("Fix bug", 2, tasks)` -> prints `"Task #3: Fix bug"`.
3. `forEach` finishes all indices and returns `undefined`.
4. `const returnValue = nums.forEach(function (n) { return n * 10; });`
   - Callback runs for `1`, `2`, `3`, returning `10`, `20`, `30` to `forEach`, which
     discards every callback return value.
   - `returnValue` is assigned `undefined`.

Expected Output for `beginnerForEachExample()`:
--- Example 1: Beginner forEach Basics ---
Task #1: Check emails
Task #2: Review PR
Task #3: Fix bug
forEach return value: undefined
*/


// ============================================================================
// H. COMMON MISTAKES
// ============================================================================

function commonMistakesExample() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Trying to assign the result of forEach or chain .filter() after it
  const numbers = [1, 2, 3, 4];
  try {
    // `numbers.forEach(...)` returns `undefined`, so `.filter` throws TypeError!
    numbers
      .forEach(function (n) {
        return n * 2;
      })
      .filter(function (n) {
        return n > 2;
      });
  } catch (err) {
    console.log("Error:", err.name, "-", err.message);
  }
  // Correct: Use `.map()` when transforming and chaining!
  const doubledAndFiltered = numbers
    .map(function (n) {
      return n * 2;
    })
    .filter(function (n) {
      return n > 2;
    });
  console.log("Mistake 1 (correct with map + filter):", doubledAndFiltered); // [4, 6, 8]

  // Mistake 2: Using `break` or `continue` syntax inside forEach -> SyntaxError!
  // (We demonstrate via eval inside try/catch because raw `break` won't even parse!)
  try {
    eval("[1, 2, 3].forEach(function(n) { if (n === 2) break; });");
  } catch (err) {
    console.log("Error:", err.name, "-", err.message);
  }

  // Mistake 3: Thinking `return` inside forEach exits the outer function!
  function containsNegative(list) {
    list.forEach(function (n) {
      if (n < 0) {
        return true; // BUG: Only returns from the inner callback, NOT `containsNegative`!
      }
    });
    return false; // Always reaches here and returns false!
  }
  console.log("Mistake 3 (broken containsNegative([1, -5])):", containsNegative([1, -5])); // false!
  // Correct: Use `.some()` or `for...of`
  const hasNegativeFixed = [1, -5].some(function (n) {
    return n < 0;
  });
  console.log("Mistake 3 (correct with .some()):", hasNegativeFixed); // true
}


// ============================================================================
// I. WHEN SHOULD I USE IT?
// ============================================================================
/*
Use `forEach` when:
- You intentionally want to run a side effect on EVERY element (logging, DOM
  updates, mutating an external counter/map, pushing to a separate queue).
- You do NOT need a transformed array back, and you do NOT need to stop early.

Do NOT use `forEach` when:
- You want a new transformed array -> Use `.map()`.
- You want a filtered subset -> Use `.filter()`.
- You want to stop early (`break`), find one match, or `await` sequential async
  calls -> Use `for...of`, `.find()`, or `.some()`. (Note: `forEach` does NOT
  await `async` callbacks!)
*/


// ============================================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================================
/*
1. `forEach` ALWAYS returns `undefined` (cannot be chained).
2. You cannot `break` or `continue` in `forEach`:
   - `break` / `continue` keywords cause a `SyntaxError`.
   - `return` inside the callback only acts like `continue` (skips current item).
   - The only way to abort `forEach` is throwing an exception (anti-pattern — use `for...of`).
3. `map` vs `forEach`:
   - `forEach`: For side effects, returns `undefined`.
   - `map`: For 1-to-1 data transformation, returns a NEW array of the same length.
4. `forEach` is NOT async-aware: `arr.forEach(async (item) => { await ... })`
   fires all promises concurrently without waiting! Use `for...of` for sequential
   `await` or `Promise.all(arr.map(...))` for parallel `await`.
5. `forEach` skips uninitialized empty slots in sparse arrays (`[1, , 3]`).
6. The `length` is checked before the first callback call: items pushed during
   iteration won't be visited, though mutating future elements is visible.
*/


// ============================================================================
// K. QUICK REVISION
// ============================================================================
/*
- `forEach` runs a callback `(item, index, array)` for side effects and returns `undefined`.
- Cannot `break` or `continue`; `return` only skips the current item.
- Use `.map()` to transform data into a new array; use `for...of` when you need `break` or `await`.
- Never return inside `forEach` expecting to return from the parent function.
*/


// ============================================================================
// L. PRACTICE QUESTIONS
// ============================================================================
/*
Question 1:
What does the following code print, and why?
  const res = [1, 2, 3].forEach((x) => {
    if (x === 2) return;
    console.log(x);
  });
  console.log("Result:", res);
Expected:
  Logs `1`, skips `2`, logs `3`, then logs `Result: undefined`.

Question 2:
Refactor the code below to remove the unnecessary `forEach` + empty array push:
  const names = ["alice", "bob"];
  const upper = [];
  names.forEach((n) => upper.push(n.toUpperCase()));
Expected:
  `const upper = names.map((n) => n.toUpperCase());`
*/


// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
beginnerForEachExample();
practicalLoggingAndMapComparison();
controlFlowComparisonExample();
commonMistakesExample();
