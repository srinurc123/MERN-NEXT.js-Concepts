/*
===============================================================================
  FILE: 02-arrays-duplicates.js
  TOPICS: Arrays, Sets, Hash Maps, Frequency Tracking
  QUESTIONS:
    3. Remove duplicates from an array
    4. Find duplicate elements in an array
===============================================================================
*/

// ============================================================================
// QUESTION 3: Remove duplicates from an array (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests knowledge of `Set` vs manual deduplication, time-space trade-offs,
   and whether you know how to handle unsorted vs sorted or in-place constraints.

3. What problem it solves:
   Cleaning user lists (unique email addresses, unique tags on a blog post),
   deduplicating API responses, and normalizing search filter options.

4. Approach explained in simple English:
   - Create an empty `Set` (a built-in JS structure that only keeps unique values)
     and an empty `result` array (or simply `[...new Set(arr)]`).
   - Walk through each item in the input array.
   - If the item is not yet in the `Set`, add it to both the `Set` and `result`.
   - Because `Set` preserves insertion order in JavaScript, the original order is kept.
*/

// 5. Brute-force solution:
function removeDuplicatesBrute(arr) {
  // Validate input
  if (!Array.isArray(arr)) return [];
  // Store unique elements in order
  const unique = [];
  // Loop through every element in the input array
  for (let i = 0; i < arr.length; i++) {
    // Assume the current element has not been seen yet
    let alreadyExists = false;
    // Scan the unique array to check if arr[i] is already inside
    for (let j = 0; j < unique.length; j++) {
      // Use Object.is or === to compare elements (Object.is also handles NaN === NaN)
      if (Object.is(arr[i], unique[j])) {
        // Mark as found and exit inner loop early
        alreadyExists = true;
        break;
      }
    }
    // Only push if it was not found in unique
    if (!alreadyExists) {
      unique.push(arr[i]);
    }
  }
  // Return the deduplicated array
  return unique;
}

// 6. Optimized solution:
function removeDuplicatesOptimized(arr) {
  // Validate input
  if (!Array.isArray(arr)) return [];
  // Set automatically drops duplicates in O(1) average lookup and preserves order
  return [...new Set(arr)];
}

/*
7. Dry run (Optimized on [3, 1, 3, 2, 1, 4]):
   - Initialize Set = {}
   - Read 3 -> not in Set -> Set = {3}
   - Read 1 -> not in Set -> Set = {3, 1}
   - Read 3 -> already in Set -> skipped
   - Read 2 -> not in Set -> Set = {3, 1, 2}
   - Read 1 -> already in Set -> skipped
   - Read 4 -> not in Set -> Set = {3, 1, 2, 4}
   Spread `[...Set]` -> [3, 1, 2, 4]

8. Time and space complexity:
   - Brute-force: Time O(n^2) due to scanning `unique` for each element; Space O(n) for the output array.
   - Optimized:   Time O(n) since `Set` insertion is O(1) average; Space O(n) for storing unique values in the `Set`.

9. Edge cases:
   - Empty array `[]` -> `[]`.
   - All elements unique `[1, 2, 3]` -> `[1, 2, 3]`.
   - All elements identical `[5, 5, 5]` -> `[5]`.
   - `NaN` values `[NaN, NaN, 1]` -> `[NaN, 1]` (`Set` treats `NaN` as equal to `NaN`).
   - Mixed types `[1, "1", 1]` -> `[1, "1"]` (`Set` uses strict equality semantics).
*/

// 10. Test calls:
console.log("--- Q3: Remove Duplicates ---");
console.log(removeDuplicatesOptimized([3, 1, 3, 2, 1, 4])); // Expected: [3, 1, 2, 4]
console.log(removeDuplicatesOptimized(["a", "b", "a", "c"])); // Expected: ["a", "b", "c"]
console.log(removeDuplicatesOptimized([5, 5, 5]));            // Expected: [5]
console.log(removeDuplicatesOptimized([]));                   // Expected: []
console.log(removeDuplicatesBrute([1, 2, 2, 3, 1]));          // Expected: [1, 2, 3]

/*
11. Common follow-up questions:
   - Q: What if the array is ALREADY sorted and you must deduplicate in place with O(1) extra space?
     A: Use two pointers (`writeIndex` and `readIndex`) and overwrite `arr[writeIndex++]` whenever `arr[readIndex] !== arr[readIndex - 1]`.
   - Q: How do you remove duplicates from an array of objects by `id` (e.g., `[{id:1}, {id:1}]`)?
     A: Use a `Map` keyed by `item.id` (e.g., `[...new Map(arr.map(x => [x.id, x])).values()]`), because `Set` compares objects by reference.
   - Q: Does `arr.filter((item, idx) => arr.indexOf(item) === idx)` perform well?
     A: No, `indexOf` inside `filter` makes it O(n^2).

12. Mistakes to avoid:
   - Using `filter` + `indexOf` thinking it is O(n) when it is actually O(n^2).
   - Assuming `new Set([{a:1}, {a:1}])` removes structurally identical objects (two object literals have different references).
   - Losing original order by sorting first when order preservation is expected.
*/


// ============================================================================
// QUESTION 4: Find duplicate elements in an array (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests hash-set/frequency-map usage and careful handling so each duplicate value
   is reported only once even if it appears 3 or 4 times.

3. What problem it solves:
   Detecting duplicate SKUs in inventory imports, flagging double-submitted transactions,
   and validating unique usernames or IDs in datasets.

4. Approach explained in simple English:
   - Keep two Sets: `seen` (every element encountered so far) and `duplicates` (elements seen more than once).
   - Loop through each item in the array.
   - If the item is already in `seen`, add it to `duplicates`.
   - Otherwise, add it to `seen`.
   - Return `[...duplicates]` so each duplicated value appears only once in the answer.
*/

// 5. Brute-force solution:
function findDuplicatesBrute(arr) {
  // Validate input
  if (!Array.isArray(arr)) return [];
  // Store unique duplicate values
  const duplicates = [];
  // Outer loop picks each element
  for (let i = 0; i < arr.length; i++) {
    // Inner loop checks elements after index i
    for (let j = i + 1; j < arr.length; j++) {
      // If a match is found
      if (Object.is(arr[i], arr[j])) {
        // Avoid pushing the same duplicate multiple times
        if (!duplicates.some((val) => Object.is(val, arr[i]))) {
          duplicates.push(arr[i]);
        }
        // Stop inner scan for this i
        break;
      }
    }
  }
  // Return list of duplicate elements
  return duplicates;
}

// 6. Optimized solution:
function findDuplicatesOptimized(arr) {
  // Validate input
  if (!Array.isArray(arr)) return [];
  // Track items seen at least once
  const seen = new Set();
  // Track items seen two or more times (Set avoids repeating a 3x duplicate)
  const duplicates = new Set();
  // Single pass through the array
  for (const item of arr) {
    // If item was already seen, record it as a duplicate
    if (seen.has(item)) {
      duplicates.add(item);
    } else {
      // First time seeing this item
      seen.add(item);
    }
  }
  // Convert the Set of duplicates back into an array
  return [...duplicates];
}

/*
7. Dry run (Optimized on [4, 3, 2, 7, 8, 2, 3, 1, 2]):
   - 4 -> seen={4}, duplicates={}
   - 3 -> seen={4,3}, duplicates={}
   - 2 -> seen={4,3,2}, duplicates={}
   - 7 -> seen={4,3,2,7}, duplicates={}
   - 8 -> seen={4,3,2,7,8}, duplicates={}
   - 2 -> in seen! -> duplicates={2}
   - 3 -> in seen! -> duplicates={2,3}
   - 1 -> seen={4,3,2,7,8,1}, duplicates={2,3}
   - 2 -> in seen! -> duplicates.add(2) (still {2,3})
   Result: [2, 3]

8. Time and space complexity:
   - Brute-force: Time O(n^2) due to nested loops comparing pairs; Space O(k) for up to k duplicates (worst case O(n)).
   - Optimized:   Time O(n) with O(1) average Set lookups; Space O(n) for storing seen items in the Set.

9. Edge cases:
   - Empty array `[]` -> `[]`.
   - No duplicates `[1, 2, 3]` -> `[]`.
   - Element repeated 3+ times `[1, 1, 1, 1]` -> `[1]` (only listed once).
   - Negative numbers and zero `[-1, 0, -1, 0]` -> `[-1, 0]`.
   - Invalid input `null` -> `[]`.
*/

// 10. Test calls:
console.log("\n--- Q4: Find Duplicate Elements ---");
console.log(findDuplicatesOptimized([4, 3, 2, 7, 8, 2, 3, 1, 2])); // Expected: [2, 3]
console.log(findDuplicatesOptimized([1, 1, 1, 1]));                // Expected: [1]
console.log(findDuplicatesOptimized([1, 2, 3, 4]));                // Expected: []
console.log(findDuplicatesOptimized([-1, 0, -1, 5, 0]));           // Expected: [-1, 0]
console.log(findDuplicatesBrute(["x", "y", "x", "z", "y"]));       // Expected: ["x", "y"]

/*
11. Common follow-up questions:
   - Q: How can you find duplicates in O(1) extra space if numbers are strictly in range `1..n` in an array of length `n`?
     A: Use index marking: negate `arr[Math.abs(num) - 1]`; if it is already negative, `Math.abs(num)` is a duplicate.
   - Q: What if you also need the exact count of each duplicate?
     A: Use a `Map` to count frequencies (`map.set(x, (map.get(x) || 0) + 1)`), then filter entries where `count > 1`.
   - Q: How would you handle a stream of billions of items that don't fit in RAM?
     A: Use external sorting or probabilistic data structures like a Bloom filter.

12. Mistakes to avoid:
   - Pushing to an array instead of a `duplicates` Set, which outputs `[2, 2]` if `2` appears three times.
   - Using plain object `{}` keys blindly when inputs mix numbers and strings (`1` and `"1"` collide as `"1"` in `{}`).
   - Mutating the array with `.sort()` when the caller expects the input untouched.
*/
