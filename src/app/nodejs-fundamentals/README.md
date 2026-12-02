# Node.js Fundamentals & Interview Preparation Library

A complete, practical Node.js learning library built for a developer with **~1 year of experience** preparing for Node.js technical interviews—focused strictly on **Node.js fundamentals and built-in capabilities** (no Express, MongoDB, Redis, or framework boilerplate).

---

## What is Node.js?

**Node.js** is an open-source, cross-platform JavaScript **runtime environment** (powered by Chrome's **V8** engine and **Libuv**) that executes JavaScript outside the browser—enabling non-blocking, event-driven servers, file utilities, and CLI tools.

---

## Complete Learning Roadmap & Recommended Order

| Step | Folder | What You Learn |
| :--- | :--- | :--- |
| **1** | [01-fundamentals](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nodejs-fundamentals/01-fundamentals) | What Node is, Node vs JS vs Browser, V8 & Libuv, single-threaded non-blocking I/O, event-driven architecture, `worker_threads`/`cluster` overview, REPL & versions |
| **2** | [02-npm-and-project-setup](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nodejs-fundamentals/02-npm-and-project-setup) | `npm init`, `package.json` vs `package-lock.json`, `npm` commands & `node_modules`, scripts & `npx`, `dependencies` vs `devDependencies`, SemVer |
| **3** | [03-modules](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nodejs-fundamentals/03-modules) | Built-in/custom/third-party modules, CommonJS (`require`/`module.exports`), `exports` vs `module.exports`, ES Modules (`import`/`export`), CJS vs ESM, module caching |
| **4** | [04-core-modules](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nodejs-fundamentals/04-core-modules) | `crypto` (UUID, SHA-256, `scrypt`, HMAC), `fetch` & `AbortController`, `URL`, `Buffer` intro, `util.promisify`, `process`, `timers` |
| **5** | [05-filesystem](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nodejs-fundamentals/05-filesystem) | `fs` sync vs callback vs `fs/promises`, reading, writing, appending, deleting/renaming files, creating/listing/removing directories |
| **6** | [06-path-and-os](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nodejs-fundamentals/06-path-and-os) | `path.join` vs `path.resolve`, `basename`/`dirname`/`extname`, `parse`/`normalize`, `os` diagnostics (`cpus`, `freemem`, `platform`, `uptime`) |
| **7** | [07-events](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nodejs-fundamentals/07-events) | `EventEmitter` (`on`, `emit`), `once`, `removeListener`/`removeAllListeners`, extending `EventEmitter` |
| **8** | [08-asynchronous-javascript-in-node](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nodejs-fundamentals/08-asynchronous-javascript-in-node) | Sync vs async, error-first callbacks & callback hell, Promises & chaining, `async/await`, sequential vs parallel, `all`/`allSettled`/`race`/`any` |
| **9** | [09-event-loop](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nodejs-fundamentals/09-event-loop) | Call Stack & queues, Event Loop phases, `nextTick` vs `Promise` vs `setTimeout` vs `setImmediate`, blocking the Event Loop, 6 output puzzles |
| **10** | [10-buffers-and-streams](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nodejs-fundamentals/10-buffers-and-streams) | `Buffer.from`/`alloc`/encoding, 4 stream types, Readable/Writable events, `pipe`/`pipeline` for large files, Buffer vs Stream & backpressure |
| **11** | [11-http-module](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nodejs-fundamentals/11-http-module) | Creating HTTP server, reading methods/URLs/headers/body, status codes & JSON responses, basic pure-Node routing |
| **12** | [12-process-and-environment](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nodejs-fundamentals/12-process-and-environment) | `process.argv`/`cwd`/`pid`/`exit`, `process.env` & `.env`/`--env-file`, `process.nextTick`, graceful shutdown (`SIGINT`/`SIGTERM`) |
| **13** | [13-error-handling](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nodejs-fundamentals/13-error-handling) | Error types, `try/catch/finally`, custom errors, async error handling, `unhandledRejection` & `ENOENT`/`EADDRINUSE`, memory leaks & diagnostics, debugging |
| **14** | [14-practical-examples](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nodejs-fundamentals/14-practical-examples) | Safe JSON file helper, CLI Notes app, reusable EventEmitter logger, file-backed Task HTTP server |
| **15** | [INTERVIEW-PREPARATION](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nodejs-fundamentals/INTERVIEW-PREPARATION) | 12 topic Q&A files + difference questions, output puzzles, 23 coding problems, and real-world scenarios (16 files total) |

---

## How to Run Examples & Practice

1. Run any file directly with Node.js (all examples are self-contained and clean up temporary files automatically):
   ```bash
   node src/app/nodejs-fundamentals/09-event-loop/event-loop-output-examples.js
   ```
2. Read sections 1–6 (What, Why, Analogy, Syntax), predict the output of section 7, then run `node` to verify.
3. Track completed concepts in [PROGRESS-CHECKLIST.md](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nodejs-fundamentals/PROGRESS-CHECKLIST.md).

---

## How to Prepare for Interviews

1. **Master the 16 Difference Questions** in [14-practical-nodejs-questions.js](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nodejs-fundamentals/INTERVIEW-PREPARATION/14-practical-nodejs-questions.js) (Node vs JS, Browser vs Node, CJS vs ESM, `exports` vs `module.exports`, `nextTick` vs `Promise`, `setTimeout` vs `setImmediate`, Buffer vs Stream, `npm` vs `npx`).
2. **Trace Event Loop Puzzles** in [09-event-loop/event-loop-output-examples.js](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nodejs-fundamentals/09-event-loop/event-loop-output-examples.js) and [13-output-based-questions.js](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nodejs-fundamentals/INTERVIEW-PREPARATION/13-output-based-questions.js).
3. **Code the 21 Core Tasks** in [15-coding-problems.js](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nodejs-fundamentals/INTERVIEW-PREPARATION/15-coding-problems.js) from scratch (async file CRUD, JSON read/write, EventEmitter, streaming copy, pure `http` JSON routes).
