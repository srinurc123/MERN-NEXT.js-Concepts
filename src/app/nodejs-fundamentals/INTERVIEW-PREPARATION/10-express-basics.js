/**
 * File: 10-express-basics.js
 * Install: npm install express
 * Topics Covered: Express Routing, req/res, Params, Query, Body Parsing, Middleware Order, Custom Logger
 * Node.js Version: Node.js 18+ (Express 4.x / Express 5.x compatible patterns)
 *
 * Manual test commands (once `express` is installed & run with `--serve`):
 *   curl "http://localhost:3000/users/42?fields=name,email"
 *   curl -X POST http://localhost:3000/users -H "Content-Type: application/json" -d '{"name":"Asha"}'
 *
 * Questions in this file:
 * (19) Express basics: routing, req, res, params, query and body
 * (20) Middleware: what it is, why order matters, and build a custom logger middleware
 */

"use strict";

function loadOptionalExpress() {
  try {
    return require("express");
  } catch {
    return null;
  }
}

// ============================================================================
// QUESTION 19: Express basics: routing, req, res, params, query and body (Easy)
// ============================================================================

/*
1. Question title + difficulty
   Express basics: routing, req, res, params, query and body (Easy)

2. Why interviewers ask this
   Express is the most common Node web framework in interviews. Interviewers check whether you know
   how Express simplifies raw `node:http` and where incoming data lives (`params` vs `query` vs `body`).

3. What problem it solves
   Eliminates manual URL parsing, chunk assembly, and verbose `writeHead` boilerplate when building
   web APIs.

4. Explanation in simple English
   - `app.get('/users/:id', handler)`: registers a route matching HTTP method + path pattern.
   - `req.params`: URL path variables (e.g., `/users/42` -> `{ id: "42" }` — ALWAYS strings!).
   - `req.query`: URL query string after `?` (e.g., `?role=admin&page=2` -> `{ role: "admin", page: "2" }`).
   - `req.body`: Parsed HTTP payload populated ONLY after registering `app.use(express.json())`!
   - `res`: Sends responses via `res.status(code).json(obj)`, `res.send(str)`, or `res.sendStatus(204)`.

5. Code: a complete working Express setup with line-by-line comments
*/

function createExpressApp(express) {
  const app = express();

  // Built-in JSON body parser middleware (WITHOUT this, `req.body` is undefined!)
  app.use(express.json({ limit: "100kb" }));

  // Route demonstrating params, query, and headers together
  app.get("/users/:id", (req, res) => {
    const userId = Number(req.params.id); // Remember: req.params.id is ALWAYS a string!
    if (Number.isNaN(userId)) {
      return res.status(400).json({ error: "User id must be numeric" });
    }

    const fields = req.query.fields ? String(req.query.fields).split(",") : ["id", "name"];
    const requestTag = req.get("x-request-id") || "none"; // Case-insensitive header lookup

    return res.status(200).json({
      user: { id: userId, name: "Asha" },
      selectedFields: fields,
      requestTag,
    });
  });

  // Route demonstrating req.body
  app.post("/users", (req, res) => {
    const { name } = req.body ?? {};
    if (!name) {
      return res.status(400).json({ error: "Body field 'name' is required" });
    }
    return res.status(201).json({ id: 43, name });
  });

  return app;
}

/*
6. How it works internally / flow
   Express stores registered routes and middleware layers inside an internal router stack (`app._router`
   in v4 / `app.router` in v5). When a `node:http` request arrives, Express enhances `(req, res)`
   prototypes (`req.params`, `res.json`, `res.status`) and steps through matching layers sequentially.

7. Expected output
   If `express` is installed, spins up the Express app on an ephemeral port and runs GET + POST checks;
   otherwise runs an architectural middleware-pipeline simulation verifying params/query/body flow.

8. Edge cases and gotchas
   - `req.body` is `undefined` unless `express.json()` runs BEFORE your route!
   - Repeated query param `?tag=a&tag=b` parses as an array `['a', 'b']`, so sanitize before `.split()`
     (type confusion vulnerability!).
   - Express 4 uses `path-to-regexp` wildcard syntax; Express 5 changed wildcard syntax (`/*splat`)
     and catches rejected `async` route errors automatically.

9. Performance and security notes
   - Always pass `{ limit: '100kb' }` (or similar) to `express.json()` so huge payloads don't exhaust memory.

10. Common follow-up questions
    Q1: `res.send()` vs `res.json()` vs `res.end()`?
    A1: `res.json` sets `Content-Type: application/json` and serializes objects (`null`/`false` too);
        `res.send` infers Content-Type from strings/Buffers/objects; `res.end` sends raw stream end with
        no automatic serialization.
    Q2: What happens if a route does `/users/:id` BEFORE `/users/me`?
    A2: `"me"` matches `:id` first! Always declare static specific routes BEFORE parameterized routes.

11. Mistakes to avoid
    - Registering `app.use(express.json())` AFTER your `app.post(...)` routes.
    - Calling `res.json()` twice without `return`.

12. One-line answer
    Express routes incoming HTTP requests using `req.params` (path segments), `req.query` (query
    strings), and `req.body` (parsed by `express.json()`), replying cleanly via `res.status().json()`.
*/


// ============================================================================
// QUESTION 20: Middleware: what it is, why order matters, and build a custom logger middleware (Easy)
// ============================================================================

/*
1. Question title + difficulty
   Middleware: what it is, why order matters, and build a custom logger middleware (Easy)

2. Why interviewers ask this
   Middleware IS Express's execution model. Misordering auth, body parsers, routes, and error
   handlers causes security holes and broken error JSON responses.

3. What problem it solves
   Lets you share cross-cutting logic—logging, auth, validation, rate limiting, error handling—without
   copy-pasting it into every endpoint.

4. Explanation in simple English
   - A middleware function has signature `(req, res, next)`. It can inspect/modify `req` and `res`, end
     the response immediately, OR call `next()` to pass control to the next layer.
   - Why ORDER matters: Express executes middleware strictly top-to-bottom in registration order!
     Recommended order:
     1. Security & Logging middleware (`helmet`, request logger)
     2. Body parsers (`express.json()`)
     3. Public routes (`/health`, `/login`)
     4. Auth guard (`requireAuth`)
     5. Protected routes (`/api/...`)
     6. 404 Not Found catch-all
     7. 4-arg Error handler `(err, req, res, next)` (MUST be last!)

5. Code: Basic Logger Middleware -> Improved Production Logger Middleware (with `res.on('finish')` & Request ID)
*/

const crypto = require("node:crypto");

// BASIC VERSION: Logs method & URL immediately on arrival
function basicLoggerMiddleware(req, _res, next) {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next(); // Crucial! Forgetting next() hangs the request forever!
}

// IMPROVED PRODUCTION-STYLE VERSION: Attaches Request ID + logs status code & exact duration on finish!
function productionLoggerMiddleware(logFn = console.log) {
  return (req, res, next) => {
    const startNs = process.hrtime.bigint(); // Monotonic high-res timer (immune to clock jumps!)
    const requestId = req.headers?.["x-request-id"] || crypto.randomUUID();

    req.requestId = requestId;
    if (typeof res.setHeader === "function") {
      res.setHeader("X-Request-Id", requestId);
    }

    // Wait until response finishes sending so we know the final statusCode & latency!
    res.on("finish", () => {
      const durationMs = Number(process.hrtime.bigint() - startNs) / 1e6;
      logFn({
        requestId,
        method: req.method,
        path: req.originalUrl || req.url,
        status: res.statusCode,
        durationMs: Number(durationMs.toFixed(2)),
      });
    });

    next();
  };
}

// Lightweight runnable pipeline simulator (runs even if `express` npm package is not yet installed!)
async function runMiddlewarePipelineSimulation(layers, req, res) {
  let index = 0;
  async function next(err) {
    if (err) throw err;
    const layer = layers[index++];
    if (!layer) return;
    await layer(req, res, next);
  }
  await next();
}

/*
6. How it works internally / flow
   Calling `next()` advances Express's router cursor to the next matching middleware in registration
   order. Subscribing to `res.on('finish')` runs after the socket flushes the final status & headers,
   capturing true end-to-end latency regardless of which downstream route answered.

7. Expected output
   Logs structured `{ requestId, method, path, status, durationMs }` when the response finishes,
   demonstrating how `next()` chains middlewares cleanly in registration order.

8. Edge cases and gotchas
   - Forgetting `next()` inside a non-terminating middleware leaves HTTP clients hanging indefinitely.
   - Code AFTER `next()` runs when downstream calls return synchronously, NOT necessarily after async
     route handlers finish—so always use `res.on('finish')` for timing/status logging!
   - Placing `404` catch-all middleware BEFORE routes causes every endpoint to return 404!

9. Performance and security notes
   - Never log sensitive headers (`Authorization`, `Cookie`) or raw password fields from `req.body`!
   - Prefer `process.hrtime.bigint()` or `performance.now()` over `Date.now()` for request timing.

10. Common follow-up questions
    Q1: Difference between application-level (`app.use`) and router-level (`router.use`) middleware?
    A1: `app.use` runs for all paths (or matched prefixes) on the app; `router.use` scopes middleware
        only to endpoints mounted on that sub-router.
    Q2: What happens if you call `next('route')`?
    A2: Express skips the remaining callbacks for the current route pattern and jumps to the next route.

11. Mistakes to avoid
    - Registering `express.json()` after routes that read `req.body`.
    - Placing error middleware or 404 handler at the top of `app.js`.
    - Logging before `next()` and expecting `res.statusCode` to reflect route outcome.

12. One-line answer
    Express middleware `(req, res, next)` forms an ordered pipeline executed top-to-bottom, where
    a production logger attaches a request ID and logs latency/status inside `res.on('finish')`.
*/

// --- Executable Demo ---
async function main() {
  const express = loadOptionalExpress();
  if (express) {
    console.log("=== Q19/Q20: Live Express Server Self-Test ===");
    const logs = [];
    const liveApp = express();
    liveApp.use(productionLoggerMiddleware((entry) => logs.push(entry)));
    liveApp.use(createExpressApp(express));

    const server = await new Promise((res) => {
      const s = liveApp.listen(0, "127.0.0.1", () => res(s));
    });
    const port = server.address().port;
    try {
      const r1 = await fetch(`http://127.0.0.1:${port}/users/42?fields=name`);
      const r2 = await fetch(`http://127.0.0.1:${port}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Kiran" }),
      });
      console.log("GET /users/42:", r1.status, await r1.json());
      console.log("POST /users:", r2.status, await r2.json());
      console.log("Captured middleware logs:", logs);
    } finally {
      await new Promise((res) => server.close(res));
    }
    return;
  }

  console.log("=== Q19/Q20: Express Not Installed Locally — Running Pipeline Simulation ===");
  console.log("(Tip: run `npm install express` to test the real Express app directly.)");
  const { EventEmitter } = require("node:events");
  const logs = [];
  const fakeReq = { method: "GET", url: "/users/42?fields=name", headers: {} };
  const fakeRes = Object.assign(new EventEmitter(), {
    statusCode: 200,
    headers: {},
    setHeader(k, v) {
      this.headers[k] = v;
    },
    json(payload) {
      this.body = payload;
      this.emit("finish");
    },
  });

  await runMiddlewarePipelineSimulation(
    [
      productionLoggerMiddleware((entry) => logs.push(entry)),
      (req, _res, next) => {
        basicLoggerMiddleware(req, _res, next);
      },
      (_req, res) => {
        res.statusCode = 200;
        res.json({ ok: true, id: 42 });
      },
    ],
    fakeReq,
    fakeRes
  );

  console.log("Simulated response:", fakeRes.statusCode, fakeRes.body);
  console.log("Simulated production logger output:", logs);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
