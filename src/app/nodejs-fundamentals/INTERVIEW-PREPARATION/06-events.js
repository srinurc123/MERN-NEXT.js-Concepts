/**
 * File: 06-events.js
 * Topics Covered: EventEmitter (on, once, emit, off, error event), Custom EventEmitter / Pub-Sub
 * Node.js Version: Node.js 18+ (tested on Node.js v22.14.0)
 *
 * Questions in this file:
 * (11) EventEmitter: on, once, emit, off, and the error event
 * (12) Build your own EventEmitter / pub-sub from scratch
 */

"use strict";

const { EventEmitter } = require("node:events");

// ============================================================================
// QUESTION 11: EventEmitter: on, once, emit, off, and the error event (Easy)
// ============================================================================

/*
1. Question title + difficulty
   EventEmitter: on, once, emit, off, and the error event (Easy)

2. Why interviewers ask this
   Nearly every core Node API (`http.Server`, Streams, `process`, Sockets) extends `EventEmitter`.
   Interviewers check whether you know its synchronous execution model, memory-leak traps, and the
   special crash behavior of the `'error'` event.

3. What problem it solves
   Decouples event producers from multiple independent consumers (Observer / Pub-Sub pattern) cleanly
   without tight dependencies between modules.

4. Explanation in simple English
   - `on(event, fn)` / `addListener`: registers a persistent callback that runs on every emit.
   - `once(event, fn)`: wraps the callback so it fires ONLY ONCE, then removes itself automatically.
   - `emit(event, ...args)`: **synchronously** calls all registered listeners in registration order.
   - `off(event, fn)` / `removeListener`: unsubscribes that exact function reference.
   - `'error'` event rule: If `'error'` is emitted and ZERO listeners are attached for `'error'`,
     Node **throws an unhandled exception and crashes the process!** Always attach `.on('error', fn)`.

5. Code: a complete working example with line-by-line comments
*/

function demonstrateCoreEventEmitter() {
  const emitter = new EventEmitter();
  const log = [];

  // Mandatory: attach an error listener so emitting 'error' won't crash Node!
  emitter.on("error", (err) => {
    log.push(`Handled error safely: ${err.message}`);
  });

  function onOrderCreated(order) {
    log.push(`Listener1 (persistent): order #${order.id}`);
  }

  emitter.on("order:created", onOrderCreated);
  emitter.once("order:created", (order) => {
    log.push(`Listener2 (once): welcome email for order #${order.id}`);
  });

  emitter.emit("order:created", { id: 101 }); // Triggers both Listener1 & Listener2
  emitter.emit("order:created", { id: 102 }); // Triggers ONLY Listener1

  // Must pass the EXACT same function reference to .off()!
  emitter.off("order:created", onOrderCreated);
  emitter.emit("order:created", { id: 103 }); // Nothing fires now

  // Emitting 'error' safely triggers our registered handler above
  emitter.emit("error", new Error("Payment gateway timeout"));

  // WRONG WAY vs RIGHT WAY for unsubscribing:
  // WRONG WAY: emitter.on('msg', (d) => handle(d)); emitter.off('msg', (d) => handle(d)); -> leak!
  // Different anonymous arrow instances never match! Always store named/saved reference.

  return log;
}

/*
6. How it works internally / flow
   Internally `EventEmitter` stores an object map `_events[eventName]` holding either a single function
   or an array of functions. `emit()` loops through a snapshot copy of that array synchronously!
   `.once()` wraps your handler in an internal `onceWrapper` storing `.listener = fn` so `.off(ev, fn)`
   can still remove it before it ever fires.

7. Expected output
   Logs order #101 twice (persistent + once), #102 once (persistent only), #103 zero times after
   `.off()`, and the safely handled error message.

8. Edge cases and gotchas
   - Default max listeners per event is `10` (`emitter.setMaxListeners(n)` raises it when intended,
     but hitting the warning usually indicates a listener leak inside a request handler!).
   - Listeners execute **synchronously**, NOT on the next event loop tick!
   - An unhandled rejection inside an `async` listener won't automatically be caught by `.emit()`
     unless `{ captureRejections: true }` is passed to `new EventEmitter({ captureRejections: true })`.

9. Performance and security notes
   - Adding a new `.on()` listener on every HTTP request without cleaning it up in `res.on('close')`
     causes a fatal memory leak AND triggers `MaxListenersExceededWarning`.

10. Common follow-up questions
    Q1: Is `EventEmitter.emit()` asynchronous?
    A1: No! `emit()` invokes every listener synchronously in registration order before returning `true/false`.
    Q2: What happens if a listener throws synchronously inside `emit()`?
    A2: Subsequent listeners do NOT run and the error unwinds up to the caller of `emit()`.
    Q3: Difference between `emitter.on` and `emitter.prependListener`?
    A3: `prependListener` inserts the listener at the front of the array instead of the end.

11. Mistakes to avoid
    - Forgetting `emitter.on('error', ...)` on custom emitters/streams.
    - Trying to remove an inline anonymous arrow function with `.off()`.
    - Silencing `MaxListenersExceededWarning` instead of fixing the leak.

12. One-line answer
    `EventEmitter` provides synchronous pub-sub (`on`, `once`, `emit`, `off`), and if an `'error'`
    event is emitted with no `'error'` listener attached, Node throws and crashes the process.
*/


// ============================================================================
// QUESTION 12: Build your own EventEmitter / pub-sub from scratch (Medium)
// ============================================================================

/*
1. Question title + difficulty
   Build your own EventEmitter / pub-sub from scratch (Medium)

2. Why interviewers ask this
   Tests your grasp of closures, `Map`/`Set` data structures, edge-case mutation during iteration,
   and clean OOP design in JS.

3. What problem it solves
   Demonstrates the core Observer/Pub-Sub mechanism behind Node's event architecture and frontend event
   buses in just ~40 lines of zero-dependency JavaScript.

4. Explanation in simple English
   1. Keep a `Map<string, Set<Function>>` (or array) mapping each event name to its listener callbacks.
   2. `on(event, fn)`: inserts `fn` into the Set for `event` and returns `this` for chaining.
   3. `off(event, fn)`: deletes `fn` (or a `once` wrapper linked to `fn`) from the Set.
   4. `once(event, fn)`: creates a `wrapper(...args)` that calls `off(event, wrapper)` BEFORE calling `fn`
      so even if `fn` re-emits the same event, it only executes once!
   5. `emit(event, ...args)`: copies listeners (`[...set]`) before iterating so unsubscribing inside a
      listener never skips the next listener, and throws if `event === 'error'` has no listeners.

5. Code: a complete working example (Basic version + Production-style version)
*/

// BASIC VERSION: Minimal Pub-Sub
class BasicPubSub {
  constructor() {
    this.topics = new Map();
  }
  subscribe(topic, fn) {
    if (!this.topics.has(topic)) this.topics.set(topic, new Set());
    this.topics.get(topic).add(fn);
    return () => this.topics.get(topic)?.delete(fn); // Convenient unsubscribe handle
  }
  publish(topic, payload) {
    const subs = this.topics.get(topic);
    if (!subs) return false;
    for (const fn of [...subs]) fn(payload);
    return true;
  }
}

// IMPROVED PRODUCTION-STYLE VERSION: Full EventEmitter behavior (`on`, `once`, `off`, `emit`, `error`)
class CustomEventEmitter {
  #events = new Map(); // Private map storing event -> array of { fn, original }

  on(event, listener) {
    if (typeof listener !== "function") {
      throw new TypeError("Listener must be a function");
    }
    if (!this.#events.has(event)) {
      this.#events.set(event, []);
    }
    this.#events.get(event).push({ fn: listener, original: listener });
    return this; // Chainable API just like Node's EventEmitter
  }

  once(event, listener) {
    if (typeof listener !== "function") {
      throw new TypeError("Listener must be a function");
    }
    const wrapper = (...args) => {
      this.off(event, listener); // Remove BEFORE invoking so re-entrant emit won't repeat!
      listener.apply(this, args);
    };
    if (!this.#events.has(event)) {
      this.#events.set(event, []);
    }
    // Store `original` so `.off(event, listener)` works even before the once event fires
    this.#events.get(event).push({ fn: wrapper, original: listener });
    return this;
  }

  off(event, listener) {
    const list = this.#events.get(event);
    if (!list) return this;
    const filtered = list.filter((entry) => entry.original !== listener && entry.fn !== listener);
    if (filtered.length === 0) {
      this.#events.delete(event);
    } else {
      this.#events.set(event, filtered);
    }
    return this;
  }

  emit(event, ...args) {
    const list = this.#events.get(event);
    if (!list || list.length === 0) {
      if (event === "error") {
        const err = args[0] instanceof Error ? args[0] : new Error(String(args[0] ?? "Unhandled error"));
        throw err; // Match Node's fatal unhandled 'error' contract
      }
      return false;
    }
    // Snapshot copy prevents bugs when a `once` listener mutates the array mid-iteration
    for (const entry of [...list]) {
      entry.fn.apply(this, args);
    }
    return true;
  }

  listenerCount(event) {
    return this.#events.get(event)?.length ?? 0;
  }
}

/*
6. How it works internally / flow
   Storing `{ fn, original }` lets `.once()` wrap execution while letting callers pass their original
   reference to `.off()`. Snapshot cloning (`[...list]`) protects iteration when `.once()` deletes
   itself during `.emit()`.

7. Expected output
   Shows both `BasicPubSub` and `CustomEventEmitter` running persistent, once, off, chaining,
   unhandled `'error'` catch verification, and listenerCount `0` after cleanup.

8. Edge cases and gotchas
   - Re-entrant `once`: deleting inside the wrapper BEFORE calling `listener(...args)` stops infinite
     recursion if `listener` calls `emit` on the same event!
   - Iterating directly over an array/Set while deleting inside `.once()` skips indices in naive `for`
     loops—always snapshot (`[...list]`).
   - Attaching duplicate function references: Node's array preserves duplicates and calls them twice,
     whereas `Set`-based implementations silently deduplicate.

9. Performance and security notes
   - Deleting empty keys (`this.#events.delete(event)`) avoids retaining dead event keys forever.

10. Common follow-up questions
    Q1: How is Pub-Sub different from EventEmitter (Observer)?
    A1: Observer directly couples subscribers to a specific emitter instance; Pub-Sub typically routes
        messages through a central broker (even across servers like Redis Pub/Sub).
    Q2: What happens if you remove a listener DURING an `emit()` loop?
    A2: In Node's `EventEmitter` (and our snapshot implementation), listeners already queued for that
        `emit()` call still finish, and future `emit()` calls exclude the removed listener.

11. Mistakes to avoid
    - Forgetting to support `.off(event, originalFn)` for a listener registered via `.once()`.
    - Mutating the listener array while looping over it by index.

12. One-line answer
    A custom `EventEmitter` maps event names to listener lists, copies the list during `emit` so
    self-removing `once` wrappers don't break iteration, and throws on unhandled `'error'` events.
*/

// --- Executable Demo ---
function main() {
  console.log("=== Q11: Built-in EventEmitter ===");
  console.log(demonstrateCoreEventEmitter());

  console.log("\n=== Q12: Custom Pub-Sub & EventEmitter ===");
  const pubsub = new BasicPubSub();
  const busLogs = [];
  const unsub = pubsub.subscribe("chat", (msg) => busLogs.push(`basic:${msg}`));
  pubsub.publish("chat", "hello");
  unsub();
  pubsub.publish("chat", "ignored");

  const custom = new CustomEventEmitter();
  const customLogs = [];
  const greet = (name) => customLogs.push(`on:${name}`);
  custom
    .on("join", greet)
    .once("join", (name) => customLogs.push(`once:${name}`))
    .emit("join", "Ravi");
  custom.emit("join", "Meera");
  custom.off("join", greet);
  custom.emit("join", "Ignored");

  let caughtUnhandledError = "";
  try {
    custom.emit("error", new Error("No listener error"));
  } catch (err) {
    caughtUnhandledError = err.message;
  }

  console.log({ busLogs, customLogs, remainingListeners: custom.listenerCount("join"), caughtUnhandledError });
}

main();
