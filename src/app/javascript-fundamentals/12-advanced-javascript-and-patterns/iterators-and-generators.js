// ============================================================
// A. CONCEPT NAME: Iterators & Generators (`Symbol.iterator`, `function*`, `yield`)
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
1. **Iterator Protocol**: Any object with a `.next()` method returning `{ value, done }`.
2. **Iterable Protocol**: Any object implementing `[Symbol.iterator]()` returning an iterator
   (so it works with `for...of` and `...` spread!).
3. **Generator (`function*`)**: A special function that can **pause** at `yield` and
   **resume** later! Calling it returns a Generator object (which is BOTH an iterator AND iterable).
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- **Lazy evaluation**: Generate items one at a time on demand (even infinite ID sequences)
  without allocating huge arrays in memory!
- **Custom iterables**: Make custom data structures (Range, LinkedList, Tree) work with `for...of` and `[...obj]`.
- Powers libraries like Redux-Saga and async pagination streams (`async function*`).
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
- Normal function = Buying an entire 500-page printed book upfront.
- Generator = A ticket dispenser at a bank: it only prints ticket `#1`, pauses,
  prints `#2` only when someone presses the button (`.next()`), and never wastes paper!
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
function* gen() {
  yield 1;          // pauses here and returns { value: 1, done: false }
  yield 2;
  return 3;         // sets { value: 3, done: true } (NOTE: `for...of` skips `return` value!)
}

const it = gen();
it.next();          // { value: 1, done: false }
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Custom Range iterable using a Generator
function* range(start, end) {
  for (let i = start; i <= end; i++) {
    yield i; // pauses on each number — zero array allocated!
  }
}

console.log("--- Example 1 ---");
console.log("Spread range(1, 4):", [...range(1, 4)]); // [1, 2, 3, 4]
for (const n of range(10, 12)) {
  console.log("for...of range:", n);
}

// Example 2 (Practical): Lazy Infinite ID Generator + `yield*` delegation
function* idGenerator(prefix = "USR") {
  let id = 1;
  while (true) {
    yield `${prefix}-${id++}`; // safe infinite loop because `yield` pauses!
  }
}

function* combinedSequence() {
  yield* ["A", "B"]; // `yield*` delegates to another iterable/generator
  yield "C";
}

console.log("\n--- Example 2 ---");
const nextUserId = idGenerator("ORD");
console.log(nextUserId.next().value); // "ORD-1"
console.log(nextUserId.next().value); // "ORD-2"
console.log("yield* output:", [...combinedSequence()]); // ["A", "B", "C"]

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (idGenerator in Example 2)
// ============================================================
1. `const nextUserId = idGenerator("ORD")` does NOT run the body yet — it returns a paused Generator.
2. First `.next()`: enters `while (true)`, hits `yield "ORD-1"`, pauses, returns `{ value: "ORD-1", done: false }`.
3. Second `.next()`: resumes right after `yield` with `id = 2` preserved, yields `"ORD-2"`.

Expected Output:
--- Example 1 ---
Spread range(1, 4): [ 1, 2, 3, 4 ]
for...of range: 10
for...of range: 11
for...of range: 12

--- Example 2 ---
ORD-1
ORD-2
yield* output: [ 'A', 'B', 'C' ]
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Expecting `for...of` or `[...gen()]` to include a generator's `return` value
function* demoReturn() {
  yield 1;
  return 99; // `done: true` -> ignored by `for...of` and `[...]`!
}
console.log("Mistake 1 (spread ignores return):", [...demoReturn()]); // [1], NOT [1, 99]!

// 2. Trying to reuse a generator after it finishes (`done: true`) -> always exhausted (one-time use!).

// 3. Using an arrow function as a generator -> `const g = *() => {}` is a `SyntaxError`!

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Streaming paginated API responses (`async function*` + `for await...of`).
- Generating large/infinite sequences lazily without blowing up RAM.
- Implementing `[Symbol.iterator]` cleanly on custom classes (`*[Symbol.iterator]() { ... }`).
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. Iterable vs Iterator:
   - **Iterable**: has `[Symbol.iterator]()` method.
   - **Iterator**: has `.next()` returning `{ value, done }`.
   - A Generator object implements **both**!
2. Calling `gen()` does NOT execute code inside it — it returns a suspended generator waiting for `.next()`.
3. Two-way communication: `gen.next(inputValue)` passes `inputValue` BACK into the `yield` expression!
4. `for...of` stops when `done === true` and discards the final `return` value.
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- `function*` + `yield` creates pause-and-resume lazy iterators.
- `[Symbol.iterator]` lets any object work with `for...of` and `...` spread.
- `yield*` delegates iteration to another iterable.
- `return` inside a generator sets `done: true` and is skipped by `for...of`.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Write a generator `fibonacci(limit)` yielding the first `limit` Fibonacci numbers.
    Hint: Track `let [a, b] = [0, 1];` and loop `limit` times: `yield a; [a, b] = [b, a + b];`.

Q2. What does `[...((function*(){ yield 1; return 2; yield 3; })())]` evaluate to?
    Hint: `return 2` ends the generator immediately (`done: true`) and is ignored by spread! Answer: `[1]`.
*/
