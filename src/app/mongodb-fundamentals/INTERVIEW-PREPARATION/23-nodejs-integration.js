/*
===============================================================================
  FILE: 23-nodejs-integration.js
  TOPICS: Connection Pooling, Environment Variables, Graceful Shutdown, Express + Mongoose REST API (Full CRUD)
  QUESTIONS:
   45. Connecting from Node.js and Express: connection pooling and environment variables
   46. Build a REST API with Express and Mongoose (full CRUD)
===============================================================================
*/

// ============================================================================
// QUESTION 45: Connecting from Node.js and Express: connection pooling and environment variables (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests production Node.js database architecture: reusing a connection pool instead
   of connecting per request, tuning `maxPoolSize`, securing secrets with `.env`,
   and closing connections cleanly on `SIGINT`/`SIGTERM`.

3. What problem it solves:
   Prevents connection-limit exhaustion, slow ~100ms TLS handshakes on every HTTP request,
   leaked credentials in Git, and dropped in-flight writes during container restarts.

4. Explanation in simple English:
   - **Connection Pooling**: A pool keeps `minPoolSize..maxPoolSize` (default `maxPoolSize: 100`)
     pre-authenticated TCP/TLS sockets open and ready. When 50 Express requests arrive concurrently,
     they borrow pooled sockets in microseconds and return them when finished!
   - **Startup Order**: Connect to MongoDB **FIRST** (`await connectDB()`), and **ONLY THEN**
     call `app.listen(PORT)` so no HTTP request arrives before the DB is ready!
   - **Environment Variables**: Store `MONGODB_URI`, `PORT`, etc., in `.env` (gitignored!)
     and fail fast on startup if `process.env.MONGODB_URI` is missing.
   - **Graceful Shutdown**: Listen for `SIGTERM` (Docker/Kubernetes stop) and `SIGINT` (Ctrl+C)
     to stop accepting new HTTP traffic and close `mongoose.connection.close()` cleanly!

5. Sample data (`.env` configuration + connection metrics):
*/
const sampleEnvConfig = {
  PORT: 4000,
  MONGODB_URI: "mongodb+srv://<user>:<password>@cluster0.example.mongodb.net/app_db?retryWrites=true&w=majority",
  MAX_POOL_SIZE: 25,
};

/*
6. Query / code (Node.js + Mongoose + Express production bootstrap & shutdown):

   // --- Node.js + Express + Mongoose (`db.js` + `server.js`) ---
   // const mongoose = require("mongoose");
   //
   // async function connectDB() {
   //   const uri = process.env.MONGODB_URI;
   //   if (!uri) {
   //     throw new Error("Missing MONGODB_URI environment variable");
   //   }
   //
   //   await mongoose.connect(uri, {
   //     maxPoolSize: Number(process.env.DB_MAX_POOL_SIZE) || 25,
   //     minPoolSize: 5,
   //     serverSelectionTimeoutMS: 5000, // Fail fast if cluster unreachable
   //     socketTimeoutMS: 45000,         // Abort hung sockets after 45s
   //   });
   //   console.log("MongoDB connected (pool ready)");
   // }
   //
   // // server.js
   // async function startServer(app) {
   //   await connectDB();
   //   const port = process.env.PORT || 4000;
   //   const server = app.listen(port, () => console.log(`API listening on ${port}`));
   //
   //   async function shutdown(signal) {
   //     console.log(`${signal} received: closing HTTP server & MongoDB pool...`);
   //     server.close(async () => {
   //       await mongoose.connection.close();
   //       process.exit(0);
   //     });
   //   }
   //   process.on("SIGINT", () => shutdown("SIGINT"));
   //   process.on("SIGTERM", () => shutdown("SIGTERM"));
   // }

   // WRONG WAY: Calling `mongoose.connect(...)` inside `app.get("/users", ...)` or NOT awaiting `connectDB()` before `app.listen()`.

7. Expected output:
   - Server starts ONLY after MongoDB connects (`MongoDB connected (pool ready)` -> `API listening on 4000`).
   - On `SIGTERM`: stops accepting new HTTP connections, finishes active queries, closes MongoDB pool cleanly, exits `0`.

8. How it works internally:
   - When an Express route runs `await User.find()`, the driver checks out an idle socket from the pool (or opens one up to `maxPoolSize`, queuing callers if all `25` are busy until `waitQueueTimeoutMS`).
   - In **serverless** (Next.js / Vercel / AWS Lambda), cache the `connect()` Promise on `globalThis` so warm invocations reuse the pool without leaking new sockets per invocation!

9. Edge cases and gotchas:
   - **Too huge `maxPoolSize` on serverless**: If 100 Lambda containers each open `maxPoolSize: 100`, MongoDB Atlas gets hit with 10,000 connections (`M0/M10` limits are much lower!). Keep serverless `maxPoolSize` small (`5–10`).
   - **`mongoose.connection` error events after initial connect**: Attach `mongoose.connection.on("error", err => logger.error(err))` so post-connect network blips don't crash Node with unhandled `'error'` events!

10. Performance notes:
    - Reusing pooled connections cuts per-request DB overhead from ~100ms down to <1ms.
    - Also configure a `/health` endpoint checking `mongoose.connection.readyState === 1` for load balancers!

11. Common follow-up questions:
    - Q: Why not open and close the MongoDB connection inside every Express route handler?
      A: Each connect runs DNS SRV lookup + TCP + TLS + SCRAM auth (~50–200ms) and quickly hits MongoDB's max open connection limit under load.
    - Q: How do you handle `MONGODB_URI` safely in local dev vs production?
      A: Load `.env` locally via `dotenv` (or Node 20+ `--env-file=.env`), keep `.env` in `.gitignore`, provide `.env.example`, and inject real secrets via your host's Secrets Manager in production.
    - Q: Why do we cache the **Promise** (not just the resolved connection) in serverless/Next.js?
      A: If two concurrent requests hit a cold start before the first `await connect()` finishes, caching the pending Promise ensures both await the SAME connection handshake!

12. Mistakes to avoid:
    - Hardcoding `mongodb+srv://admin:secret123@...` directly in JS files committed to Git.
    - Calling `app.listen()` without awaiting DB connection or failing to close the DB pool on `SIGTERM`.

13. One-line answer:
    "Connect once at startup using `process.env.MONGODB_URI` with tuned `maxPoolSize` (or a `globalThis`-cached Promise in serverless), reuse the pooled connections across requests, and close cleanly on `SIGINT`/`SIGTERM`."
*/


// ============================================================================
// QUESTION 46: Build a REST API with Express and Mongoose (full CRUD) (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   The standard MERN backend live-coding task: tests RESTful route design, proper
   HTTP status codes (`201`, `200`, `400`, `404`, `409`), ObjectId validation,
   pagination, whitelisting inputs, and centralized Express error middleware.

3. What problem it solves:
   Provides a clean, production-grade CRUD API for resources like Products, Tasks, or Users.

4. Explanation in simple English:
   - **`POST /api/tasks`** -> validate body, whitelist fields, `Task.create(...)`, return **`201 Created`**.
   - **`GET /api/tasks`** -> support `?status=open&page=1&limit=10`, use `.lean()` + `countDocuments()`, return **`200 OK`**.
   - **`GET /api/tasks/:id`** -> check `mongoose.isValidObjectId(id)` (`400` if bad), `findById(id).lean()`, **`404`** if `null`, else `200`.
   - **`PATCH /api/tasks/:id`** -> validate `id`, whitelist allowed update fields (prevent mass assignment!), `findByIdAndUpdate(..., { new: true, runValidators: true })`, `404` if missing.
   - **`DELETE /api/tasks/:id`** -> validate `id`, `findByIdAndDelete(id)`, `404` if missing, else `200` (or `204`).
   - **Centralized Error Middleware `(err, req, res, next)`**: translates `ValidationError` (400), `CastError` (400), and `11000` (409) consistently!

5. Sample data (`use tasks_api_db`):
*/
const sampleApiTasks = [
  { _id: "65f0a1b2c3d4e5f607182941", title: "Write unit tests", status: "open", priority: 2 },
  { _id: "65f0a1b2c3d4e5f607182942", title: "Add MongoDB indexes", status: "done", priority: 1 },
];

/*
6. Query / code (Complete Express + Mongoose CRUD router & error middleware):

   // --- Node.js + Express + Mongoose (`npm install express mongoose`) ---
   // const express = require("express");
   // const mongoose = require("mongoose");
   //
   // const taskSchema = new mongoose.Schema(
   //   {
   //     title: { type: String, required: true, trim: true, maxlength: 120 },
   //     status: { type: String, enum: ["open", "in_progress", "done"], default: "open" },
   //     priority: { type: Number, min: 1, max: 5, default: 3 },
   //   },
   //   { timestamps: true }
   // );
   // taskSchema.index({ status: 1, createdAt: -1 });
   // const Task = mongoose.models.Task || mongoose.model("Task", taskSchema);
   //
   // const app = express();
   // app.use(express.json({ limit: "100kb" })); // Protect against oversized JSON payloads
   //
   // // CREATE: POST /api/tasks
   // app.post("/api/tasks", async (req, res, next) => {
   //   try {
   //     const { title, status, priority } = req.body;
   //     const created = await Task.create({ title, status, priority });
   //     res.status(201).json({ data: created });
   //   } catch (err) {
   //     next(err);
   //   }
   // });
   //
   // // READ ALL (filtered + paginated): GET /api/tasks?status=open&page=1&limit=10
   // app.get("/api/tasks", async (req, res, next) => {
   //   try {
   //     const page = Math.max(1, Number(req.query.page) || 1);
   //     const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
   //     const filter = {};
   //     if (typeof req.query.status === "string" && ["open", "in_progress", "done"].includes(req.query.status)) {
   //       filter.status = req.query.status;
   //     }
   //     const [items, total] = await Promise.all([
   //       Task.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
   //       Task.countDocuments(filter),
   //     ]);
   //     res.json({ data: items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } });
   //   } catch (err) {
   //     next(err);
   //   }
   // });
   //
   // // READ ONE: GET /api/tasks/:id
   // app.get("/api/tasks/:id", async (req, res, next) => {
   //   try {
   //     if (!mongoose.isValidObjectId(req.params.id)) {
   //       return res.status(400).json({ error: "Invalid task ID" });
   //     }
   //     const task = await Task.findById(req.params.id).lean();
   //     if (!task) return res.status(404).json({ error: "Task not found" });
   //     res.json({ data: task });
   //   } catch (err) {
   //     next(err);
   //   }
   // });
   //
   // // UPDATE (partial): PATCH /api/tasks/:id
   // app.patch("/api/tasks/:id", async (req, res, next) => {
   //   try {
   //     if (!mongoose.isValidObjectId(req.params.id)) {
   //       return res.status(400).json({ error: "Invalid task ID" });
   //     }
   //     // Whitelist allowed fields only (prevents mass assignment!)
   //     const updates = {};
   //     for (const key of ["title", "status", "priority"]) {
   //       if (req.body[key] !== undefined) updates[key] = req.body[key];
   //     }
   //     const updated = await Task.findByIdAndUpdate(
   //       req.params.id,
   //       { $set: updates },
   //       { new: true, runValidators: true }
   //     ).lean();
   //     if (!updated) return res.status(404).json({ error: "Task not found" });
   //     res.json({ data: updated });
   //   } catch (err) {
   //     next(err);
   //   }
   // });
   //
   // // DELETE: DELETE /api/tasks/:id
   // app.delete("/api/tasks/:id", async (req, res, next) => {
   //   try {
   //     if (!mongoose.isValidObjectId(req.params.id)) {
   //       return res.status(400).json({ error: "Invalid task ID" });
   //     }
   //     const deleted = await Task.findByIdAndDelete(req.params.id).lean();
   //     if (!deleted) return res.status(404).json({ error: "Task not found" });
   //     res.json({ deletedId: deleted._id });
   //   } catch (err) {
   //     next(err);
   //   }
   // });
   //
   // // Centralized Error Handler (4 arguments required by Express!)
   // app.use((err, req, res, next) => {
   //   if (err.name === "ValidationError") {
   //     return res.status(400).json({ error: "Validation failed", details: Object.values(err.errors).map((e) => e.message) });
   //   }
   //   if (err.name === "CastError") {
   //     return res.status(400).json({ error: `Invalid ${err.path}` });
   //   }
   //   if (err.code === 11000) {
   //     return res.status(409).json({ error: "Duplicate entry" });
   //   }
   //   res.status(500).json({ error: "Internal server error" });
   // });

7. Expected output:
   - `POST /api/tasks` with `{ "title": "Study Indexes" }` -> `201 Created` `{ data: { _id: "...", title: "Study Indexes", status: "open", priority: 3, createdAt: ..., updatedAt: ... } }`.
   - `GET /api/tasks/bad-id` -> `400 Bad Request` `{ error: "Invalid task ID" }`.
   - `GET /api/tasks/65f0a1b2c3d4e5f607182999` (valid hex, missing) -> `404 Not Found`.

8. How it works internally:
   - Express 4 requires `try/catch` + `next(err)` in async routes (Express 5 automatically forwards rejected async route Promises to error middleware!).
   - `Promise.all([Task.find(...).lean(), Task.countDocuments(filter)])` executes page fetch and total count concurrently over pooled MongoDB sockets!

9. Edge cases and gotchas:
   - **Unbounded `limit=9999999`** from client query string -> always clamp `Math.min(50, ...)` so an attacker cannot force your server to dump 1 million rows into RAM!
   - **Empty `PATCH` body `{}`** -> check `Object.keys(updates).length === 0` if you want to return `400 Bad Request: No valid fields provided`.
   - **Using `PUT` vs `PATCH`**: `PATCH` updates partial fields (`$set`), whereas `PUT` semantically replaces the entire resource (`replaceOne` / `findOneAndReplace`).

10. Performance notes:
    - `.lean()` on all `GET` routes + clamped `limit` + compound index `{ status: 1, createdAt: -1 }` keep endpoint latency in single-digit milliseconds.

11. Common follow-up questions:
    - Q: Why pass `{ new: true, runValidators: true }` on `PATCH /api/tasks/:id`?
      A: Without `new: true`, Mongoose returns the pre-update document; without `runValidators: true`, `status: "invalid"` or `priority: 99` would bypass schema validation!
    - Q: What happens in Express 4 if an `async` route throws WITHOUT `try/catch`?
      A: Express 4 ignores returned Promises—the request hangs forever or crashes Node with an unhandled rejection! Always wrap in `try/catch` + `next(err)` (or an `asyncHandler` wrapper / Express 5).
    - Q: How would you verify ownership so User A cannot delete User B's task?
      A: Add authentication middleware setting `req.user.id`, and query `{ _id: req.params.id, userId: req.user.id }` in `findOneAndDelete` / `findOneAndUpdate`!

12. Mistakes to avoid:
    - Passing `req.body` directly into `Task.findByIdAndUpdate(id, req.body)` without field whitelisting.
    - Returning `200 OK` with `data: null` instead of `404 Not Found` when a document doesn't exist.

13. One-line answer:
    "Structure Express + Mongoose CRUD with validated ObjectIds (`isValidObjectId`), whitelisted fields, `runValidators: true`, `.lean()` reads with clamped pagination, proper `201`/`400`/`404`/`409` codes, and a 4-arg Express error handler."
*/

if (require.main === module) {
  console.log("23-nodejs-integration loaded:");
  console.log("Sample env maxPoolSize:", sampleEnvConfig.MAX_POOL_SIZE);
  console.log("Sample API tasks:", sampleApiTasks.length);
}
