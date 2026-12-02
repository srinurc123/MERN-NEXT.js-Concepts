// ============================================================
// 1. CONCEPT NAME: `once()`, `removeListener()`, and `removeAllListeners()`
// ============================================================

/*
2. WHAT IS IT?
Methods to control listener lifecycles on an `EventEmitter`:
- `once(event, fn)`: Runs the listener AT MOST ONCE, then auto-removes it!
- `removeListener(event, fn)` / `off(event, fn)`: Removes ONE specific listener
  (must pass the exact same function reference!).
- `removeAllListeners([event])`: Removes all listeners for an event (or all events).

3. WHY DO WE NEED IT?
Forgetting to remove listeners from long-lived emitters (like `process` or a
global event bus) causes **memory leaks** (`MaxListenersExceededWarning` after >10!).

4. WHAT PROBLEM DOES IT SOLVE?
Prevents duplicate handlers firing and stops listener memory leaks.

5. SIMPLE REAL-LIFE ANALOGY
- `once()`: A one-time OTP SMS alert—fires once and automatically unsubscribes.
- `off()` / `removeListener()`: Clicking "Unsubscribe" on a newsletter.

6. BASIC SYNTAX
emitter.once("ready", () => console.log("Connected once!"));
emitter.on("ping", onPing);
emitter.off("ping", onPing); // Alias for removeListener
emitter.removeAllListeners("ping");
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const EventEmitter = require("node:events");

const bus = new EventEmitter();

// Example 1 (Simple): `once()` Fires Only on First Emit
bus.once("db:connected", () => {
  console.log("1. Initialized once!");
});
bus.emit("db:connected"); // Runs!
bus.emit("db:connected"); // Ignored (auto-removed!)

// Example 2 (Real Node.js Usage): Removing Named Listener & `removeAllListeners`
function onMetric(value) {
  console.log("Metric received:", value);
}

bus.on("metric", onMetric);
bus.emit("metric", 42); // Logs 42

bus.removeListener("metric", onMetric); // Same as bus.off("metric", onMetric)
bus.emit("metric", 99); // Nothing logged!

// `removeAllListeners` cleans up everything on shutdown
bus.on("shutdown", () => console.log("A"));
bus.on("shutdown", () => console.log("B"));
console.log("Listeners before clear:", bus.listenerCount("shutdown")); // 2
bus.removeAllListeners("shutdown");
console.log("Listeners after clear:", bus.listenerCount("shutdown"));  // 0

/*
8. LINE-BY-LINE EXPLANATION
- `bus.once` wraps `fn` so it unsubscribes itself right before running the first time.
- `bus.removeListener("metric", onMetric)` removes `onMetric` cleanly because it's
  a named function reference.
- `bus.removeAllListeners("shutdown")` clears all `"shutdown"` listeners at once.

9. EXPECTED OUTPUT
1. Initialized once!
Metric received: 42
Listeners before clear: 2
Listeners after clear: 0

10. HOW NODE.JS EXECUTES THIS
`once` removes its internal wrapper before invoking your callback; `removeListener`
filters the listener array by function reference equality (`===`).

11. COMMON MISTAKES
- Mistake 1: Trying to remove an anonymous arrow function:
    bus.on("ping", () => {});
    bus.off("ping", () => {}); // FAILS! Two different function objects!
- Mistake 2: Attaching `.on()` inside a repeated loop/request without `.off()`
  -> triggers Node's `MaxListenersExceededWarning` (>10 listeners)!

12. WHEN TO USE IT IN REAL PROJECTS
- `once()`: Startup events (`server.once("listening")`), one-time response hooks.
- `off()` / `removeAllListeners()`: Request cleanup, preventing memory leaks.

13. IMPORTANT INTERVIEW POINTS
1. `on()` vs `once()`: `on` fires on every emit until removed; `once` auto-removes after 1 emit.
2. What is Node's default max listeners per event before warning? **10** (adjustable via `setMaxListeners(n)`, though usually a warning means you have a leak!).

14. QUICK REVISION NOTES
- Use `once()` for single-run events like `"listening"` or `"open"`.
- Always store a named function reference when you plan to call `off()` / `removeListener()`.
- Seeing `MaxListenersExceededWarning` (>10) usually signals a forgotten cleanup.

15. PRACTICE EXERCISES
1. Add a `once("start")` listener and emit `"start"` twice to confirm it runs once.
2. Add 2 named listeners to `"tick"`, remove only 1 with `off()`, and verify `listenerCount`.
*/
