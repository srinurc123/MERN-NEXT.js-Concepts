// ============================================================
// NODE.JS INTERVIEW PREP: 01 - Node.js Fundamentals
// ============================================================

/*
Q1. What is Node.js and what is the difference between Node.js and JavaScript?
- Difficulty: Easy
- What interviewer expects: Distinguishing language (JS) from runtime (Node.js) + V8/Libuv mention.
- Approach: Define JavaScript -> define Node.js -> explain how they work together.
- Step-by-step: JS is the syntax/spec (loops, Promises); Node.js embeds V8 + Libuv + OS APIs (`fs`, `http`) so JS runs on servers and CLIs outside browsers.
- Correct Answer: JavaScript is a programming language; Node.js is an open-source, cross-platform runtime environment built on Chrome's V8 engine that executes JS outside the browser.
- Common Mistake: Calling Node.js a programming language or a backend framework (Express/Nest are frameworks; Node is the runtime).
- Short Interview Answer: "JavaScript is the programming language, while Node.js is a cross-platform runtime environment built on V8 and Libuv that lets us run JavaScript outside the browser to build servers, APIs, and CLI tools."
*/

/*
Q2. What is the difference between Node.js and Browser JavaScript?
- Difficulty: Easy
- What interviewer expects: API differences (`window`/`document` vs `process`/`fs`/`Buffer`), module & security differences.
- Approach: Compare globals -> compare capabilities (DOM vs Filesystem/OS).
- Step-by-step: Browser sandboxes JS to UI/DOM (`window`, `document`, `localStorage`); Node gives server/OS access (`process`, `fs`, `http`, `Buffer`) with no DOM.
- Common Mistake: Saying "Node uses ES modules only and browser doesn't" (both support ESM, and `globalThis` works in both!).
- Short Interview Answer: "Both run JavaScript, but Browser JS has `window`, `document` (DOM), and `localStorage` and cannot access OS files directly. Node.js has no DOM—instead it provides `global`, `process`, `fs`, `http`, and `Buffer` to interact with the OS, files, and network."
*/
console.log("Q2 -> Has window?", typeof window !== "undefined", "| Has process?", typeof process !== "undefined");

/*
Q3. Why do we use Node.js, and when should you NOT use it?
- Difficulty: Easy / Medium
- What interviewer expects: Strong for I/O-heavy concurrent apps; weak for heavy CPU computation on the main thread.
- Approach: Explain non-blocking I/O advantage -> state CPU-heavy limitation.
- Common Mistake: Saying "Node.js is fastest for everything including video rendering or heavy math."
- Short Interview Answer: "We use Node.js for I/O-intensive apps like APIs, real-time chat, and streaming because its non-blocking, event-driven model handles thousands of concurrent connections with low memory. We avoid running heavy CPU tasks like video encoding on Node's main thread because it blocks the Event Loop."
*/

/*
Q4. What is the Node.js REPL and what does `_` do in it?
- Difficulty: Easy
- What interviewer expects: Read-Eval-Print Loop + quick testing + `_` holds last result.
- Short Interview Answer: "REPL stands for Read-Eval-Print Loop—an interactive Node shell launched by typing `node` with no filename to test JS expressions quickly. Inside REPL, `_` stores the result of the last evaluated expression."
*/
