// ============================================================
// NODE.JS INTERVIEW PREP: 14 - Practical & Difference Questions (All 16 Pairs)
// ============================================================

/*
Quick Reference of ALL 16 Essential Difference Questions:

1. Node.js vs JavaScript:
   JS is the programming language; Node.js is the runtime (V8 + Libuv) executing JS outside browsers.
2. Node.js vs Browser JS:
   Browser has `window`, `document` (DOM), `localStorage`; Node has `process`, `fs`, `http`, `Buffer` (no DOM).
3. CommonJS vs ES Modules:
   CJS (`require/module.exports`) is sync/dynamic with `__dirname`; ESM (`import/export`) is static, strict by default, supports top-level `await`.
4. `require` vs `import`:
   `require` runs synchronously anywhere (even inside `if`); `import` is static top-level (or dynamic `import()` returning Promise).
5. `exports` vs `module.exports`:
   `exports` starts as a reference to `module.exports`; `require()` returns `module.exports`. Reassigning `exports = x` fails!
6. Synchronous vs Asynchronous:
   Sync waits step-by-step; Async starts I/O and handles completion later without waiting.
7. Blocking vs Non-Blocking:
   Blocking freezes the single JS thread until finished (`readFileSync`); Non-blocking offloads to Libuv so Node keeps running.
8. Callbacks vs Promises:
   Callbacks use `(err, data)` and nest into callback hell; Promises chain flatly with `.then()` and centralized `.catch()`.
9. Promises vs `async/await`:
   `async/await` is syntactic sugar over Promises letting async code read linearly with `try/catch`.
10. `setTimeout(fn, 0)` vs `setImmediate(fn)`:
    Timers phase vs Check phase; inside an I/O callback (Poll), `setImmediate` ALWAYS runs before `setTimeout(fn, 0)`.
11. `process.nextTick` vs Promise callbacks:
    Both run before the Event Loop continues, but `process.nextTick` queue drains strictly BEFORE Promise microtasks.
12. `Buffer` vs `Stream`:
    Buffer loads all binary bytes into RAM at once; Stream processes small chunks sequentially (tiny RAM!).
13. Readable vs Writable streams:
    Readable emits data (`createReadStream`, `req`, `"data"`/`"end"`); Writable accepts data (`createWriteStream`, `res`, `.write()`/`.end()`/`"finish"`).
14. `fs` sync vs async methods:
    `*Sync` blocks the Event Loop (startup/CLIs only); async (`fs/promises`) runs non-blockingly via Libuv.
15. `process.env` vs `process.argv`:
    `process.env` = environment variable key-value strings; `process.argv` = CLI arguments array (`slice(2)`).
16. `npm` vs `npx`:
    `npm` installs/manages packages & runs scripts; `npx` executes package CLIs directly without global installation.
*/

console.log("All 16 essential Node.js comparison pairs reviewed cleanly.");
