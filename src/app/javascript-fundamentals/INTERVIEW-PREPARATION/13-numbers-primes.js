/*
===============================================================================
  FILE: 13-numbers-primes.js
  TOPICS: Number Theory, Square-Root Bound, Sieve of Eratosthenes
  QUESTIONS:
   25. Check if a number is prime
   26. Print all primes up to n (Sieve of Eratosthenes)
===============================================================================
*/

// ============================================================================
// QUESTION 25: Check if a number is prime (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests mathematical optimization: reducing O(n) trial division down to O(sqrt(n))
   and skipping even divisors / multiples of 3.

3. What problem it solves:
   Hash table prime sizing, cryptography primitives, and generating prime factors
   efficiently.

4. Approach explained in simple English:
   - Numbers `<= 1` (like `0`, `1`, negatives) are NOT prime.
   - `2` and `3` ARE prime.
   - Any even number (`n % 2 === 0`) or multiple of 3 (`n % 3 === 0`) is NOT prime.
   - Why only check up to `sqrt(n)`? Because if `n = a * b`, at least one of `a` or `b`
     must be `<= sqrt(n)`. If we found no divisor up to `sqrt(n)`, none exists!
   - All primes > 3 take the form `6k - 1` or `6k + 1`, so we step `i` by `6` starting at `5`
     and test `i` and `i + 2`.
*/

// 5. Brute-force solution (check all divisors from 2 to n - 1):
function isPrimeBrute(n) {
  // Primes must be integers greater than 1
  if (typeof n !== "number" || !Number.isInteger(n) || n <= 1) return false;
  // Test every integer strictly between 1 and n
  for (let i = 2; i < n; i++) {
    if (n % i === 0) return false;
  }
  return true;
}

// 6. Optimized solution (6k +- 1 up to sqrt(n)):
function isPrimeOptimized(n) {
  // Only integers >= 2 can be prime
  if (typeof n !== "number" || !Number.isInteger(n) || n <= 1) return false;
  // 2 and 3 are the first two primes
  if (n <= 3) return true;
  // Eliminate multiples of 2 and 3 immediately
  if (n % 2 === 0 || n % 3 === 0) return false;
  // Test factors of form 6k - 1 (i) and 6k + 1 (i + 2) up to sqrt(n)
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) {
      return false;
    }
  }
  return true;
}

/*
7. Dry run (Optimized on n = 37):
   - 37 > 3, 37 % 2 !== 0, 37 % 3 !== 0
   - Loop i = 5: 5 * 5 = 25 <= 37 -> 37 % 5 !== 0, 37 % 7 !== 0
   - Loop i = 11: 11 * 11 = 121 > 37 -> loop ends!
   Result: true

   Dry run on n = 49:
   - 49 > 3, not divisible by 2 or 3
   - Loop i = 5: 25 <= 49 -> 49 % 5 !== 0, BUT 49 % 7 === 0 -> returns false!

8. Time and space complexity:
   - Brute-force: Time O(n) testing every number up to n - 1; Space O(1).
   - Optimized:   Time O(sqrt(n)) testing only 1/3 of numbers up to sqrt(n); Space O(1).

9. Edge cases:
   - `n <= 1` (`-7`, `0`, `1`) -> `false` (1 is NOT prime!).
   - `n = 2` -> `true` (the only even prime).
   - Perfect square of a prime `4`, `9`, `25`, `49` -> `false` (needs `i * i <= n`, NOT `<`!).
   - Decimal `3.5` -> `false`.
*/

// 10. Test calls:
console.log("--- Q25: Check If Prime ---");
console.log(isPrimeOptimized(2));    // Expected: true
console.log(isPrimeOptimized(37));   // Expected: true
console.log(isPrimeOptimized(49));   // Expected: false
console.log(isPrimeOptimized(1));    // Expected: false
console.log(isPrimeOptimized(-5));   // Expected: false
console.log(isPrimeBrute(29));       // Expected: true

/*
11. Common follow-up questions:
   - Q: Why do we write `i * i <= n` instead of `i <= Math.sqrt(n)`?
     A: Avoids recomputing floating-point `Math.sqrt(n)` (or storing a float variable) and avoids floating-point precision issues for large integers.
   - Q: Why do all primes > 3 fit `6k - 1` or `6k + 1`?
     A: Any integer mod 6 is 0,1,2,3,4,5. Remainders 0,2,4 are divisible by 2; remainder 3 is divisible by 3. Only 1 and 5 (`6k+1` and `6k-1`) remain!
   - Q: What if we need to test millions of queries up to N?
     A: Precompute a Sieve of Eratosthenes once for O(1) per lookup.

12. Mistakes to avoid:
   - Returning `true` for `n = 1` (by definition, primes have exactly two distinct positive divisors; `1` only has one).
   - Using `i * i < n` instead of `<=`, which wrongly reports `4`, `9`, `25`, `49` as prime!
   - Returning `false` for `n = 2` by checking `n % 2 === 0` before checking `n === 2`.
*/


// ============================================================================
// QUESTION 26: Print all primes up to n (Sieve of Eratosthenes) (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests moving from checking each number independently (O(n sqrt(n))) to
   pre-marking composites via the classic Sieve of Eratosthenes in O(n log log n).

3. What problem it solves:
   Generating prime tables rapidly for cryptography, number-theory precomputation,
   and batch prime queries.

4. Approach explained in simple English:
   - Create a boolean array `isPrime` of size `n + 1`, initially filled with `true`.
   - Set `isPrime[0] = false` and `isPrime[1] = false`.
   - Loop `p` from `2` up to `sqrt(n)`:
     if `isPrime[p]` is still `true`, then `p` is prime!
     Mark all multiples of `p` starting from `p * p` (`p*p, p*p + p, p*p + 2p, ...`) as `false`
     (smaller multiples like `2*p`, `3*p` were already marked by `2` and `3`).
   - Collect all indices `i` from `2` to `n` where `isPrime[i]` is `true`.
*/

// 5. Brute-force solution (call isPrimeOptimized for every number 2..n):
function primesUpToBrute(n) {
  if (typeof n !== "number" || n < 2) return [];
  const primes = [];
  for (let num = 2; num <= Math.floor(n); num++) {
    if (isPrimeOptimized(num)) {
      primes.push(num);
    }
  }
  return primes;
}

// 6. Optimized solution (Sieve of Eratosthenes):
function primesUpToSieve(n) {
  // Validate input; no primes exist below 2
  if (typeof n !== "number" || n < 2) return [];
  const limit = Math.floor(n);
  // Uint8Array uses 1 byte per entry (memory-efficient boolean table)
  const isPrime = new Uint8Array(limit + 1).fill(1);
  // 0 and 1 are not prime
  isPrime[0] = 0;
  isPrime[1] = 0;
  // Only need to sieve with primes up to sqrt(limit)
  for (let p = 2; p * p <= limit; p++) {
    // If p is still marked prime, cross out all multiples starting at p * p
    if (isPrime[p] === 1) {
      for (let multiple = p * p; multiple <= limit; multiple += p) {
        isPrime[multiple] = 0;
      }
    }
  }
  // Gather all indices that remained marked as prime
  const primes = [];
  for (let i = 2; i <= limit; i++) {
    if (isPrime[i] === 1) {
      primes.push(i);
    }
  }
  return primes;
}

/*
7. Dry run (Sieve for n = 10):
   Start: isPrime = [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1] (indices 0..10)
   - p = 2 (2*2 = 4 <= 10), isPrime[2]===1:
     mark 4, 6, 8, 10 as 0
   - p = 3 (3*3 = 9 <= 10), isPrime[3]===1:
     mark 9 as 0
   - p = 4 (4*4 = 16 > 10): loop ends!
   Remaining 1s at indices: [2, 3, 5, 7]

8. Time and space complexity:
   - Brute-force: Time O(n * sqrt(n)) running trial division for each number; Space O(pi(n)) for output list.
   - Optimized:   Time O(n log log n) because harmonic prime sum (1/2 + 1/3 + 1/5 + ...) grows as log(log(n)); Space O(n) for the sieve array.

9. Edge cases:
   - `n < 2` (`0`, `1`, `-10`) -> `[]`.
   - `n = 2` -> `[2]` (inclusive of `n`!).
   - Non-integer `n = 10.8` -> treated as `10` -> `[2, 3, 5, 7]`.
*/

// 10. Test calls:
console.log("\n--- Q26: Primes Up To n (Sieve of Eratosthenes) ---");
console.log(primesUpToSieve(30));  // Expected: [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
console.log(primesUpToSieve(2));   // Expected: [2]
console.log(primesUpToSieve(1));   // Expected: []
console.log(primesUpToBrute(20));  // Expected: [2, 3, 5, 7, 11, 13, 17, 19]

/*
11. Common follow-up questions:
   - Q: Why start the inner loop at `p * p` instead of `2 * p`?
     A: Every smaller multiple `k * p` (where `k < p`) already has a prime factor `<= k < p`, so it was already crossed out earlier!
   - Q: How can you reduce memory by half (or handle huge `n` like `10^9`)?
     A: Skip even numbers (store only odd numbers) to cut memory in half, or use a **Segmented Sieve** in blocks of size `sqrt(n)`.
   - Q: What is the difference between "primes up to n" (`<= n`) and "primes strictly less than n" (`< n`, like LeetCode 204)?
     A: Just size the sieve to `n` instead of `n + 1` and loop `i < n`.

12. Mistakes to avoid:
   - Starting the inner loop at `p + p` instead of `p * p` (still works, just slower) OR worse, starting at `p` and marking `p` itself as composite!
   - Forgetting `isPrime[0] = 0; isPrime[1] = 0;`.
   - Looping `p <= limit` in the outer loop instead of stopping at `p * p <= limit`.
*/
