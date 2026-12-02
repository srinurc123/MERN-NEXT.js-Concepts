/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Error Handling and Graceful Shutdown in Node.js MongoDB Driver
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * Robust Node.js services handle specific MongoDB error codes (`11000`, `121`, `BSONError`,
 * network timeouts) cleanly and close the `MongoClient` gracefully when the process stops (`SIGINT`/`SIGTERM`).
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Raw database error stacks leak internal collection names and return ugly `500` errors
 * to users. Meanwhile, abrupt crashes without `client.close()` leave stale connections open.
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Maps low-level MongoDB errors to clean HTTP status codes (`400`, `409`, `503`) and ensures
 * in-flight database operations finish before the Node server exits during deploys.
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * A polite receptionist translating kitchen error codes ("Out of stock!") into clear
 * customer messages, and locking up only after the last seated guest finishes paying!
 *
 * ============================================================
 * 6. SYNTAX (Official Driver Error Handling & Shutdown)
 * ============================================================
 * import { MongoServerError, BSONError } from "mongodb";
 *
 * // Graceful shutdown in a long-running Node server:
 * async function shutdown(signal) {
 *   console.log(`Received ${signal}, closing MongoDB client...`);
 *   await client.close();
 *   process.exit(0);
 * }
 * process.on("SIGINT", () => shutdown("SIGINT"));
 * process.on("SIGTERM", () => shutdown("SIGTERM"));
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Error Mapper & Shutdown Demo)
// ============================================================
function mapMongoErrorToHttp(err) {
  // 1. Invalid ObjectId string -> 400 Bad Request
  if (err.name === "BSONError" || err.message?.includes("ObjectId")) {
    return { status: 400, message: "Invalid resource ID format" };
  }
  // 2. Duplicate Key Error (E11000) -> 409 Conflict
  if (err.code === 11000) {
    const dupField = err.keyPattern ? Object.keys(err.keyPattern)[0] : "field";
    return { status: 409, message: `Duplicate value for unique ${dupField}` };
  }
  // 3. Schema Validation Failure (121) -> 400 Bad Request
  if (err.code === 121) {
    return { status: 400, message: "Document failed database schema validation" };
  }
  // 4. Connection / Server selection timeout -> 503 Service Unavailable
  if (err.name === "MongoServerSelectionError" || err.name === "MongoNetworkError") {
    return { status: 503, message: "Database temporarily unavailable" };
  }
  // 5. Fallback -> safe 500 without leaking raw stack to client
  return { status: 500, message: "Internal server error" };
}

console.log("BSONError:", mapMongoErrorToHttp({ name: "BSONError" }));
console.log("E11000:", mapMongoErrorToHttp({ code: 11000, keyPattern: { email: 1 } }));
console.log("Code 121:", mapMongoErrorToHttp({ code: 121 }));
console.log("Network error:", mapMongoErrorToHttp({ name: "MongoNetworkError" }));

// Graceful shutdown pattern demonstration (non-blocking demo)
async function closeClientCleanly(mockClient) {
  await mockClient.close();
  console.log("Graceful shutdown complete: MongoClient closed cleanly.");
}
closeClientCleanly({ async close() { /* closes pool sockets */ } });

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. `mapMongoErrorToHttp` inspects `err.code` and `err.name` cleanly.
 * 2. Invalid ObjectIds (`BSONError`) -> `400`; duplicates (`11000`) -> `409`;
 *    schema validation (`121`) -> `400`; network timeouts -> `503`.
 * 3. Raw `err.message` and stack traces stay in server logs, never sent to the browser!
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * BSONError: { status: 400, message: 'Invalid resource ID format' }
 * E11000: { status: 409, message: 'Duplicate value for unique email' }
 * Code 121: { status: 400, message: 'Document failed database schema validation' }
 * Network error: { status: 503, message: 'Database temporarily unavailable' }
 * Graceful shutdown complete: MongoClient closed cleanly.
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Central error-handling helper used by all Route Handlers / controllers.
 * - Handling `SIGTERM` on Render/Railway/Docker/Kubernetes deployments so rolling restarts drop zero requests.
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Sending `res.status(500).json({ error: err.message })` directly to users (exposes DB internals!).
 * - Closing `client.close()` inside a single HTTP route instead of only on server shutdown (`SIGTERM`/`SIGINT`).
 * - Failing to configure MongoDB Atlas Network Access / connection timeouts (`serverSelectionTimeoutMS`).
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: What are MongoDB error codes `11000` and `121`?
 *   A: `11000` = Duplicate key error (violates unique index -> HTTP 409); `121` = Document validation
 *      failure (violates `$jsonSchema` validator -> HTTP 400).
 * - Q: Why handle `SIGINT` and `SIGTERM` with `await client.close()`?
 *   A: Releases connection-pool sockets cleanly on server shutdown/deploy without leaving dangling connections.
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - `11000` -> 409 Conflict; `121` -> 400 Validation Error; `BSONError` -> 400 Invalid ID.
 * - Close `MongoClient` only on process shutdown (`SIGINT`/`SIGTERM`), never per request.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. What HTTP status code should your `/api/register` endpoint return when `insertOne` throws `code: 11000`?
 */
