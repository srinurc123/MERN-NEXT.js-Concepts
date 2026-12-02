/**
 * 1. CONCEPT NAME
 * Memory Leaks, `process.memoryUsage()`, and Diagnostics (`--inspect`)
 *
 * 2. WHAT IS IT?
 * Understanding how Node.js monitors RAM with `process.memoryUsage()`, what causes
 * memory leaks in long-running Node servers, and how to inspect them (`--inspect`).
 *
 * 3. WHY DO WE NEED IT?
 * Browser pages close after minutes, whereas a Node.js backend stays running for days or
 * weeks! Even a small leak (unbounded cache array or forgotten listener) grows until the
 * process crashes with `FATAL ERROR: JavaScript heap out of memory`.
 *
 * 4. REAL-LIFE ANALOGY
 * Never emptying the office shredder bin: everything works fine for the first hour,
 * until days later the room fills up and everyone stops working.
 *
 * 5. `process.memoryUsage()` FIELDS
 * - `rss` (Resident Set Size): Total memory allocated for the Node process in OS RAM.
 * - `heapTotal`: V8's currently allocated heap size.
 * - `heapUsed`: Memory actually occupied by live JS objects (watch this for leaks!).
 * - `external`: Memory used by C++ objects bound to JS (e.g., Buffers).
 */

const { EventEmitter } = require("node:events");

// 1. Inspecting live Node.js memory in MB
function formatMb(bytes) {
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}
const mem = process.memoryUsage();
console.log("1. Memory Snapshot:", {
  rss: formatMb(mem.rss),
  heapTotal: formatMb(mem.heapTotal),
  heapUsed: formatMb(mem.heapUsed),
  external: formatMb(mem.external),
});

// 2. Common Leak Pattern #1: Unbounded global/module cache -> Fixed with bounded size or Map eviction
const MAX_CACHE = 3;
const cache = new Map();
function setBoundedCache(key, val) {
  if (cache.has(key)) cache.delete(key);
  cache.set(key, val);
  if (cache.size > MAX_CACHE) {
    const oldestKey = cache.keys().next().value; // FIFO/LRU-style eviction
    cache.delete(oldestKey);
  }
}
["a", "b", "c", "d"].forEach((k) => setBoundedCache(k, k.toUpperCase()));
console.log("2. Bounded Cache Keys (never grows unbounded):", [...cache.keys()]);

// 3. Common Leak Pattern #2: Forgotten EventEmitter listeners per request
const bus = new EventEmitter();
function handleOneRequest() {
  const onDone = () => {};
  bus.on("done", onDone);
  // Always clean up per-request listeners (or use bus.once):
  bus.off("done", onDone);
}
handleOneRequest();
console.log("3. Listener count after cleanup:", bus.listenerCount("done"));

/*
 * 6. COMMON LEAK CAUSES & INTERVIEW CHECKLIST
 * - Top 4 Node memory leak causes:
 *   1) Unbounded module-level arrays/Objects/Maps acting as caches without eviction/TTL.
 *   2) Forgotten `setInterval` timers or EventEmitter listeners inside HTTP handlers.
 *   3) Global variables accumulating request objects (`global.logs.push(req)`).
 *   4) Closures accidentally retaining large Buffers or DB payloads after the request ends.
 * - Diagnostics: Start Node with `node --inspect app.js` and capture two Heap Snapshots in
 *   Chrome DevTools -> Memory tab ("Comparison" view) to spot growing objects.
 */
