// ============================================================
// 1. CONCEPT NAME: Creating a Basic HTTP Server (`node:http`)
// ============================================================

/*
2. WHAT IS IT?
Node's built-in `node:http` module lets you create a real web server without
any external framework!
- `http.createServer((req, res) => { ... })`: Registers a request handler that
  runs on every incoming HTTP request (`req` = IncomingMessage, `res` = ServerResponse).
- `server.listen(port, callback)`: Starts listening for connections on that port.

3. WHY DO WE NEED IT?
Even if you later use Next.js or frameworks, they all run on top of `node:http`
under the hood. Understanding `createServer`, `req`, and `res.end()` is fundamental
for Node.js interviews.

4. WHAT PROBLEM DOES IT SOLVE?
Turns a JavaScript script into a live HTTP server that accepts browser/client
requests and sends responses.

5. SIMPLE REAL-LIFE ANALOGY
Opening a restaurant counter (`server.listen(3000)`): whenever a customer walks up
(`req`), your staff prepares an order and hands it back (`res.end("...")`).

6. BASIC SYNTAX
const http = require("node:http");
const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Hello from Node HTTP Server!");
});
// In real apps: server.listen(3000, () => console.log("Listening on 3000"));
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const http = require("node:http");

// Example 1 & 2: Creating a Real HTTP Server, Testing It with `http.get`, and Closing Cleanly
const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(`Hello! You requested ${req.method} ${req.url}`);
});

// Using port 0 asks OS for any free port; self-test then close so script exits cleanly!
server.listen(0, "127.0.0.1", () => {
  const { port } = server.address();
  console.log(`1. Server listening at http://127.0.0.1:${port}`);

  http.get(`http://127.0.0.1:${port}/welcome`, (clientRes) => {
    let body = "";
    clientRes.on("data", (chunk) => { body += chunk; });
    clientRes.on("end", () => {
      console.log("2. Status:", clientRes.statusCode, "| Body:", body);
      server.close(() => console.log("3. Server closed cleanly."));
    });
  });
});

/*
8. LINE-BY-LINE EXPLANATION
- `http.createServer` creates an `http.Server` (which extends `EventEmitter`!).
- Inside the callback, `res.writeHead(200, ...)` sets status + headers, and
  `res.end(...)` sends the body AND finishes the response.
- `server.listen(0, "127.0.0.1", ...)` starts listening; `http.get` sends a real
  HTTP request to it, reads the response, and `server.close()` shuts it down.

9. EXPECTED OUTPUT
1. Server listening at http://127.0.0.1:<port>
2. Status: 200 | Body: Hello! You requested GET /welcome
3. Server closed cleanly.

10. HOW NODE.JS EXECUTES THIS
Libuv opens a TCP socket on the chosen port and emits `"request"` events into
the Event Loop Poll phase whenever a client connects.

11. COMMON MISTAKES
- Mistake 1: Forgetting `res.end()` -> the browser/client spins forever until timeout!
- Mistake 2: Starting two servers on the same port `3000` -> crashes with `EADDRINUSE`!

12. WHEN TO USE IT IN REAL PROJECTS
Lightweight health endpoints, internal microservices, learning HTTP internals,
or understanding what frameworks wrap.

13. IMPORTANT INTERVIEW POINTS
1. What are `req` and `res` in `http.createServer((req, res) => ...)`?
   `req` is an `http.IncomingMessage` (Readable stream); `res` is an `http.ServerResponse`
   (Writable stream).
2. Why MUST every request path call `res.end()`? It signals the HTTP response is complete.

14. QUICK REVISION NOTES
- `http.createServer((req, res) => ...)` + `server.listen(port)`.
- Always call `res.end()` on every code path.
- `EADDRINUSE` means another process is already using that port.

15. PRACTICE EXERCISES
1. Change port `0` to `3000` locally, remove `server.close()`, and open `http://localhost:3000` in your browser!
2. Return `<h1>Hello</h1>` with `"Content-Type": "text/html"`.
*/
