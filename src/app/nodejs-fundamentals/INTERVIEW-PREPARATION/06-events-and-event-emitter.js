// ============================================================
// NODE.JS INTERVIEW PREP: 06 - Events & EventEmitter
// ============================================================

/*
Q1. What is `EventEmitter` in Node.js and how do `on`, `once`, and `emit` work?
- Difficulty: Easy
- What interviewer expects: Pub/sub pattern, sync listener execution, `once` auto-removes after 1 run.
- Common Mistake: Thinking `.emit()` runs listeners asynchronously.
- Short Interview Answer: "`EventEmitter` (from `node:events`) lets objects emit named events with `.emit(name, ...args)` and run subscribed callbacks registered via `.on(name, fn)` synchronously in registration order. `.once(name, fn)` runs the listener once and automatically removes it."
*/

/*
Q2. What happens if you emit an `"error"` event on an `EventEmitter` with no `"error"` listener?
- Difficulty: Medium
- What interviewer expects: Knowing Node throws and crashes the process!
- Short Interview Answer: "`error` is a special event in `EventEmitter`. If `'error'` is emitted and no `'error'` listener is attached, Node throws it as an uncaught exception and crashes the process—so always register `emitter.on('error', handler)`."
*/

/*
Q3. How do you remove listeners and prevent `MaxListenersExceededWarning` memory leaks?
- Difficulty: Medium
- What interviewer expects: `off` / `removeListener` with named function ref, `removeAllListeners()`, why >10 warns.
- Short Interview Answer: "Store listeners as named functions and remove them with `emitter.off(event, fn)` (or `removeAllListeners(event)` on cleanup). Attaching anonymous `.on()` listeners repeatedly (like per HTTP request) leaks memory and triggers Node's warning once count exceeds 10."
*/
const EventEmitter = require("node:events");
const e = new EventEmitter();
const handler = (x) => console.log("Q3 event:", x);
e.on("ping", handler);
e.emit("ping", "ok");
e.off("ping", handler);
console.log("Q3 count after off:", e.listenerCount("ping")); // 0
