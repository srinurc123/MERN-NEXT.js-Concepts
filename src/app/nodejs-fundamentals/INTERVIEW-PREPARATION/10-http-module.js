// ============================================================
// NODE.JS INTERVIEW PREP: 10 - The `http` Module
// ============================================================

/*
Q1. How do you create a basic HTTP server in Node.js and send JSON responses?
- Difficulty: Easy
- What interviewer expects: `http.createServer((req, res) => ...)` + `Content-Type: application/json` + `JSON.stringify` + `res.end()`.
- Short Interview Answer: "We call `http.createServer((req, res) => ...)` and `server.listen(port)`. Inside the handler, we set the status code and `'Content-Type': 'application/json'` header via `res.writeHead()`, pass `JSON.stringify(data)` to `res.end()`, and always ensure `res.end()` runs on every path."
*/

/*
Q2. How do you read a POST request body in pure `node:http` (without Express)?
- Difficulty: Medium
- What interviewer expects: `req` is a Readable stream -> collect chunks -> `Buffer.concat` -> `JSON.parse` (or `for await (const chunk of req)`).
- Short Interview Answer: "In raw `node:http`, `req` is a Readable stream so `req.body` does not exist. We collect incoming `Buffer` chunks via `for await (const chunk of req)` (or `req.on('data')`/`'end'`), combine them with `Buffer.concat`, convert to UTF-8, and parse JSON inside `try/catch`."
*/

/*
Q3. What causes `ERR_HTTP_HEADERS_SENT` ("Cannot set headers after they are sent")?
- Difficulty: Easy / Medium
- What interviewer expects: Writing/ending a response twice (often forgetting `return` on early response).
- Short Interview Answer: "It happens when code calls `res.setHeader()`, `res.writeHead()`, or `res.end()` AFTER the response has already been sent—most commonly from forgetting `return` on an early `if (!valid) res.end(...)` branch."
*/
