// ============================================================
// 1. CONCEPT NAME: HTTP Responses (Status Codes, Headers, JSON)
// ============================================================

/*
2. WHAT IS IT?
Controlling what the server sends back via `res` (`http.ServerResponse`):
- **Status Codes**: `200` (OK), `201` (Created), `400` (Bad Request), `401` (Unauthorized),
  `404` (Not Found), `500` (Server Error).
- **Headers**: `res.setHeader("Content-Type", "application/json")` or `res.writeHead(200, { ... })`.
- **JSON Responses**: Set `Content-Type: application/json` and pass `JSON.stringify(obj)` to `res.end()`.

3. WHY DO WE NEED IT?
Clients (React `fetch`, mobile apps) check status codes (`res.ok`) and `Content-Type`
to know whether a request succeeded and how to parse the response!

4. WHAT PROBLEM DOES IT SOLVE?
Standardizes API responses instead of returning plain strings with status `200`
even when something failed!

5. SIMPLE REAL-LIFE ANALOGY
Putting the right stamp (`201 Created` / `404 Not Found`) and label (`application/json`)
on a package before handing it to the courier.

6. BASIC SYNTAX
function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const http = require("node:http");

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("X-Powered-By", "NodeJS-Core");
  res.end(JSON.stringify(payload));
}

const server = http.createServer((req, res) => {
  if (req.url === "/health") {
    return sendJson(res, 200, { status: "ok", uptime: process.uptime() });
  }
  return sendJson(res, 404, { error: "Route not found" });
});

server.listen(0, "127.0.0.1", async () => {
  const { port } = server.address();

  // Check both 200 and 404 responses using Node's built-in `fetch`!
  const okRes = await fetch(`http://127.0.0.1:${port}/health`);
  console.log("GET /health ->", okRes.status, await okRes.json());

  const missingRes = await fetch(`http://127.0.0.1:${port}/unknown`);
  console.log("GET /unknown ->", missingRes.status, await missingRes.json());

  server.close();
});

/*
8. LINE-BY-LINE EXPLANATION
- `sendJson` sets `res.statusCode`, sets `Content-Type` to `application/json`, and
  serializes `payload` with `JSON.stringify` inside `res.end()`.
- Built-in `fetch` (available globally in Node 18+) calls both endpoints cleanly.

9. EXPECTED OUTPUT
GET /health -> 200 { status: 'ok', uptime: ... }
GET /unknown -> 404 { error: 'Route not found' }

10. HOW NODE.JS EXECUTES THIS
`res.setHeader` queues headers until `res.end()` flushes the HTTP headers and body
to the TCP socket.

11. COMMON MISTAKES
- Mistake 1: Passing a JS object directly to `res.end({ ok: true })` -> throws
  `TypeError`! `res.end` only accepts `string` or `Buffer` (`JSON.stringify` first!).
- Mistake 2: Calling `res.setHeader(...)` AFTER `res.write()` / `res.end()` ->
  throws `ERR_HTTP_HEADERS_SENT` ("Cannot set headers after they are sent to the client")!

12. WHEN TO USE IT IN REAL PROJECTS
Extract a reusable `sendJson(res, status, data)` helper in any raw `node:http` server.

13. IMPORTANT INTERVIEW POINTS
1. Common HTTP status codes: `200` OK, `201` Created, `204` No Content, `400` Bad Request,
   `401` Unauthorized, `403` Forbidden, `404` Not Found, `500` Internal Server Error.
2. What causes `ERR_HTTP_HEADERS_SENT`? Trying to modify headers or call `res.end()`
   a second time after a response was already sent (often forgetting `return` before `res.end()`!).

14. QUICK REVISION NOTES
- Always set status + `Content-Type: application/json` BEFORE calling `res.end()`.
- `res.end()` only takes strings or Buffers—always `JSON.stringify()` objects.
- Always `return` after sending an early error response to avoid `ERR_HTTP_HEADERS_SENT`.

15. PRACTICE EXERCISES
1. Add a `204 No Content` route (note: `204` must call `res.end()` with NO body!).
2. Trigger and catch `ERR_HTTP_HEADERS_SENT` intentionally in a small test to recognize it.
*/
