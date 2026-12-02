// ============================================================
// INTERVIEW PREPARATION: 04 - Arrays
// ============================================================

/*
Q1. What is the difference between `map` and `forEach`?
- Difficulty: Easy
- What interviewer expects: Return value, chainability, intent.
- Approach: Compare return value (`new Array` vs `undefined`), chaining, and React usage.
- Common Mistake: Writing `const items = arr.forEach(x => x * 2)` expecting `[2, 4]`.
- Speakable Answer: "`map` transforms every element and returns a brand-new array of the same length, making it chainable and ideal for React list rendering. `forEach` always returns `undefined` and is only for running side effects like logging or pushing elsewhere."
*/

/*
Q2. What is the difference between `slice` and `splice`?
- Difficulty: Easy / Medium
- What interviewer expects: Mutation vs immutability + arguments + return values.
- Approach: `slice(start, end)` non-mutating copy; `splice(start, deleteCount, ...items)` mutates in place.
- Common Mistake: Using `splice` on React state directly (mutates state!).
- Speakable Answer: "`slice(start, end)` returns a shallow copy of a portion without modifying the original array (`end` excluded). `splice(start, deleteCount, ...items)` mutates the original array in place to remove, insert, or replace elements, and returns the removed items. For immutable splicing in modern JS, we also have `toSpliced()`."
*/
const nums = [10, 20, 30, 40];
console.log("Q2 slice:", nums.slice(1, 3), "| original:", nums);

/*
Q3. Compare `map`, `filter`, and `reduce` (and `find` vs `filter`).
- Difficulty: Easy / Medium
- What interviewer expects: Knowing when to pick each + `reduce` initialValue trap.
- Approach: Define transformation (`map`), selection (`filter`), aggregation (`reduce`), first match (`find`).
- Common Mistake: Calling `reduce` on an empty array without an initial value (throws `TypeError`!).
- Speakable Answer: "`map` transforms each item (same length). `filter` keeps items passing a condition (subset array). `reduce` combines all items into a single value—like a sum, object, or grouped map—and should always take an initial value. `find` stops at the first matching item and returns it (or `undefined`), whereas `filter` scans everything and returns an array."
*/

/*
Q4. Why does `[10, 2, 1].sort()` return `[1, 10, 2]` and how do you fix it?
- Difficulty: Easy / Medium
- What interviewer expects: Lexicographical string conversion + mutability of `.sort()`.
- Approach: Explain default string comparison -> provide `(a, b) => a - b` -> mention `toSorted()` / `[...arr].sort()`.
- Common Mistake: Forgetting `.sort()` mutates the original array in place!
- Speakable Answer: "By default, `.sort()` converts elements to strings and sorts alphabetically, so `'10'` comes before `'2'`. To sort numbers, pass a comparator `(a, b) => a - b` for ascending. Also, `.sort()` mutates the original array, so in React we copy first with `[...arr].sort(...)` or use `.toSorted(...)`."
*/
console.log("Q4 numeric sort:", [10, 2, 1].toSorted((a, b) => a - b));

/*
Q5. What is the difference between `some` and `every`?
- Difficulty: Easy
- What interviewer expects: Boolean short-circuiting (`||` vs `&&` logic).
- Speakable Answer: "`some` returns `true` if AT LEAST ONE item passes the check (short-circuits on first `true`). `every` returns `true` only if ALL items pass (short-circuits on first `false`). Both stop early instead of looping unnecessarily."
*/
