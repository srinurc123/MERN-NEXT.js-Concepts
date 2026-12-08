/*
===============================================================================
  FILE: 08-strings-anagrams.js
  TOPICS: Frequency Counting, Sorting Signatures, Grouping with Maps
  QUESTIONS:
   15. Check if two strings are anagrams
   16. Group anagrams together
===============================================================================
*/

// ============================================================================
// QUESTION 15: Check if two strings are anagrams (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests ability to optimize from O(n log n) sorting down to O(n) frequency counting,
   plus quick length-mismatch early exits.

3. What problem it solves:
   Spellcheckers, word games (Scrabble/Wordle), and detecting whether two datasets
   or permutations contain the exact same multiset of items.

4. Approach explained in simple English:
   - Anagrams must contain the exact same characters with the exact same counts.
   - First check: if `str1.length !== str2.length`, they cannot be anagrams -> return `false`.
   - Count the frequency of every character in `str1` using a `Map`.
   - Loop through `str2`: for each character, check if it exists in the `Map` with count > 0.
     If not, return `false` immediately! Otherwise decrement its count by 1.
   - If the loop completes, return `true`.
*/

// 5. Brute-force solution (sort both strings and compare):
function areAnagramsBrute(str1, str2) {
  // Validate inputs
  if (typeof str1 !== "string" || typeof str2 !== "string") return false;
  // Early exit if lengths differ
  if (str1.length !== str2.length) return false;
  // Sort characters of both strings and compare
  const sorted1 = [...str1].sort().join("");
  const sorted2 = [...str2].sort().join("");
  return sorted1 === sorted2;
}

// 6. Optimized solution (Frequency Map in O(n) time):
function areAnagramsOptimized(str1, str2) {
  // Validate inputs
  if (typeof str1 !== "string" || typeof str2 !== "string") return false;
  // Different lengths can never be anagrams
  if (str1.length !== str2.length) return false;
  // Store character counts from str1
  const counts = new Map();
  for (const ch of str1) {
    counts.set(ch, (counts.get(ch) || 0) + 1);
  }
  // Subtract character counts using str2
  for (const ch of str2) {
    const current = counts.get(ch);
    // If character is missing or count already depleted, not an anagram
    if (!current) {
      return false;
    }
    counts.set(ch, current - 1);
  }
  // Every character matched in exact frequency
  return true;
}

/*
7. Dry run (Optimized on "listen", "silent"):
   - Lengths: 6 === 6 (ok)
   - Build Map from "listen": { l:1, i:1, s:1, t:1, e:1, n:1 }
   - Scan "silent":
     's' -> 1 -> 0
     'i' -> 1 -> 0
     'l' -> 1 -> 0
     'e' -> 1 -> 0
     'n' -> 1 -> 0
     't' -> 1 -> 0
   - Loop finishes -> returns true!

8. Time and space complexity:
   - Brute-force: Time O(n log n) due to sorting characters; Space O(n) for the sorted char arrays.
   - Optimized:   Time O(n) for two linear passes; Space O(k) where k is unique characters (O(1) for fixed alphabet like 26 lowercase letters).

9. Edge cases:
   - Different lengths `"rat"`, `"car"`? Wait: `"rat"` and `"cars"` -> `false`.
   - Same letters, different counts `"aab"`, `"abb"` -> `false`.
   - Empty strings `""`, `""` -> `true`.
   - Identical strings `"abc"`, `"abc"` -> `true`.
   - Case sensitivity (`"Listen"`, `"Silent"`): clarify if case/spaces should be ignored first.
*/

// 10. Test calls:
console.log("--- Q15: Valid Anagram ---");
console.log(areAnagramsOptimized("listen", "silent"));   // Expected: true
console.log(areAnagramsOptimized("anagram", "nagaram")); // Expected: true
console.log(areAnagramsOptimized("rat", "car"));         // Expected: false
console.log(areAnagramsOptimized("aab", "abb"));         // Expected: false
console.log(areAnagramsOptimized("", ""));               // Expected: true
console.log(areAnagramsBrute("triangle", "integral"));   // Expected: true

/*
11. Common follow-up questions:
   - Q: How would you handle Unicode phrases with spaces and different casing (e.g. `"Dormitory"` & `"Dirty room"`)?
     A: Normalize first (`str.toLowerCase().replace(/[^a-z0-9]/g, "")`) before counting.
   - Q: What if we only have lowercase English letters `a-z` and want the fastest possible array-based counter?
     A: Use `new Int32Array(26)` indexed by `ch.charCodeAt(0) - 97`: increment for `str1`, decrement for `str2`, and verify all zeros.
   - Q: Why not use a single `Map`? We did! Can you do it in ONE loop over `i`?
     A: Yes: increment `str1[i]` and decrement `str2[i]` in one loop, then verify all map values are `0`.

12. Mistakes to avoid:
   - Forgetting the `if (str1.length !== str2.length)` check, which prevents early exit and causes false positives if you only check one direction.
   - Using `Set` instead of `Map` (`"aab"` and `"abb"` have the same Set `{a, b}`, so `Set` fails!).
   - Checking `if (counts.get(ch) === undefined)` without also rejecting `0` (`!current` handles both `undefined` and `0`).
*/


// ============================================================================
// QUESTION 16: Group anagrams together (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests designing canonical hash keys ("signatures") for grouping objects in a Map,
   and comparing O(n * k log k) sorting keys vs O(n * k) frequency-array keys.

3. What problem it solves:
   Clustering search queries/tags with shuffled word order, grouping dictionary words,
   and canonicalizing unordered sets of labels into buckets.

4. Approach explained in simple English:
   - Words that are anagrams produce the exact same "signature" (key).
   - Brute/standard signature: sort each word's letters alphabetically (`"eat"` -> `"aet"`, `"tea"` -> `"aet"`).
   - Optimized signature (for lowercase `a-z`): count each letter `a-z` into a 26-slot array
     and join with `#` (e.g., `"1#0#0#...#1#..."`), avoiding sorting altogether!
   - Use a `Map<signature, string[]>` to group all words sharing the same signature.
   - Return `Array.from(groups.values())`.
*/

// 5. Brute-force / Standard Sorting Signature solution:
function groupAnagramsBrute(words) {
  // Validate input
  if (!Array.isArray(words)) return [];
  // Map canonical sorted key -> array of matching original words
  const groups = new Map();
  for (const word of words) {
    // Sort characters to produce the canonical anagram key
    const key = [...word].sort().join("");
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key).push(word);
  }
  return Array.from(groups.values());
}

// 6. Optimized solution (O(n * k) frequency-count signature for lowercase a-z):
function groupAnagramsOptimized(words) {
  // Validate input
  if (!Array.isArray(words)) return [];
  const groups = new Map();
  for (const word of words) {
    // 26-letter frequency bucket initialized to 0
    const freq = new Array(26).fill(0);
    for (let i = 0; i < word.length; i++) {
      const idx = word.charCodeAt(i) - 97; // 'a' is ASCII 97
      if (idx >= 0 && idx < 26) {
        freq[idx]++;
      }
    }
    // Delimiter '#' prevents ambiguity like [1, 11] vs [11, 1]
    const signature = freq.join("#");
    if (!groups.has(signature)) {
      groups.set(signature, []);
    }
    groups.get(signature).push(word);
  }
  return Array.from(groups.values());
}

/*
7. Dry run (Brute/Standard on ["eat", "tea", "tan", "ate", "nat", "bat"]):
   - "eat" -> key "aet" -> groups: { "aet": ["eat"] }
   - "tea" -> key "aet" -> groups: { "aet": ["eat", "tea"] }
   - "tan" -> key "ant" -> groups: { "aet": ["eat", "tea"], "ant": ["tan"] }
   - "ate" -> key "aet" -> groups: { "aet": ["eat", "tea", "ate"], "ant": ["tan"] }
   - "nat" -> key "ant" -> groups: { "aet": ["eat", "tea", "ate"], "ant": ["tan", "nat"] }
   - "bat" -> key "abt" -> groups: { ..., "abt": ["bat"] }
   Result: [["eat", "tea", "ate"], ["tan", "nat"], ["bat"]]

8. Time and space complexity (n = number of words, k = max word length):
   - Brute-force (Sorted key): Time O(n * k log k) because each word of length k is sorted; Space O(n * k) for storing keys and groups.
   - Optimized (Freq key):   Time O(n * k) because building a 26-bucket count takes O(k) without sorting; Space O(n * k) for groups and keys.

9. Edge cases:
   - Empty array `[]` -> `[]`.
   - Array with empty strings `["", ""]` -> `[["", ""]]`.
   - Single word `["hello"]` -> `[["hello"]]`.
   - Duplicate words `["eat", "eat"]` -> `[["eat", "eat"]]`.
   - Words with no anagrams `["abc", "def"]` -> `[["abc"], ["def"]]`.
*/

// 10. Test calls:
console.log("\n--- Q16: Group Anagrams ---");
console.log(groupAnagramsOptimized(["eat", "tea", "tan", "ate", "nat", "bat"]));
// Expected: [["eat", "tea", "ate"], ["tan", "nat"], ["bat"]]
console.log(groupAnagramsOptimized(["", ""]));           // Expected: [["", ""]]
console.log(groupAnagramsOptimized(["a"]));              // Expected: [["a"]]
console.log(groupAnagramsOptimized([]));                 // Expected: []
console.log(groupAnagramsBrute(["eat", "tea", "bat"]));  // Expected: [["eat", "tea"], ["bat"]]

/*
11. Common follow-up questions:
   - Q: Why include `"#"` in `freq.join("#")`?
     A: Without a separator, count `[1, 11, 0...]` and `[11, 1, 0...]` would both join to `"1110..."` and collide!
   - Q: What if strings can contain arbitrary Unicode characters (not just `a-z`)?
     A: Then the sorted-key approach (`[...word].sort().join("")`) is cleaner and works for any Unicode string!
   - Q: What if we used prime multiplication as a hash key?
     A: Mapping `a..z` to the first 26 primes works in theory, but overflows JavaScript's `Number.MAX_SAFE_INTEGER` (`2^53 - 1`) for moderately long strings.

12. Mistakes to avoid:
   - Joining frequency counts without a delimiter (`freq.join("")`), causing hash collisions when a letter appears 10+ times.
   - Mutating original words or losing duplicates by storing groups in a `Set` instead of an array.
   - Using a plain object `{}` when keys could collide with `Object.prototype` properties.
*/
