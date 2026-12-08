/**
 * File: 09-http-server.js
 * Topics Covered: Core node:http Server, Custom Router from Scratch, Methods, Status Codes, Headers, JSON Body Parsing
 * Node.js Version: Node.js 18+ (built-in global fetch() used to test the live server!)
 *
 * Manual test commands (if run with `node 09-http-server.js --serve`):
 *   curl http://localhost:3000/health
 *   curl -X POST http://localhost:3000/items -H "Content-Type: application/json" -d '{"name":"Notebook"}'
 *
 * Questions in this file:
 * (17) Create an HTTP server with the core http module
 * (18) Build a simple router from scratch: methods, status codes, headers and parsing a JSON body
 */

"use strict";

const http = require("node:http");
const { URL } = require("node:url");

// ============================================================================
// QUESTION 17: Create an HTTP server with the core http module (Easy)
// ============================================================================

/*
1. Question title + difficulty
   Create an HTTP server with the core http module (Easy)

2. Why interviewers ask this
   Frameworks like Express and Fastify sit on top of Node's `node:http`. Interviewers ask this to
   check if you know how requests arrive as Readable streams and responses leave as Writable streams.

3. What problem it solves
   Lets Node.js accept TCP HTTP/1.1 requests, inspect headers/URLs, and send status codes + bodies
   without needing any external framework dependency.

4. Explanation in simple English
   Step 1: `http.createServer((req, res) => { ... })` creates a server instance (an `EventEmitter`
           emitting `'request'`).
   Step 2: `req` (`IncomingMessage`) is a **Readable stream** holding `.method`, `.url`, and `.headers`.
   Step 3: `res` (`ServerResponse`) is a **Writable stream** letting you call `res.writeHead(status, headers)`
           and finish with `res.end(body)`.
   Step 4: Call `server.listen(port)` to bind the OS TCP port (pass `0` in tests for an ephemeral port).

5. Code: a complete working example with line-by-line comments
*/

function createBasicHttpServer() {
  return http.createServer((req, res) => {
    // WRONG WAY: Forgetting `res.end()` leaves the client browser spinning until timeout!
    // RIGHT WAY: Always set status + headers and call `res.end()`.
    if (req.url === "/hello" && req.method === "GET") {
      res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Hello from core node:http!\n");
      return;
    }

    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Not Found", path: req.url }));
  });
}

/*
6. How it works internally / flow
   Client TCP handshake -> OS kernel notifies libuv Poll phase -> Node's C++ llhttp parser parses raw
   HTTP status line & headers -> creates `(req, res)` -> emits `'request'` event -> your callback writes
   response bytes via `res.end()` -> kernel flushes socket.

7. Expected output
   Starts the basic server on an ephemeral port, fetches `/hello`, confirms status 200 and body,
   then closes cleanly.

8. Edge cases and gotchas
   - Calling `res.writeHead()` AFTER writing body chunks throws `ERR_HTTP_HEADERS_SENT`.
   - Sending two responses (`res.end()` twice or missing `return` after `res.end()`) crashes or throws
     `ERR_STREAM_WRITE_AFTER_END` / `ERR_HTTP_HEADERS_SENT`.
   - Always set `server.requestTimeout` / `headersTimeout` defaults awareness for slowloris protection.

9. Performance and security notes
   - Do not trust `req.headers['x-forwarded-for']` unless behind a trusted reverse proxy (nginx/ALB).

10. Common follow-up questions
    Q1: What is `server.listen(0)`?
    A1: Asks the OS kernel to assign any free ephemeral port—ideal for parallel automated tests!
    Q2: Can `http.createServer` handle HTTPS?
    A2: Use `node:https` (passing TLS `key` & `cert`) or terminate TLS at nginx/load balancer.

11. Mistakes to avoid
    - Forgetting `return` after `res.end()` inside an `if` branch, causing double-response crashes.
    - Never handling `server.on('error')` (e.g., `EADDRINUSE`).

12. One-line answer
    `http.createServer((req, res) => ...)` exposes incoming requests as Readable streams (`req`) and
    responses as Writable streams (`res`), requiring status, headers, and `res.end()`.
*/


// ============================================================================
// QUESTION 18: Build a simple router from scratch: methods, status codes, headers and parsing a JSON body (Medium)
// ============================================================================

/*
1. Question title + difficulty
   Build a simple router from scratch: methods, status codes, headers and parsing a JSON body (Medium)

2. Why interviewers ask this
   Reveals what `express.json()` and Express routing actually do under the hood: reading stream
   chunks, validating byte size, parsing JSON safely, and matching dynamic path params.

3. What problem it solves
   Shows how request routing, query strings, URL params (`/items/:id`), headers, and JSON body
   parsing work without magic framework black boxes.

4. Explanation in simple English
   Step 1: Parse `req.url` with `new URL(req.url, 'http://localhost')` to separate `pathname` and
           `searchParams`.
   Step 2: Collect POST/PUT/PATCH body chunks from the `req` stream (`for await (const chunk of req)`),
           guarding against giant payloads (`maxBytes`), concatenate with `Buffer.concat`, and `JSON.parse`.
   Step 3: Match `req.method` + URL pattern (including simple `:id` parameter extraction).
   Step 4: Return JSON consistently via a `sendJson(res, statusCode, payload)` helper.

5. Code: Basic Router + Production-Hardened Mini Router (with byte limit + param matching)
*/

// Helper: Parse JSON request body safely with max payload limit (protects against OOM attacks!)
async function parseJsonBody(req, maxBytes = 1024 * 1024) {
  const chunks = [];
  let total = 0;

  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) {
      const err = new Error("Payload Too Large");
      err.statusCode = 413;
      throw err;
    }
    chunks.push(chunk);
  }

  if (chunks.length === 0) return {};
  const raw = Buffer.concat(chunks).toString("utf8");
  try {
    return JSON.parse(raw);
  } catch {
    const err = new Error("Invalid JSON syntax");
    err.statusCode = 400;
    throw err;
  }
}

function sendJson(res, statusCode, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body), // Exact byte length, NOT string.length!
    ...extraHeaders,
  });
  res.end(body);
}

// IMPROVED PRODUCTION-STYLE ROUTER SERVER
function createRouterServer() {
  const items = new Map([[1, { id: 1, name: "Starter Kit" }]]);
  let nextId = 2;

  return http.createServer(async (req, res) => {
    try {
      const parsedUrl = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
      const { pathname, searchParams } = parsedUrl;
      const method = (req.method || "GET").toUpperCase();

      // GET /health
      if (method === "GET" && pathname === "/health") {
        return sendJson(res, 200, { status: "ok", uptimeSec: Math.round(process.uptime()) });
      }

      // GET /items?q=...
      if (method === "GET" && pathname === "/items") {
        const q = (searchParams.get("q") || "").toLowerCase();
        const list = [...items.values()].filter((it) => it.name.toLowerCase().includes(q));
        return sendJson(res, 200, { count: list.length, items: list });
      }

      // POST /items (parses JSON body from stream)
      if (method === "POST" && pathname === "/items") {
        const body = await parseJsonBody(req, 64 * 1024);
        if (!body.name || typeof body.name !== "string") {
          return sendJson(res, 422, { error: "Field 'name' (string) is required" });
        }
        const created = { id: nextId++, name: body.name.trim() };
        items.set(created.id, created);
        return sendJson(res, 201, created, { Location: `/items/${created.id}` });
      }

      // Dynamic param route: GET /items/:id
      const itemMatch = pathname.match(/^\/items\/(\d+)$/);
      if (method === "GET" && itemMatch) {
        const id = Number(itemMatch[1]);
        const found = items.get(id);
        return found ? sendJson(res, 200, found) : sendJson(res, 404, { error: "Item not found" });
      }

      return sendJson(res, 404, { error: `Route not found: ${method} ${pathname}` });
    } catch (err) {
      const status = err.statusCode || 500;
      return sendJson(res, status, { error: err.message });
    }
  });
}

/*
6. How it works internally / flow
   1. Incoming headers trigger `(req, res)` immediately BEFORE body arrives!
   2. `parseJsonBody` asynchronously pulls TCP body chunks from `req` via `for await...of` (respecting
      backpressure and aborting at `maxBytes` -> 413).
   3. Router matches method + normalized pathname -> delegates -> `sendJson` computes exact byte length
      and closes stream with `res.end()`.

7. Expected output
   Starts the router server on port 0, exercises GET /health (200), POST /items (201), GET /items/:id
   (200), invalid JSON (400), and unknown route (404), then shuts down cleanly.

8. Edge cases and gotchas
   - `req.url` may contain query strings (`/items?q=foo`), so comparing `req.url === '/items'` fails
     unless you strip queries using `new URL(req.url, base).pathname`!
   - Trailing slashes (`/items/` vs `/items`) or uppercase methods should be normalized cleanly.
   - Multi-byte UTF-8 JSON characters make `body.length` smaller than `Buffer.byteLength(body)`—using
     `body.length` truncates JSON on `Content-Length` mismatch!

9. Performance and security notes
   - Always enforce `maxBytes` during chunk collection (DoS defense).
   - Never reflect raw stack traces to clients in production 500 responses.

10. Common follow-up questions
    Q1: Why doesn't `req.body` exist on core `node:http` requests?
    A1: HTTP bodies stream asynchronously over TCP sockets; frameworks like Express read the stream
        for you via body-parser middleware (`express.json()`).
    Q2: What status code fits invalid JSON syntax vs missing required semantic fields?
    A2: `400 Bad Request` for malformed JSON syntax; `400` or `422 Unprocessable Entity` for valid JSON
        failing schema/business rules.

11. Mistakes to avoid
    - Doing `let data = ''; req.on('data', c => data += c)` without a byte limit or `Buffer.concat`.
    - Using `string.length` for `Content-Length`.

12. One-line answer
    A raw Node router parses `new URL(req.url)` for paths/queries, streams and bounds `req` chunks to
    parse JSON safely, dispatches by `(method, pathname)`, and responds via `res.writeHead` + `res.end`.
*/

// --- Executable Demo (self-tests both servers cleanly, or `--serve` keeps port 3000 open) ---
async function listenAsync(server, port = 0) {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => resolve(server.address().port));
  });
}

async function closeAsync(server) {
  return new Promise((resolve) => server.close(resolve));
}

async function main() {
  if (process.argv.includes("--serve")) {
    const server = createRouterServer();
    const port = await listenAsync(server, 3000);
    console.log(`Router running at http://127.0.0.1:${port} (Press Ctrl+C to stop)`);
    return;
  }

  console.log("=== Q17: Basic Core HTTP Server Test ===");
  const basicServer = createBasicHttpServer();
  const p1 = await listenAsync(basicServer, 0);
  try {
    const r1 = await fetch(`http://127.0.0.1:${p1}/hello`);
    console.log("GET /hello ->", r1.status, (await r1.text()).trim());
  } finally {
    await closeAsync(basicServer);
  }

  console.log("\n=== Q18: Custom Router + JSON Body Test ===");
  const routerServer = createRouterServer();
  const p2 = await listenAsync(routerServer, 0);
  const base = `http://127.0.0.1:${p2}`;
  try {
    const health = await (await fetch(`${base}/health`)).json();
    const created = await fetch(`${base}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Mechanical Keyboard" }),
    });
    const createdJson = await created.json();
    const fetchedById = await (await fetch(`${base}/items/${createdJson.id}`)).json();
    const badJson = await fetch(`${base}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad json",
    });

    console.log("Health:", health);
    console.log("POST /items status:", created.status, "body:", createdJson);
    console.log("GET /items/:id:", fetchedById);
    console.log("Invalid JSON status:", badJson.status, await badJson.json());
  } finally {
    await closeAsync(routerServer);
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
