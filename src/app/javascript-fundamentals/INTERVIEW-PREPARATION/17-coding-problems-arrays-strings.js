// ============================================================
// INTERVIEW PREPARATION: 17 - Coding Problems (Arrays & Strings - 12 Problems)
// ============================================================

// ------------------------------------------------------------
// 1. Reverse a String
// ------------------------------------------------------------
// Problem: Given a string, return it reversed without mutating anything.
// Input: "hello" -> Output: "olleh"
// Approach: Walk backward from `str.length - 1` to `0` and build result (or split/reverse/join).
function reverseString(str) {
  let reversed = "";
  for (let i = str.length - 1; i >= 0; i--) {
    reversed += str[i]; // Append characters from end to start
  }
  return reversed;
}
// Alternative: `[...str].reverse().join("")` (safe for emojis/Unicode!).
// Time: O(n), Space: O(n). Edge cases: "", single char "a".
console.log("1. Reverse:", reverseString("hello"));

// ------------------------------------------------------------
// 2. Check Palindrome
// ------------------------------------------------------------
// Problem: Return true if string reads the same forward & backward (ignore case/spaces).
// Input: "Race car" -> Output: true
// Approach: Clean string -> compare two pointers (`left` from start, `right` from end) moving inward.
function isPalindrome(str) {
  const clean = str.toLowerCase().replace(/[^a-z0-9]/g, "");
  let left = 0;
  let right = clean.length - 1;
  while (left < right) {
    if (clean[left] !== clean[right]) return false; // Mismatch found early
    left++;
    right--;
  }
  return true;
}
// Alternative: `clean === [...clean].reverse().join("")`.
// Time: O(n), Space: O(1) extra for pointers (O(n) for cleaned string). Edge cases: "", "a".
console.log("2. Palindrome:", isPalindrome("Race car"), isPalindrome("hello"));

// ------------------------------------------------------------
// 3. Find Largest and Smallest Number in an Array
// ------------------------------------------------------------
// Problem: Return `{ min, max }` in one pass without sorting.
// Input: [4, -2, 19, 7] -> Output: { min: -2, max: 19 }
// Approach: Initialize `min` and `max` to `arr[0]`, loop once updating each.
function findMinMax(arr) {
  if (arr.length === 0) return null;
  let min = arr[0];
  let max = arr[0];
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] < min) min = arr[i];
    if (arr[i] > max) max = arr[i];
  }
  return { min, max };
}
// Alternative: `Math.min(...arr)` (can hit stack limit on 100k+ items!).
// Time: O(n), Space: O(1). Edge cases: [], single element, all negative numbers.
console.log("3. MinMax:", findMinMax([4, -2, 19, 7]));

// ------------------------------------------------------------
// 4. Find Duplicate Elements in an Array
// ------------------------------------------------------------
// Problem: Return unique values that appear more than once.
// Input: [1, 2, 3, 2, 4, 1, 1] -> Output: [2, 1]
// Approach: Track `seen` in a Set and `dupes` in another Set so duplicates aren't repeated.
function findDuplicates(arr) {
  const seen = new Set();
  const dupes = new Set();
  for (const item of arr) {
    if (seen.has(item)) dupes.add(item);
    else seen.add(item);
  }
  return [...dupes];
}
// Time: O(n), Space: O(n). Edge cases: [], no duplicates, triple occurrences.
console.log("4. Duplicates:", findDuplicates([1, 2, 3, 2, 4, 1, 1]));

// ------------------------------------------------------------
// 5. Remove Duplicates from an Array
// ------------------------------------------------------------
// Problem: Return a new array keeping only the first occurrence of each element.
// Input: [3, 1, 3, 2, 1] -> Output: [3, 1, 2]
// Approach: `Set` automatically preserves insertion order and removes duplicates.
function removeDuplicates(arr) {
  return [...new Set(arr)];
}
// Alternative (without Set): `arr.filter((v, i) => arr.indexOf(v) === i)` (O(n^2)).
// Time: O(n), Space: O(n). Edge cases: [], already unique array.
console.log("5. Unique:", removeDuplicates([3, 1, 3, 2, 1]));

// ------------------------------------------------------------
// 6. Find the Second-Largest Number
// ------------------------------------------------------------
// Problem: Return the second-largest distinct number in one pass (without sorting).
// Input: [10, 5, 20, 20, 8] -> Output: 10
// Approach: Track `largest` and `second` (`-Infinity`). When `n > largest`, shift `largest` down to `second`.
function secondLargest(arr) {
  let largest = -Infinity;
  let second = -Infinity;
  for (const n of arr) {
    if (n > largest) {
      second = largest;
      largest = n;
    } else if (n > second && n !== largest) {
      second = n;
    }
  }
  return second === -Infinity ? null : second;
}
// Time: O(n), Space: O(1). Edge cases: [5, 5, 5] -> null, negative numbers, < 2 items.
console.log("6. Second largest:", secondLargest([10, 5, 20, 20, 8]));

// ------------------------------------------------------------
// 7. Count Character Frequency in a String
// ------------------------------------------------------------
// Problem: Count how many times each character appears.
// Input: "banana" -> Output: { b: 1, a: 3, n: 2 }
// Approach: Loop chars and increment counter in a plain object `{}` (or `Map`).
function charFrequency(str) {
  const freq = {};
  for (const ch of str) {
    freq[ch] = (freq[ch] ?? 0) + 1;
  }
  return freq;
}
// Time: O(n), Space: O(k) where k = unique chars. Edge cases: "", spaces, case sensitivity.
console.log("7. Char freq:", charFrequency("banana"));

// ------------------------------------------------------------
// 8. Count Vowels in a String
// ------------------------------------------------------------
// Problem: Count vowels (a, e, i, o, u) case-insensitively.
// Input: "JavaScript" -> Output: 3
// Approach: Check each lowercased char against a `Set` of vowels (`O(1)` lookup).
function countVowels(str) {
  const vowels = new Set(["a", "e", "i", "o", "u"]);
  let count = 0;
  for (const ch of str.toLowerCase()) {
    if (vowels.has(ch)) count++;
  }
  return count;
}
// Alternative: `(str.match(/[aeiou]/gi) ?? []).length`.
// Time: O(n), Space: O(1). Edge cases: "", no vowels, uppercase.
console.log("8. Vowels:", countVowels("JavaScript"));

// ------------------------------------------------------------
// 9. Find Missing Number (from 1 to N)
// ------------------------------------------------------------
// Problem: Array has numbers from `1..N` with one missing. Find the missing number.
// Input: [1, 2, 4, 5] -> Output: 3
// Approach: Expected sum of `1..N` is `N*(N+1)/2`. Subtract actual array sum!
function findMissingNumber(arr) {
  const n = arr.length + 1;
  const expectedSum = (n * (n + 1)) / 2;
  const actualSum = arr.reduce((sum, num) => sum + num, 0);
  return expectedSum - actualSum;
}
// Time: O(n), Space: O(1). Edge cases: missing 1 (`[2, 3]`), missing N (`[1, 2]`).
console.log("9. Missing number:", findMissingNumber([1, 2, 4, 5]));

// ------------------------------------------------------------
// 10. Find Common Elements Between Two Arrays (Intersection)
// ------------------------------------------------------------
// Problem: Return unique elements present in both arrays.
// Input: [1, 2, 2, 3], [2, 3, 4] -> Output: [2, 3]
// Approach: Put `arr2` in a `Set` for `O(1)` lookup, filter `arr1`, deduplicate with `Set`.
function commonElements(arr1, arr2) {
  const set2 = new Set(arr2);
  return [...new Set(arr1.filter((item) => set2.has(item)))];
}
// Time: O(n + m), Space: O(n + m). Edge cases: empty array, no overlap, duplicates.
console.log("10. Common:", commonElements([1, 2, 2, 3], [2, 3, 4]));

// ------------------------------------------------------------
// 11. Sort an Array Without Built-in `.sort()` (Bubble / Insertion Sort)
// ------------------------------------------------------------
// Problem: Sort numbers ascending without mutating input or calling `.sort()`.
// Input: [5, 1, 4, 2] -> Output: [1, 2, 4, 5]
// Approach: Copy array, compare adjacent pairs, swap if out of order; stop early if no swaps.
function sortArrayManual(arr) {
  const res = [...arr];
  for (let i = 0; i < res.length - 1; i++) {
    let swapped = false;
    for (let j = 0; j < res.length - 1 - i; j++) {
      if (res[j] > res[j + 1]) {
        [res[j], res[j + 1]] = [res[j + 1], res[j]]; // Swap via destructuring
        swapped = true;
      }
    }
    if (!swapped) break; // Already sorted!
  }
  return res;
}
// Time: O(n^2) worst case, O(n) already sorted; Space: O(n) for copy. Edge cases: [], 1 item.
console.log("11. Manual sort:", sortArrayManual([5, 1, 4, 2]));

// ------------------------------------------------------------
// 12. Find Frequency of Array Elements
// ------------------------------------------------------------
// Problem: Count occurrences of each element in an array.
// Input: ["a", "b", "a", "c", "b", "a"] -> Output: { a: 3, b: 2, c: 1 }
// Approach: Reduce into a frequency object (or `Map` if keys are numbers/objects).
function elementFrequency(arr) {
  return arr.reduce((acc, item) => {
    acc[item] = (acc[item] ?? 0) + 1;
    return acc;
  }, {});
}
// Time: O(n), Space: O(k). Edge cases: [].
console.log("12. Frequency:", elementFrequency(["a", "b", "a", "c", "b", "a"]));

// ------------------------------------------------------------
// 13. Two Sum (Find Pair Indices Equal to Target)
// ------------------------------------------------------------
// Problem: Given `nums` and `target`, return indices `[i, j]` of two numbers adding to `target`.
// Input: ([2, 7, 11, 15], 9) -> Output: [0, 1]
// Approach: Store `num -> index` in a `Map`; check if `target - nums[i]` was already seen.
function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const needed = target - nums[i];
    if (seen.has(needed)) return [seen.get(needed), i];
    seen.set(nums[i], i);
  }
  return [];
}
// Time: O(n), Space: O(n). Edge cases: negative numbers, duplicate values ([3, 3], 6).
console.log("13. Two Sum:", twoSum([2, 7, 11, 15], 9));

// ------------------------------------------------------------
// 14. Valid Anagram Check
// ------------------------------------------------------------
// Problem: Return true if two strings have the exact same character counts.
// Input: ("listen", "silent") -> Output: true
// Approach: If lengths differ return false; count chars with a frequency Map (+1 / -1).
function isAnagram(s, t) {
  if (s.length !== t.length) return false;
  const counts = new Map();
  for (const ch of s) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  for (const ch of t) {
    const next = (counts.get(ch) ?? 0) - 1;
    if (next < 0) return false;
    counts.set(ch, next);
  }
  return true;
}
// Time: O(n), Space: O(k). Edge cases: differing lengths, repeated chars ("aacc", "ccac").
console.log("14. Valid Anagram:", isAnagram("listen", "silent"), "| rat/car:", isAnagram("rat", "car"));
