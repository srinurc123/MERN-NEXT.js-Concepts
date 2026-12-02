// ============================================================
// 1. CONCEPT NAME: `EventEmitter` Basics (`on`, `emit`, Arguments)
// ============================================================

/*
2. WHAT IS IT?
`EventEmitter` (from `node:events`) is Node's core class for the publish/subscribe
(Observer) pattern:
- `.on(eventName, listener)`: Registers a callback for `eventName`.
- `.emit(eventName, ...args)`: Fires `eventName`, running all listeners with `...args`.

3. WHY DO WE NEED IT?
Lets parts of your application notify other parts when something happens without
hardcoding tight dependencies between them.

4. WHAT PROBLEM DOES IT SOLVE?
Decouples event producers from event consumers; powers `http.Server`, Streams,
and `process`.

5. SIMPLE REAL-LIFE ANALOGY
A radio station (`emit("news", headline)`) broadcasting on a channel—any listener
tuned into that channel (`on("news", fn)`) receives the broadcast immediately.

6. BASIC SYNTAX
const EventEmitter = require("node:events");
const bus = new EventEmitter();
bus.on("saved", (id) => console.log("Saved:", id));
bus.emit("saved", 42);
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const EventEmitter = require("node:events");

// Example 1 (Simple): Multiple Listeners & Passing Arguments
const door = new EventEmitter();

door.on("open", (who, time) => {
  console.log(`1. Logger: ${who} opened door at ${time}`);
});
door.on("open", (who) => {
  console.log(`2. Security: Recording entry for ${who}`);
});

const hadListeners = door.emit("open", "Asha", "09:30 AM");
console.log("Did 'open' have listeners?", hadListeners); // true
console.log("Did 'knock' have listeners?", door.emit("knock")); // false

// Example 2 (Real Node.js Usage): Handling the Special `"error"` Event!
const safeBus = new EventEmitter();
// CRITICAL: Always attach an `"error"` listener—an unhandled `"error"` event CRASHES Node!
safeBus.on("error", (err) => {
  console.log("Handled emitter error safely:", err.message);
});

safeBus.emit("error", new Error("Disk warning"));

/*
8. LINE-BY-LINE EXPLANATION
- Both `"open"` listeners run synchronously in registration order when `door.emit("open", ...)` fires.
- `emit()` returns `true` if at least 1 listener ran, or `false` if none were registered.
- Attaching `on("error", ...)` prevents an unhandled `"error"` emission from crashing the app.

9. EXPECTED OUTPUT
1. Logger: Asha opened door at 09:30 AM
2. Security: Recording entry for Asha
Did 'open' have listeners? true
Did 'knock' have listeners? false
Handled emitter error safely: Disk warning

10. HOW NODE.JS EXECUTES THIS
`EventEmitter` stores an internal map of listener arrays and iterates through
them synchronously whenever `emit()` is called.

11. COMMON MISTAKES
- Mistake 1: Emitting `"error"` without an `"error"` listener -> Node throws an
  uncaught exception and exits!
- Mistake 2: Emitting BEFORE calling `.on()` -> event is missed silently.

12. WHEN TO USE IT IN REAL PROJECTS
Custom job/order events, stream/HTTP server event listeners, plugin hooks.

13. IMPORTANT INTERVIEW POINTS
1. What happens if an `EventEmitter` emits `"error"` with no `"error"` listener?
   Node throws the error and crashes the process (unless caught by `uncaughtException`).
2. What does `emitter.emit(...)` return? Boolean (`true` if listeners existed, `false` otherwise).

14. QUICK REVISION NOTES
- `on(event, fn)` subscribes; `emit(event, ...args)` triggers listeners synchronously.
- `emit()` returns `true`/`false` indicating whether listeners existed.
- ALWAYS register an `"error"` listener on emitters.

15. PRACTICE EXERCISES
1. Register 2 listeners on `"invoice:created"` and emit `{ id: 9, amount: 500 }`.
2. Test `emitter.listenerCount("invoice:created")` before and after adding listeners.
*/
