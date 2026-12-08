/*
===============================================================================
  FILE: 05-arrays-advanced.js
  TOPICS: Two Pointers, Merging Sorted Data, Kadane's Algorithm, Dynamic Programming
  QUESTIONS:
    9. Merge two sorted arrays
   10. Maximum subarray sum (Kadane's algorithm)
===============================================================================
*/

// ============================================================================
// QUESTION 9: Merge two sorted arrays (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests the classic two-pointer merge technique—the exact heart of Merge Sort—and
   checks whether you leverage the pre-sorted property instead of concatenating and sorting.

3. What problem it solves:
   Combining two sorted database query results, merging sorted log streams by timestamp,
   and powering the combine step of Merge Sort.

4. Approach explained in simple English:
   - Create an empty `merged` array and two pointers: `i = 0` for `arr1` and `j = 0` for `arr2`.
   - While both `i < arr1.length` and `j < arr2.length`:
     compare `arr1[i]` and `arr2[j]`.
     push the smaller one into `merged` and advance that array's pointer.
   - When one array finishes, push all remaining elements from the other array into `merged`.
*/

// 5. Brute-force solution:
function mergeSortedBrute(arr1, arr2) {
  // Validate inputs
  const a = Array.isArray(arr1) ? arr1 : [];
  const b = Array.isArray(arr2) ? arr2 : [];
  // Concatenate both arrays and re-sort from scratch (ignores sorted property)
  return [...a, ...b].sort((x, y) => x - y);
}

// 6. Optimized solution (Two Pointers):
function mergeSortedOptimized(arr1, arr2) {
  // Validate inputs
  const a = Array.isArray(arr1) ? arr1 : [];
  const b = Array.isArray(arr2) ? arr2 : [];
  // Result array that will hold all elements in sorted order
  const merged = [];
  // Pointer for array a
  let i = 0;
  // Pointer for array b
  let j = 0;
  // Compare current heads of both arrays until one runs out
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) {
      // Push smaller (or equal) element from a and advance i
      merged.push(a[i]);
      i++;
    } else {
      // Push smaller element from b and advance j
      merged.push(b[j]);
      j++;
    }
  }
  // Append any leftover elements from a (if b finished first)
  while (i < a.length) {
    merged.push(a[i]);
    i++;
  }
  // Append any leftover elements from b (if a finished first)
  while (j < b.length) {
    merged.push(b[j]);
    j++;
  }
  // Return the combined sorted array
  return merged;
}

/*
7. Dry run (Optimized on arr1 = [1, 4, 7], arr2 = [2, 3, 8]):
   - i=0 (1), j=0 (2): 1 <= 2 -> merged=[1], i=1
   - i=1 (4), j=0 (2): 4 > 2  -> merged=[1, 2], j=1
   - i=1 (4), j=1 (3): 4 > 3  -> merged=[1, 2, 3], j=2
   - i=1 (4), j=2 (8): 4 <= 8 -> merged=[1, 2, 3, 4], i=2
   - i=2 (7), j=2 (8): 7 <= 8 -> merged=[1, 2, 3, 4, 7], i=3 (loop ends)
   - Remaining in b: j=2 (8) -> merged=[1, 2, 3, 4, 7, 8]
   Result: [1, 2, 3, 4, 7, 8]

8. Time and space complexity:
   - Brute-force: Time O((m + n) log(m + n)) due to full re-sorting; Space O(m + n).
   - Optimized:   Time O(m + n) because each element from both arrays is visited once; Space O(m + n) for the merged output.

9. Edge cases:
   - One or both arrays empty `([], [1, 2])` -> `[1, 2]`.
   - Different lengths `([1], [2, 3, 4, 5])` -> `[1, 2, 3, 4, 5]`.
   - Overlapping duplicates `([1, 2, 2], [2, 3])` -> `[1, 2, 2, 2, 3]`.
   - Negative numbers `([-5, -1], [-3, 0])` -> `[-5, -3, -1, 0]`.
   - Invalid non-array input `(null, [1])` -> `[1]`.
*/

// 10. Test calls:
console.log("--- Q9: Merge Two Sorted Arrays ---");
console.log(mergeSortedOptimized([1, 4, 7], [2, 3, 8]));     // Expected: [1, 2, 3, 4, 7, 8]
console.log(mergeSortedOptimized([], [1, 2, 3]));            // Expected: [1, 2, 3]
console.log(mergeSortedOptimized([-5, -1], [-3, 0, 2]));     // Expected: [-5, -3, -1, 0, 2]
console.log(mergeSortedOptimized([1, 2, 2], [2, 3]));        // Expected: [1, 2, 2, 2, 3]
console.log(mergeSortedBrute([1, 5], [2, 3, 4]));            // Expected: [1, 2, 3, 4, 5]

/*
11. Common follow-up questions:
   - Q: How do you merge when `arr1` has enough trailing empty space (`0`s) to hold `arr2` in place (LeetCode 88)?
     A: Start three pointers from the BACK (`p1 = m - 1`, `p2 = n - 1`, `write = m + n - 1`) and fill largest-first so you never overwrite unread values.
   - Q: How would you merge K sorted arrays?
     A: Use a Min-Heap (size K) for O(N log K) time, or divide-and-conquer pairwise merging.
   - Q: What if duplicates must also be removed while merging?
     A: Before pushing `val`, check `if (merged.length === 0 || merged[merged.length - 1] !== val)`.

12. Mistakes to avoid:
   - Calling `.sort()` without a comparator `(a, b) => a - b` (JS `.sort()` sorts numbers alphabetically: `[10, 2]`!).
   - Forgetting the two leftover `while` loops after the main loop exits.
   - Dropping duplicates by using `<` and incrementing both pointers when `a[i] === b[j]`.
*/


// ============================================================================
// QUESTION 10: Maximum subarray sum (Kadane's algorithm) (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests dynamic programming intuition and the ability to recognize when negative
   running prefixes should be discarded rather than carried forward.

3. What problem it solves:
   Finding the most profitable contiguous trading window, peak network traffic burst,
   or highest-scoring segment in time-series data.

4. Approach explained in simple English:
   - Track two numbers as you scan left to right:
     1) `currentSum`: the best contiguous subarray sum ENDING at the current position.
     2) `maxSum`: the best subarray sum seen ANYWHERE so far.
   - At each element `num`, ask: "Is it better to extend the previous subarray (`currentSum + num`),
     or start fresh right here at `num`?"
   - Take the larger of the two (`Math.max(num, currentSum + num)`).
   - Update `maxSum = Math.max(maxSum, currentSum)`.
*/

// 5. Brute-force solution:
function maxSubarrayBrute(nums) {
  // Validate input
  if (!Array.isArray(nums) || nums.length === 0) return 0;
  // Start maxSum at -Infinity so all-negative arrays work properly
  let maxSum = -Infinity;
  // Pick every possible start index
  for (let start = 0; start < nums.length; start++) {
    // Accumulate sum for subarrays beginning at `start`
    let runningSum = 0;
    // Extend end index from start to the end of array
    for (let end = start; end < nums.length; end++) {
      runningSum += nums[end];
      // Update global maximum if this subarray beats it
      if (runningSum > maxSum) {
        maxSum = runningSum;
      }
    }
  }
  return maxSum;
}

// 6. Optimized solution (Kadane's Algorithm):
function maxSubarrayKadane(nums) {
  // Return 0 (or throw/null depending on spec) for empty or invalid input
  if (!Array.isArray(nums) || nums.length === 0) return 0;
  // Initialize both trackers with the first element (handles all-negative arrays!)
  let currentSum = nums[0];
  let maxSum = nums[0];
  // Start from index 1 since index 0 is already accounted for
  for (let i = 1; i < nums.length; i++) {
    const num = nums[i];
    // Either start a new subarray at `num` or extend the previous subarray
    currentSum = Math.max(num, currentSum + num);
    // Update the best overall sum discovered so far
    maxSum = Math.max(maxSum, currentSum);
  }
  return maxSum;
}

/*
7. Dry run (Kadane's on [-2, 1, -3, 4, -1, 2, 1, -5, 4]):
   Start: currentSum = -2, maxSum = -2
   - i=1 (1):  currentSum = max(1, -2+1) = 1,   maxSum = max(-2, 1) = 1
   - i=2 (-3): currentSum = max(-3, 1-3) = -2,  maxSum = 1
   - i=3 (4):  currentSum = max(4, -2+4) = 4,   maxSum = max(1, 4) = 4
   - i=4 (-1): currentSum = max(-1, 4-1) = 3,   maxSum = 4
   - i=5 (2):  currentSum = max(2, 3+2) = 5,    maxSum = max(4, 5) = 5
   - i=6 (1):  currentSum = max(1, 5+1) = 6,    maxSum = max(5, 6) = 6
   - i=7 (-5): currentSum = max(-5, 6-5) = 1,   maxSum = 6
   - i=8 (4):  currentSum = max(4, 1+4) = 5,    maxSum = 6
   Result: 6 (subarray [4, -1, 2, 1])

8. Time and space complexity:
   - Brute-force: Time O(n^2) because it checks all O(n^2) subarrays; Space O(1).
   - Optimized:   Time O(n) for a single pass; Space O(1) using only two variables.

9. Edge cases:
   - All negative numbers `[-8, -3, -6, -2, -5]` -> `-2` (must NOT return 0!).
   - Single element `[-5]` -> `-5`, `[7]` -> `7`.
   - All positive `[1, 2, 3, 4]` -> `10`.
   - Empty array `[]` -> `0` (clarify with interviewer if empty returns 0 or null).
*/

// 10. Test calls:
console.log("\n--- Q10: Maximum Subarray Sum (Kadane) ---");
console.log(maxSubarrayKadane([-2, 1, -3, 4, -1, 2, 1, -5, 4])); // Expected: 6
console.log(maxSubarrayKadane([-8, -3, -6, -2, -5]));           // Expected: -2
console.log(maxSubarrayKadane([5, 4, -1, 7, 8]));               // Expected: 23
console.log(maxSubarrayKadane([-5]));                           // Expected: -5
console.log(maxSubarrayBrute([-2, 1, -3, 4, -1, 2, 1, -5, 4])); // Expected: 6

/*
11. Common follow-up questions:
   - Q: How do you also return the start and end indices of that maximum subarray?
     A: Whenever `num > currentSum + num`, reset a `tempStart = i`; whenever `currentSum > maxSum`, update `bestStart = tempStart` and `bestEnd = i`.
   - Q: What if the array is circular (elements can wrap around the end)?
     A: Answer is `Math.max(maxKadane, totalSum - minKadane)` (unless all numbers are negative, in which case return `maxKadane`).
   - Q: What about Maximum Product Subarray?
     A: Track BOTH `currentMax` and `currentMin` at each step because multiplying two negatives yields a positive!

12. Mistakes to avoid:
   - Initializing `maxSum = 0`, which gives the wrong answer (`0`) when every element in the array is negative.
   - Resetting `currentSum = 0` before checking `maxSum`, which also breaks all-negative arrays.
   - Confusing a contiguous subarray with a non-contiguous subsequence (subarray elements must be adjacent).
*/
