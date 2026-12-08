/*
===============================================================================
  FILE: 10-strings-transform.js
  TOPICS: String Parsing, Whitespace Handling, Word-Level Transformation
  QUESTIONS:
   19. Reverse the words in a sentence
   20. Capitalize the first letter of each word
===============================================================================
*/

// ============================================================================
// QUESTION 19: Reverse the words in a sentence (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests handling extra whitespace (leading, trailing, multiple spaces between words)
   and understanding split/filter vs manual scanning.

3. What problem it solves:
   Formatting display names ("Last First" <-> "First Last"), natural language
   preprocessing, and sentence manipulation utilities.

4. Approach explained in simple English:
   - Trim leading and trailing spaces (`str.trim()`).
   - Split by one or more whitespace characters using regex `/\s+/` so multiple spaces
     don't create empty string elements.
   - Reverse the array of words using two pointers (or `.reverse()`).
   - Join the words back together with a single space `" "`.
   - (We can also solve it manually in one pass from right to left without regex!)
*/

// 5. Brute-force / Built-in solution:
function reverseWordsBuiltIn(sentence) {
  // Validate input
  if (typeof sentence !== "string") return "";
  // Trim outer whitespace; handle empty/whitespace-only string
  const trimmed = sentence.trim();
  if (trimmed.length === 0) return "";
  // Split on 1+ whitespace chars, reverse word order, and join with a single space
  return trimmed.split(/\s+/).reverse().join(" ");
}

// 6. Optimized solution (Manual right-to-left scan without regex/split overhead):
function reverseWordsOptimized(sentence) {
  // Validate input
  if (typeof sentence !== "string") return "";
  const words = [];
  let i = sentence.length - 1;
  // Scan backward from the end of the string
  while (i >= 0) {
    // Skip any spaces
    while (i >= 0 && sentence[i] === " ") i--;
    // Stop if we reached the start
    if (i < 0) break;
    // Mark the end index of the current word
    const wordEnd = i;
    // Walk left until we hit a space or start of string
    while (i >= 0 && sentence[i] !== " ") i--;
    // Slice out the word [i + 1 .. wordEnd] and push to result
    words.push(sentence.slice(i + 1, wordEnd + 1));
  }
  // Join extracted words with a single space
  return words.join(" ");
}

/*
7. Dry run (Optimized on "  hello   world  "):
   - Start at i = 16: skip trailing spaces -> i = 14 ('d')
   - wordEnd = 14; walk left past "world" -> i = 9 (' ')
   - Push slice(10, 15) = "world"
   - Skip spaces -> i = 6 ('o')
   - wordEnd = 6; walk left past "hello" -> i = 1 (' ')
   - Push slice(2, 7) = "hello"
   - Skip leading spaces -> i = -1 -> stop
   - Join ["world", "hello"] -> "world hello"

8. Time and space complexity:
   - Built-in (`split(/\s+/)`): Time O(n) to scan, split, reverse, and join; Space O(n) for word arrays.
   - Optimized (manual scan):  Time O(n) single backward pass; Space O(n) for the output words (required because JS strings are immutable).

9. Edge cases:
   - Empty string `""` or spaces only `"    "` -> `""`.
   - Single word `"hello"` -> `"hello"`.
   - Extra spaces `"  the   sky  is blue "` -> `"blue is sky the"`.
   - Non-string input `null` -> `""`.
*/

// 10. Test calls:
console.log("--- Q19: Reverse Words in a Sentence ---");
console.log(reverseWordsOptimized("the sky is blue"));        // Expected: "blue is sky the"
console.log(reverseWordsOptimized("  hello   world  "));      // Expected: "world hello"
console.log(reverseWordsOptimized("   "));                    // Expected: ""
console.log(reverseWordsOptimized("single"));                 // Expected: "single"
console.log(reverseWordsBuiltIn("  keep   learning JS "));    // Expected: "JS learning keep"

/*
11. Common follow-up questions:
   - Q: What if you must reverse the characters INSIDE each word while keeping word order (`"hello world"` -> `"olleh dlrow"`)?
     A: Split by spaces, reverse each word individually, and join with spaces.
   - Q: In languages with mutable strings/char arrays (C/Java), how can this be done in O(1) extra space?
     A: Reverse the entire char array first, then reverse each word's range individually!
   - Q: What if tabs `\t` or newlines `\n` are also whitespace?
     A: Check `/\s/.test(sentence[i])` instead of `=== " "`, or use the regex `split(/\s+/)` version.

12. Mistakes to avoid:
   - Using `sentence.split(" ")` instead of `sentence.split(/\s+/)` or trimming, which leaves empty `""` entries and extra spaces in the output.
   - Confusing "reverse words in a sentence" with "reverse every character in the string".
   - Returning `undefined` or `[" "]` for whitespace-only strings.
*/


// ============================================================================
// QUESTION 20: Capitalize the first letter of each word (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests clean string transformation, handling multiple spaces without collapsing them
   (or intentionally normalizing them), and boundary detection.

3. What problem it solves:
   Title-casing user names, article headings, address formatting, and UI display labels.

4. Approach explained in simple English:
   - Approach A (Split & Map): split by spaces, uppercase `word[0]` + lowercase/keep `word.slice(1)`, and join back.
   - Approach B (Single-pass flag): keep a boolean `atWordStart = true`.
     Walk through each character:
     if it is whitespace, set `atWordStart = true` and append as-is.
     else if `atWordStart` is true, append `ch.toUpperCase()` and set `atWordStart = false`.
     else append `ch.toLowerCase()` (or `ch` if preserving internal caps).
   - Approach B preserves exact spacing and doesn't allocate an intermediate word array!
*/

// 5. Brute-force / Split-Map solution:
function capitalizeWordsBrute(str) {
  // Validate input
  if (typeof str !== "string" || str.length === 0) return "";
  // Split on single spaces so existing spacing layout is preserved
  return str
    .split(" ")
    .map((word) => {
      // Guard against empty strings caused by consecutive spaces
      if (word.length === 0) return "";
      return word[0].toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(" ");
}

// 6. Optimized solution (Single-pass state machine, preserves exact whitespace):
function capitalizeWordsOptimized(str) {
  // Validate input
  if (typeof str !== "string" || str.length === 0) return "";
  const result = [];
  // True at start of string or right after a whitespace character
  let atWordStart = true;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (/\s/.test(ch)) {
      // Whitespace resets word boundary
      result.push(ch);
      atWordStart = true;
    } else if (atWordStart) {
      // Capitalize first character of the word
      result.push(ch.toUpperCase());
      atWordStart = false;
    } else {
      // Lowercase remaining characters in the word for clean title casing
      result.push(ch.toLowerCase());
    }
  }
  return result.join("");
}

/*
7. Dry run (Optimized on "  jAVA  script "):
   - i=0 (' '): whitespace -> push ' ', atWordStart = true
   - i=1 (' '): whitespace -> push ' ', atWordStart = true
   - i=2 ('j'): atWordStart=true -> push 'J', atWordStart = false
   - i=3 ('A'): atWordStart=false -> push 'a'
   - i=4 ('V'): push 'v'
   - i=5 ('A'): push 'a'
   - i=6 (' '): whitespace -> push ' ', atWordStart = true
   - i=7 (' '): whitespace -> push ' ', atWordStart = true
   - i=8 ('s'): atWordStart=true -> push 'S', atWordStart = false
   - ... -> "  Java  Script "

8. Time and space complexity:
   - Brute-force: Time O(n) to split, map, and join; Space O(n) for split array and joined string.
   - Optimized:   Time O(n) single pass; Space O(n) for the output character array/string.

9. Edge cases:
   - Empty string `""` -> `""`.
   - Multiple spaces `"a   b"` -> `"A   B"` (spacing preserved).
   - Mixed uppercase `"hELLO wORLD"` -> `"Hello World"`.
   - Punctuation / digits `"1st place"` -> `"1st Place"` (`"1".toUpperCase()` is `"1"`, `"st"` stays lowercase).
   - Non-string input `undefined` -> `""`.
*/

// 10. Test calls:
console.log("\n--- Q20: Capitalize First Letter of Each Word ---");
console.log(capitalizeWordsOptimized("hello world"));         // Expected: "Hello World"
console.log(capitalizeWordsOptimized("hELLO   jAVASCRIPT"));  // Expected: "Hello   Javascript"
console.log(capitalizeWordsOptimized("1st place winner"));    // Expected: "1st Place Winner"
console.log(capitalizeWordsOptimized(""));                    // Expected: ""
console.log(capitalizeWordsBrute("welcome to interviews"));   // Expected: "Welcome To Interviews"

/*
11. Common follow-up questions:
   - Q: What if acronyms like `"JS"` or `"API"` should stay uppercase (`"learn JS"` -> `"Learn JS"`)?
     A: Remove `.toLowerCase()` from the `else` branch so existing interior uppercase letters are preserved.
   - Q: What if hyphenated words like `"well-known"` should capitalize both parts?
     A: Treat `"-"` as a word separator alongside whitespace (`/\s|-/.test(ch)`).
   - Q: Why check `if (word.length === 0)` in the split-based version?
     A: On `"a  b"`, `split(" ")` produces `["a", "", "b"]`, and `""[0].toUpperCase()` would throw `TypeError: Cannot read properties of undefined`!

12. Mistakes to avoid:
   - Calling `word[0].toUpperCase()` without checking `word.length > 0`, crashing on double spaces!
   - Using `str.replace(/\b\w/g, c => c.toUpperCase())` blindly without noticing `\b` breaks on apostrophes (`"don't"` -> `"Don'T"`!).
   - Forgetting to ask whether remaining letters in a word should be lowercased or left untouched.
*/
