// ============================================================
// NODE.JS INTERVIEW PREP: 13 - Output-Based Questions
// ============================================================

// 1. Event Loop: Sync + nextTick + Promise + setTimeout + setImmediate inside I/O
const fs = require("node:fs");

console.log("1A: Start");
setTimeout(() => console.log("1F: Top-level setTimeout 0"), 0);
Promise.resolve().then(() => console.log("1D: Promise"));
process.nextTick(() => console.log("1C: nextTick"));
console.log("1B: End");
// Output: 1A -> 1B -> 1C -> 1D -> 1F (nextTick beats Promise; both beat Timer!)

// 2. Inside I/O Callback: setImmediate vs setTimeout(0)
fs.readFile(__filename, () => {
  setTimeout(() => console.log("2B: setTimeout inside fs"), 0);
  setImmediate(() => console.log("2A: setImmediate inside fs"));
});
// Output: 2A ALWAYS prints before 2B because Check phase follows Poll!

// 3. `exports` vs `module.exports` simulation
function simulateExportBug() {
  const mod = { exports: { a: 1 } };
  let exp = mod.exports;
  exp.b = 2;
  exp = { c: 3 }; // Only reassigns local `exp`!
  console.log("3. Returned module.exports:", mod.exports); // { a: 1, b: 2 }
}
simulateExportBug();

// 4. `path.join` vs `path.resolve`
const path = require("node:path");
console.log("4a. path.join('/a', '/b'):", path.join("/a", "/b"));       // \a\b (or /a/b)
console.log("4b. path.resolve('/a', '/b'):", path.resolve("/a", "/b")); // C:\b (or /b)

// 5. `Buffer.from` byte length vs string length
const s = "Hi 🚀";
console.log("5. str.length:", s.length, "| Buffer.byteLength:", Buffer.byteLength(s)); // 5 vs 7

// 6. `EventEmitter.emit()` runs SYNCHRONOUSLY!
const { EventEmitter } = require("node:events");
const bus = new EventEmitter();
bus.on("ping", () => console.log("6B: Event listener"));
console.log("6A: Before emit");
bus.emit("ping");
console.log("6C: After emit");
// Output: 6A -> 6B -> 6C

// 7. `process.env` boolean trap!
const fakeEnv = { DEBUG: "false" };
console.log("7. Boolean('false'):", Boolean(fakeEnv.DEBUG), "| Correct check:", fakeEnv.DEBUG === "true"); // true | false
