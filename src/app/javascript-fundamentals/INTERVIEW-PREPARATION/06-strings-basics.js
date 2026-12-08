/*
===============================================================================
  FILE: 06-strings-basics.js
  TOPICS: Strings, Immutability, Two Pointers, Palindrome Normalization
  QUESTIONS:
   11. Reverse a string
   12. Check if a string is a palindrome
===============================================================================
*/

// ============================================================================
// QUESTION 11: Reverse a string (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests understanding that JavaScript strings are immutable, plus awareness of
   looping vs built-ins and Unicode surrogate pairs (emojis/special characters).

3. What problem it solves:
   String manipulation utilities, formatting reversed codes/identifiers, and
   serving as a building block for reversing sentences or checking palindromes.

4. Approach explained in simple English:
   - Convert the string into an array of characters (using `[...str]` so multi-byte
     Unicode characters like emojis stay intact).
   - Use two pointers (`left` at 0, `right` at end) to swap characters toward the center.
   - Join the array back into a string.
*/

// 5. Brute-force solution (string concatenation in a loop):
function reverseStringBrute(str) {
  // Validate input
  if (typeof str !== "string") return "";
  // Start with an empty result string
  let reversed = "";
  // Walk backward from last character to index 0
  for (let i = str.length - 1; i >= 0; i--) {
    // Concatenate each character (creates intermediate strings on each step)
    reversed += str[i];
  }
  return reversed;
}

// 6. Optimized solution (Array spread + Two Pointers):
function reverseStringOptimized(str) {
  // Validate input
  if (typeof str !== "string") return "";
  // Spread into code points (handles emojis like "👋" properly unlike str.split(""))
  const chars = [...str];
  // Set pointers at start and end
  let left = 0;
  let right = chars.length - 1;
  // Swap symmetrically until pointers meet
  while (left < right) {
    [chars[left], chars[right]] = [chars[right], chars[left]];
    left++;
    right--;
  }
  // Join characters back into a single string
  return chars.join("");
}

/*
7. Dry run (Optimized on "hello"):
   - chars = ['h', 'e', 'l', 'l', 'o'], left = 0, right = 4
   - Step 1: swap(0, 4) -> ['o', 'e', 'l', 'l', 'h'], left = 1, right = 3
   - Step 2: swap(1, 3) -> ['o', 'l', 'l', 'e', 'h'], left = 2, right = 2
   - 2 < 2 is false -> stop
   - chars.join("") -> "olleh"

8. Time and space complexity:
   - Brute-force: Time O(n) in modern V8 (cons strings), worst-case O(n^2) in naive string engines; Space O(n).
   - Optimized:   Time O(n) to spread, swap n/2 times, and join; Space O(n) because JS strings are immutable.

9. Edge cases:
   - Empty string `""` -> `""`.
   - Single character `"a"` -> `"a"`.
   - Spaces and punctuation `"hi there!"` -> `"!ereht ih"`.
   - Unicode emoji `"js🚀"` -> `"🚀sj"` (`str.split("")` would corrupt `"🚀"` into broken surrogate halves!).
   - Non-string input `123` -> `""`.
*/

// 10. Test calls:
console.log("--- Q11: Reverse a String ---");
console.log(reverseStringOptimized("hello"));      // Expected: "olleh"
console.log(reverseStringOptimized("JavaScript")); // Expected: "tpircSavaJ"
console.log(reverseStringOptimized("js🚀"));       // Expected: "🚀sj"
console.log(reverseStringOptimized(""));           // Expected: ""
console.log(reverseStringBrute("hello"));          // Expected: "olleh"

/*
11. Common follow-up questions:
   - Q: Why not just `str.split("").reverse().join("")`?
     A: It works for ASCII, but `split("")` splits UTF-16 code units, breaking emojis/accented pairs; `[...str].reverse().join("")` is safer.
   - Q: Can you reverse a string in O(1) space in JavaScript?
     A: No! Strings are immutable primitives in JS, so creating a reversed string always requires O(n) space.
   - Q: How would you reverse a string using recursion?
     A: `if (str.length <= 1) return str; return reverse(str.slice(1)) + str[0];` (note: O(n) call stack space).

12. Mistakes to avoid:
   - Trying to mutate `str[0] = str[n-1]` directly (silently fails in sloppy mode or throws in strict mode).
   - Using `str.split("")` with emojis or surrogate-pair Unicode characters.
   - Forgetting to handle non-string inputs safely.
*/


// ============================================================================
// QUESTION 12: Check if a string is a palindrome (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests the Two-Pointer pattern on strings and checks if you ask clarifying
   questions about case sensitivity, spaces, and punctuation.

3. What problem it solves:
   Validating symmetric codes/DNA sequences, text normalization, and teaching
   the classic inward two-pointer technique.

4. Approach explained in simple English:
   - First normalize the string if checking phrases: lowercase everything and keep
     only alphanumeric characters (`a-z`, `0-9`).
   - Place `left` at index `0` and `right` at the last index.
   - While `left < right`:
     if `cleaned[left] !== cleaned[right]`, return `false` immediately.
     otherwise move `left++` and `right--`.
   - If the loop finishes without mismatches, return `true`.
*/

// 5. Brute-force solution (build reversed copy and compare):
function isPalindromeBrute(str) {
  // Validate input
  if (typeof str !== "string") return false;
  // Normalize to lowercase alphanumeric characters
  const cleaned = str.toLowerCase().replace(/[^a-z0-9]/g, "");
  // Reverse the entire cleaned string
  const reversed = [...cleaned].reverse().join("");
  // Compare original cleaned string with its reversed version
  return cleaned === reversed;
}

// 6. Optimized solution (Two Pointers without reversing):
function isPalindromeOptimized(str) {
  // Validate input
  if (typeof str !== "string") return false;
  // Helper to check if a single character is alphanumeric (0-9, a-z, A-Z)
  const isAlphaNum = (ch) => /[a-z0-9]/i.test(ch);
  // Start two pointers at the opposite ends of the original string
  let left = 0;
  let right = str.length - 1;
  // Walk inward until pointers cross
  while (left < right) {
    // Skip non-alphanumeric characters from the left
    while (left < right && !isAlphaNum(str[left])) left++;
    // Skip non-alphanumeric characters from the right
    while (left < right && !isAlphaNum(str[right])) right--;
    // Compare characters case-insensitively
    if (str[left].toLowerCase() !== str[right].toLowerCase()) {
      // Mismatch found -> definitely not a palindrome
      return false;
    }
    // Move both pointers inward
    left++;
    right--;
  }
  // All mirrored pairs matched
  return true;
}

/*
7. Dry run (Optimized on "A man, a plan, a canal: Panama"):
   - left=0 ('A'), right=29 ('a') -> 'a' === 'a' -> match! left=1, right=28
   - left=1 (' ') -> skipped to left=2 ('m'); right=28 ('m') -> 'm' === 'm' -> match!
   - Continues skipping spaces/punctuation and matching mirrored letters...
   - Pointers meet in the middle with no mismatch -> returns true.

8. Time and space complexity:
   - Brute-force: Time O(n) to clean, reverse, and compare; Space O(n) for storing `cleaned` and `reversed`.
   - Optimized:   Time O(n) single inward scan; Space O(1) extra space because it skips punctuation on the fly without copying the string.

9. Edge cases:
   - Empty string `""` -> `true` (reads the same forward and backward).
   - Single character `"z"` -> `true`.
   - Only punctuation `"!!!"` -> `true` (no alphanumeric mismatches).
   - Mixed case & punctuation `"Race a car"` -> `false` (`e` vs `a`).
   - Numeric strings `"12321"` -> `true`.
*/

// 10. Test calls:
console.log("\n--- Q12: Palindrome Check ---");
console.log(isPalindromeOptimized("racecar"));                         // Expected: true
console.log(isPalindromeOptimized("A man, a plan, a canal: Panama"));  // Expected: true
console.log(isPalindromeOptimized("hello"));                           // Expected: false
console.log(isPalindromeOptimized("12321"));                           // Expected: true
console.log(isPalindromeOptimized(""));                                // Expected: true
console.log(isPalindromeBrute("Madam, I'm Adam"));                     // Expected: true

/*
11. Common follow-up questions:
   - Q: What if spaces and punctuation MUST matter (exact strict palindrome)?
     A: Remove the two inner `while` loops that skip non-alphanumeric chars and optionally remove `.toLowerCase()`.
   - Q: How do you check if a string can become a palindrome by deleting AT MOST ONE character?
     A: On the first mismatch `(left, right)`, check `isExactPalindrome(s, left + 1, right) || isExactPalindrome(s, left, right - 1)`.
   - Q: How would you find the longest palindromic substring?
     A: Expand around every center (both odd and even lengths) in O(n^2) time and O(1) space.

12. Mistakes to avoid:
   - Assuming case and punctuation don't matter without asking the interviewer first.
   - Using `replace(/\W/g, "")` instead of `/[^a-z0-9]/gi` (note that `\W` keeps underscores `_`!).
   - Allocating a new reversed string when O(1) space two-pointers works directly on the original string.
*/
