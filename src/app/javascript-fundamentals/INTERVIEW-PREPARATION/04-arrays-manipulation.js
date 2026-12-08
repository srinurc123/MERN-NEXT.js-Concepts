/*
===============================================================================
  FILE: 04-arrays-manipulation.js
  TOPICS: Two Pointers, In-Place Array Transformation, Reversal Algorithm
  QUESTIONS:
    7. Move all zeros to the end of an array
    8. Rotate an array by k positions
===============================================================================
*/

// ============================================================================
// QUESTION 7: Move all zeros to the end of an array (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests in-place array partitioning using read/write pointers while preserving
   the relative order of all non-zero elements.

3. What problem it solves:
   Compacting sparse buffers, pushing inactive/empty slots to the end of a UI list,
   and in-place memory compaction without creating new arrays.

4. Approach explained in simple English:
   - Keep a `writeIndex` pointer starting at `0` (where the next non-zero should go).
   - Walk through the array with a `readIndex` pointer from `0` to end.
   - Whenever `arr[readIndex]` is NOT `0`:
     swap `arr[writeIndex]` and `arr[readIndex]`, then increment `writeIndex`.
   - Doing a swap automatically pushes zeros toward the back while keeping every
     non-zero element in its original relative order!
*/

// 5. Brute-force solution (allocates an extra array):
function moveZerosBrute(arr) {
  // Validate input
  if (!Array.isArray(arr)) return [];
  // Collect all non-zero numbers in order
  const nonZeros = [];
  // Count how many zeros were seen
  let zeroCount = 0;
  for (const num of arr) {
    if (num === 0) {
      zeroCount++;
    } else {
      nonZeros.push(num);
    }
  }
  // Copy non-zeros back into the start of arr
  for (let i = 0; i < nonZeros.length; i++) {
    arr[i] = nonZeros[i];
  }
  // Fill the remaining slots with zeros
  for (let i = nonZeros.length; i < arr.length; i++) {
    arr[i] = 0;
  }
  // Return mutated array
  return arr;
}

// 6. Optimized solution (single-pass in-place swap):
function moveZerosOptimized(arr) {
  // Validate input
  if (!Array.isArray(arr)) return [];
  // Position where the next non-zero element belongs
  let writeIndex = 0;
  // Scan every element with readIndex
  for (let readIndex = 0; readIndex < arr.length; readIndex++) {
    // Only act when we encounter a non-zero element
    if (arr[readIndex] !== 0) {
      // Avoid redundant self-swap when writeIndex === readIndex
      if (writeIndex !== readIndex) {
        [arr[writeIndex], arr[readIndex]] = [arr[readIndex], arr[writeIndex]];
      }
      // Advance writeIndex to the next available front slot
      writeIndex++;
    }
  }
  // Return the same array reference
  return arr;
}

/*
7. Dry run (Optimized on [0, 1, 0, 3, 12]):
   Start: writeIndex = 0
   - read = 0 (val 0):  zero -> skip. arr = [0, 1, 0, 3, 12], write = 0
   - read = 1 (val 1):  non-zero -> swap(0, 1) -> [1, 0, 0, 3, 12], write = 1
   - read = 2 (val 0):  zero -> skip. arr = [1, 0, 0, 3, 12], write = 1
   - read = 3 (val 3):  non-zero -> swap(1, 3) -> [1, 3, 0, 0, 12], write = 2
   - read = 4 (val 12): non-zero -> swap(2, 4) -> [1, 3, 12, 0, 0], write = 3
   Result: [1, 3, 12, 0, 0]

8. Time and space complexity:
   - Brute-force: Time O(n) across loops; Space O(n) for the temporary `nonZeros` array.
   - Optimized:   Time O(n) single pass; Space O(1) in-place with one pointer variable.

9. Edge cases:
   - Empty array `[]` -> `[]`.
   - All zeros `[0, 0, 0]` -> `[0, 0, 0]`.
   - No zeros `[1, 2, 3]` -> `[1, 2, 3]` (zero swaps performed!).
   - Negative numbers `[0, -5, 0, -1]` -> `[-5, -1, 0, 0]`.
   - Single element `[0]` -> `[0]`.
*/

// 10. Test calls:
console.log("--- Q7: Move Zeros to End ---");
console.log(moveZerosOptimized([0, 1, 0, 3, 12]));  // Expected: [1, 3, 12, 0, 0]
console.log(moveZerosOptimized([0, 0, 1]));         // Expected: [1, 0, 0]
console.log(moveZerosOptimized([1, 2, 3]));         // Expected: [1, 2, 3]
console.log(moveZerosOptimized([0, -5, 0, -1]));    // Expected: [-5, -1, 0, 0]
console.log(moveZerosOptimized([]));                // Expected: []
console.log(moveZerosBrute([0, 2, 0, 4]));          // Expected: [2, 4, 0, 0]

/*
11. Common follow-up questions:
   - Q: How would you move all zeros to the FRONT instead of the end?
     A: Scan from right to left (`arr.length - 1` down to `0`) and place non-zeros at `writeIndex--` from the end.
   - Q: What if we don't care about preserving the relative order of non-zero elements?
     A: Use two pointers from both ends (`left`, `right`) to minimize total writes when zeros are rare.
   - Q: How do you minimize array writes when there are many non-zeros?
     A: Overwrite `arr[writeIndex++] = arr[readIndex]` without swapping, then fill `writeIndex..end` with `0` (fewer writes than swap when arrays have mostly non-zeros).

12. Mistakes to avoid:
   - Using `arr.splice(i, 1)` + `arr.push(0)` inside a loop, which makes time complexity O(n^2) and skips elements when indices shift.
   - Sorting the array, which ruins the relative order of non-zero elements (and mixes negatives before zeros).
   - Forgetting `if (writeIndex !== readIndex)` and performing unnecessary self-swaps on arrays with no leading zeros.
*/


// ============================================================================
// QUESTION 8: Rotate an array by k positions (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests modular arithmetic (`k % n`), handling edge cases where `k > n` or `k < 0`,
   and the clever 3-step reversal trick for O(1) space in-place rotation.

3. What problem it solves:
   Circular buffers, carousel/slider pagination, round-robin task scheduling,
   and shifting time-series windows.

4. Approach explained in simple English (Right Rotation by k):
   - First normalize `k = k % n` (rotating an array of length 5 by 7 is the same as rotating by 2).
   - Think of `[1, 2, 3, 4, 5]` rotated right by `k = 2` -> `[4, 5, 1, 2, 3]`.
   - Step 1: Reverse the ENTIRE array -> `[5, 4, 3, 2, 1]`.
   - Step 2: Reverse the FIRST `k` elements (`0` to `k - 1`) -> `[4, 5, 3, 2, 1]`.
   - Step 3: Reverse the REMAINING `n - k` elements (`k` to `n - 1`) -> `[4, 5, 1, 2, 3]`.
*/

// 5. Brute-force solution (rotate 1 step at a time, k times):
function rotateArrayBrute(arr, k) {
  // Validate input
  if (!Array.isArray(arr) || arr.length <= 1) return arr || [];
  const n = arr.length;
  // Normalize k so negative or large k values work properly
  const steps = ((k % n) + n) % n;
  // Repeat single right-shift `steps` times
  for (let s = 0; s < steps; s++) {
    // Save the last element before shifting
    const last = arr[n - 1];
    // Shift every element one slot to the right
    for (let i = n - 1; i > 0; i--) {
      arr[i] = arr[i - 1];
    }
    // Place the saved last element at index 0
    arr[0] = last;
  }
  return arr;
}

// Helper to reverse a subarray in place between indices left and right
function reverseRange(arr, left, right) {
  while (left < right) {
    [arr[left], arr[right]] = [arr[right], arr[left]];
    left++;
    right--;
  }
}

// 6. Optimized solution (3-step reversal in O(n) time and O(1) space):
function rotateArrayOptimized(arr, k) {
  // Validate input and handle empty/1-element arrays
  if (!Array.isArray(arr) || arr.length <= 1) return arr || [];
  const n = arr.length;
  // Normalize k into [0, n - 1], safely supporting k > n and negative k
  const steps = ((k % n) + n) % n;
  // No work needed if steps is 0
  if (steps === 0) return arr;
  // Step 1: Reverse the entire array
  reverseRange(arr, 0, n - 1);
  // Step 2: Reverse the first `steps` elements
  reverseRange(arr, 0, steps - 1);
  // Step 3: Reverse the remaining `n - steps` elements
  reverseRange(arr, steps, n - 1);
  // Return the rotated array
  return arr;
}

/*
7. Dry run (Optimized on [1, 2, 3, 4, 5, 6, 7], k = 3):
   - n = 7, steps = 3 % 7 = 3
   - Step 1 reverse(0, 6): [7, 6, 5, 4, 3, 2, 1]
   - Step 2 reverse(0, 2): [5, 6, 7, 4, 3, 2, 1]
   - Step 3 reverse(3, 6): [5, 6, 7, 1, 2, 3, 4]
   Result: [5, 6, 7, 1, 2, 3, 4]

8. Time and space complexity:
   - Brute-force: Time O(n * (k % n)) because each of k steps shifts n elements; Space O(1).
   - Optimized:   Time O(n) since each element is swapped at most twice across the 3 reversals; Space O(1) in place.

9. Edge cases:
   - `k = 0` or `k = n` or `k = 2 * n` -> array stays unchanged.
   - `k > arr.length` (e.g., `n = 3, k = 10`) -> `10 % 3 = 1` rotation.
   - Negative `k` (e.g., `k = -1` on `[1, 2, 3, 4]`) -> `((-1 % 4) + 4) % 4 = 3` right rotations (= 1 left rotation) -> `[2, 3, 4, 1]`.
   - Empty array `[]` or single element `[9]` -> returns immediately.
*/

// 10. Test calls:
console.log("\n--- Q8: Rotate Array by k Positions ---");
console.log(rotateArrayOptimized([1, 2, 3, 4, 5, 6, 7], 3)); // Expected: [5, 6, 7, 1, 2, 3, 4]
console.log(rotateArrayOptimized([1, 2, 3], 10));            // Expected: [3, 1, 2]
console.log(rotateArrayOptimized([1, 2, 3, 4], -1));         // Expected: [2, 3, 4, 1]
console.log(rotateArrayOptimized([1, 2, 3], 0));             // Expected: [1, 2, 3]
console.log(rotateArrayOptimized([], 5));                    // Expected: []
console.log(rotateArrayBrute([1, 2, 3, 4, 5], 2));           // Expected: [4, 5, 1, 2, 3]

/*
11. Common follow-up questions:
   - Q: How do you rotate LEFT by k positions instead of right?
     A: Either normalize as `steps = n - (k % n)` for right rotation, or reverse `[0..k-1]`, `[k..n-1]`, then `[0..n-1]`.
   - Q: How would you do it if immutability is required (returning a new array)?
     A: `const s = ((k % n) + n) % n; return [...arr.slice(n - s), ...arr.slice(0, n - s)];` in O(n) time and O(n) space.
   - Q: Why not use `arr.unshift(arr.pop())` k times?
     A: `unshift` shifts the whole array in O(n), making k calls O(n * k), which times out on large arrays.

12. Mistakes to avoid:
   - Forgetting `k = k % arr.length`, causing out-of-bounds indices in `reverseRange(arr, 0, k - 1)` when `k > n`.
   - Mixing up left rotation and right rotation without clarifying with the interviewer first.
   - Using `arr.unshift(arr.pop())` in a loop and assuming it is O(k) instead of O(n * k).
*/
