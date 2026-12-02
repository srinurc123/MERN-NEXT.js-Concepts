// ============================================================
// A. CONCEPT NAME: The Event Loop, Microtask Queue, and Callback Queue
// ============================================================

/*
B. WHAT IS IT?
Because JS has only ONE Call Stack, it uses the Event Loop to coordinate async code:
1. Call Stack: Runs synchronous code right now.
2. Microtask Queue (HIGH priority): Holds `Promise.then/catch/finally`, `await`
   continuations, and `queueMicrotask`.
3. Callback / Macrotask Queue (LOWER priority): Holds `setTimeout`, `setInterval`,
   and DOM/I/O callbacks.

Execution Rule:
Run ALL synchronous code -> drain ALL Microtasks -> run ONE Macrotask -> drain ALL
Microtasks again -> repeat!

C. WHY DO WE NEED IT?
Knowing this order prevents race-condition bugs and helps you solve one of the
MOST common JavaScript interview questions ("predict the console.log order").

D. REAL-LIFE EXAMPLE
At a bank counter (Call Stack):
1. First finish serving the current customer (Sync code).
2. Next, serve ALL VIP priority tickets waiting at the side (Microtasks / Promises).
3. Only when VIPs are empty, call the next regular ticket (Macrotask / `setTimeout`).

E. SYNTAX
console.log("1: Sync");
setTimeout(() => console.log("3: Macrotask"), 0);
Promise.resolve().then(() => console.log("2: Microtask"));
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Sync vs Promise (Microtask) vs setTimeout (Macrotask)
console.log("A: Sync Start");

setTimeout(() => {
  console.log("D: setTimeout (Macrotask)");
}, 0);

Promise.resolve().then(() => {
  console.log("C: Promise.then (Microtask)");
});

console.log("B: Sync End");

// Example 2 (Interview Classic): Nested Microtask Inside Macrotask
setTimeout(() => {
  console.log("E: Macrotask 1");
  Promise.resolve().then(() => console.log("F: Microtask inside Macrotask 1"));
}, 5);

setTimeout(() => {
  console.log("G: Macrotask 2");
}, 5);

/*
G. STEP-BY-STEP EXECUTION
1. Call Stack runs sync code: logs `"A: Sync Start"`, registers 0ms timer, schedules
   Promise `.then` in Microtask Queue, logs `"B: Sync End"`.
2. Call Stack is now empty -> Event Loop empties Microtask Queue -> logs `"C: Promise.then"`.
3. Next Event Loop tick picks `setTimeout(..., 0)` -> logs `"D: setTimeout"`.
4. Next tick runs Macrotask 1 (`E`), then IMMEDIATELY drains its microtask (`F`)
   BEFORE running Macrotask 2 (`G`)!

Expected Output:
A: Sync Start
B: Sync End
C: Promise.then (Microtask)
D: setTimeout (Macrotask)
E: Macrotask 1
F: Microtask inside Macrotask 1
G: Macrotask 2
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Thinking `setTimeout(..., 0)` runs before `Promise.resolve().then(...)`.
//   Promises are Microtasks and ALWAYS beat `setTimeout`!
// Mistake 2: Infinite microtask loop (`function loop() { Promise.resolve().then(loop); }`)
//   starves macrotasks and freezes the UI!

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// Every time you debug async ordering, React state batching, or `setTimeout(..., 0)`
// deferrals—and in almost every JS technical interview!

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Order: Sync Stack -> ALL Microtasks -> 1 Macrotask -> ALL Microtasks -> ...
// 2. What goes into Microtask Queue? `Promise.then/catch/finally`, `await` rest of
//    function, `queueMicrotask`, `MutationObserver`.
// 3. What goes into Macrotask Queue? `setTimeout`, `setInterval`, UI events, I/O.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Call Stack runs synchronous code first.
// - Microtasks (Promises) ALWAYS run before Macrotasks (`setTimeout`).
// - Microtask Queue is completely drained after each macrotask.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. Predict output:
//    console.log(1);
//    setTimeout(() => console.log(2), 0);
//    Promise.resolve().then(() => console.log(3)).then(() => console.log(4));
//    console.log(5);
//    (Answer: 1, 5, 3, 4, 2)
// 2. Which queue does the code AFTER `await` get placed into? (Microtask Queue!)
