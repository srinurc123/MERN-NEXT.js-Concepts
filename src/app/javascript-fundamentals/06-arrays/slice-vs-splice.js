/*
================================================================================
06-ARRAYS: SLICE VS SPLICE (AND MODERN toSpliced)
================================================================================
*/

// ============================================================================
// A. CONCEPT NAME
// ============================================================================
// slice vs splice (Non-Mutating Copy/Subset `slice` vs Mutating
// Insert/Remove/Replace `splice`, plus ES2023 Immutable `toSpliced()`)


// ============================================================================
// B. WHAT IS IT?
// ============================================================================
/*
`slice()` and `splice()` sound almost identical, which is why they are one of
the most commonly confused pairs in JavaScript interviews!

1. `slice(start, end)` — SAFE / NON-MUTATING (Read-only copy)
   - Extracts a shallow copy of a portion of an array into a NEW array.
   - Does NOT change the original array.
   - `start` is inclusive; `end` is EXCLUSIVE (stops right before `end`).

2. `splice(start, deleteCount, ...itemsToAdd)` — MUTATING (Swiss-Army Knife)
   - Changes the original array IN-PLACE by removing, replacing, or inserting
     elements.
   - Returns an array containing the REMOVED elements (empty `[]` if none removed).

3. `toSpliced(start, deleteCount, ...itemsToAdd)` — MODERN NON-MUTATING (ES2023)
   - Does the exact same insert/remove/replace work as `splice()`, EXCEPT it
     leaves the original array untouched and returns the NEW modified array!

Memory trick:
- `slice` has NO 'p' -> like slicing a piece of cake to put on a plate (original
  cake remains intact, wait—actually think "s-L-ice = Leaves original alone").
- `splice` has a 'p' -> "Permanent mutation in-Place"!
*/


// ============================================================================
// C. WHY DO WE NEED IT?
// ============================================================================
/*
Real project usage:
- Pagination / Previews (`slice`): Showing page 2 of search results
  (`items.slice(10, 20)`), taking the top 3 trending posts (`posts.slice(0, 3)`),
  or making a shallow clone (`const copy = items.slice()`) before sorting.
- Drag-and-drop / In-place buffer editing (`splice`): Removing an item at index 2
  or moving a column inside a local mutable array.
- React / Next.js / Redux (`slice` or `toSpliced`): Updating state immutably so
  React detects the new array reference and re-renders properly.
*/


// ============================================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================================
/*
Think of a photo album vs a film reel:
- `slice(1, 3)` is like taking photocopies of photos #1 and #2 (stopping before #3).
  You get a brand-new small stack of copies, and the original album is untouched.
- `splice(1, 2, newPhoto)` is like physically cutting out 2 photos from the
  original album starting at slot #1, gluing `newPhoto` into that gap, and
  handing you the 2 cut-out photos in your hand!
- `toSpliced(1, 2, newPhoto)` is like printing a brand-new photo album with that
  edit already applied, while keeping your original album safe on the shelf.
*/


// ============================================================================
// E. SYNTAX
// ============================================================================
/*
// 1. slice(start?, end?)  [NON-MUTATING] -> returns new extracted array
arr.slice();         // shallow copy of entire array
arr.slice(1, 4);     // elements at index 1, 2, 3 (index 4 excluded)
arr.slice(2);        // from index 2 to the end
arr.slice(-2);       // last 2 elements

// 2. splice(start, deleteCount?, ...items)  [MUTATING] -> returns array of REMOVED items
arr.splice(1, 2);              // delete 2 items starting at index 1
arr.splice(1, 0, "X", "Y");    // insert "X", "Y" at index 1 (delete 0)
arr.splice(1, 1, "Updated");   // replace 1 item at index 1 with "Updated"

// 3. toSpliced(start, deleteCount?, ...items)  [NON-MUTATING, ES2023 / Node 20+]
// Returns the NEW full array with changes applied!
arr.toSpliced(1, 1, "Updated");
*/


// ============================================================================
// F. EXAMPLES
// ============================================================================

// Example 1: Beginner-Friendly — Comparing slice() vs splice() Side by Side
function beginnerSliceVsSpliceExample() {
  console.log("--- Example 1: slice() vs splice() ---");

  // Part A: slice() is non-mutating
  const letters = ["a", "b", "c", "d", "e"];
  const middle = letters.slice(1, 4); // index 1, 2, 3 (excludes index 4)
  const lastTwo = letters.slice(-2); // negative index counts from the end

  console.log("slice(1, 4):", middle); // ["b", "c", "d"]
  console.log("slice(-2):", lastTwo); // ["d", "e"]
  console.log("Original letters after slice:", letters); // STILL ["a", "b", "c", "d", "e"]

  // Part B: splice() mutates in-place (Remove, Insert, Replace)
  const fruits = ["Apple", "Banana", "Cherry", "Date"];

  // 1) Remove 2 items starting at index 1
  const removed = fruits.splice(1, 2);
  console.log("splice(1, 2) removed:", removed); // ["Banana", "Cherry"]
  console.log("fruits after remove:", fruits); // ["Apple", "Date"]

  // 2) Insert "Blueberry" at index 1 without deleting anything (deleteCount = 0)
  const removedOnInsert = fruits.splice(1, 0, "Blueberry");
  console.log("splice(1, 0, 'Blueberry') removed:", removedOnInsert); // []
  console.log("fruits after insert:", fruits); // ["Apple", "Blueberry", "Date"]

  // 3) Replace 1 item at index 2 with "Elderberry"
  const replaced = fruits.splice(2, 1, "Elderberry");
  console.log("splice(2, 1, 'Elderberry') removed:", replaced); // ["Date"]
  console.log("fruits after replace:", fruits); // ["Apple", "Blueberry", "Elderberry"]
}

// Example 2: Practical Developer Example — Pagination (slice) & Immutable Edits (toSpliced)
function practicalPaginationAndImmutableEdit() {
  console.log("\n--- Example 2: Pagination & Immutable Editing ---");

  const products = ["Laptop", "Mouse", "Keyboard", "Monitor", "Webcam", "Desk", "Chair"];

  // 1) Pagination helper using slice()
  function paginate(list, pageNumber, pageSize) {
    const startIndex = (pageNumber - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return list.slice(startIndex, endIndex);
  }

  console.log("Page 1 (size 3):", paginate(products, 1, 3)); // ["Laptop", "Mouse", "Keyboard"]
  console.log("Page 2 (size 3):", paginate(products, 2, 3)); // ["Monitor", "Webcam", "Desk"]
  console.log("Page 3 (size 3):", paginate(products, 3, 3)); // ["Chair"]

  // 2) Updating an item at index 2 immutably (React / Redux friendly)
  const todos = ["Learn slice", "Learn splice", "Take break"];
  const indexToReplace = 2;

  // Modern ES2023 approach: toSpliced() (Node 20+ and all modern browsers)
  let updatedTodos;
  if (typeof todos.toSpliced === "function") {
    updatedTodos = todos.toSpliced(indexToReplace, 1, "Practice interview questions");
    console.log("Used native toSpliced():", updatedTodos);
  } else {
    // Classic immutable equivalent using slice() + spread (works in all JS versions)
    updatedTodos = [
      ...todos.slice(0, indexToReplace),
      "Practice interview questions",
      ...todos.slice(indexToReplace + 1),
    ];
    console.log("Used slice() fallback for toSpliced:", updatedTodos);
  }

  console.log("Original todos preserved:", todos);
}


// ============================================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================================
/*
Let's trace `beginnerSliceVsSpliceExample()` step by step:
1. `const letters = ["a", "b", "c", "d", "e"];` -> Creates 5-element array.
2. `letters.slice(1, 4)` -> Starts at index 1 (`"b"`), takes 1, 2, 3, stops BEFORE 4.
   Returns new array `["b", "c", "d"]`. `letters` is untouched.
3. `letters.slice(-2)` -> `5 + (-2) = 3`, slices from index 3 to end -> `["d", "e"]`.
4. `const fruits = ["Apple", "Banana", "Cherry", "Date"];`
5. `fruits.splice(1, 2)` -> Starts at index 1, removes 2 elements (`"Banana"`, `"Cherry"`),
   shifts `"Date"` down to index 1. Returns `["Banana", "Cherry"]`. `fruits` is `["Apple", "Date"]`.
6. `fruits.splice(1, 0, "Blueberry")` -> At index 1, deletes `0` items, inserts `"Blueberry"`.
   Returns `[]`. `fruits` becomes `["Apple", "Blueberry", "Date"]`.
7. `fruits.splice(2, 1, "Elderberry")` -> At index 2, deletes 1 item (`"Date"`), inserts
   `"Elderberry"` at index 2. Returns `["Date"]`. `fruits` is `["Apple", "Blueberry", "Elderberry"]`.

Expected Output for `beginnerSliceVsSpliceExample()`:
--- Example 1: slice() vs splice() ---
slice(1, 4): [ 'b', 'c', 'd' ]
slice(-2): [ 'd', 'e' ]
Original letters after slice: [ 'a', 'b', 'c', 'd', 'e' ]
splice(1, 2) removed: [ 'Banana', 'Cherry' ]
fruits after remove: [ 'Apple', 'Date' ]
splice(1, 0, 'Blueberry') removed: []
fruits after insert: [ 'Apple', 'Blueberry', 'Date' ]
splice(2, 1, 'Elderberry') removed: [ 'Date' ]
fruits after replace: [ 'Apple', 'Blueberry', 'Elderberry' ]
*/


// ============================================================================
// H. COMMON MISTAKES
// ============================================================================

function commonMistakesExample() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Thinking splice() returns the modified array (it returns REMOVED items!)
  const numbers = [10, 20, 30, 40];
  const result = numbers.splice(1, 2); // Trying to get [10, 40], actually gets [20, 30]!
  console.log("Mistake 1 (splice return value):", result); // [20, 30]
  console.log("Mistake 1 (actual mutated numbers):", numbers); // [10, 40]
  // Note: `toSpliced()` DOES return the new modified array!

  // Mistake 2: Confusing 2nd argument of slice (endIndex) vs splice (deleteCount)
  const items = ["A", "B", "C", "D", "E"];
  console.log("Mistake 2 slice(1, 3) -> end index 3:", items.slice(1, 3)); // ["B", "C"] (2 items)
  const copy = [...items];
  copy.splice(1, 3); // deleteCount = 3 (deletes "B", "C", "D" -> 3 items!)
  console.log("Mistake 2 after splice(1, 3) -> remaining:", copy); // ["A", "E"]

  // Mistake 3: Using `splice` while looping forward over the same array
  // Deleting shifts subsequent elements left, causing the next element to be skipped!
  const badList = [1, 2, 2, 3, 2];
  for (let i = 0; i < badList.length; i++) {
    if (badList[i] === 2) {
      badList.splice(i, 1); // Skips the second `2` because indices shifted left!
    }
  }
  console.log("Mistake 3 (forward splice loop missed a 2!):", badList); // [1, 2, 3]
  // Correct: Use `.filter()` or loop backwards (`for (let i = arr.length - 1; i >= 0; i--)`)
  const fixedList = [1, 2, 2, 3, 2].filter(function (n) {
    return n !== 2;
  });
  console.log("Mistake 3 (correct with filter):", fixedList); // [1, 3]

  // Mistake 4: Assuming slice() does a DEEP copy of nested objects
  const users = [{ name: "Ana" }, { name: "Bob" }];
  const shallowCopy = users.slice();
  shallowCopy[0].name = "Zoe"; // Mutates the shared inner object!
  console.log("Mistake 4 (users[0].name also changed!):", users[0].name); // "Zoe"
}


// ============================================================================
// I. WHEN SHOULD I USE IT?
// ============================================================================
/*
- Use `slice(start, end)` when you want a sub-array, pagination page, top-N
  items, or a shallow copy (`arr.slice()`) without changing the original array.
- Use `splice(start, deleteCount, ...items)` when you explicitly want to mutate
  a local array in-place (insert, remove, or replace at a known index).
- Use `toSpliced(start, deleteCount, ...items)` (ES2023) when you want
  splice-style insert/remove/replace in an immutable way (great for React state
  in modern runtimes; check Node 20+ / browser targets before shipping).
*/


// ============================================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================================
/*
1. Core contrast:
   - `slice(start, end)`: Non-mutating, returns new sub-array, 2nd arg is `end` (exclusive).
   - `splice(start, deleteCount, ...items)`: Mutating, returns array of REMOVED items,
     2nd arg is `deleteCount`.
2. `toSpliced()` (ES2023) is the immutable counterpart of `splice()`. Unlike
   `splice()`, `toSpliced()` returns the NEW full array, NOT the removed items.
3. `slice()` creates a SHALLOW copy — primitives are copied by value, while nested
   objects/arrays still share the same reference.
4. Omitting `deleteCount` in `arr.splice(2)` removes everything from index 2 to
   the end of the array!
5. Using `splice()` inside a forward `for` loop skips elements because deleting
   shifts later indices down by 1. Fix by looping backwards or using `.filter()`.
*/


// ============================================================================
// K. QUICK REVISION
// ============================================================================
/*
- `slice(start, end)` -> Leaves original intact; returns new sub-array; `end` is exclusive.
- `splice(start, deleteCount, ...items)` -> Mutates in-place; returns REMOVED items.
- `toSpliced(...)` -> Modern ES2023 immutable splice; returns NEW modified array.
- Watch out: `slice()` is only a shallow copy for nested objects.
*/


// ============================================================================
// L. PRACTICE QUESTIONS
// ============================================================================
/*
Question 1:
Given `const nums = [10, 20, 30, 40, 50];`:
a) Use `slice` to get `[20, 30, 40]` without changing `nums`.
b) Use `splice` to replace `30` with `300` and `350` in-place. What does `splice` return?
Expected:
  a) `nums.slice(1, 4)` -> `[20, 30, 40]`
  b) `nums.splice(2, 1, 300, 350)` -> returns `[30]`, `nums` becomes `[10, 20, 300, 350, 40]`.

Question 2:
Write a function `removeAtIndex(arr, idx)` that returns a NEW array with the item
at `idx` removed, WITHOUT mutating `arr` (use `slice` so it works on all Node versions).
Hint: Combine `arr.slice(0, idx)` and `arr.slice(idx + 1)`.
Expected:
  removeAtIndex(["a", "b", "c", "d"], 1) -> ["a", "c", "d"]
*/


// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
beginnerSliceVsSpliceExample();
practicalPaginationAndImmutableEdit();
commonMistakesExample();
