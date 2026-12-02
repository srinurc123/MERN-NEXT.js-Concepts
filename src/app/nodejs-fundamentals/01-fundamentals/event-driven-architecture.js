// ============================================================
// 1. CONCEPT NAME: Event-Driven Architecture
// ============================================================

/*
2. WHAT IS IT?
Event-driven architecture means your program reacts to **events** (like "file
opened", "request arrived", "order placed") instead of polling in an endless loop.
In Node.js, core modules (`http.Server`, `fs.ReadStream`, `process`) are built
on top of the `EventEmitter` pattern: objects **emit** named events, and your
listener functions run when those events happen.

3. WHY DO WE NEED IT?
Decouples code cleanly: the HTTP server doesn't need to know how you handle a
request—it just emits `"request"`, and your registered listener responds!

4. WHAT PROBLEM DOES IT SOLVE?
Eliminates wasteful polling loops and keeps components loosely coupled.

5. SIMPLE REAL-LIFE ANALOGY
A YouTube channel notification bell: you subscribe once (`on("upload", watch)`),
and whenever a new video drops (`emit("upload")`), you get notified automatically
without refreshing the page every 2 seconds!

6. BASIC SYNTAX
const EventEmitter = require("events");
const emitter = new EventEmitter();
emitter.on("orderPlaced", (id) => console.log("Processing:", id));
emitter.emit("orderPlaced", 101);
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const EventEmitter = require("events");

// Example 1 (Simple): Subscribing & Emitting Events
const bell = new EventEmitter();
bell.on("ring", (visitor) => {
  console.log(`Doorbell rang! Visitor: ${visitor}`);
});
bell.emit("ring", "Courier");

// Example 2 (Real Node.js Usage): Decoupled User Signup Workflow
const appEvents = new EventEmitter();

// Listener 1: Email service
appEvents.on("user:registered", (user) => {
  console.log(`[Email] Sending welcome email to ${user.email}`);
});

// Listener 2: Audit log service
appEvents.on("user:registered", (user) => {
  console.log(`[Audit] Logged signup for ${user.name}`);
});

function registerUser(name, email) {
  // Core signup logic doesn't hardcode email/analytics calls—it just emits an event!
  appEvents.emit("user:registered", { name, email });
}

registerUser("Asha", "asha@example.com");

/*
8. LINE-BY-LINE EXPLANATION
- `bell.on("ring", fn)` registers a callback for the `"ring"` event.
- `bell.emit("ring", "Courier")` synchronously invokes all `"ring"` listeners with `"Courier"`.
- In Example 2, `registerUser` triggers both `[Email]` and `[Audit]` cleanly.

9. EXPECTED OUTPUT
Doorbell rang! Visitor: Courier
[Email] Sending welcome email to asha@example.com
[Audit] Logged signup for asha@example.com

10. HOW NODE.JS EXECUTES THIS
`EventEmitter` keeps an internal map `{ eventName: [fn1, fn2] }`. Calling `.emit()`
loops through the array and calls each listener synchronously in registration order.

11. COMMON MISTAKES
- Mistake: Calling `.emit("event")` BEFORE registering `.on("event", fn)` -> nothing runs!
- Mistake: Assuming `EventEmitter.emit()` is asynchronous—it runs listeners synchronously!

12. WHEN TO USE IT IN REAL PROJECTS
Everywhere in Node: HTTP servers (`server.on("request")`), streams (`stream.on("data")`),
process signals (`process.on("SIGINT")`), and custom domain events.

13. IMPORTANT INTERVIEW POINTS
1. Are `EventEmitter` listeners executed synchronously or asynchronously?
   **Synchronously** in the exact order they were registered!
2. Name 3 built-in Node classes that inherit from `EventEmitter`:
   `http.Server`, `fs.ReadStream` (all Streams), and `process`.

14. QUICK REVISION NOTES
- Event-driven = register listeners (`on`) and react when events fire (`emit`).
- `emit()` runs listeners synchronously in registration order.
- Powers `http`, `streams`, and `process` across Node.js.

15. PRACTICE EXERCISES
1. Register two listeners for `"payment:success"` and emit `{ orderId: 55, amount: 999 }`.
2. Swap the order of `.emit()` and `.on()` to see why registration must happen first.
*/
