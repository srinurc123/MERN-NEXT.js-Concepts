/*
===============================================================================
  FILE: 25-searching-and-sorting.js
  TOPICS: Divide and Conquer, Binary Search, Merge Sort, Time-Space Trade-offs
  QUESTIONS:
   49. Binary search
   50. Merge sort
===============================================================================
*/

// ============================================================================
// QUESTION 49: Binary search (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests Divide-and-Conquer thinking, O(log n) optimization over O(n) linear scan,
   and careful handling of loop invariants (`left <= right` vs `<`) and `mid` calculation.

3. What problem it solves:
   Fast lookups in sorted datasets, database B-tree index searches, dictionary/autocomplete
   prefix bounds, and "search on answer" optimization problems.

4. Approach explained in simple English:
   - Prerequisite: the input array MUST already be sorted in ascending order.
   - Set `left = 0` and `right = arr.length - 1`.
   - While `left <= right`:
     compute `mid = left + Math.floor((right - left) / 2)` (avoids overflow in typed languages!).
     - If `arr[mid] === target`, we found it—return `mid`!
     - If `arr[mid] < target`, target can only be in the RIGHT half -> set `left = mid + 1`.
     - If `arr[mid] > target`, target can only be in the LEFT half -> set `right = mid - 1`.
   - If the loop ends without finding `target`, return `-1`.
*/

// 5. Brute-force solution (Linear Search):
function binarySearchBruteLinear(arr, target) {
  if (!Array.isArray(arr)) return -1;
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === target) return i;
  }
  return -1;
}

// 6. Optimized solution (Iterative Binary Search — O(log n) time, O(1) space):
function binarySearchIterative(arr, target) {
  if (!Array.isArray(arr) || arr.length === 0) return -1;
  let left = 0;
  let right = arr.length - 1;
  // Search while the active range [left..right] has at least one element
  while (left <= right) {
    // Safe midpoint calculation
    const mid = left + Math.floor((right - left) / 2);
    if (arr[mid] === target) {
      return mid;
    }
    if (arr[mid] < target) {
      // Discard left half including mid
      left = mid + 1;
    } else {
      // Discard right half including mid
      right = mid - 1;
    }
  }
  // Target does not exist in array
  return -1;
}

/*
7. Dry run (Iterative on arr = [2, 5, 8, 12, 16, 23, 38], target = 23):
   - Step 1: left=0, right=6 -> mid = 3 -> arr[3]=12 < 23 -> left = 4
   - Step 2: left=4, right=6 -> mid = 5 -> arr[5]=23 === 23 -> return 5!

   Dry run (target = 10, missing):
   - Step 1: left=0, right=6, mid=3 (12 > 10) -> right=2
   - Step 2: left=0, right=2, mid=1 (5 < 10)  -> left=2
   - Step 3: left=2, right=2, mid=2 (8 < 10)  -> left=3
   - left (3) <= right (2) is false -> return -1.

8. Time and space complexity:
   - Brute-force (Linear): Time O(n) checking up to every element; Space O(1).
   - Optimized (Binary):   Time O(log n) halving the search space each iteration; Space O(1) iterative (recursive would take O(log n) call stack).

9. Edge cases:
   - Empty array `[]` -> `-1`.
   - Single element `[7]`, target `7` -> `0`; target `3` -> `-1`.
   - Target at first index `0` or last index `n - 1` -> found properly via `left <= right`.
   - Target smaller than `arr[0]` or larger than `arr[n - 1]` -> `-1`.
   - Duplicates `[1, 2, 2, 2, 5]`, target `2` -> returns *an* index (`2`), though not guaranteed to be the first!
*/

// 10. Test calls:
console.log("--- Q49: Binary Search ---");
console.log(binarySearchIterative([2, 5, 8, 12, 16, 23, 38], 23)); // Expected: 5
console.log(binarySearchIterative([2, 5, 8, 12, 16, 23, 38], 2));  // Expected: 0
console.log(binarySearchIterative([2, 5, 8, 12, 16, 23, 38], 10)); // Expected: -1
console.log(binarySearchIterative([7], 7));                        // Expected: 0
console.log(binarySearchIterative([], 7));                         // Expected: -1
console.log(binarySearchBruteLinear([1, 3, 5, 7], 5));             // Expected: 2

/*
11. Common follow-up questions:
   - Q: How do you find the **FIRST** (leftmost) occurrence of `target` when duplicates exist?
     A: When `arr[mid] === target`, record `ans = mid` and keep searching LEFT (`right = mid - 1`) instead of returning immediately!
   - Q: How do you search in a **Rotated Sorted Array** like `[4, 5, 6, 7, 0, 1, 2]`?
     A: At every `mid`, at least one half (`[left..mid]` or `[mid..right]`) is strictly sorted; check if `target` lies inside that sorted half to decide which side to keep.
   - Q: Why prefer iterative over recursive binary search?
     A: Iterative uses O(1) space instead of O(log n) stack frames.

12. Mistakes to avoid:
   - Using `while (left < right)` while returning `-1` outside the loop—misses the single-element case `left === right`!
   - Setting `left = mid` or `right = mid` with `left <= right`, which causes an infinite loop when `left === right`!
   - Calling binary search on an unsorted array without sorting first.
*/


// ============================================================================
// QUESTION 50: Merge sort (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests recursive Divide-and-Conquer, merging two sorted halves cleanly,
   understanding guaranteed O(n log n) worst-case performance, and sorting stability.

3. What problem it solves:
   Sorting large datasets with predictable O(n log n) worst-case guarantees,
   external sorting of files larger than RAM, linked-list sorting, and counting inversions.

4. Approach explained in simple English:
   - **Base case**: an array of length `0` or `1` is already sorted—return it (or a copy).
   - **Divide**: split the array in half at `mid = Math.floor(arr.length / 2)` into `left` and `right`.
   - **Conquer**: recursively call `mergeSort(left)` and `mergeSort(right)`.
   - **Combine**: use two pointers (`i`, `j`) to merge the two sorted halves into a single sorted array!
*/

// 5. Brute-force sorting comparison (Selection Sort — O(n^2) time):
function selectionSortBrute(arr) {
  if (!Array.isArray(arr)) return [];
  const copy = [...arr];
  for (let i = 0; i < copy.length; i++) {
    let minIdx = i;
    for (let j = i + 1; j < copy.length; j++) {
      if (copy[j] < copy[minIdx]) minIdx = j;
    }
    if (minIdx !== i) {
      [copy[i], copy[minIdx]] = [copy[minIdx], copy[i]];
    }
  }
  return copy;
}

// Helper to merge two already-sorted arrays into one sorted array (stable: uses <=)
function mergeHalves(left, right) {
  const merged = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    // `<=` preserves relative order of equal elements (makes Merge Sort STABLE!)
    if (left[i] <= right[j]) {
      merged.push(left[i]);
      i++;
    } else {
      merged.push(right[j]);
      j++;
    }
  }
  while (i < left.length) merged.push(left[i++]);
  while (j < right.length) merged.push(right[j++]);
  return merged;
}

// 6. Optimized solution (Merge Sort — guaranteed O(n log n) worst-case):
function mergeSort(arr) {
  // Guard non-arrays and return copy for base case (0 or 1 element)
  if (!Array.isArray(arr)) return [];
  if (arr.length <= 1) return [...arr];
  // Split at the midpoint
  const mid = Math.floor(arr.length / 2);
  const leftSorted = mergeSort(arr.slice(0, mid));
  const rightSorted = mergeSort(arr.slice(mid));
  // Merge the two sorted halves
  return mergeHalves(leftSorted, rightSorted);
}

/*
7. Dry run (mergeSort([38, 27, 43, 3])):
   - Split: [38, 27] and [43, 3]
   - Left [38, 27] -> split [38] & [27] -> mergeHalves([38], [27]) = [27, 38]
   - Right [43, 3] -> split [43] & [3]  -> mergeHalves([43], [3])  = [3, 43]
   - Merge [27, 38] and [3, 43]:
     3 < 27   -> [3]
     27 <= 43 -> [3, 27]
     38 <= 43 -> [3, 27, 38]
     leftover 43 -> [3, 27, 38, 43]

8. Time and space complexity:
   - Brute-force (Selection Sort): Time O(n^2) in best, average, and worst cases; Space O(n) for non-mutating copy (O(1) if in-place).
   - Merge Sort: Time O(n log n) in best, average, AND worst cases (`log n` split levels, `O(n)` merge work per level); Space O(n) for temporary merged arrays + O(log n) call stack.

9. Edge cases:
   - Empty array `[]` -> `[]`.
   - Single element `[5]` -> `[5]`.
   - Already sorted `[1, 2, 3]` -> `[1, 2, 3]`.
   - Reverse sorted `[5, 4, 3, 2, 1]` -> `[1, 2, 3, 4, 5]`.
   - Negative numbers & duplicates `[3, -1, 3, 0, -5]` -> `[-5, -1, 0, 3, 3]`.
*/

// 10. Test calls:
console.log("\n--- Q50: Merge Sort ---");
console.log(mergeSort([38, 27, 43, 3, 9, 82, 10])); // Expected: [3, 9, 10, 27, 38, 43, 82]
console.log(mergeSort([3, -1, 3, 0, -5]));          // Expected: [-5, -1, 0, 3, 3]
console.log(mergeSort([5]));                        // Expected: [5]
console.log(mergeSort([]));                         // Expected: []
console.log(selectionSortBrute([4, 2, 7, 1]));      // Expected: [1, 2, 4, 7]

/*
11. Common follow-up questions:
   - Q: How does Merge Sort compare to Quick Sort?
     A: Merge Sort guarantees O(n log n) worst-case and is **stable**, at the cost of O(n) extra memory. Quick Sort is in-place (O(log n) stack) and often faster in cache, but has O(n^2) worst-case without good pivot selection.
   - Q: What algorithm does JavaScript's built-in `Array.prototype.sort` use in V8?
     A: **Timsort**—a hybrid of Merge Sort and Insertion Sort that takes advantage of already-sorted runs in real-world data and guarantees stability + O(n log n) worst case!
   - Q: How can you reduce allocations in Merge Sort?
     A: Allocate ONE scratch buffer array of size `n` upfront and pass `(left, right)` indices rather than calling `.slice()` on every recursive step.

12. Mistakes to avoid:
   - Using `left[i] < right[j]` instead of `<=` inside `mergeHalves` (breaks sorting stability for equal keys!).
   - Calling `arr.shift()` inside `mergeHalves` (`while (left.length && right.length)` with `left.shift()`), which turns the O(n) merge into O(n^2) because `shift()` re-indexes the array every time!
   - Missing the base case `if (arr.length <= 1) return arr` (causes infinite recursion on 1-element arrays).
*/
