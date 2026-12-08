/*
===============================================================================
  FILE: 12-numbers-basics.js
  TOPICS: Modulo Operator, Loops, Integer Math, Digit Extraction
  QUESTIONS:
   23. FizzBuzz
   24. Sum of digits and reverse a number
===============================================================================
*/

// ============================================================================
// QUESTION 23: FizzBuzz (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Classic screening question to verify basic control flow, modulo (`%`),
   and condition ordering (`15` checked before `3` and `5`).

3. What problem it solves:
   Rule-priority branching, periodic event scheduling (every Nth tick),
   and clean extensible condition handling without duplicating checks.

4. Approach explained in simple English:
   - Loop `i` from `1` up to `n`.
   - For each number `i`, start with an empty string `out = ""`.
   - If `i % 3 === 0`, append `"Fizz"`.
   - If `i % 5 === 0`, append `"Buzz"`.
   - If `out` is still `""`, push `String(i)` (or `i`); otherwise push `out`.
   - Building `out` cleanly avoids repeating `i % 15 === 0` AND scales easily if more rules (like `7 -> "Jazz"`) are added!
*/

// 5. Brute-force / Standard if-else solution:
function fizzBuzzBrute(n) {
  // Validate input
  if (typeof n !== "number" || n < 1) return [];
  const result = [];
  for (let i = 1; i <= n; i++) {
    // Check divisibility by BOTH 3 and 5 first (order matters!)
    if (i % 3 === 0 && i % 5 === 0) {
      result.push("FizzBuzz");
    } else if (i % 3 === 0) {
      result.push("Fizz");
    } else if (i % 5 === 0) {
      result.push("Buzz");
    } else {
      result.push(i);
    }
  }
  return result;
}

// 6. Optimized / Extensible solution (Rule-table concatenation, already optimal O(n)):
// Note: Time O(n) is optimal because we must produce n outputs; this version avoids
// hardcoding combined conditions like `i % 15 === 0`.
function fizzBuzzOptimized(n) {
  // Validate input
  if (typeof n !== "number" || n < 1) return [];
  // Easy to extend with more [divisor, word] pairs without exponential if/else branches
  const rules = [
    [3, "Fizz"],
    [5, "Buzz"],
  ];
  const result = [];
  for (let i = 1; i <= n; i++) {
    let label = "";
    // Append each matching rule's word
    for (const [divisor, word] of rules) {
      if (i % divisor === 0) label += word;
    }
    // Fallback to the number itself if no rules matched
    result.push(label || i);
  }
  return result;
}

/*
7. Dry run (Optimized for n = 5):
   - i=1: 1%3!=0, 1%5!=0 -> label="" -> push 1
   - i=2: 2%3!=0, 2%5!=0 -> label="" -> push 2
   - i=3: 3%3==0 -> label="Fizz" -> push "Fizz"
   - i=4: 4%3!=0, 4%5!=0 -> label="" -> push 4
   - i=5: 5%5==0 -> label="Buzz" -> push "Buzz"
   (At i=15: 15%3==0 -> "Fizz", 15%5==0 -> "FizzBuzz")
   Result: [1, 2, "Fizz", 4, "Buzz"]

8. Time and space complexity:
   - Brute-force: Time O(n) for looping 1..n; Space O(n) for the output array (O(1) auxiliary if printing directly).
   - Optimized:   Time O(n) (rules list has constant size); Space O(n) for the output array.

9. Edge cases:
   - `n = 0` or negative `n = -5` -> `[]`.
   - `n = 1` -> `[1]`.
   - `n = 15` -> 15th element is `"FizzBuzz"`, not `"Fizz"`.
   - Non-number input `"15"` -> `[]`.
*/

// 10. Test calls:
console.log("--- Q23: FizzBuzz ---");
console.log(fizzBuzzOptimized(15));
// Expected: [1, 2, "Fizz", 4, "Buzz", "Fizz", 7, 8, "Fizz", "Buzz", 11, "Fizz", 13, 14, "FizzBuzz"]
console.log(fizzBuzzOptimized(0));  // Expected: []
console.log(fizzBuzzBrute(5));      // Expected: [1, 2, "Fizz", 4, "Buzz"]

/*
11. Common follow-up questions:
   - Q: What if the interviewer adds `7 -> "Bazz"` and `11 -> "Jazz"`?
     A: With the `rules` array, you just add `[7, "Bazz"]` and `[11, "Jazz"]`—no `2^4 = 16` nested `if/else` cases needed!
   - Q: How can you do FizzBuzz WITHOUT using the modulo `%` operator?
     A: Keep two counters `c3` and `c5` starting at `0`, increment them each iteration, and reset to `0` whenever `c3 === 3` or `c5 === 5`.
   - Q: Should you return strings like `"1"` or numbers `1`?
     A: Clarify with the interviewer (LeetCode 412 expects strings `["1", "2", "Fizz"]`, while console FizzBuzz prints mixed or string values).

12. Mistakes to avoid:
   - Checking `i % 3 === 0` BEFORE `i % 15 === 0` in an `if / else if` chain, so `15` prints `"Fizz"` instead of `"FizzBuzz"`.
   - Off-by-one loop starting at `0` (`0 % 3 === 0` prints `"FizzBuzz"` for 0) or stopping at `n - 1` (`< n` instead of `<= n`).
*/


// ============================================================================
// QUESTION 24: Sum of digits and reverse a number (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests pure math digit extraction (`num % 10` and `Math.trunc(num / 10)`)
   without converting numbers to strings, plus negative-number and trailing-zero handling.

3. What problem it solves:
   Checksum / Luhn credit card digit calculations, palindrome number validation,
   and reversing integer representations safely.

4. Approach explained in simple English:
   - Both operations peel off the last digit using `digit = num % 10`, then remove
     the last digit using `num = Math.trunc(num / 10)`.
   - For **Sum of Digits**:
     Work with `Math.abs(num)`. Add `digit` to `sum` until `num === 0`.
   - For **Reverse a Number**:
     Remember the original sign (`Math.sign(num)`), work with `Math.abs(num)`.
     In each step, build `reversed = reversed * 10 + digit`.
     Finally multiply by `sign`!
*/

// 5. Brute-force solution (String conversion):
function digitsAndReverseBrute(num) {
  // Validate input is a finite integer
  if (typeof num !== "number" || !Number.isInteger(num)) {
    return { sumOfDigits: null, reversed: null };
  }
  const sign = Math.sign(num);
  // Convert absolute number to array of digit characters
  const digits = String(Math.abs(num)).split("");
  // Sum digits by converting each char back to Number
  const sumOfDigits = digits.reduce((acc, ch) => acc + Number(ch), 0);
  // Reverse string digits and parse back to number with original sign
  const reversed = sign * Number(digits.reverse().join(""));
  return { sumOfDigits, reversed };
}

// 6. Optimized solution (Pure math, O(1) space without string allocation):
function digitsAndReverseOptimized(num) {
  // Validate finite integer
  if (typeof num !== "number" || !Number.isInteger(num)) {
    return { sumOfDigits: null, reversed: null };
  }
  const sign = num < 0 ? -1 : 1;
  let remaining = Math.abs(num);
  let sumOfDigits = 0;
  let reversed = 0;
  // Peel digits right-to-left until none remain
  while (remaining > 0) {
    // Extract the rightmost digit (e.g., 123 % 10 -> 3)
    const digit = remaining % 10;
    // Add to digit sum
    sumOfDigits += digit;
    // Shift reversed left by one decimal place and append digit
    reversed = reversed * 10 + digit;
    // Drop the rightmost digit
    remaining = Math.trunc(remaining / 10);
  }
  // Restore original negative sign (avoid -0 when input is 0)
  return {
    sumOfDigits,
    reversed: reversed === 0 ? 0 : sign * reversed,
  };
}

/*
7. Dry run (Optimized on num = -1205):
   Start: sign = -1, remaining = 1205, sumOfDigits = 0, reversed = 0
   - Step 1: digit = 5, sum = 5, reversed = 0*10 + 5 = 5,     remaining = 120
   - Step 2: digit = 0, sum = 5, reversed = 5*10 + 0 = 50,    remaining = 12
   - Step 3: digit = 2, sum = 7, reversed = 50*10 + 2 = 502,  remaining = 1
   - Step 4: digit = 1, sum = 8, reversed = 502*10 + 1 = 5021, remaining = 0
   Apply sign: reversed = -5021
   Result: { sumOfDigits: 8, reversed: -5021 }

8. Time and space complexity (where d = number of digits = floor(log10(n)) + 1):
   - Brute-force: Time O(d) to convert, split, reduce, and reverse; Space O(d) for string/array digits.
   - Optimized:   Time O(d) (one loop iteration per digit); Space O(1) using only numeric variables.

9. Edge cases:
   - `0` -> `{ sumOfDigits: 0, reversed: 0 }`.
   - Trailing zeros `1200` -> `{ sumOfDigits: 3, reversed: 21 }`.
   - Negative number `-456` -> `{ sumOfDigits: 15, reversed: -654 }`.
   - Single digit `7` -> `{ sumOfDigits: 7, reversed: 7 }`.
   - Float or NaN `12.5` or `NaN` -> `{ sumOfDigits: null, reversed: null }`.
*/

// 10. Test calls:
console.log("\n--- Q24: Sum of Digits & Reverse Number ---");
console.log(digitsAndReverseOptimized(12345));  // Expected: { sumOfDigits: 15, reversed: 54321 }
console.log(digitsAndReverseOptimized(-1205));  // Expected: { sumOfDigits: 8, reversed: -5021 }
console.log(digitsAndReverseOptimized(1200));   // Expected: { sumOfDigits: 3, reversed: 21 }
console.log(digitsAndReverseOptimized(0));      // Expected: { sumOfDigits: 0, reversed: 0 }
console.log(digitsAndReverseBrute(-456));       // Expected: { sumOfDigits: 15, reversed: -654 }

/*
11. Common follow-up questions:
   - Q: What if reversing a 32-bit signed integer overflows `[-2^31, 2^31 - 1]` (LeetCode 7)?
     A: Check whether `reversed < -(2 ** 31) || reversed > 2 ** 31 - 1` and return `0` if it overflows.
   - Q: How do you find the "digital root" (keep summing digits until only 1 digit remains, e.g. `38 -> 11 -> 2`)?
     A: Loop `while (n >= 10)` or use the O(1) modulo-9 formula: `n === 0 ? 0 : 1 + ((n - 1) % 9)`.
   - Q: Why use `Math.trunc` instead of `Math.floor`?
     A: For negative numbers, `Math.floor(-12 / 10)` is `-2`, whereas `Math.trunc(-12 / 10)` is `-1` (though we used `Math.abs` first, `Math.trunc` is safer habit).

12. Mistakes to avoid:
   - Forgetting `Math.abs(num)` on negatives (`-12 % 10 === -2` in JS, producing negative digit sums!).
   - Producing `-0` when reversing `0` (`-1 * 0 === -0` in JS).
   - Dividing by 10 without truncating (`123 / 10 === 12.3`), causing an infinite decimal loop!
*/
