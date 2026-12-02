// ============================================================
// INTERVIEW PREPARATION: 01 - JavaScript Fundamentals
// ============================================================

/*
Q1. What is JavaScript and is it single-threaded or multi-threaded?
- Difficulty: Easy
- What interviewer expects: Clear understanding of JS execution model + async runtime.
- Approach: Define JS role -> explain single Call Stack -> mention Browser/Node runtime handles async I/O.
- Step-by-step reasoning: JS engine executes one line at a time on one Call Stack, while Web APIs / libuv handle timers and network calls in the background and push callbacks back via the Event Loop.
- Correct Answer: JavaScript is a high-level, dynamically typed, single-threaded programming language used in browsers and Node.js. JS code runs on a single Call Stack, while the host runtime handles async tasks non-blockingly.
- Common Mistake: Saying "JS is multi-threaded because `setTimeout` and `fetch` run in parallel." (The runtime handles those, not JS's main thread!)
- Speakable Answer: "JavaScript is a single-threaded, dynamically typed language—it has one Call Stack executing one task at a time. Slow operations like API calls or timers are offloaded to the browser or Node.js runtime, which notifies JS via the Event Loop when ready."
*/

/*
Q2. What is the difference between `==` and `===` (and `Object.is`)?
- Difficulty: Easy
- What interviewer expects: Type coercion awareness + practical rule (`===` + `== null` exception).
- Approach: Contrast coercion vs strict type+value check -> give concrete trap -> mention `Object.is` for `NaN`/`-0`.
- Common Mistake: Thinking `==` only checks value while `===` checks reference (for objects BOTH check reference!).
- Speakable Answer: "`==` performs type coercion before comparing, which causes traps like `0 == ''` being true. `===` checks both type and value without coercion, so it's the standard. `Object.is()` is like `===` except `Object.is(NaN, NaN)` is true and `+0` vs `-0` is false—which React uses internally."
*/
console.log("Q2 Demo -> 0 == '':", 0 == "", "| 0 === '':", 0 === "", "| Object.is(NaN, NaN):", Object.is(NaN, NaN));

/*
Q3. What is Strict Mode (`"use strict"`) and why do we use it?
- Difficulty: Easy
- What interviewer expects: Knowing it catches silent errors early; ES modules enable it automatically.
- Approach: Define `"use strict"` -> list 3 concrete protections -> note ESM/classes auto-enable it.
- Common Mistake: Thinking `"use strict"` changes syntax completely rather than turning silent mistakes into errors.
- Speakable Answer: "Strict mode opts into a safer version of JS where silent mistakes throw errors—for example, assigning to an undeclared variable throws a ReferenceError instead of creating a global variable, and standalone functions have `this` as `undefined`. Modern ES modules and classes enable it automatically."
*/

/*
Q4. What is the difference between `for...of` and `for...in`?
- Difficulty: Easy / Medium
- What interviewer expects: Iterating VALUES (iterables) vs KEYS (object properties).
- Approach: State what each iterates -> warn about `for...in` on arrays & prototype keys.
- Common Mistake: Using `for...in` on an array expecting element values (it gives string indices `"0"`, `"1"`!).
- Speakable Answer: "`for...of` loops over VALUES of iterables like arrays, strings, Maps, and Sets. `for...in` loops over enumerable STRING KEYS of an object, including inherited prototype keys, so for arrays we always use `for...of` and for objects `Object.keys()` or `Object.entries()`."
*/
const arr = ["a", "b"];
for (const val of arr) console.log("Q4 for...of value:", val);
for (const key in arr) console.log("Q4 for...in key:", key, typeof key);
