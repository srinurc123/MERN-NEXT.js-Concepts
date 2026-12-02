// ============================================================
// INTERVIEW PREPARATION: 12 - The Event Loop
// ============================================================

/*
Q1. Explain how the Event Loop, Call Stack, Microtask Queue, and Callback Queue work together.
- Difficulty: Medium
- What interviewer expects: Clear execution order (Sync -> ALL Microtasks -> 1 Macrotask -> repeat).
- Approach: Trace a real `console.log` + `Promise` + `setTimeout` example step by step.
- Common Mistake: Saying `setTimeout(fn, 0)` runs before `Promise.resolve().then(...)`.
- Speakable Answer: "Synchronous code runs first on the Call Stack. Once the stack is empty, the Event Loop drains the entire Microtask Queue—which holds Promise `.then/catch` callbacks and `await` continuations. Only after the Microtask Queue is empty does it take one task from the Callback/Macrotask Queue like `setTimeout`, and then drains microtasks again before the next macrotask."
*/

/*
Q2. Predict the output of this Event Loop puzzle:
*/
console.log("Q2 -> 1");
setTimeout(() => console.log("Q2 -> 2 (setTimeout)"), 0);
Promise.resolve()
  .then(() => console.log("Q2 -> 3 (promise 1)"))
  .then(() => console.log("Q2 -> 4 (promise 2)"));
console.log("Q2 -> 5");
/*
- Expected Output: 1, 5, 3, 4, 2
- Step-by-step reasoning:
  1. `1` and `5` are synchronous -> run immediately on Call Stack.
  2. `setTimeout` goes to Macrotask Queue; first `.then` goes to Microtask Queue.
  3. Stack empties -> Microtask Queue drains `3`, which schedules `4` into Microtask Queue.
  4. Event Loop keeps draining Microtasks (`4`) BEFORE moving to Macrotasks (`2`).
*/

/*
Q3. Does `setTimeout(fn, 100)` guarantee `fn` runs at exactly 100ms?
- Difficulty: Easy / Medium
- What interviewer expects: 100ms is the MINIMUM wait; Call Stack + microtasks may delay it.
- Common Mistake: Assuming `setTimeout(..., 0)` runs immediately in parallel like a separate thread.
- Speakable Answer: "No—100ms is the minimum delay before the callback is queued. If the Call Stack is busy with heavy sync work or pending microtasks, `fn` waits until the stack and microtasks are clear."
*/

/*
Q4. Output Puzzle: `new Promise` synchronous executor + `async/await` + `setTimeout`
*/
console.log("Q4 -> A");
setTimeout(() => console.log("Q4 -> B (timeout)"), 0);
async function runAsync() {
  console.log("Q4 -> C (async start)");
  await Promise.resolve();
  console.log("Q4 -> D (after await)");
}
new Promise((resolve) => {
  console.log("Q4 -> E (Promise executor)");
  resolve();
}).then(() => console.log("Q4 -> F (Promise.then)"));
runAsync();
console.log("Q4 -> G");
/*
- Expected Output: A, E, C, G, F, D, B
- Why: Both `new Promise(...)` executor (`E`) and code BEFORE the first `await` (`C`) run synchronously!
  Then `F` and `D` run in FIFO order from the Microtask Queue, and finally `B` runs from Macrotask Queue.
*/
