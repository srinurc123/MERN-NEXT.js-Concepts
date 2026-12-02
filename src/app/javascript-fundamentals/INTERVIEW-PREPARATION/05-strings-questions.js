// ============================================================
// INTERVIEW PREPARATION: 05 - Strings
// ============================================================

/*
Q1. Are JavaScript strings mutable or immutable? What happens when you do `str[0] = "X"`?
- Difficulty: Easy
- What interviewer expects: String immutability + methods returning new strings.
- Approach: Explain strings cannot be changed in place -> show reassignment creates a new string.
- Common Mistake: Expecting `str.toUpperCase()` or `str[0] = "A"` to modify `str` without saving the return value.
- Speakable Answer: "Strings in JavaScript are immutable primitives. Doing `str[0] = 'X'` fails silently (or throws TypeError in strict mode), and methods like `.trim()`, `.replace()`, or `.toUpperCase()` always return a brand-new string without changing the original."
*/
let word = "hello";
try {
  (() => {
    "use strict";
    word[0] = "H"; // throws TypeError only when executed inside strict scope
  })();
} catch (e) {
  console.log("Q1 strict mutation:", e.name);
}
console.log("Q1 still:", word, "| New:", "H" + word.slice(1));

/*
Q2. What is the difference between `slice` and `substring` on strings?
- Difficulty: Easy / Medium
- What interviewer expects: Negative index handling and argument swapping.
- Common Mistake: Passing negative index to `substring(-3)` expecting the last 3 chars (`substring` treats negatives as `0`!).
- Speakable Answer: "Both extract part of a string, but `slice(start, end)` accepts negative indices to count from the end (like `str.slice(-3)`), whereas `substring` treats negative numbers as `0` and automatically swaps arguments if `start > end`. In practice, `slice` is much more predictable."
*/
console.log("Q2 -> slice(-6):", "JavaScript".slice(-6), "| substring(4, 0):", "JavaScript".substring(4, 0));

/*
Q3. What is the difference between `replace()` and `replaceAll()`?
- Difficulty: Easy
- What interviewer expects: First match vs all matches.
- Common Mistake: Writing `str.replace(" ", "-")` expecting all spaces to be replaced (it only replaces the FIRST space!).
- Speakable Answer: "`replace('a', 'b')` replaces only the FIRST occurrence when given a string (unless you pass a `/g` global regex). `replaceAll('a', 'b')` (ES2021) replaces every occurrence cleanly without needing regex."
*/

/*
Q4. How do `split()` and `join()` work together?
- Difficulty: Easy
- What interviewer expects: Converting string -> array -> transforming -> string.
- Speakable Answer: "`str.split(separator)` breaks a string into an array of substrings, and `arr.join(separator)` combines an array back into a string. Together they are the standard pattern for reversing words, parsing CSV, or turning titles into URL slugs."
*/
console.log("Q4 slugify:", "Learn Modern JS".toLowerCase().split(" ").join("-"));
