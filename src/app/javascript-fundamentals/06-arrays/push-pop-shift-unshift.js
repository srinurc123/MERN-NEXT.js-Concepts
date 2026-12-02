/*
================================================================================
06-ARRAYS: PUSH, POP, SHIFT, UNSHIFT
================================================================================
*/

// ============================================================================
// A. CONCEPT NAME
// ============================================================================
// push, pop, shift, unshift (Mutating End vs Start, Return Values, and
// O(1) vs O(n) Performance Intuition)


// ============================================================================
// B. WHAT IS IT?
// ============================================================================
/*
`push`, `pop`, `shift`, and `unshift` are the four classic built-in array
methods used to add or remove elements from the ends of an array.

IMPORTANT: All four methods MUTATE (modify in-place) the original array!

Quick breakdown:
- `push(item1, ...)`    -> Adds item(s) to the END. Returns NEW `.length`.
- `pop()`               -> Removes 1 item from the END. Returns REMOVED item (or `undefined`).
- `unshift(item1, ...)` -> Adds item(s) to the START. Returns NEW `.length`.
- `shift()`             -> Removes 1 item from the START. Returns REMOVED item (or `undefined`).

Notice the return value pattern:
- Adding methods (`push`, `unshift`) return the NEW LENGTH of the array.
- Removing methods (`pop`, `shift`) return the REMOVED ELEMENT.
*/


// ============================================================================
// C. WHY DO WE NEED IT?
// ============================================================================
/*
Software constantly models ordered queues and stacks:
- Undo/Redo history (Stack: Last-In, First-Out -> `push` + `pop`).
- Task queues, job runners, or notification toasts (Queue: First-In, First-Out
  -> `push` + `shift`).
- Prepending a "Pinned" announcement or "All" option to the start of a list
  (`unshift`).

Real project usage:
- Node.js / Algorithms: Implementing a stack (`push`/`pop`) for DFS, bracket
  validation, or navigation history.
- React / Frontend (Careful!): Because these 4 methods mutate the array in-place,
  you should NOT call them directly on React state arrays (use `[...arr, item]`
  instead), though you DO use them on local/copied arrays inside utilities.
*/


// ============================================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================================
/*
Imagine a narrow hallway with people standing in numbered spots: 0, 1, 2, 3.

1. `push` / `pop` (End of the line — FAST, O(1)):
   - Someone joins at the back of the line (`push`), or the last person leaves
     (`pop`).
   - Nobody else has to move! Their spot numbers stay the same.

2. `unshift` / `shift` (Front of the line — SLOWER, O(n)):
   - Someone cuts in at spot 0 (`unshift`), or the person at spot 0 leaves (`shift`).
   - EVERY single person behind them has to take one step forward or backward
     and get a new spot number! With 10 people it's instant; with 1,000,000
     people, shifting everyone takes noticeable time.
*/


// ============================================================================
// E. SYNTAX
// ============================================================================
/*
const arr = ["B", "C"];

// END operations (Fast - O(1))
const newLen1 = arr.push("D");      // arr is ["B", "C", "D"], returns 3
const removedEnd = arr.pop();       // arr is ["B", "C"], returns "D"

// START operations (Slower - O(n))
const newLen2 = arr.unshift("A");   // arr is ["A", "B", "C"], returns 3
const removedStart = arr.shift();   // arr is ["B", "C"], returns "A"

// Multiple arguments work in push and unshift:
arr.push("D", "E");                 // adds "D" then "E" at the end
arr.unshift("X", "Y");              // adds "X", "Y" together at index 0, 1
*/


// ============================================================================
// F. EXAMPLES
// ============================================================================

// Example 1: Beginner-Friendly — Comparing Mutated Array & Return Values
function beginnerStackQueueBasics() {
  console.log("--- Example 1: Return Values & Mutations ---");

  const playlist = ["Song B", "Song C"];
  console.log("Initial:", playlist);

  // push() adds to the end and returns the NEW length
  const lenAfterPush = playlist.push("Song D");
  console.log("After push('Song D'):", playlist, "| returned length:", lenAfterPush);

  // pop() removes from the end and returns the REMOVED element
  const lastSong = playlist.pop();
  console.log("After pop():", playlist, "| removed:", lastSong);

  // unshift() adds to the start and returns the NEW length
  const lenAfterUnshift = playlist.unshift("Song A");
  console.log("After unshift('Song A'):", playlist, "| returned length:", lenAfterUnshift);

  // shift() removes from the start and returns the REMOVED element
  const firstSong = playlist.shift();
  console.log("After shift():", playlist, "| removed:", firstSong);

  // Calling pop() or shift() on an empty array safely returns undefined
  const empty = [];
  console.log("pop() on empty array:", empty.pop()); // undefined
  console.log("shift() on empty array:", empty.shift()); // undefined
}

// Example 2: Practical Developer Example — Undo History (Stack) & Support Queue
function practicalStackAndQueueExample() {
  console.log("\n--- Example 2: Undo Stack & Ticket Queue ---");

  // 1) Undo Stack in a text editor (LIFO: push + pop = O(1) each)
  const undoStack = [];
  undoStack.push("Typed 'Hello'");
  undoStack.push("Typed ' World'");
  undoStack.push("Bolded text");
  console.log("Undo stack:", undoStack);

  const lastAction = undoStack.pop();
  console.log("User pressed Ctrl+Z -> Undid:", lastAction);
  console.log("Remaining history:", undoStack);

  // 2) Support Ticket Queue (FIFO: push + shift)
  const ticketQueue = ["Ticket #101", "Ticket #102"];
  ticketQueue.push("Ticket #103"); // New ticket enters at the back
  console.log("Queue before serving:", ticketQueue);

  const nextTicket = ticketQueue.shift(); // Agent picks oldest ticket from front
  console.log("Serving:", nextTicket);
  console.log("Remaining queue:", ticketQueue);

  // 3) Multiple items in unshift preserve argument order!
  const breadcrumbs = ["Laptops", "MacBook"];
  breadcrumbs.unshift("Home", "Electronics");
  // Notice "Home" is at index 0 and "Electronics" at index 1 (NOT reversed!)
  console.log("Breadcrumbs after multi-unshift:", breadcrumbs);
}

// Example 3: Performance Intuition — O(1) vs O(n) Timing Demo
function performanceIntuitionExample() {
  console.log("\n--- Example 3: O(1) push/pop vs O(n) unshift/shift ---");

  const size = 20000;

  // Test 1: Adding 20,000 items to the END with push() -> O(1) per op -> O(n) total
  const endArr = [];
  const t1 = Date.now();
  for (let i = 0; i < size; i++) {
    endArr.push(i);
  }
  const pushTime = Date.now() - t1;

  // Test 2: Adding 20,000 items to the START with unshift() -> O(n) per op -> O(n^2) total
  const startArr = [];
  const t2 = Date.now();
  for (let i = 0; i < size; i++) {
    startArr.unshift(i);
  }
  const unshiftTime = Date.now() - t2;

  console.log("push() 20,000 items took:", pushTime, "ms (fast O(1) per op)");
  console.log("unshift() 20,000 items took:", unshiftTime, "ms (slow O(n) per op)");
  console.log("Both arrays have length:", endArr.length, "and", startArr.length);
}


// ============================================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================================
/*
Let's trace `beginnerStackQueueBasics()` step by step:
1. `const playlist = ["Song B", "Song C"];`
   - Array has indices `0: "Song B"`, `1: "Song C"`, `length: 2`.
2. `const lenAfterPush = playlist.push("Song D");`
   - Places `"Song D"` at index `2`, updates `length` to `3`, and RETURNS `3`.
   - `playlist` is now `["Song B", "Song C", "Song D"]`.
3. `const lastSong = playlist.pop();`
   - Reads index `2` (`"Song D"`), deletes it, reduces `length` to `2`, RETURNS `"Song D"`.
   - `playlist` is back to `["Song B", "Song C"]`.
4. `const lenAfterUnshift = playlist.unshift("Song A");`
   - Shifts index `1` -> `2` (`"Song C"`), shifts index `0` -> `1` (`"Song B"`),
     writes `"Song A"` at index `0`, updates `length` to `3`, RETURNS `3`.
5. `const firstSong = playlist.shift();`
   - Reads index `0` (`"Song A"`), shifts index `1` -> `0` (`"Song B"`) and
     index `2` -> `1` (`"Song C"`), reduces `length` to `2`, RETURNS `"Song A"`.
6. `empty.pop()` and `empty.shift()`
   - Since `empty.length === 0`, nothing is removed and both return `undefined`.

Expected Output for `beginnerStackQueueBasics()`:
--- Example 1: Return Values & Mutations ---
Initial: [ 'Song B', 'Song C' ]
After push('Song D'): [ 'Song B', 'Song C', 'Song D' ] | returned length: 3
After pop(): [ 'Song B', 'Song C' ] | removed: Song D
After unshift('Song A'): [ 'Song A', 'Song B', 'Song C' ] | returned length: 3
After shift(): [ 'Song B', 'Song C' ] | removed: Song A
pop() on empty array: undefined
shift() on empty array: undefined
*/


// ============================================================================
// H. COMMON MISTAKES
// ============================================================================

function commonMistakesExample() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Assuming push() / unshift() return the new array!
  const nums = [1, 2];
  // Incorrect: `result` becomes 3 (a number), NOT [1, 2, 3]!
  const wrongResult = nums.push(3);
  console.log("Mistake 1 (wrongResult):", wrongResult, "| type:", typeof wrongResult);

  // Chaining `.push(4).map(...)` fails with TypeError because 3 has no `.map`!
  try {
    nums.push(4).map(function (x) {
      return x * 2;
    });
  } catch (err) {
    console.log("Error:", err.name, "-", err.message);
  }
  // Correct: Mutate first, then use the array (or use `[...nums, 4]` for chaining)
  const immutableNext = [...nums, 5];
  console.log("Mistake 1 (correct immutable):", immutableNext);

  // Mistake 2: Mutating shared / React state arrays directly
  const stateTodos = ["Buy milk", "Read docs"];
  const sameRef = stateTodos;
  sameRef.push("Write code"); // Mutates `stateTodos` too! React won't detect a state change!
  console.log("Mistake 2 (accidental mutation of original):", stateTodos);
  // Correct in React/Redux: create a new array reference
  const nextTodos = [...stateTodos, "Deploy app"];
  console.log("Mistake 2 (safe copy):", nextTodos, "| original unchanged:", stateTodos.length);

  // Mistake 3: Calling unshift() one by one in a loop vs passing multiple args
  const letters = ["C", "D"];
  letters.unshift("A");
  letters.unshift("B"); // Now ["B", "A", "C", "D"] — reversed!
  console.log("Mistake 3 (two separate unshifts):", letters);
  const lettersCorrect = ["C", "D"];
  lettersCorrect.unshift("A", "B"); // Keeps ["A", "B", "C", "D"]
  console.log("Mistake 3 (single unshift with 2 args):", lettersCorrect);
}


// ============================================================================
// I. WHEN SHOULD I USE IT?
// ============================================================================
/*
- Use `push()` / `pop()` for stack-like behavior or appending/removing at the end:
  fast O(1) amortized time complexity.
- Use `unshift()` / `shift()` ONLY on small arrays or occasional operations where
  order at the front matters.
- For large queues (thousands of items), avoid repeated `shift()` in a hot loop —
  use a pointer index (`head++`), a linked-list/ring-buffer, or `reverse()` + `pop()`.
- In React/Next.js state updates, prefer non-mutating spread syntax:
  - Add to end:   `[...items, newItem]`
  - Add to start: `[newItem, ...items]`
  - Remove end:   `items.slice(0, -1)`
  - Remove start: `items.slice(1)`
*/


// ============================================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================================
/*
1. Return values are a classic trivia/bug-hunt question:
   - `push` and `unshift` return the NEW LENGTH (number).
   - `pop` and `shift` return the REMOVED ELEMENT (or `undefined` if empty).
2. Time complexity:
   - `push()` / `pop()`: O(1) amortized (no re-indexing of existing elements).
   - `unshift()` / `shift()`: O(n) (every existing element must shift index).
3. All four mutate the original array in-place.
4. `arr.unshift(a, b)` inserts `a` and `b` together preserving order (`[a, b, ...]`),
   NOT the same as `arr.unshift(a); arr.unshift(b);` which produces `[b, a, ...]`.
5. `push` works on array-like objects too via `Array.prototype.push.call(obj, val)`
   because it relies only on `.length` and integer keys.
*/


// ============================================================================
// K. QUICK REVISION
// ============================================================================
/*
- `push` (add end) & `unshift` (add start) -> return new `.length`.
- `pop` (remove end) & `shift` (remove start) -> return removed item (or `undefined`).
- End operations (`push`/`pop`) are O(1); Start operations (`shift`/`unshift`) are O(n).
- All 4 mutate in-place — avoid using them directly on React state; use spread `[...arr]` instead.
*/


// ============================================================================
// L. PRACTICE QUESTIONS
// ============================================================================
/*
Question 1:
Predict the output WITHOUT running the code first:
  const q = [10, 20];
  const r1 = q.push(30, 40);
  const r2 = q.shift();
  const r3 = q.unshift(5);
  const r4 = q.pop();
  console.log(q, r1, r2, r3, r4);
Hint: Track both `q` and each return value carefully.
Expected:
  q = [5, 20, 30], r1 = 4, r2 = 10, r3 = 4, r4 = 40.

Question 2:
Write a function `rotateRight(arr, k)` that moves the last element to the front
`k` times WITHOUT mutating the original array.
Hint: Copy with `[...arr]`, then loop `k % arr.length` times doing `copy.unshift(copy.pop())`.
Expected:
  rotateRight([1, 2, 3, 4], 1) -> [4, 1, 2, 3]
  rotateRight([1, 2, 3, 4], 2) -> [3, 4, 1, 2]
*/


// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
beginnerStackQueueBasics();
practicalStackAndQueueExample();
performanceIntuitionExample();
commonMistakesExample();
