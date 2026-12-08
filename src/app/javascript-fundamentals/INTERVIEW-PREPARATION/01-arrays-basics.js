/*
===============================================================================
  FILE: 01-arrays-basics.js
  TOPICS: Arrays, Linear Scan, Two Pointers, In-Place Mutation
  QUESTIONS:
    1. Find the largest and second largest number in an array
    2. Reverse an array in place without using reverse()
===============================================================================
*/

// ============================================================================
// QUESTION 1: Find the largest and second largest number in an array (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests basic array traversal, tracking multiple state variables in one pass,
   and handling tricky edge cases like duplicates, negative numbers, and small arrays.

3. What problem it solves:
   Used in leaderboards (1st and 2nd place scores), analytics (top two prices or
   peak metrics), and finding runner-up values without wasting time sorting everything.

4. Approach explained in simple English:
   - Keep two variables: `largest` and `secondLargest`, both starting at `-Infinity`.
   - Loop through each number in the array one by one.
   - If the current number is strictly greater than `largest`:
     the old `largest` becomes `secondLargest`, and `largest` becomes the current number.
   - Else if the current number is strictly less than `largest` AND greater than `secondLargest`:
     update `secondLargest` to the current number (this prevents duplicates of the largest
     number from counting as the second largest).
   - At the end, if `secondLargest` is still `-Infinity`, there was no distinct second largest.
*/

// 5. Brute-force solution:
function findLargestAndSecondBrute(arr) {
  // Guard against non-arrays or arrays with fewer than 2 elements
  if (!Array.isArray(arr) || arr.length < 2) {
    return { largest: null, secondLargest: null };
  }
  // Create a sorted copy in descending order so we do not mutate the input
  const sorted = [...arr].sort((a, b) => b - a);
  // The first element in descending order is guaranteed to be the largest
  const largest = sorted[0];
  // Initialize secondLargest as null in case all numbers are identical
  let secondLargest = null;
  // Walk from index 1 onward to find the first number smaller than largest
  for (let i = 1; i < sorted.length; i++) {
    // Check for a strictly smaller value to skip duplicates of the max
    if (sorted[i] < largest) {
      // Save the distinct second largest value
      secondLargest = sorted[i];
      // Stop searching once found
      break;
    }
  }
  // Return both values as an object
  return { largest, secondLargest };
}

// 6. Optimized solution:
function findLargestAndSecondOptimized(arr) {
  // Guard against non-arrays or arrays with fewer than 2 elements
  if (!Array.isArray(arr) || arr.length < 2) {
    return { largest: null, secondLargest: null };
  }
  // Start both trackers at -Infinity so negative numbers still compare properly
  let largest = -Infinity;
  let secondLargest = -Infinity;
  // Visit every element in the array once
  for (const num of arr) {
    // Ignore non-number values or NaN if invalid data slips in
    if (typeof num !== "number" || Number.isNaN(num)) continue;
    // Case 1: Found a new overall largest number
    if (num > largest) {
      // Demote the previous largest down to secondLargest
      secondLargest = largest;
      // Store the new largest
      largest = num;
    } else if (num < largest && num > secondLargest) {
      // Case 2: Number is smaller than largest, but bigger than current secondLargest
      secondLargest = num;
    }
  }
  // Return null if no valid largest or distinct secondLargest was found
  return {
    largest: largest === -Infinity ? null : largest,
    secondLargest: secondLargest === -Infinity ? null : secondLargest,
  };
}

/*
7. Dry run (Optimized on [12, 35, 1, 10, 34, 35]):
   Start: largest = -Infinity, secondLargest = -Infinity
   - num = 12: 12 > -Infinity -> secondLargest = -Infinity, largest = 12
   - num = 35: 35 > 12        -> secondLargest = 12, largest = 35
   - num = 1:  1 < 35 && 1 > 12 is false -> unchanged
   - num = 10: 10 < 35 && 10 > 12 is false -> unchanged
   - num = 34: 34 < 35 && 34 > 12 is true -> secondLargest = 34, largest = 35
   - num = 35: 35 > 35 false, 35 < 35 false -> duplicate ignored!
   Result: { largest: 35, secondLargest: 34 }

8. Time and space complexity:
   - Brute-force: Time O(n log n) because sorting dominates; Space O(n) for the copied array.
   - Optimized:   Time O(n) for a single pass over the array; Space O(1) using only two variables.

9. Edge cases:
   - Empty array `[]` or single element `[5]` -> returns `{ largest: null, secondLargest: null }`.
   - All identical elements `[7, 7, 7]` -> `{ largest: 7, secondLargest: null }`.
   - Negative numbers `[-10, -2, -30]` -> `{ largest: -2, secondLargest: -10 }` (breaks if initialized to 0!).
   - Duplicate maximum `[10, 10, 5]` -> `{ largest: 10, secondLargest: 5 }`.
   - Non-array input `null` -> `{ largest: null, secondLargest: null }`.
*/

// 10. Test calls:
console.log("--- Q1: Largest & Second Largest ---");
console.log(findLargestAndSecondOptimized([12, 35, 1, 10, 34, 35])); // Expected: { largest: 35, secondLargest: 34 }
console.log(findLargestAndSecondOptimized([-10, -2, -30, -5]));    // Expected: { largest: -2, secondLargest: -5 }
console.log(findLargestAndSecondOptimized([7, 7, 7]));             // Expected: { largest: 7, secondLargest: null }
console.log(findLargestAndSecondOptimized([42]));                  // Expected: { largest: null, secondLargest: null }
console.log(findLargestAndSecondBrute([5, 1, 9, 3]));            // Expected: { largest: 9, secondLargest: 5 }

/*
11. Common follow-up questions:
   - Q: What if duplicates of the largest count as second largest (e.g., [10, 10, 5] -> 10, 10)?
     A: Change the `else if` condition from `num < largest && num > secondLargest` to `num > secondLargest`.
   - Q: How would you find the kth largest element instead of just 2nd?
     A: Use a Min-Heap of size k for O(n log k) time or Quickselect for O(n) average time.
   - Q: What if the array contains `Infinity` or `-Infinity`?
     A: Track boolean flags (`hasLargest`, `hasSecond`) or initialize from valid elements instead of `-Infinity`.

12. Mistakes to avoid:
   - Initializing `largest = 0` and `secondLargest = 0`, which fails completely for negative arrays.
   - Forgetting duplicate max values (`[10, 10, 5]` returning `secondLargest: 10` accidentally).
   - Mutating the caller's original array when using `.sort()` without copying first.
*/


// ============================================================================
// QUESTION 2: Reverse an array in place without using reverse() (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests understanding of the Two-Pointer technique, in-place array mutation,
   and swapping values without allocating extra memory.

3. What problem it solves:
   Reversing sequences in memory-constrained environments, flipping timeline or
   stack order, and serving as a core building block for array rotation and palindrome checks.

4. Approach explained in simple English:
   - Place one pointer (`left`) at index 0 (the start) and another pointer (`right`) at the last index.
   - While `left` is strictly less than `right`:
     swap the elements at `left` and `right`.
     move `left` forward by 1, and move `right` backward by 1.
   - When the pointers meet or cross in the middle, every element has been swapped into its reversed spot.
*/

// 5. Brute-force solution (uses extra space, not truly in-place):
function reverseArrayBrute(arr) {
  // Validate input
  if (!Array.isArray(arr)) return [];
  // Allocate a brand-new array to store elements in reverse order
  const reversed = [];
  // Loop backward from the last index down to 0
  for (let i = arr.length - 1; i >= 0; i--) {
    // Push each element into the new array
    reversed.push(arr[i]);
  }
  // Copy reversed values back into original array if in-place mutation is required
  for (let i = 0; i < arr.length; i++) {
    // Overwrite original index i with the reversed value
    arr[i] = reversed[i];
  }
  // Return the mutated array
  return arr;
}

// 6. Optimized solution (true O(1) space in-place Two Pointers):
function reverseArrayInPlace(arr) {
  // Validate that input is an array
  if (!Array.isArray(arr)) return [];
  // Start left pointer at the beginning of the array
  let left = 0;
  // Start right pointer at the end of the array
  let right = arr.length - 1;
  // Continue swapping until pointers meet in the middle
  while (left < right) {
    // Swap elements using ES6 array destructuring
    [arr[left], arr[right]] = [arr[right], arr[left]];
    // Advance left pointer toward the center
    left++;
    // Retreat right pointer toward the center
    right--;
  }
  // Return the same array reference, now reversed
  return arr;
}

/*
7. Dry run (Optimized on [1, 2, 3, 4, 5]):
   Start: left = 0, right = 4, arr = [1, 2, 3, 4, 5]
   - Step 1: 0 < 4 -> swap arr[0] & arr[4] -> [5, 2, 3, 4, 1], left = 1, right = 3
   - Step 2: 1 < 3 -> swap arr[1] & arr[3] -> [5, 4, 3, 2, 1], left = 2, right = 2
   - Step 3: 2 < 2 is false -> loop terminates (middle element 3 stays in place).
   Result: [5, 4, 3, 2, 1]

8. Time and space complexity:
   - Brute-force: Time O(n) for two linear passes; Space O(n) because of the temporary `reversed` array.
   - Optimized:   Time O(n) since it performs n/2 swaps; Space O(1) because swaps happen directly in place.

9. Edge cases:
   - Empty array `[]` -> `left (0) < right (-1)` is false -> returns `[]`.
   - Single element `[99]` -> `left (0) < right (0)` is false -> returns `[99]`.
   - Even length `[1, 2, 3, 4]` -> swaps (0,3) and (1,2) -> `[4, 3, 2, 1]`.
   - Mixed types `["a", null, 3, true]` -> `[true, 3, null, "a"]`.
   - Invalid input `null` -> returns `[]`.
*/

// 10. Test calls:
console.log("\n--- Q2: Reverse Array In Place ---");
console.log(reverseArrayInPlace([1, 2, 3, 4, 5]));         // Expected: [5, 4, 3, 2, 1]
console.log(reverseArrayInPlace([10, 20, 30, 40]));        // Expected: [40, 30, 20, 10]
console.log(reverseArrayInPlace(["a", "b", "c"]));         // Expected: ["c", "b", "a"]
console.log(reverseArrayInPlace([42]));                    // Expected: [42]
console.log(reverseArrayInPlace([]));                      // Expected: []
console.log(reverseArrayBrute([1, 2, 3]));                 // Expected: [3, 2, 1]

/*
11. Common follow-up questions:
   - Q: How do you reverse an array WITHOUT mutating the original array?
     A: Copy first (`[...arr]`) or use `arr.toReversed()` (ES2023) / backward loop into a new array.
   - Q: How can you reverse only a sub-range `[start..end]` of an array?
     A: Initialize `left = start` and `right = end` instead of `0` and `arr.length - 1`.
   - Q: Is destructuring swap `[a, b] = [b, a]` slower than a `temp` variable?
     A: Slightly in tight hot loops because it allocates a short-lived array, though V8 often optimizes it; `const temp = arr[left]` is the micro-optimized alternative.

12. Mistakes to avoid:
   - Looping `for (let i = 0; i < arr.length; i++)` and swapping `arr[i]` with `arr[arr.length - 1 - i]`, which reverses the array and then reverses it BACK to the original!
   - Using `left <= right` unnecessarily (swapping the middle element with itself).
   - Returning a new array when the interviewer specifically asked for an in-place modification.
*/
