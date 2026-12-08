/*
===============================================================================
  FILE: 14-numbers-sequences.js
  TOPICS: Iteration, Recursion, Memoization (Top-Down DP), Space-Optimized DP
  QUESTIONS:
   27. Fibonacci series (loop, recursion, memoized)
   28. Factorial (loop and recursion)
===============================================================================
*/

// ============================================================================
// QUESTION 27: Fibonacci series (loop, recursion, memoized) (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   The textbook demonstration of why naive recursion explodes exponentially O(2^n)
   due to overlapping subproblems, and how memoization or iteration drops it to O(n).

3. What problem it solves:
   Dynamic programming fundamentals, climbing-stairs / tiling problems,
   and teaching recursion + memoization patterns.

4. Approach explained in simple English:
   - Fibonacci rule: `F(0) = 0`, `F(1) = 1`, and `F(n) = F(n - 1) + F(n - 2)` for `n >= 2`.
   - **Naive Recursion**: directly calls `fib(n - 1) + fib(n - 2)`—simple, but repeats the same work millions of times.
   - **Memoized Recursion**: stores already computed results in a `Map` (`memo`) so each `F(k)` is calculated only once.
   - **Iterative Loop**: starts with `prev = 0, curr = 1` and walks up to `n`, updating `[prev, curr] = [curr, prev + curr]` in O(1) space!
*/

// 5. Brute-force solution (Naive Recursion):
function fibRecursive(n) {
  if (typeof n !== "number" || n < 0 || !Number.isInteger(n)) return null;
  // Base cases: F(0) = 0, F(1) = 1
  if (n <= 1) return n;
  // Recomputes overlapping subtrees repeatedly
  return fibRecursive(n - 1) + fibRecursive(n - 2);
}

// 6a. Optimized solution 1 (Memoized Top-Down Recursion):
function fibMemoized(n, memo = new Map()) {
  if (typeof n !== "number" || n < 0 || !Number.isInteger(n)) return null;
  // Base cases
  if (n <= 1) return n;
  // Return cached value if already solved
  if (memo.has(n)) return memo.get(n);
  // Compute, store in cache, and return
  const value = fibMemoized(n - 1, memo) + fibMemoized(n - 2, memo);
  memo.set(n, value);
  return value;
}

// 6b. Optimized solution 2 (Iterative Loop - O(1) space + Series generator):
function fibIterative(n) {
  if (typeof n !== "number" || n < 0 || !Number.isInteger(n)) return null;
  if (n <= 1) return n;
  let prev = 0; // F(0)
  let curr = 1; // F(1)
  // Compute F(2) up to F(n)
  for (let i = 2; i <= n; i++) {
    const next = prev + curr;
    prev = curr;
    curr = next;
  }
  return curr;
}

// Helper to generate the full Fibonacci sequence of first `count` terms: [0, 1, 1, 2, 3, ...]
function fibSeries(count) {
  if (typeof count !== "number" || count <= 0 || !Number.isInteger(count)) return [];
  const series = [0];
  if (count === 1) return series;
  series.push(1);
  for (let i = 2; i < count; i++) {
    series.push(series[i - 1] + series[i - 2]);
  }
  return series;
}

/*
7. Dry run (Iterative on n = 5):
   Start: prev = 0, curr = 1
   - i=2: next = 0 + 1 = 1 -> prev = 1, curr = 1
   - i=3: next = 1 + 1 = 2 -> prev = 1, curr = 2
   - i=4: next = 1 + 2 = 3 -> prev = 2, curr = 3
   - i=5: next = 2 + 3 = 5 -> prev = 3, curr = 5
   Result: 5 (Series: 0, 1, 1, 2, 3, 5)

8. Time and space complexity:
   - Naive Recursion: Time O(2^n) because each call branches into two recursive calls; Space O(n) call stack depth.
   - Memoized:        Time O(n) since each subproblem 0..n is computed once; Space O(n) for memo Map + recursion stack.
   - Iterative Loop:  Time O(n) single loop from 2 to n; Space O(1) using only two variables.

9. Edge cases:
   - `n = 0` -> `0`, `n = 1` -> `1`.
   - Negative or non-integer `n = -3` -> `null`.
   - Large `n` (e.g., `n = 79+`) -> exceeds `Number.MAX_SAFE_INTEGER` (use `BigInt(0), BigInt(1)` if exact large Fibonacci numbers are needed).
*/

// 10. Test calls:
console.log("--- Q27: Fibonacci (Loop, Recursion, Memoized) ---");
console.log("Recursive F(7):", fibRecursive(7));   // Expected: 13
console.log("Memoized F(40):", fibMemoized(40));   // Expected: 102334155 (instant!)
console.log("Iterative F(40):", fibIterative(40)); // Expected: 102334155
console.log("F(0):", fibIterative(0));             // Expected: 0
console.log("Series (8 terms):", fibSeries(8));    // Expected: [0, 1, 1, 2, 3, 5, 8, 13]

/*
11. Common follow-up questions:
   - Q: Can Fibonacci be computed even faster than O(n)?
     A: Yes! Matrix exponentiation (`[[1,1],[1,0]]^n`) or Fast Doubling computes `F(n)` in O(log n) time.
   - Q: What happens if you call `fibRecursive(50)` without memoization?
     A: Roughly `2^50` calls (~1 quadrillion operations), freezing the Node/browser thread!
   - Q: What if `n = 100000` in `fibMemoized`?
     A: Deep recursion causes `RangeError: Maximum call stack size exceeded`—whereas `fibIterative` works without stack overflow!

12. Mistakes to avoid:
   - Calling naive `fibRecursive(45)` during a live demo and hanging the runtime.
   - Missing base case `n === 0` (infinite recursion toward negative numbers!).
   - Confusing 0-indexed `F(n)` (`F(0)=0, F(1)=1`) with 1-indexed sequence length.
*/


// ============================================================================
// QUESTION 28: Factorial (loop and recursion) (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests basic recursion (base case + recursive step) vs iterative loops,
   call-stack space overhead, and integer limits in JavaScript.

3. What problem it solves:
   Combinatorics (permutations `n!` and combinations `nCr`), probability calculations,
   and introducing recursive decomposition.

4. Approach explained in simple English:
   - `n! = n * (n - 1) * (n - 2) * ... * 1`, and by definition `0! = 1`.
   - **Iterative Loop**: start `result = 1`, multiply by every integer from `2` up to `n`.
   - **Recursive**: if `n <= 1`, return `1`; otherwise return `n * factorial(n - 1)`.
*/

// 5. Brute-force / Recursive solution (uses O(n) call stack):
function factorialRecursive(n) {
  // Reject negatives and non-integers
  if (typeof n !== "number" || !Number.isInteger(n) || n < 0) return null;
  // Base case: 0! = 1 and 1! = 1
  if (n <= 1) return 1;
  // Recursive step: n! = n * (n - 1)!
  return n * factorialRecursive(n - 1);
}

// 6. Optimized solution (Iterative loop, O(1) space, no stack overflow):
function factorialIterative(n) {
  // Reject negatives and non-integers
  if (typeof n !== "number" || !Number.isInteger(n) || n < 0) return null;
  // 0! and 1! both equal 1
  let result = 1;
  // Multiply accumulatively from 2 up to n
  for (let i = 2; i <= n; i++) {
    result *= i;
  }
  return result;
}

/*
7. Dry run (Iterative & Recursive on n = 5):
   - Iterative:
     result = 1
     i=2: result = 2
     i=3: result = 6
     i=4: result = 24
     i=5: result = 120
   - Recursive:
     5 * fact(4) -> 5 * (4 * fact(3)) -> ... -> 5 * 4 * 3 * 2 * 1 = 120

8. Time and space complexity:
   - Recursive: Time O(n) for n recursive calls; Space O(n) due to n frames on the call stack.
   - Iterative: Time O(n) for loop 2..n; Space O(1) using only one accumulator variable.

9. Edge cases:
   - `0` -> `1` (`0! = 1` by mathematical convention).
   - `1` -> `1`.
   - Negative number `-4` -> `null` (factorial is undefined for negative integers).
   - Float `3.5` -> `null`.
   - Large `n`: `19!` onward exceeds `Number.MAX_SAFE_INTEGER`, and `171!` overflows to `Infinity` (use `BigInt` for exact big factorials).
*/

// 10. Test calls:
console.log("\n--- Q28: Factorial (Loop & Recursion) ---");
console.log("Iterative 5!:", factorialIterative(5));   // Expected: 120
console.log("Recursive 5!:", factorialRecursive(5));   // Expected: 120
console.log("0!:", factorialIterative(0));             // Expected: 1
console.log("Negative (-2)!:", factorialIterative(-2)); // Expected: null
console.log("10!:", factorialIterative(10));           // Expected: 3628800

/*
11. Common follow-up questions:
   - Q: How would you compute `100!` accurately in JavaScript without getting `Infinity` or rounding errors?
     A: Use `BigInt`: `let res = 1n; for (let i = 2n; i <= BigInt(n); i++) res *= i;`.
   - Q: How do you count the number of trailing zeros in `n!` without computing `n!`?
     A: Count factors of 5: `while (n >= 5) { n = Math.floor(n / 5); zeros += n; }`.
   - Q: Does JavaScript optimize tail-recursive `factorial(n, acc = 1)`?
     A: Only Safari/JavaScriptCore implements ES6 Proper Tail Calls; V8 (Node/Chrome) does NOT, so iterative loops are still safer in Node.js.

12. Mistakes to avoid:
   - Returning `0` for `0!` instead of `1`.
   - Forgetting to guard against negative inputs (causing infinite recursion `n - 1` until `Maximum call stack size exceeded`).
   - Multiplying by `0` in the loop (`for (let i = 0; ...)` makes the result always `0`!).
*/
