// ============================================================
// INTERVIEW PREPARATION: 08 - Closures
// ============================================================

/*
Q1. What is a Closure in JavaScript? Give a real-world use case.
- Difficulty: Medium
- What interviewer expects: Clear definition + runnable example + practical dev usage.
- Approach: Define closure -> show counter/private state -> mention debounce/React hooks/factories.
- Common Mistake: Saying "a closure is just a nested function" (it's the inner function PLUS remembered outer lexical variables after outer returns!).
- Speakable Answer: "A closure happens when an inner function remembers and keeps access to variables from its outer function even after the outer function has finished executing. In real projects, closures power private state/encapsulation, `debounce` and `throttle`, memoization caches, and React hooks/event handlers."
*/
function makeCounter() {
  let count = 0;
  return () => ++count;
}
const inc = makeCounter();
console.log("Q1 closure counter:", inc(), inc()); // 1, 2

/*
Q2. Explain the classic `for (var i = 0; i < 3; i++)` + `setTimeout` bug and how to fix it.
- Difficulty: Medium
- What interviewer expects: `var` function scope + shared closure reference vs `let` per-iteration binding.
- Approach: Explain why `3, 3, 3` prints -> show `let` fix (and IIFE historical fix).
- Common Mistake: Saying closures copy `i` at each loop step (with `var`, all 3 share the SAME `i`!).
- Speakable Answer: "With `var`, there is only one function-scoped `i`, so by the time the `setTimeout` callbacks run after the loop finishes, `i` is `3` and it logs `3, 3, 3`. Replacing `var` with `let` fixes it because `let` creates a fresh block-scoped `i` binding for every iteration, logging `0, 1, 2`."
*/
for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log("Q2 let loop:", i), 5);
}

/*
Q3. Do closures cause memory leaks?
- Difficulty: Medium / Hard
- What interviewer expects: Understanding reachability + forgotten timers/listeners holding big objects.
- Speakable Answer: "Closures themselves are normal and garbage-collected when the inner function is no longer reachable. However, if a long-lived timer or event listener closes over a large object and you forget to clean it up (`clearInterval`, `removeEventListener`), that object stays in memory—which is why cleanup functions in React `useEffect` are important."
*/
