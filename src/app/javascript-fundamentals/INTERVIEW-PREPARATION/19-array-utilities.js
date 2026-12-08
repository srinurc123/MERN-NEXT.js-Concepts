/*
===============================================================================
  FILE: 19-array-utilities.js
  TOPICS: Slicing, Batching, Set Intersection, Deduplication
  QUESTIONS:
   37. Chunk an array into smaller arrays
   38. Intersection of two arrays
===============================================================================
*/

// ============================================================================
// QUESTION 37: Chunk an array into smaller arrays (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests clean index math (`arr.slice(i, i + size)`), avoiding infinite loops on
   invalid chunk sizes (`size <= 0`), and choosing between slice-based vs push-based batching.

3. What problem it solves:
   Splitting API requests into rate-limited batches (e.g., 50 IDs per call),
   paginating UI grids into rows of 3 or 4 cards, and bulk database inserts.

4. Approach explained in simple English:
   - Validate inputs: `arr` must be an array, and `size` must be a positive integer (`>= 1`).
   - Start `i = 0` and loop while `i < arr.length`, stepping `i += size` each time.
   - In each step, slice out `arr.slice(i, i + size)` and push that sub-array into `chunks`.
   - Note: `slice` automatically clamps `i + size` at `arr.length`, so the final chunk
     gracefully holds whatever elements remain!
*/

// 5. Brute-force solution (building each sub-array element by element):
function chunkArrayBrute(arr, size) {
  if (!Array.isArray(arr) || typeof size !== "number" || size <= 0 || !Number.isInteger(size)) {
    return [];
  }
  const chunks = [];
  let currentChunk = [];
  for (let i = 0; i < arr.length; i++) {
    currentChunk.push(arr[i]);
    // Flush chunk when it reaches `size` OR when we are at the last element
    if (currentChunk.length === size || i === arr.length - 1) {
      chunks.push(currentChunk);
      currentChunk = [];
    }
  }
  return chunks;
}

// 6. Optimized solution (Clean slice-stepping, optimal O(n) time & space):
function chunkArrayOptimized(arr, size) {
  // Guard against non-arrays or invalid chunk sizes (0 or negative would cause infinite loop!)
  if (!Array.isArray(arr) || typeof size !== "number" || size <= 0 || !Number.isInteger(size)) {
    return [];
  }
  const chunks = [];
  // Step by `size` and slice each window directly
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

/*
7. Dry run (Optimized on [1, 2, 3, 4, 5], size = 2):
   - i = 0: slice(0, 2) -> [1, 2], chunks = [[1, 2]]
   - i = 2: slice(2, 4) -> [3, 4], chunks = [[1, 2], [3, 4]]
   - i = 4: slice(4, 6) -> [5] (clamped at length 5), chunks = [[1, 2], [3, 4], [5]]
   - i = 6: 6 < 5 is false -> loop ends.
   Result: [[1, 2], [3, 4], [5]]

8. Time and space complexity:
   - Brute-force: Time O(n) visiting every element once; Space O(n) for the output chunks.
   - Optimized:   Time O(n) since each element is copied into a slice once; Space O(n) for the output chunks.

9. Edge cases:
   - Empty array `[]`, `size = 3` -> `[]`.
   - `size > arr.length` (`[1, 2]`, `size = 5`) -> `[[1, 2]]`.
   - `size = 1` (`[1, 2, 3]`) -> `[[1], [2], [3]]`.
   - Invalid `size <= 0` (`0`, `-2`, `1.5`, `NaN`) -> `[]` (no infinite loop!).
*/

// 10. Test calls:
console.log("--- Q37: Chunk an Array ---");
console.log(chunkArrayOptimized([1, 2, 3, 4, 5], 2));    // Expected: [[1, 2], [3, 4], [5]]
console.log(chunkArrayOptimized([1, 2, 3, 4], 2));       // Expected: [[1, 2], [3, 4]]
console.log(chunkArrayOptimized([1, 2], 5));             // Expected: [[1, 2]]
console.log(chunkArrayOptimized([], 3));                 // Expected: []
console.log(chunkArrayOptimized([1, 2, 3], 0));          // Expected: []
console.log(chunkArrayBrute(["a", "b", "c", "d"], 3));   // Expected: [["a", "b", "c"], ["d"]]

/*
11. Common follow-up questions:
   - Q: What is the difference between `arr.slice()` and `arr.splice()` here?
     A: `slice` is pure and does NOT mutate `arr`; `splice` mutates the original array and shifts elements in O(n) per step (turning chunking into O(n^2 / size)!).
   - Q: How would you implement this as a lazy Generator function for huge arrays?
     A: `function* chunkGen(arr, size) { for (let i = 0; i < arr.length; i += size) yield arr.slice(i, i + size); }`.
   - Q: What if `size` is `0` or negative—should you return `[]` or throw a `RangeError`?
     A: Clarify with the interviewer; throwing `RangeError` for invalid API arguments is great in production libraries, while returning `[]` is common in interview helpers.

12. Mistakes to avoid:
   - Forgetting `size <= 0`, causing `for (let i = 0; i < arr.length; i += 0)` to loop forever!
   - Using `arr.splice(0, size)` inside a loop, mutating the caller's array and incurring shift overhead.
   - Dropping the final partial chunk when `arr.length % size !== 0`.
*/


// ============================================================================
// QUESTION 38: Intersection of two arrays (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests converting O(n * m) nested checks into O(n + m) using a `Set`, and asks
   the subtle distinction between UNIQUE intersection vs MULTISET (frequency) intersection.

3. What problem it solves:
   Finding mutual friends between two users, matching common product tags/filters,
   and comparing permissions or feature flags across roles.

4. Approach explained in simple English:
   - **Unique Intersection** (like LeetCode 349):
     Put the smaller array's elements into a `Set` for O(1) lookups.
     Loop through the other array: if an item is in the `Set`, add it to `resultSet`
     (or delete it from the lookup `Set` after pushing to `result` so it isn't added twice!).
   - Iterating the larger array against a `Set` of the smaller array also minimizes memory!
*/

// 5. Brute-force solution:
function intersectionBrute(arr1, arr2) {
  if (!Array.isArray(arr1) || !Array.isArray(arr2)) return [];
  const result = [];
  for (let i = 0; i < arr1.length; i++) {
    // Check if arr1[i] exists in arr2 AND isn't already in result
    const inSecond = arr2.some((val) => Object.is(val, arr1[i]));
    const alreadyAdded = result.some((val) => Object.is(val, arr1[i]));
    if (inSecond && !alreadyAdded) {
      result.push(arr1[i]);
    }
  }
  return result;
}

// 6. Optimized solution (Set of smaller array, O(n + m) time):
function intersectionOptimized(arr1, arr2) {
  if (!Array.isArray(arr1) || !Array.isArray(arr2)) return [];
  // Build Set from the smaller array to minimize memory usage
  const [smaller, larger] = arr1.length <= arr2.length ? [arr1, arr2] : [arr2, arr1];
  const lookup = new Set(smaller);
  const result = [];
  for (const item of larger) {
    if (lookup.has(item)) {
      result.push(item);
      // Remove from lookup so duplicates in `larger` don't repeat in `result`
      lookup.delete(item);
    }
  }
  return result;
}

/*
7. Dry run (Optimized on arr1 = [1, 2, 2, 1], arr2 = [2, 2, 3]):
   - smaller = [2, 2, 3] -> lookup = Set { 2, 3 }
   - Scan larger = [1, 2, 2, 1]:
     - 1: in lookup? No
     - 2: in lookup? Yes! -> result = [2], lookup.delete(2) -> lookup = { 3 }
     - 2: in lookup? No (already deleted!)
     - 1: in lookup? No
   Result: [2]

8. Time and space complexity (n = arr1.length, m = arr2.length):
   - Brute-force: Time O(n * m) scanning arr2 (and result) for each item in arr1; Space O(min(n, m)) for output.
   - Optimized:   Time O(n + m) building the Set and scanning the other array once; Space O(min(n, m)) for the smaller Set.

9. Edge cases:
   - One or both arrays empty `([], [1, 2])` -> `[]`.
   - No common elements `([1, 2], [3, 4])` -> `[]`.
   - Duplicates in both `([4, 9, 5], [9, 4, 9, 8, 4])` -> `[4, 9]` (unique intersection).
   - `NaN` values `([NaN, 1], [NaN, 2])` -> `[NaN]` (`Set` matches `NaN` cleanly).
*/

// 10. Test calls:
console.log("\n--- Q38: Intersection of Two Arrays ---");
console.log(intersectionOptimized([1, 2, 2, 1], [2, 2]));           // Expected: [2]
console.log(intersectionOptimized([4, 9, 5], [9, 4, 9, 8, 4]));     // Expected: [4, 9] (or [9, 4])
console.log(intersectionOptimized([1, 2], [3, 4]));                 // Expected: []
console.log(intersectionOptimized([], [1, 2, 3]));                  // Expected: []
console.log(intersectionBrute(["a", "b", "c"], ["b", "c", "d"]));   // Expected: ["b", "c"]

/*
11. Common follow-up questions:
   - Q: What if duplicates SHOULD appear as many times as they appear in BOTH arrays (e.g., `[1, 2, 2]` & `[2, 2]` -> `[2, 2]`, LeetCode 350)?
     A: Use a `Map` frequency counter for `smaller`, and decrement count on each match while `count > 0`.
   - Q: What if both arrays are ALREADY sorted and we must use O(1) extra space?
     A: Use Two Pointers (`i = 0, j = 0`): advance the smaller pointer, and when equal, add and skip duplicates!
   - Q: How do you find the UNION or SYMMETRIC DIFFERENCE of two arrays?
     A: Union: `[...new Set([...arr1, ...arr2])]`. Symmetric difference: elements in `a` not in `b`, plus elements in `b` not in `a`.

12. Mistakes to avoid:
   - Using `arr1.filter(x => arr2.includes(x))`, which is BOTH O(n * m) slow AND keeps duplicate matches (`[2, 2]` instead of `[2]`).
   - Not clarifying with the interviewer whether duplicates in the output should be kept (multiset) or deduplicated (unique set).
   - Building the `Set` from the larger array instead of the smaller one when memory matters.
*/
