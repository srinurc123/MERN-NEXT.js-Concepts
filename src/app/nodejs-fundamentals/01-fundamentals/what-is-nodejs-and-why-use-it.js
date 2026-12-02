// ============================================================
// 1. CONCEPT NAME: What is Node.js & Why Do We Use It?
// ============================================================

/*
2. WHAT IS IT?
Node.js is an open-source, cross-platform JavaScript **runtime environment**
(built on Chrome's V8 engine) that lets you run JavaScript **outside** the browser—
such as on servers, command-line tools, and build scripts.

3. WHY DO WE NEED IT?
Historically, JavaScript could only run inside a web browser to make buttons
interactive. Developers had to use a completely different language (Java, PHP,
Python) for the backend. Node.js lets you build fast backends and CLI tools
using JavaScript too.

4. WHAT PROBLEM DOES IT SOLVE?
- One language (JavaScript) across frontend, backend, and tooling.
- Handles thousands of concurrent network/file requests efficiently with low
  memory overhead using non-blocking, event-driven I/O.

5. SIMPLE REAL-LIFE ANALOGY
Think of JavaScript as a skilled chef and the Browser as a food-truck kitchen.
Node.js builds a full restaurant kitchen outside the truck so the same chef can
now run the entire backend operation (files, servers, APIs).

6. BASIC SYNTAX
// Save as `hello.js` and run in terminal: `node hello.js`
console.log("Hello from Node.js!", process.version);
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1 (Simple): Checking Node.js Environment Info
function showNodeGreeting() {
  console.log("Running inside Node.js version:", process.version);
  console.log("Operating System:", process.platform);
}
showNodeGreeting();

// Example 2 (Real Node.js Usage): Reading Local System / Project Info via Built-in Modules
const path = require("path");
const os = require("os");

function showRuntimeReport() {
  const currentFile = path.basename(__filename);
  const freeMemoryMB = Math.round(os.freemem() / (1024 * 1024));
  console.log(`File "${currentFile}" running with ${freeMemoryMB} MB free RAM.`);
}
showRuntimeReport();

/*
8. LINE-BY-LINE EXPLANATION
- `process.version` reads the active Node.js version directly from Node's global `process`.
- `require("path")` and `require("os")` load Node's built-in modules (no `npm install` needed).
- `path.basename(__filename)` extracts the current filename safely.
- `os.freemem()` returns free RAM in bytes; dividing by `1024 * 1024` converts to MB.

9. EXPECTED OUTPUT
Running inside Node.js version: v22.x.x
Operating System: win32 (or linux / darwin)
File "what-is-nodejs-and-why-use-it.js" running with XXXX MB free RAM.

10. HOW NODE.JS EXECUTES THIS
Node passes this file to the V8 engine to compile & run JS, while `os` and `path`
connect to native C++ / OS capabilities unavailable in browser JavaScript.

11. COMMON MISTAKES
- Mistake: Calling Node.js a "programming language" or "framework."
  Correct: Node.js is a **runtime environment**; JavaScript is the language.

12. WHEN TO USE IT IN REAL PROJECTS
- REST/GraphQL APIs, real-time servers, CLI tools, and frontend build tooling (Next.js, Vite).
- Avoid for heavy CPU-crunching tasks (video encoding, ML training) on the main thread.

13. IMPORTANT INTERVIEW POINTS
1. Is Node.js a language or framework? Neither—it's a JS runtime built on V8 + Libuv.
2. Why is Node.js strong for I/O-heavy apps? Non-blocking, event-driven architecture.

14. QUICK REVISION NOTES
- Node.js = JavaScript runtime outside the browser (V8 + Libuv + built-in APIs).
- Ideal for I/O-intensive apps (APIs, file/network services, CLIs); weak for heavy CPU tasks.
- Lets teams share JavaScript across frontend and backend.

15. PRACTICE EXERCISES
1. Log `process.platform` and `process.arch` in a new `.js` script.
2. Use `os.cpus().length` to print how many CPU cores your machine has.
*/
