/**
 * File: 11-express-advanced.js
 * Install: npm install express
 * Topics Covered: Error-Handling Middleware, Async Errors, Centralized Error Handler, MVC / Router Structure
 * Node.js Version: Node.js 18+ (Note: Express 5 natively catches rejected async route handlers; Express 4 needs asyncHandler wrapper!)
 *
 * Questions in this file:
 * (21) Error-handling middleware, async errors, and a centralized error handler
 * (22) Project structure: routes, controllers, services, MVC and the Router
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
// QUESTION 21: Error-handling middleware, async errors, and a centralized error handler (Medium)
// ============================================================================

/*
1. Question title + difficulty
   Error-handling middleware, async errors, and a centralized error handler (Medium)

2. Why interviewers ask this
   In Express 4, an uncaught `throw` inside an `async` route handler does NOT reach Express's error
   middleware—it hangs the client socket and triggers an `unhandledRejection` crash! Interviewers want
   to see a clean `AppError` hierarchy, `asyncHandler`, and centralized 4-argument error middleware.

3. What problem it solves
   Eliminates repetitive `try { ... } catch (err) { res.status(500)... }` blocks across every route
   while guaranteeing consistent JSON error shapes without leaking internal stack traces in prod.

4. Explanation in simple English
   Step 1: Define a custom `AppError` class holding `statusCode`, `code`, and `isOperational = true`
           (operational errors = bad user input, 404 not found; programmer bugs = null dereference).
   Step 2: In Express 4, wrap async handlers with `asyncHandler(fn)` which catches rejected promises
           and forwards them via `next(err)`. (Express 5 does this natively!).
   Step 3: Register ONE centralized 4-argument middleware `(err, req, res, next)` at the very END of
           `app.js`—Express identifies it strictly because `fn.length === 4`!

5. Code: Custom AppError + asyncHandler + Centralized Error Middleware
*/

class AppError extends Error {
  constructor(message, statusCode = 500, code = "INTERNAL_ERROR") {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true; // Safe to report message to client
    Error.captureStackTrace(this, this.constructor);
  }
}

// Required in Express 4 so rejected async promises call next(err) automatically!
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// WRONG WAY: Missing `next` param `(err, req, res)` -> Express thinks it's normal middleware (`length === 3`)!
// RIGHT WAY: Must have ALL 4 parameters `(err, req, res, next)`!
function centralErrorHandler(err, req, res, next) {
  // If headers already streamed halfway, delegate to Express default handler
  if (res.headersSent) {
    return next(err);
  }

  const statusCode = err.isOperational ? err.statusCode : 500;
  const isProd = process.env.NODE_ENV === "production";

  // In production, hide unexpected internal bug details (DB syntax, stack traces)
  const payload = {
    success: false,
    error: {
      code: err.code || "INTERNAL_ERROR",
      message: err.isOperational || !isProd ? err.message : "Something went wrong",
      requestId: req.requestId || null,
    },
  };

  if (!isProd) {
    payload.error.stack = err.stack?.split("\n")[0];
  }

  return res.status(statusCode).json(payload);
}

/*
6. How it works internally / flow
   Route calls `throw new AppError("User missing", 404, "USER_NOT_FOUND")` -> `asyncHandler` catches
   the rejection -> passes error to `next(err)` -> Express skips all normal 3-arg middlewares and
   jumps straight to the first 4-arg `(err, req, res, next)` error handler at the bottom.

7. Expected output
   Demonstrates both operational `404 AppError` and unexpected internal `500 Error` passing cleanly
   through `asyncHandler` into `centralErrorHandler`.

8. Edge cases and gotchas
   - Omitting the unused 4th `next` parameter breaks Express error routing (`fn.length` must be 4!).
   - Throwing synchronously inside a `setTimeout(() => { throw err; }, 10)` inside a route escapes BOTH
     `asyncHandler` and Express 5—wrap timers in `next(err)`.
   - Always check `if (res.headersSent) return next(err)` to avoid `ERR_HTTP_HEADERS_SENT`.

9. Performance and security notes
   - NEVER return full database SQL errors or file paths (`err.stack`) to API consumers when
     `NODE_ENV === 'production'`. Log full details server-side and return generic 500 messages.

10. Common follow-up questions
    Q1: How did Express 5 change async error handling?
    A1: Express 5 natively awaits returned promises in route handlers/middlewares and calls `next(err)`
        automatically on rejection, removing the need for `asyncHandler` / `express-async-errors`.
    Q2: Operational error vs Programmer error?
    A2: Operational errors are expected runtime failures (invalid input, 404, timeout). Programmer
        errors are code bugs (TypeError on undefined)—those should be logged as 500s and alerted on.

11. Mistakes to avoid
    - Writing `try/catch` returning `res.status(500)` in 50 separate controllers.
    - Writing `(err, req, res)` with 3 args instead of 4.

12. One-line answer
    Use custom `AppError` classes, wrap async routes in Express 4 with `asyncHandler` (`Promise.catch(next)`),
    and handle all failures in one final 4-argument `(err, req, res, next)` middleware.
*/


// ============================================================================
// QUESTION 22: Project structure: routes, controllers, services, MVC and the Router (Medium)
// ============================================================================

/*
1. Question title + difficulty
   Project structure: routes, controllers, services, MVC and the Router (Medium)

2. Why interviewers ask this
   Putting DB queries directly inside `app.get()` turns into an untestable monolith within weeks.
   Interviewers evaluate whether you design modular, testable Node.js architectures.

3. What problem it solves
   Separates HTTP transport concerns (headers, status codes, req/res) from business rules (services)
   and database access (repositories/models), making business logic trivial to unit-test without HTTP!

4. Explanation in simple English
   Typical layered Express / MVC layout:
   - `routes/` (`express.Router()`): maps URL + HTTP verb -> validation middleware -> controller.
   - `controllers/`: extracts `req.params/body/query`, calls a service, formats HTTP status & JSON.
     (Contains ZERO SQL/Mongoose queries!).
   - `services/`: pure business logic (pricing, permissions, transactions); throws `AppError`, returns
     plain data—knows NOTHING about `req` or `res`!
   - `models/` or `repositories/`: talks to MongoDB/PostgreSQL.
   - `middlewares/`: auth, error handler, logger, rate-limiter.

5. Code: Runnable Routes -> Controller -> Service Architecture
*/

// --- SERVICE LAYER (Pure business logic, zero dependency on Express req/res!) ---
class OrderService {
  constructor(orderRepo) {
    this.orderRepo = orderRepo;
  }

  async createOrder({ userId, items }) {
    if (!Array.isArray(items) || items.length === 0) {
      throw new AppError("Order must contain at least one item", 400, "EMPTY_ORDER");
    }
    const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    return this.orderRepo.save({ userId, items, total, status: "PENDING" });
  }

  async getOrderById(id) {
    const order = await this.orderRepo.findById(id);
    if (!order) {
      throw new AppError(`Order ${id} not found`, 404, "ORDER_NOT_FOUND");
    }
    return order;
  }
}

// --- CONTROLLER LAYER (Translates HTTP req/res <-> Service calls) ---
function createOrderController(orderService) {
  return {
    create: asyncHandler(async (req, res) => {
      const order = await orderService.createOrder({
        userId: req.user?.id || "guest",
        items: req.body?.items,
      });
      return res.status(201).json({ success: true, data: order });
    }),

    getOne: asyncHandler(async (req, res) => {
      const order = await orderService.getOrderById(req.params.id);
      return res.status(200).json({ success: true, data: order });
    }),
  };
}

// --- ROUTER LAYER (Wires URL paths cleanly with express.Router) ---
function createOrderRouter(express, orderController) {
  const router = express.Router();
  router.post("/", orderController.create);
  router.get("/:id", orderController.getOne);
  return router; // Mounted via `app.use("/api/orders", orderRouter)`
}

/*
6. How it works internally / flow
   HTTP Request -> `app.use('/api/orders', orderRouter)` -> `express.Router()` strips the mount
   prefix (`/api/orders`), matches `/:id` -> `orderController.getOne` extracts `req.params.id` ->
   `orderService.getOrderById` enforces domain rules & queries repo -> returns DTO -> Controller sends
   `200 JSON` (or `AppError` flows straight to `centralErrorHandler`).

7. Expected output
   Instantiates Service -> Controller, simulates valid creation (201) plus missing order (404
   centralized error response) and invalid input (400 centralized error response).

8. Edge cases and gotchas
   - Beware `mergeParams: true`: nested routers like `/users/:userId/orders` need
     `express.Router({ mergeParams: true })` or `req.params.userId` is lost inside `orderRouter`!
   - Never pass the whole Express `req` object into a service (`service.create(req)`); pass only the
     explicit fields `{ userId, items }` so services stay framework-agnostic and unit-testable.

9. Performance and security notes
   - Separating `app.js` (exports configured Express app without calling `.listen()`) from `server.js`
     (calls `app.listen()`) lets Supertest run integration tests cleanly without open-port collisions.

10. Common follow-up questions
    Q1: Where does input validation belong—route, controller, or service?
    A1: Shape/type validation belongs at the route boundary (middleware via Zod/Joi); domain/business
        invariants (e.g. "sufficient wallet balance") belong in the Service layer.
    Q2: What is Dependency Injection here?
    A2: Passing `orderRepo` into `new OrderService(orderRepo)` instead of hardcoding `require('./db')`,
        allowing instant in-memory fakes during tests!

11. Mistakes to avoid
    - Passing `(req, res)` into `services/`.
    - Putting DB queries inside route callbacks.

12. One-line answer
    Use `express.Router()` to mount modular `routes/` -> `controllers/` (HTTP translation) ->
    `services/` (pure business logic) -> `repositories/` (DB queries), terminating in one centralized
    error handler.
*/

// --- Executable Demo ---
async function main() {
  // In-memory repository for immediate runnable verification
  const store = new Map();
  let seq = 1;
  const repo = {
    async save(doc) {
      const saved = { id: String(seq++), ...doc };
      store.set(saved.id, saved);
      return saved;
    },
    async findById(id) {
      return store.get(id) || null;
    },
  };

  const service = new OrderService(repo);
  const controller = createOrderController(service);

  const express = loadOptionalExpress();
  if (express) {
    const app = express();
    app.use(express.json());
    app.use("/api/orders", createOrderRouter(express, controller));
    app.use(centralErrorHandler);

    const server = await new Promise((r) => {
      const s = app.listen(0, "127.0.0.1", () => r(s));
    });
    const port = server.address().port;
    try {
      const rCreate = await fetch(`http://127.0.0.1:${port}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: [{ price: 25, qty: 2 }] }),
      });
      const rMissing = await fetch(`http://127.0.0.1:${port}/api/orders/999`);
      console.log("POST /api/orders:", rCreate.status, await rCreate.json());
      console.log("GET /api/orders/999:", rMissing.status, await rMissing.json());
    } finally {
      await new Promise((r) => server.close(r));
    }
    return;
  }

  console.log("=== Q21 & Q22: Layered Controller + Service + Central Error Handler Demo ===");
  const makeRes = () => ({
    statusCode: 200,
    headersSent: false,
    status(c) {
      this.statusCode = c;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  });

  // 1. Valid order creation (201)
  const res1 = makeRes();
  await controller.create({ user: { id: "u1" }, body: { items: [{ price: 15, qty: 3 }] } }, res1, (e) =>
    centralErrorHandler(e, {}, res1, () => {})
  );
  console.log("Created (201):", res1.statusCode, res1.body);

  // 2. Missing order handled cleanly by asyncHandler -> centralErrorHandler (404)
  const res2 = makeRes();
  await controller.getOne({ params: { id: "missing-99" }, requestId: "req-404" }, res2, (e) =>
    centralErrorHandler(e, { requestId: "req-404" }, res2, () => {})
  );
  console.log("Handled Async 404:", res2.statusCode, res2.body);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
