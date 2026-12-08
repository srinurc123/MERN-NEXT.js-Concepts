/*
===============================================================================
  FILE: 11-strings-compression-and-brackets.js
  TOPICS: Run-Length Encoding, Stack Data Structure, Bracket Matching
  QUESTIONS:
   21. Compress a string (aaabbc -> a3b2c1)
   22. Valid parentheses
===============================================================================
*/

// ============================================================================
// QUESTION 21: Compress a string (aaabbc -> a3b2c1) (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests Run-Length Encoding (RLE), tracking consecutive runs cleanly, and avoiding
   accidental O(n^2) string concatenation or off-by-one errors on the final group.

3. What problem it solves:
   Basic data compression (BMP/TIFF images, fax transmission, simple serialization),
   and grouping consecutive identical events in logs.

4. Approach explained in simple English:
   - Handle empty string `""` -> return `""`.
   - Keep an output array `parts = []` and a counter `count = 1`.
   - Loop from index `0` to `str.length - 1`:
     if `str[i] === str[i + 1]`, increment `count` because the run continues.
     otherwise (either next char is different OR `i` is the very last index where `str[i + 1]` is `undefined`):
     push `str[i] + count` to `parts`, and reset `count = 1`.
   - Join `parts` into a single string.
*/

// 5. Brute-force / Naive concatenation solution:
function compressStringBrute(str) {
  // Validate input
  if (typeof str !== "string" || str.length === 0) return "";
  let compressed = "";
  let i = 0;
  // Outer loop starts at the beginning of each consecutive group
  while (i < str.length) {
    const ch = str[i];
    let count = 0;
    // Inner loop advances j while characters match ch
    let j = i;
    while (j < str.length && str[j] === ch) {
      count++;
      j++;
    }
    // Append character and run length
    compressed += ch + count;
    // Jump i to the start of the next distinct character
    i = j;
  }
  return compressed;
}

// 6. Optimized solution (Single-pass array buffer):
function compressStringOptimized(str) {
  // Validate input
  if (typeof str !== "string" || str.length === 0) return "";
  // Use an array buffer to avoid repeated string allocations
  const parts = [];
  let count = 1;
  // Walk each character once
  for (let i = 0; i < str.length; i++) {
    // Check if the next character continues the current run
    if (str[i] === str[i + 1]) {
      count++;
    } else {
      // End of current run (also handles the last character since str[n] is undefined)
      parts.push(str[i], String(count));
      count = 1;
    }
  }
  return parts.join("");
}

/*
7. Dry run (Optimized on "aaabbc"):
   Start: parts = [], count = 1
   - i=0 ('a'): str[0] === str[1] ('a') -> count = 2
   - i=1 ('a'): str[1] === str[2] ('a') -> count = 3
   - i=2 ('a'): str[2] !== str[3] ('b') -> push 'a', '3'; count = 1
   - i=3 ('b'): str[3] === str[4] ('b') -> count = 2
   - i=4 ('b'): str[4] !== str[5] ('c') -> push 'b', '2'; count = 1
   - i=5 ('c'): str[5] !== str[6] (undefined) -> push 'c', '1'; count = 1
   parts.join("") -> "a3b2c1"

8. Time and space complexity:
   - Brute-force: Time O(n) total (each index visited once across i and j); Space O(n) for compressed output.
   - Optimized:   Time O(n) single clean loop; Space O(n) for the `parts` array and joined string.

9. Edge cases:
   - Empty string `""` -> `""`.
   - Single character `"a"` -> `"a1"`.
   - Non-consecutive repeats `"abaa"` -> `"a1b1a2"` (must NOT merge non-adjacent `'a'`s into `"a3b1"`!).
   - All unique `"abc"` -> `"a1b1c1"` (longer than original unless instructed to return original).
*/

// 10. Test calls:
console.log("--- Q21: String Compression ---");
console.log(compressStringOptimized("aaabbc"));   // Expected: "a3b2c1"
console.log(compressStringOptimized("abaa"));     // Expected: "a1b1a2"
console.log(compressStringOptimized("a"));        // Expected: "a1"
console.log(compressStringOptimized(""));         // Expected: ""
console.log(compressStringBrute("xxxxxyyyz"));    // Expected: "x5y3z1"

/*
11. Common follow-up questions:
   - Q: What if the interviewer asks: "Return the original string if compressed is NOT shorter" (Cracking the Coding Interview variant)?
     A: Compare `const result = parts.join(""); return result.length < str.length ? result : str;`.
   - Q: What if single characters should NOT include `1` (`"aaabbc"` -> `"a3b2c"`, LeetCode 443)?
     A: Only push `String(count)` when `count > 1`.
   - Q: How would you decompress `"a12b3"` back to `"aaaaaaaaaaaabbb"` (handling multi-digit counts)?
     A: Read the character, then parse all consecutive digits (`while (/\d/.test(str[i]))`) to build the full repeat count.

12. Mistakes to avoid:
   - Using a `Map` or frequency object to count total occurrences (`"abaa"` -> `"a3b1"`), which destroys character order! Compression is about CONSECUTIVE runs.
   - Forgetting to flush the final group after the loop ends.
   - Assuming counts are always single digits when writing a follow-up decompressor.
*/


// ============================================================================
// QUESTION 22: Valid parentheses (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   The classic Stack interview problem. Tests LIFO (Last-In, First-Out) thinking
   to verify that the most recently opened bracket is closed first.

3. What problem it solves:
   Syntax checking in code editors/compilers, validating HTML/XML tags,
   and parsing mathematical expressions or JSON.

4. Approach explained in simple English:
   - Create a mapping of closing brackets to their matching opening brackets:
     `{ ')': '(', '}': '{', ']': '[' }`.
   - Maintain a `stack` (an array where we only `push` and `pop` at the end).
   - Loop through each character in the string:
     - If it is an opening bracket (`(`, `{`, `[`), push it onto the `stack`.
     - If it is a closing bracket (`)`, `}`, `]`):
       check if the stack is empty OR the top of the stack (`stack.pop()`)
       does NOT match the expected opening bracket. If so, return `false`.
   - At the end, return `stack.length === 0` (if anything is left unclosed, it's invalid!).
*/

// 5. Brute-force solution (repeatedly strip valid pairs "()", "{}", "[]"):
function isValidParenthesesBrute(str) {
  // Validate input
  if (typeof str !== "string") return false;
  let current = str;
  // Keep removing adjacent valid pairs until no more reductions happen
  while (true) {
    const next = current.replace(/\(\)|\{\}|\[\]/g, "");
    if (next === current) break;
    current = next;
  }
  // Valid only if all brackets canceled out
  return current.length === 0;
}

// 6. Optimized solution (Stack in O(n) time):
function isValidParenthesesOptimized(str) {
  // Validate input
  if (typeof str !== "string") return false;
  // Odd-length strings can never have all pairs matched
  if (str.length % 2 !== 0) return false;
  // Map closing bracket -> matching opening bracket
  const pairs = {
    ")": "(",
    "}": "{",
    "]": "[",
  };
  const stack = [];
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    // If ch is an opening bracket, push onto stack
    if (ch === "(" || ch === "{" || ch === "[") {
      stack.push(ch);
    } else if (ch in pairs) {
      // Closing bracket must match the most recent unclosed opening bracket
      if (stack.length === 0 || stack.pop() !== pairs[ch]) {
        return false;
      }
    } else {
      // Reject unexpected non-bracket characters
      return false;
    }
  }
  // Valid only if no unclosed opening brackets remain
  return stack.length === 0;
}

/*
7. Dry run (Optimized on "{[()]}"):
   - '{': push '{' -> stack = ['{']
   - '[': push '[' -> stack = ['{', '[']
   - '(': push '(' -> stack = ['{', '[', '(']
   - ')': pop '(' === pairs[')'] ('(') -> ok, stack = ['{', '[']
   - ']': pop '[' === pairs[']'] ('[') -> ok, stack = ['{']
   - '}': pop '{' === pairs['}'] ('{') -> ok, stack = []
   - stack.length === 0 -> returns true!

   Dry run on "([)]":
   - '(': stack=['(']
   - '[': stack=['(', '[']
   - ')': pop '[' !== '(' -> returns false immediately!

8. Time and space complexity:
   - Brute-force: Time O(n^2) because nested wrappers like `"(((())))"` require n/2 full passes; Space O(n).
   - Optimized:   Time O(n) for a single pass with O(1) stack push/pop; Space O(n) worst case if all characters are opening brackets.

9. Edge cases:
   - Empty string `""` -> `true`.
   - Single bracket `"("` -> `false` (caught immediately by odd-length check).
   - Closing bracket first `")("` -> `false` (`stack.length === 0`).
   - Interleaved mismatch `"([)]"` -> `false` (must NOT just count totals!).
   - Leftover opening brackets `"(("` -> `false` (`stack.length === 2 !== 0`).
*/

// 10. Test calls:
console.log("\n--- Q22: Valid Parentheses ---");
console.log(isValidParenthesesOptimized("()[]{}"));  // Expected: true
console.log(isValidParenthesesOptimized("{[()]}"));  // Expected: true
console.log(isValidParenthesesOptimized("([)]"));    // Expected: false
console.log(isValidParenthesesOptimized("(("));      // Expected: false
console.log(isValidParenthesesOptimized(")("));      // Expected: false
console.log(isValidParenthesesOptimized(""));        // Expected: true
console.log(isValidParenthesesBrute("{[]}"));        // Expected: true

/*
11. Common follow-up questions:
   - Q: What if the string also contains letters/numbers like `"(a + [b * c])"`?
     A: Ignore non-bracket characters instead of returning `false`, and remove the odd-length early check.
   - Q: If there is ONLY ONE bracket type (`'('` and `')'`), can we optimize Space to O(1)?
     A: Yes! Use a single integer `balance = 0` (`+1` for `'('`, `-1` for `')'`). Return `false` if `balance < 0` at any point, and check `balance === 0` at the end.
   - Q: How do you compute the minimum removals to make invalid parentheses valid?
     A: Track indices of unmatched brackets on the stack, then filter those indices out.

12. Mistakes to avoid:
   - Using counters instead of a stack for multiple bracket types (`"([)]"` has balanced counts but invalid nesting!).
   - Returning `true` at the end of the loop without checking `stack.length === 0` (fails on `"((("`).
   - Popping from an empty stack without checking `stack.length === 0` first.
*/
