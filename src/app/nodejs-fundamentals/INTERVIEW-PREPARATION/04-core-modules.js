// ============================================================
// NODE.JS INTERVIEW PREP: 04 - Core Modules (`os`, `url`, `crypto`, `util`, `timers`)
// ============================================================

/*
Q1. How do you parse a relative `req.url` with query params cleanly in Node.js?
- Difficulty: Easy
- What interviewer expects: `new URL(req.url, "http://localhost")` + `searchParams.get()`.
- Common Mistake: Calling `new URL("/users?page=2")` without a base URL (throws `Invalid URL`!).
- Short Interview Answer: "Because `req.url` doesn't include a domain, I pass a base URL to the built-in WHATWG `URL` constructor: `new URL(req.url, 'http://localhost')`, then read `pathname` and `searchParams.get('key')`."
*/
const parsed = new URL("/items?tag=node&page=2", "http://localhost");
console.log("Q1 ->", parsed.pathname, parsed.searchParams.get("tag"), parsed.searchParams.get("page"));

/*
Q2. What does `util.promisify()` do?
- Difficulty: Easy / Medium
- What interviewer expects: Converts Node error-first `(err, data)` callback functions into Promise functions.
- Short Interview Answer: "`util.promisify(fn)` wraps an older error-first `(err, result)` callback function and returns a Promise-based function so we can use it cleanly with `async/await`."
*/

/*
Q3. How do you generate secure random IDs/tokens or hashes using `node:crypto`?
- Difficulty: Easy / Medium
- What interviewer expects: `crypto.randomUUID()`, `crypto.randomBytes()`, `createHash("sha256")`, never `Math.random()`.
- Short Interview Answer: "We use `node:crypto` instead of `Math.random()` because it uses OS cryptographic randomness—`crypto.randomUUID()` for UUIDs, `crypto.randomBytes(16).toString('hex')` for tokens, and `crypto.createHash('sha256')` for one-way hashes (or `crypto.scrypt` for passwords)."
*/
const crypto = require("node:crypto");
console.log("Q3 UUID:", crypto.randomUUID());

/*
Q4. Which `node:os` methods are commonly used in server diagnostics?
- Difficulty: Easy
- What interviewer expects: `os.platform()`, `os.cpus().length`, `os.freemem()`, `os.totalmem()`, `os.hostname()`, `os.uptime()`, `os.tmpdir()`.
- Short Interview Answer: "`os.platform()` and `os.arch()` identify the OS/CPU, `os.cpus().length` gives core count, `os.freemem()`/`os.totalmem()` report memory in bytes, `os.uptime()` gives machine uptime, and `os.tmpdir()` provides the safe temp folder path."
*/
const os = require("node:os");
console.log("Q4 OS:", os.platform(), "| CPUs:", os.cpus().length);
