/*
===============================================================================
  FILE: 03-arrays-missing-and-pairs.js
  TOPICS: Math Formulas, XOR, Hash Map Lookup
  QUESTIONS:
    5. Find the missing number in an array of 1 to n
    6. Two Sum
===============================================================================
*/

// ============================================================================
// QUESTION 5: Find the missing number in an array of 1 to n (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests mathematical reasoning (Gauss sum formula) and bitwise XOR, showing you can
   move from O(n^2) or O(n) space down to O(n) time and O(1) space.

3. What problem it solves:
   Finding dropped packet sequence numbers in networking, missing invoice/ticket IDs
   in sequential logs, or detecting a missing item in a numbered batch.

4. Approach explained in simple English:
   - An array of length `n - 1` contains distinct integers from `1` to `n` with one missing.
   - Let `n = arr.length + 1`.
   - The sum of all numbers from `1` to `n` is `n * (n + 1) / 2`.
   - Sum all the numbers actually present in `arr`.
   - Subtract the actual sum from the expected sum; the difference is the missing number!
*/

// 5. Brute-force solution:
function findMissingNumberBrute(arr) {
  // Validate input
  if (!Array.isArray(arr)) return null;
  // Total expected count n is length + 1 (since one number from 1..n is missing)
  const n = arr.length + 1;
  // Check every integer from 1 up to n
  for (let candidate = 1; candidate <= n; candidate++) {
    // Track whether candidate exists in the array
    let found = false;
    // Scan the entire array for candidate
    for (let i = 0; i < arr.length; i++) {
      if (arr[i] === candidate) {
        found = true;
        break;
      }
    }
    // The first candidate not found is the missing number
    if (!found) return candidate;
  }
  // Fallback if input is invalid
  return null;
}

// 6. Optimized solution (Gauss Sum Formula):
function findMissingNumberOptimized(arr) {
  // Validate input
  if (!Array.isArray(arr)) return null;
  // n is one more than the array length because one element in 1..n is missing
  const n = arr.length + 1;
  // Expected sum of integers 1 + 2 + ... + n
  const expectedSum = (n * (n + 1)) / 2;
  // Compute actual sum of elements in the array
  let actualSum = 0;
  for (const num of arr) {
    actualSum += num;
  }
  // Missing number is the difference between expected and actual sums
  return expectedSum - actualSum;
}

/*
7. Dry run (Optimized on [1, 2, 4, 5]):
   - arr.length = 4, so n = 5
   - expectedSum = (5 * 6) / 2 = 15
   - Loop: actualSum = 0 + 1 + 2 + 4 + 5 = 12
   - Missing = 15 - 12 = 3
   Result: 3

8. Time and space complexity:
   - Brute-force: Time O(n^2) because for each 1..n it scans the whole array; Space O(1).
   - Optimized:   Time O(n) for one loop to sum the elements; Space O(1) using only numeric variables.

9. Edge cases:
   - Empty array `[]` (missing from 1..1) -> `n = 1`, `expectedSum = 1`, `actualSum = 0` -> returns `1`.
   - Missing first number `[2, 3, 4]` -> returns `1`.
   - Missing last number `[1, 2, 3]` -> returns `4`.
   - Unsorted array `[5, 1, 3, 2]` -> returns `4` (order does not matter).
   - Invalid input `null` -> returns `null`.
*/

// 10. Test calls:
console.log("--- Q5: Missing Number (1 to n) ---");
console.log(findMissingNumberOptimized([1, 2, 4, 5])); // Expected: 3
console.log(findMissingNumberOptimized([5, 1, 3, 2])); // Expected: 4
console.log(findMissingNumberOptimized([2, 3, 4]));    // Expected: 1
console.log(findMissingNumberOptimized([]));           // Expected: 1
console.log(findMissingNumberBrute([1, 3, 4, 5]));     // Expected: 2

/*
11. Common follow-up questions:
   - Q: What if `n` is huge and `n * (n + 1)` risks integer overflow (especially in C++/Java or beyond JS `MAX_SAFE_INTEGER`)?
     A: Use XOR! XOR all numbers `1..n` and XOR all elements in `arr`. Pairs cancel out (`x ^ x = 0`), leaving the missing number with zero overflow risk.
   - Q: What if TWO numbers are missing from `1..n`?
     A: Compute sum and sum-of-squares (or XOR + split by lowest set bit) to solve for both missing values in O(n) time and O(1) space.
   - Q: What if the problem says `0 to n` instead of `1 to n`?
     A: Then `n = arr.length` instead of `arr.length + 1`, and the same formula `n * (n + 1) / 2` applies.

12. Mistakes to avoid:
   - Using `n = arr.length` instead of `arr.length + 1` for `1..n` (confusing it with the `0..n` variant).
   - Sorting the array first (O(n log n)) when O(n) math or XOR is much faster.
   - Mutating the input array needlessly.
*/


// ============================================================================
// QUESTION 6: Two Sum (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   The classic test of turning a nested O(n^2) loop into an O(n) solution using a Hash Map
   for instant complement lookups.

3. What problem it solves:
   Matching pairs that sum to a target budget (e.g., two gift cards covering a cart total,
   pairing financial transactions, or finding complementary items).

4. Approach explained in simple English:
   - Create an empty `Map` where each key is a number we've seen, and its value is its index.
   - Loop through the array with index `i`.
   - For the current number `num`, calculate `complement = target - num`.
   - Check if `complement` is already in the `Map`.
   - If yes, we found the pair! Return `[map.get(complement), i]`.
   - If no, store `map.set(num, i)` and keep going.
*/

// 5. Brute-force solution:
function twoSumBrute(nums, target) {
  // Validate input
  if (!Array.isArray(nums) || typeof target !== "number") return [];
  // Pick the first number at index i
  for (let i = 0; i < nums.length; i++) {
    // Pick the second number after i (cannot reuse the same index)
    for (let j = i + 1; j < nums.length; j++) {
      // Check if the pair adds up to target
      if (nums[i] + nums[j] === target) {
        return [i, j];
      }
    }
  }
  // Return empty array if no valid pair exists
  return [];
}

// 6. Optimized solution:
function twoSumOptimized(nums, target) {
  // Validate input
  if (!Array.isArray(nums) || typeof target !== "number") return [];
  // Map stores: number -> index where it appeared
  const seen = new Map();
  // Single pass through the array
  for (let i = 0; i < nums.length; i++) {
    // Calculate the partner value needed to reach target
    const complement = target - nums[i];
    // If we saw the complement earlier, return its index and current index i
    if (seen.has(complement)) {
      return [seen.get(complement), i];
    }
    // Otherwise save the current number and its index for future elements
    seen.set(nums[i], i);
  }
  // Return empty array if no pair sums to target
  return [];
}

/*
7. Dry run (Optimized on nums = [2, 11, 7, 15], target = 9):
   Start: seen = Map {}
   - i = 0, num = 2:  complement = 9 - 2 = 7.  seen.has(7)? No.  seen = {2 => 0}
   - i = 1, num = 11: complement = 9 - 11 = -2. seen.has(-2)? No. seen = {2 => 0, 11 => 1}
   - i = 2, num = 7:  complement = 9 - 7 = 2.  seen.has(2)? Yes! (index 0)
   Return [0, 2]

8. Time and space complexity:
   - Brute-force: Time O(n^2) because of nested loops checking all pairs; Space O(1).
   - Optimized:   Time O(n) for a single pass with O(1) average Map lookups; Space O(n) for the Map.

9. Edge cases:
   - Duplicate numbers `[3, 3]`, target `6` -> `[0, 1]` (works because we check `seen` BEFORE inserting index 1).
   - Negative numbers `[-3, 4, 3, 90]`, target `0` -> `[0, 2]`.
   - Zeroes `[0, 4, 3, 0]`, target `0` -> `[0, 3]`.
   - No solution `[1, 2, 3]`, target `10` -> `[]`.
   - Empty or 1-element array `[]` or `[5]` -> `[]`.
*/

// 10. Test calls:
console.log("\n--- Q6: Two Sum ---");
console.log(twoSumOptimized([2, 7, 11, 15], 9));    // Expected: [0, 1]
console.log(twoSumOptimized([3, 2, 4], 6));         // Expected: [1, 2]
console.log(twoSumOptimized([3, 3], 6));            // Expected: [0, 1]
console.log(twoSumOptimized([-3, 4, 3, 90], 0));    // Expected: [0, 2]
console.log(twoSumOptimized([1, 2, 3], 10));        // Expected: []
console.log(twoSumBrute([2, 11, 7, 15], 9));        // Expected: [0, 2]

/*
11. Common follow-up questions:
   - Q: What if the input array is ALREADY sorted and you must use O(1) extra space?
     A: Use Two Pointers (`left = 0`, `right = n - 1`). Move `left++` if sum < target, `right--` if sum > target.
   - Q: What if you need to return ALL unique value pairs (not indices) that sum to target?
     A: Sort and use Two Pointers while skipping duplicates, or track used pairs in a Set.
   - Q: Why check `seen.has(complement)` before `seen.set(nums[i], i)`?
     A: So an element cannot pair with itself (e.g., `[3, 2]` with target `6` must not return `[0, 0]`).

12. Mistakes to avoid:
   - Returning `[i, i]` by inserting all elements into the Map first and forgetting `map.get(complement) !== i`.
   - Checking `if (seen[complement])` on a plain object when the stored index is `0` (since `0` is falsy in JS!). Use `Map.has()` or `!== undefined`.
   - Returning values instead of indices when the problem asks for indices.
*/
