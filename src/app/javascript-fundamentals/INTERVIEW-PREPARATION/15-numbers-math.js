/*
===============================================================================
  FILE: 15-numbers-math.js
  TOPICS: Euclidean Algorithm, Number Theory, Digit Manipulation
  QUESTIONS:
   29. GCD and LCM of two numbers
   30. Palindrome number and Armstrong number
===============================================================================
*/

// ============================================================================
// QUESTION 29: GCD and LCM of two numbers (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests knowledge of the Euclidean algorithm (one of the oldest and cleanest O(log min(a,b))
   algorithms) and the relationship `LCM(a, b) = |a * b| / GCD(a, b)`.

3. What problem it solves:
   Simplifying fractions (`4/6 -> 2/3`), finding sync intervals for recurring tasks,
   and computing grid aspect ratios.

4. Approach explained in simple English:
   - **GCD (Greatest Common Divisor)**:
     The largest positive integer that divides both `a` and `b` evenly.
     Euclidean insight: `gcd(a, b) === gcd(b, a % b)`, stopping when `b === 0` (answer is `a`).
   - **LCM (Least Common Multiple)**:
     The smallest positive integer divisible by both `a` and `b`.
     Formula: `lcm(a, b) = (|a| / gcd(a, b)) * |b|` (dividing first avoids overflow!).
*/

// 5. Brute-force solution:
function gcdLcmBrute(a, b) {
  if (!Number.isInteger(a) || !Number.isInteger(b)) return { gcd: null, lcm: null };
  const x = Math.abs(a);
  const y = Math.abs(b);
  if (x === 0 && y === 0) return { gcd: 0, lcm: 0 };
  if (x === 0 || y === 0) return { gcd: x || y, lcm: 0 };
  // Brute GCD: test downwards from min(x, y) down to 1
  let gcd = 1;
  for (let d = Math.min(x, y); d >= 1; d--) {
    if (x % d === 0 && y % d === 0) {
      gcd = d;
      break;
    }
  }
  // Brute LCM: step upwards by max(x, y) until divisible by min(x, y)
  const step = Math.max(x, y);
  const small = Math.min(x, y);
  let lcm = step;
  while (lcm % small !== 0) {
    lcm += step;
  }
  return { gcd, lcm };
}

// 6. Optimized solution (Euclidean Algorithm):
function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  // Repeatedly replace (x, y) with (y, x % y) until remainder y is 0
  while (y !== 0) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x;
}

function gcdLcmOptimized(a, b) {
  if (!Number.isInteger(a) || !Number.isInteger(b)) return { gcd: null, lcm: null };
  const g = gcd(a, b);
  // If either number is 0, LCM is 0 (and avoid 0 / 0 when both are 0)
  const l = g === 0 || a === 0 || b === 0 ? 0 : (Math.abs(a) / g) * Math.abs(b);
  return { gcd: g, lcm: l };
}

/*
7. Dry run (Euclidean on a = 48, b = 18):
   - Start: x = 48, y = 18
   - Step 1: 48 % 18 = 12 -> x = 18, y = 12
   - Step 2: 18 % 12 = 6  -> x = 12, y = 6
   - Step 3: 12 % 6  = 0  -> x = 6,  y = 0 -> stop!
   GCD = 6
   LCM = (48 / 6) * 18 = 8 * 18 = 144

8. Time and space complexity:
   - Brute-force: Time O(min(a, b)) for GCD and O(lcm / max(a, b)) for LCM; Space O(1).
   - Optimized:   Time O(log(min(a, b))) because remainders shrink exponentially; Space O(1) iterative (O(log min(a,b)) if recursive).

9. Edge cases:
   - One number is 0: `(0, 12)` -> `{ gcd: 12, lcm: 0 }`.
   - Both numbers 0: `(0, 0)` -> `{ gcd: 0, lcm: 0 }` (must guard against division by zero!).
   - Negative numbers: `(-12, 18)` -> `{ gcd: 6, lcm: 36 }`.
   - Coprime numbers: `(7, 13)` -> `{ gcd: 1, lcm: 91 }`.
*/

// 10. Test calls:
console.log("--- Q29: GCD and LCM ---");
console.log(gcdLcmOptimized(48, 18));   // Expected: { gcd: 6, lcm: 144 }
console.log(gcdLcmOptimized(7, 13));    // Expected: { gcd: 1, lcm: 91 }
console.log(gcdLcmOptimized(-12, 18));  // Expected: { gcd: 6, lcm: 36 }
console.log(gcdLcmOptimized(0, 12));    // Expected: { gcd: 12, lcm: 0 }
console.log(gcdLcmOptimized(0, 0));     // Expected: { gcd: 0, lcm: 0 }
console.log(gcdLcmBrute(12, 15));       // Expected: { gcd: 3, lcm: 60 }

/*
11. Common follow-up questions:
   - Q: How do you find GCD or LCM of an entire array of numbers?
     A: Reduce pairwise: `arr.reduce((acc, n) => gcd(acc, n))` and `arr.reduce((acc, n) => lcm(acc, n))`.
   - Q: Why compute `(a / g) * b` instead of `(a * b) / g`?
     A: Dividing by `g` first keeps the intermediate product smaller so it is less likely to exceed safe integer limits.
   - Q: Can `gcd` be written recursively in one line?
     A: Yes: `const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));`.

12. Mistakes to avoid:
   - Dividing `(a * b) / gcd(0, 0)` -> `0 / 0 = NaN`!
   - Forgetting `Math.abs()` when negative numbers are passed (`gcd(-12, 18)` returning `-6`).
   - Computing LCM with `a * b` directly without dividing by GCD (returns `a * b` instead of *least* common multiple).
*/


// ============================================================================
// QUESTION 30: Palindrome number and Armstrong number (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests classic digit-by-digit math operations (`% 10`, `Math.trunc(n / 10)`, `Math.pow`)
   without converting integers into strings.

3. What problem it solves:
   Checking symmetric numeric IDs (Palindrome) and verifying self-descriptive
   narcissistic numbers (Armstrong numbers: e.g., `153 = 1^3 + 5^3 + 3^3`).

4. Approach explained in simple English:
   - **Palindrome Number** (without string conversion):
     Negative numbers are NOT palindromes (`-121` reversed is `121-`).
     Numbers ending in `0` (except `0` itself) are NOT palindromes (`10` cannot start with `0`).
     Optimized trick: reverse ONLY HALF of the digits! Stop when `remaining <= reversedHalf`.
     Check `remaining === reversedHalf` (even digit count) or `remaining === Math.trunc(reversedHalf / 10)` (odd digit count).
   - **Armstrong Number** (Narcissistic Number):
     A non-negative integer where the sum of each digit raised to the power of `totalDigits` equals the number itself.
     Count `k` digits first, then sum `digit ** k` for every digit, and check `sum === original`.
*/

// 5. Brute-force solutions (String conversion):
function isPalindromeNumberBrute(num) {
  if (typeof num !== "number" || !Number.isInteger(num) || num < 0) return false;
  const s = String(num);
  return s === s.split("").reverse().join("");
}

function isArmstrongNumberBrute(num) {
  if (typeof num !== "number" || !Number.isInteger(num) || num < 0) return false;
  const s = String(num);
  const power = s.length;
  let sum = 0;
  for (const ch of s) {
    sum += Number(ch) ** power;
  }
  return sum === num;
}

// 6. Optimized solutions (Pure math, O(1) space):
function isPalindromeNumberOptimized(num) {
  // Negatives and non-integers are not palindromes; multiples of 10 (except 0) aren't either
  if (typeof num !== "number" || !Number.isInteger(num) || num < 0) return false;
  if (num !== 0 && num % 10 === 0) return false;
  let remaining = num;
  let reversedHalf = 0;
  // Reverse only until reversedHalf catches up to or passes remaining
  while (remaining > reversedHalf) {
    reversedHalf = reversedHalf * 10 + (remaining % 10);
    remaining = Math.trunc(remaining / 10);
  }
  // Even digits: remaining === reversedHalf (e.g. 1221 -> 12 === 12)
  // Odd digits: drop middle digit via Math.trunc(reversedHalf / 10) (e.g. 12321 -> 12 === trunc(123/10))
  return remaining === reversedHalf || remaining === Math.trunc(reversedHalf / 10);
}

function isArmstrongNumberOptimized(num) {
  // Armstrong numbers are defined for non-negative integers
  if (typeof num !== "number" || !Number.isInteger(num) || num < 0) return false;
  if (num === 0) return true;
  // Step 1: Count number of digits without converting to string
  let digitsCount = 0;
  let temp = num;
  while (temp > 0) {
    digitsCount++;
    temp = Math.trunc(temp / 10);
  }
  // Step 2: Sum each digit raised to `digitsCount`
  let sum = 0;
  temp = num;
  while (temp > 0) {
    const digit = temp % 10;
    sum += digit ** digitsCount;
    temp = Math.trunc(temp / 10);
  }
  return sum === num;
}

/*
7. Dry run:
   - Palindrome (12321):
     Start: remaining = 12321, reversedHalf = 0
     1) reversedHalf = 1,   remaining = 1232
     2) reversedHalf = 12,  remaining = 123
     3) reversedHalf = 123, remaining = 12  (12 > 123 is false -> stop!)
     Check: 12 === Math.trunc(123 / 10) -> 12 === 12 -> true!
   - Armstrong (153):
     digitsCount = 3
     digits: 3^3 + 5^3 + 1^3 = 27 + 125 + 1 = 153 === 153 -> true!

8. Time and space complexity (where d = number of digits):
   - Brute-force (both): Time O(d) to convert to string and iterate; Space O(d) for string/array.
   - Optimized (Palindrome): Time O(d/2) = O(d) reversing half the digits; Space O(1).
   - Optimized (Armstrong):  Time O(d) across two digit loops; Space O(1).

9. Edge cases:
   - `0` -> Palindrome `true`, Armstrong `true` (`0^1 = 0`).
   - Single-digit positives `1..9` -> both `true` (`9^1 = 9`).
   - Negative `-121` -> Palindrome `false`, Armstrong `false`.
   - Trailing zero `10`, `100` -> Palindrome `false` (caught by `num % 10 === 0`).
   - 4-digit Armstrong `9474` (`9^4 + 4^4 + 7^4 + 4^4 = 6561 + 256 + 2401 + 256 = 9474`) -> `true`!
*/

// 10. Test calls:
console.log("\n--- Q30: Palindrome Number & Armstrong Number ---");
console.log("Palindrome 12321:", isPalindromeNumberOptimized(12321)); // Expected: true
console.log("Palindrome 1221:", isPalindromeNumberOptimized(1221));   // Expected: true
console.log("Palindrome -121:", isPalindromeNumberOptimized(-121));   // Expected: false
console.log("Palindrome 10:", isPalindromeNumberOptimized(10));       // Expected: false
console.log("Armstrong 153:", isArmstrongNumberOptimized(153));       // Expected: true
console.log("Armstrong 9474:", isArmstrongNumberOptimized(9474));     // Expected: true
console.log("Armstrong 123:", isArmstrongNumberOptimized(123));       // Expected: false
console.log("Brute Palindrome 121:", isPalindromeNumberBrute(121));   // Expected: true
console.log("Brute Armstrong 370:", isArmstrongNumberBrute(370));     // Expected: true

/*
11. Common follow-up questions:
   - Q: Why reverse only half of the number for Palindrome check instead of the full number?
     A: Reversing the full number can overflow 32-bit integers in typed languages, and half-reversal is twice as fast!
   - Q: What happens if someone checks `temp === sum` for Armstrong using `num` directly in the loop (`num = Math.trunc(num / 10)`)?
     A: Mutating `num` turns it into `0`, so `sum === num` compares against `0` and fails! Always use a `temp` copy.
   - Q: What are all 3-digit Armstrong numbers?
     A: `153`, `370`, `371`, and `407`.

12. Mistakes to avoid:
   - Hardcoding exponent `3` for Armstrong numbers (`digit ** 3`), which fails for 1-digit (`7`), 4-digit (`1634`, `9474`), and 5-digit (`54748`) Armstrong numbers!
   - Forgetting the `num !== 0 && num % 10 === 0` guard in the half-reversal palindrome check (`10` would become `remaining=0, reversedHalf=1` -> `trunc(1/10)=0` -> false positive!).
   - Mutating the input `num` inside the `while` loop and losing the original value to compare against.
*/
