/*
===============================================================================
  FILE: 09-strings-characters.js
  TOPICS: Frequency Maps, Sliding Window, Substring Search
  QUESTIONS:
   17. First non-repeating character in a string
   18. Longest substring without repeating characters
===============================================================================
*/

// ============================================================================
// QUESTION 17: First non-repeating character in a string (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests two-pass frequency counting and why you cannot determine uniqueness
   until you have seen the rest of the string.

3. What problem it solves:
   Stream deduplication, finding the first unique event/token in logs,
   and identifying non-recurring identifiers.

4. Approach explained in simple English:
   - Pass 1: Walk through the string and record the count of each character in a `Map`.
   - Pass 2: Walk through the string again from index 0 to the end.
     The very first character whose count in the `Map` equals `1` is the answer!
   - If every character repeats (or the string is empty), return `-1` (or `null`).
*/

// 5. Brute-force solution:
function firstUniqueCharBrute(str) {
  // Validate input
  if (typeof str !== "string" || str.length === 0) return -1;
  // Check each character at index i
  for (let i = 0; i < str.length; i++) {
    let isUnique = true;
    // Compare against every other position j in the string
    for (let j = 0; j < str.length; j++) {
      if (i !== j && str[i] === str[j]) {
        isUnique = false;
        break;
      }
    }
    if (isUnique) {
      return { index: i, char: str[i] };
    }
  }
  return -1;
}

// 6. Optimized solution (Two-pass Map):
function firstUniqueCharOptimized(str) {
  // Validate input
  if (typeof str !== "string" || str.length === 0) return -1;
  // Pass 1: Build character frequency map
  const freq = new Map();
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    freq.set(ch, (freq.get(ch) || 0) + 1);
  }
  // Pass 2: Find the earliest index whose character has count === 1
  for (let i = 0; i < str.length; i++) {
    if (freq.get(str[i]) === 1) {
      return { index: i, char: str[i] };
    }
  }
  // Every character appeared at least twice
  return -1;
}

/*
7. Dry run (Optimized on "loveleetcode"):
   - Pass 1 freq: { l:2, o:2, v:1, e:4, t:1, c:1, d:1 }
   - Pass 2:
     i=0 ('l'): freq=2 (skip)
     i=1 ('o'): freq=2 (skip)
     i=2 ('v'): freq=1 -> return { index: 2, char: 'v' }!

8. Time and space complexity:
   - Brute-force: Time O(n^2) comparing every pair of indices; Space O(1).
   - Optimized:   Time O(n) for two linear passes; Space O(k) for unique characters in the Map (O(1) if alphabet is fixed).

9. Edge cases:
   - Empty string `""` -> `-1`.
   - All repeating `"aabbcc"` -> `-1`.
   - Single character `"z"` -> `{ index: 0, char: 'z' }`.
   - Unique character at the very end `"aabbc"` -> `{ index: 4, char: 'c' }`.
*/

// 10. Test calls:
console.log("--- Q17: First Non-Repeating Character ---");
console.log(firstUniqueCharOptimized("leetcode"));     // Expected: { index: 0, char: 'l' }
console.log(firstUniqueCharOptimized("loveleetcode")); // Expected: { index: 2, char: 'v' }
console.log(firstUniqueCharOptimized("aabb"));         // Expected: -1
console.log(firstUniqueCharOptimized(""));             // Expected: -1
console.log(firstUniqueCharBrute("swiss"));            // Expected: { index: 0, char: 'w' } -> Wait: 's' repeats, 'w' is at index 1!

/*
11. Common follow-up questions:
   - Q: How do you find the first non-repeating character in a LIVE DATA STREAM (only 1 pass allowed)?
     A: Combine a `Map` (or hash table) with a Doubly Linked List (or Queue) of unique candidates; in JS, a `Map` preserves insertion order, so you can delete repeating keys from a `uniqueOrder` Map and maintain a `seen` Set!
   - Q: Notice in `"swiss"`, `firstUniqueCharBrute("swiss")` gives `{ index: 1, char: 'w' }`. Why?
     A: `'s'` appears at indices 0, 3, 4; `'w'` appears once at index 1!
   - Q: What if we only need the index vs the character?
     A: Return `i` directly instead of `{ index: i, char: str[i] }`.

12. Mistakes to avoid:
   - Iterating over `freq.entries()` instead of the original string (if you used a plain object `{}` with numeric keys like `"1"`, JS sorts integer keys first and breaks insertion order!).
   - Returning inside Pass 1 before checking the rest of the string.
   - Using `indexOf(ch) === lastIndexOf(ch)` inside a loop and thinking it is O(n) (it is O(n^2)!).
*/


// ============================================================================
// QUESTION 18: Longest substring without repeating characters (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   The quintessential Sliding Window interview problem. Tests shrinking/jumping
   a dynamic window in O(n) instead of checking all O(n^2) substrings.

3. What problem it solves:
   Finding longest unique session windows, collision-free token sequences,
   and network packet deduplication spans.

4. Approach explained in simple English:
   - Use a sliding window `[left .. right]` where all characters inside are unique.
   - Keep a `Map` storing `{ character -> most recent index }`.
   - Expand `right` one character at a time from `0` to `n - 1`.
   - If `str[right]` was seen BEFORE AND its previous index is `>= left` (meaning it is inside our current window!):
     jump `left` directly to `lastSeenIndex + 1` to exclude the duplicate!
   - Update `lastSeen.set(str[right], right)`.
   - Track `maxLen = Math.max(maxLen, right - left + 1)`.
*/

// 5. Brute-force solution:
function lengthOfLongestSubstringBrute(str) {
  // Validate input
  if (typeof str !== "string") return 0;
  let maxLen = 0;
  // Try every starting index i
  for (let i = 0; i < str.length; i++) {
    // Track characters inside the substring starting at i
    const seen = new Set();
    for (let j = i; j < str.length; j++) {
      // Stop extending if a duplicate character is found
      if (seen.has(str[j])) break;
      seen.add(str[j]);
      maxLen = Math.max(maxLen, j - i + 1);
    }
  }
  return maxLen;
}

// 6. Optimized solution (Sliding Window with Last-Seen Index Map):
function lengthOfLongestSubstringOptimized(str) {
  // Validate input
  if (typeof str !== "string") return 0;
  // Map stores: character -> latest index seen
  const lastSeen = new Map();
  let left = 0;
  let maxLen = 0;
  // Expand right boundary of the sliding window
  for (let right = 0; right < str.length; right++) {
    const ch = str[right];
    // If ch is already inside the active window [left..right-1]
    if (lastSeen.has(ch) && lastSeen.get(ch) >= left) {
      // Jump left pointer past the previous occurrence so window stays unique
      left = lastSeen.get(ch) + 1;
    }
    // Record/update latest index of ch
    lastSeen.set(ch, right);
    // Compute current valid window length and update maxLen
    maxLen = Math.max(maxLen, right - left + 1);
  }
  return maxLen;
}

/*
7. Dry run (Optimized on "abba"):
   Start: left = 0, maxLen = 0, lastSeen = {}
   - right=0 ('a'): not in window -> lastSeen={a:0}, len = 0-0+1 = 1, maxLen = 1
   - right=1 ('b'): not in window -> lastSeen={a:0, b:1}, len = 1-0+1 = 2, maxLen = 2
   - right=2 ('b'): seen at 1 >= left(0)! -> left = 1+1 = 2, lastSeen={a:0, b:2}, len = 2-2+1 = 1
   - right=3 ('a'): seen at 0, BUT 0 < left(2)! (outside window, ignore!) -> lastSeen={a:3, b:2}, len = 3-2+1 = 2
   Result: 2 ("ab" or "ba")

8. Time and space complexity:
   - Brute-force: Time O(n^2) checking substrings from every start index; Space O(min(n, k)) for the Set.
   - Optimized:   Time O(n) since `right` moves n steps and `left` never moves backward; Space O(min(n, k)) where k is character set size.

9. Edge cases:
   - Empty string `""` -> `0`.
   - All identical characters `"bbbbb"` -> `1`.
   - All unique characters `"abcdef"` -> `6`.
   - `"abba"` -> `2` (tests that `left` NEVER jumps backward to `0 + 1 = 1`!).
   - Spaces/symbols `"a b c a"` -> `3` (`"a b"`, `"b c"`, etc. depending on spaces).
*/

// 10. Test calls:
console.log("\n--- Q18: Longest Substring Without Repeating Characters ---");
console.log(lengthOfLongestSubstringOptimized("abcabcbb")); // Expected: 3 ("abc")
console.log(lengthOfLongestSubstringOptimized("bbbbb"));    // Expected: 1 ("b")
console.log(lengthOfLongestSubstringOptimized("pwwkew"));   // Expected: 3 ("wke")
console.log(lengthOfLongestSubstringOptimized("abba"));     // Expected: 2 ("ab" / "ba")
console.log(lengthOfLongestSubstringOptimized(""));         // Expected: 0
console.log(lengthOfLongestSubstringBrute("dvdf"));         // Expected: 3 ("vdf")

/*
11. Common follow-up questions:
   - Q: How do you also return the actual longest substring, not just its length?
     A: Track `bestStart = left` whenever `right - left + 1 > maxLen`, then return `str.slice(bestStart, bestStart + maxLen)`.
   - Q: What if we allow at most K distinct characters instead of all unique characters?
     A: Use a frequency Map in the sliding window and shrink `left` while `map.size > k`.
   - Q: Why is checking `lastSeen.get(ch) >= left` critical?
     A: Because `"a"` in `"abba"` was seen at index `0`, which is behind `left = 2`; without `>= left`, `left` would move backward to `1` and include `"b"` twice!

12. Mistakes to avoid:
   - Moving `left = lastSeen.get(ch) + 1` without `>= left` (moving `left` backward!).
   - Confusing substring (contiguous) with subsequence (non-contiguous): `"pwwkew"` -> `"wke"` (3), not `"pwke"` (4).
   - Resetting `left = right` when a duplicate is found instead of `lastSeen.get(ch) + 1` (e.g. `"dvdf"` would return 2 instead of 3!).
*/
