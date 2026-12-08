/*
===============================================================================
  FILE: 07-strings-counting.js
  TOPICS: Character Classification, Sets, Hash Maps / Frequency Counters
  QUESTIONS:
   13. Count vowels and consonants in a string
   14. Find the most frequent character in a string
===============================================================================
*/

// ============================================================================
// QUESTION 13: Count vowels and consonants in a string (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests basic string iteration, character classification (ignoring digits, spaces,
   and punctuation), and case normalization.

3. What problem it solves:
   Text analysis, readability/phonetic metrics, and filtering alphabetic characters
   cleanly from noisy user input.

4. Approach explained in simple English:
   - Create a `Set` containing the 5 lowercase vowels: `'a', 'e', 'i', 'o', 'u'`.
   - Initialize `vowels = 0` and `consonants = 0`.
   - Loop through each character of the string, converted to lowercase.
   - Check if it is an English letter (`ch >= 'a' && ch <= 'z'`).
   - If it is a letter: if `vowelSet.has(ch)` increment `vowels`, else increment `consonants`.
   - Spaces, digits, and punctuation are ignored because they are neither vowels nor consonants!
*/

// 5. Brute-force solution (regex scanning twice):
function countVowelsConsonantsBrute(str) {
  // Validate input
  if (typeof str !== "string") return { vowels: 0, consonants: 0 };
  // Match all vowels globally (case-insensitive)
  const vowelMatches = str.match(/[aeiou]/gi);
  // Match all consonants globally (letters that are not vowels)
  const consonantMatches = str.match(/[bcdfghjklmnpqrstvwxyz]/gi);
  // Return counts (null match means 0)
  return {
    vowels: vowelMatches ? vowelMatches.length : 0,
    consonants: consonantMatches ? consonantMatches.length : 0,
  };
}

// 6. Optimized solution (single-pass loop with Set lookup, O(1) space):
function countVowelsConsonantsOptimized(str) {
  // Validate input
  if (typeof str !== "string") return { vowels: 0, consonants: 0 };
  // Constant-size Set of lowercase vowels
  const VOWELS = new Set(["a", "e", "i", "o", "u"]);
  let vowels = 0;
  let consonants = 0;
  // Single pass through every character
  for (let i = 0; i < str.length; i++) {
    // Normalize character to lowercase
    const ch = str[i].toLowerCase();
    // Only count ASCII alphabetic characters a..z
    if (ch >= "a" && ch <= "z") {
      if (VOWELS.has(ch)) {
        vowels++;
      } else {
        consonants++;
      }
    }
  }
  return { vowels, consonants };
}

/*
7. Dry run (Optimized on "Hello, 123!"):
   - 'H' -> 'h' (a..z, not in VOWELS) -> consonants = 1
   - 'e' -> 'e' (a..z, in VOWELS)     -> vowels = 1
   - 'l' -> 'l' (a..z, not in VOWELS) -> consonants = 2
   - 'l' -> 'l' (a..z, not in VOWELS) -> consonants = 3
   - 'o' -> 'o' (a..z, in VOWELS)     -> vowels = 2
   - ',', ' ', '1', '2', '3', '!' -> not in 'a'..'z' -> skipped
   Result: { vowels: 2, consonants: 3 }

8. Time and space complexity:
   - Brute-force: Time O(n) across two regex scans; Space O(n) to store matched character arrays.
   - Optimized:   Time O(n) for a single pass over the string; Space O(1) since the vowel Set has fixed size 5.

9. Edge cases:
   - Empty string `""` -> `{ vowels: 0, consonants: 0 }`.
   - Digits & symbols only `"1234 !@#"` -> `{ vowels: 0, consonants: 0 }`.
   - Uppercase letters `"AEIOU"` -> `{ vowels: 5, consonants: 0 }`.
   - Non-string input `null` -> `{ vowels: 0, consonants: 0 }`.
*/

// 10. Test calls:
console.log("--- Q13: Count Vowels and Consonants ---");
console.log(countVowelsConsonantsOptimized("Hello, World!")); // Expected: { vowels: 3, consonants: 7 }
console.log(countVowelsConsonantsOptimized("JavaScript 101")); // Expected: { vowels: 3, consonants: 7 }
console.log(countVowelsConsonantsOptimized("AEIOU"));          // Expected: { vowels: 5, consonants: 0 }
console.log(countVowelsConsonantsOptimized("1234!@#"));        // Expected: { vowels: 0, consonants: 0 }
console.log(countVowelsConsonantsBrute("Programming"));        // Expected: { vowels: 3, consonants: 8 }

/*
11. Common follow-up questions:
   - Q: How would you handle accented vowels like `é`, `á`, `ü`?
     A: Normalize Unicode first with `str.normalize("NFD").replace(/[\u0300-\u036f]/g, "")` to strip diacritics before checking.
   - Q: What if we also want counts of digits, spaces, and special characters?
     A: Add `else if (ch >= '0' && ch <= '9') digits++` and `else if (ch === ' ') spaces++` inside the same single pass.
   - Q: Why avoid `str.match()` in tight loops?
     A: `match()` allocates an array of all matched characters (O(n) extra memory), whereas counting in a loop uses O(1) space.

12. Mistakes to avoid:
   - Counting every non-vowel character as a consonant (`else consonants++` without checking `ch >= 'a' && ch <= 'z'`), which wrongly counts spaces, numbers, and punctuation!
   - Forgetting uppercase vowels (`'A'`, `'E'`, etc.) when not lowercasing first.
   - Forgetting that `str.match(...)` returns `null` (not `[]`) when there are zero matches.
*/


// ============================================================================
// QUESTION 14: Find the most frequent character in a string (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests frequency-map construction and finding the maximum in a single pass
   while handling ties and empty strings cleanly.

3. What problem it solves:
   Log analysis (most common error code), text compression prioritization,
   and finding dominant symbols in streams.

4. Approach explained in simple English:
   - Create an empty `Map` (or plain object) to store `{ character -> count }`.
   - Keep `maxChar = ""` and `maxCount = 0`.
   - Loop through each character in the string:
     increment its count in the `Map`.
     if its updated count is greater than `maxCount`, update `maxCount` and `maxChar`.
   - Return `{ char: maxChar, count: maxCount }`.
*/

// 5. Brute-force solution:
function mostFrequentCharBrute(str) {
  // Validate input
  if (typeof str !== "string" || str.length === 0) {
    return { char: null, count: 0 };
  }
  let maxChar = str[0];
  let maxCount = 0;
  // For each character at index i
  for (let i = 0; i < str.length; i++) {
    let count = 0;
    // Count how many times str[i] appears in the entire string
    for (let j = 0; j < str.length; j++) {
      if (str[j] === str[i]) count++;
    }
    // Update best if this character appears more often
    if (count > maxCount) {
      maxCount = count;
      maxChar = str[i];
    }
  }
  return { char: maxChar, count: maxCount };
}

// 6. Optimized solution (Single-pass Map):
function mostFrequentCharOptimized(str, { ignoreSpaces = false } = {}) {
  // Handle empty or non-string inputs
  if (typeof str !== "string" || str.length === 0) {
    return { char: null, count: 0 };
  }
  // Frequency map: character -> occurrences
  const freq = new Map();
  let maxChar = null;
  let maxCount = 0;
  // Iterate by Unicode code point (safe for emojis too)
  for (const ch of str) {
    // Optionally skip whitespace if requested
    if (ignoreSpaces && ch === " ") continue;
    // Increment frequency count
    const nextCount = (freq.get(ch) || 0) + 1;
    freq.set(ch, nextCount);
    // Update maximum immediately during the same pass
    if (nextCount > maxCount) {
      maxCount = nextCount;
      maxChar = ch;
    }
  }
  return { char: maxChar, count: maxCount };
}

/*
7. Dry run (Optimized on "javascript"):
   - 'j': count 1 > 0 -> maxChar='j', maxCount=1
   - 'a': count 1 == 1 -> unchanged
   - 'v': count 1 == 1 -> unchanged
   - 'a': count 2 > 1 -> maxChar='a', maxCount=2
   - 's','c','r','i','p','t' -> each count 1
   Result: { char: 'a', count: 2 }

8. Time and space complexity:
   - Brute-force: Time O(n^2) due to counting occurrences for every index; Space O(1).
   - Optimized:   Time O(n) for a single pass with O(1) Map operations; Space O(k) where k is unique characters (at most O(n), or O(1) for fixed alphabet).

9. Edge cases:
   - Empty string `""` -> `{ char: null, count: 0 }`.
   - Single character `"x"` -> `{ char: "x", count: 1 }`.
   - Ties `"aabb"` -> returns `'a'` (the first character to reach the max count).
   - Spaces in string `"a b c a "` -> spaces count as `' '` unless `ignoreSpaces: true` is passed.
   - All whitespace with `ignoreSpaces: true` -> `{ char: null, count: 0 }`.
*/

// 10. Test calls:
console.log("\n--- Q14: Most Frequent Character ---");
console.log(mostFrequentCharOptimized("javascript"));                        // Expected: { char: 'a', count: 2 }
console.log(mostFrequentCharOptimized("aabbbcc"));                           // Expected: { char: 'b', count: 3 }
console.log(mostFrequentCharOptimized("hello world", { ignoreSpaces: true })); // Expected: { char: 'l', count: 3 }
console.log(mostFrequentCharOptimized(""));                                  // Expected: { char: null, count: 0 }
console.log(mostFrequentCharBrute("mississippi"));                           // Expected: { char: 'i', count: 4 }

/*
11. Common follow-up questions:
   - Q: What if there is a tie and you must return ALL tied characters?
     A: After building the frequency map and finding `maxCount`, collect all keys where `count === maxCount`.
   - Q: What if the string is case-insensitive (`'A'` and `'a'` count together)?
     A: Convert each character with `ch.toLowerCase()` before inserting into the Map.
   - Q: Why prefer `Map` over a plain object `{}` for arbitrary strings?
     A: Plain objects can collide with prototype keys like `"toString"` or `"constructor"`, whereas `Map` has no prototype key collisions.

12. Mistakes to avoid:
   - Writing `if (freq[ch])` on a plain object when `"constructor"` or `"valueOf"` appears in the input string (it evaluates truthy as a function!).
   - Not clarifying whether spaces or case differences matter.
   - Doing a second loop over the Map unnecessarily when you can track `maxCount` on the fly—or conversely, forgetting that tie-breaking rules differ between on-the-fly vs post-scan.
*/
