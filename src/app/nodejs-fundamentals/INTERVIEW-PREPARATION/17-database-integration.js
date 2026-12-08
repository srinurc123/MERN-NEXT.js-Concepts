/**
 * File: 17-database-integration.js
 * Install: npm install mongoose pg
 * Topics Covered: MongoDB & SQL Connections, Connection Pooling & Reuse, Offset vs Cursor Pagination, Filtering & Sorting
 * Node.js Version: Node.js 18+
 *
 * Questions in this file:
 * (33) Connecting Node.js to MongoDB or SQL, connection pooling and reusing connections
 * (34) Pagination, filtering and sorting in an API (offset vs cursor)
 */

"use strict";

// ============================================================================
// QUESTION 33: Connecting Node.js to MongoDB or SQL, connection pooling and reusing connections (Medium)
// ============================================================================

/*
1. Question title + difficulty
   Connecting Node.js to MongoDB or SQL, connection pooling and reusing connections (Medium)

2. Why interviewers ask this
   Opening a new TCP + TLS + DB auth handshake inside every HTTP route cripples throughput and
   exhausts DB connection limits (`FATAL: too many clients`) in minutes.

3. What problem it solves
   Connection pooling keeps a warm, bounded pool of reusable database sockets open across requests
   and protects serverless/long-running Node apps from leaking connections.

4. Explanation in simple English
   - Opening a fresh DB connection takes ~20–100ms (TCP handshake, TLS, auth).
   - **Connection Pool**: Created ONCE at app startup (or cached globally). When 50 requests arrive,
     they borrow idle sockets from a pool (e.g. `max: 10`), run queries, and **release** them back!
     If all 10 are busy, extra queries wait up to `acquireTimeout` instead of crashing the DB.
   - **Reusing Connections**: Export ONE singleton pool/Mongoose connection module; NEVER call
     `mongoose.connect()` or `new pg.Pool()` inside request handlers! (In serverless Next.js/Lambda,
     cache the connection promise on `globalThis` across hot reloads / warm invocations).

5. Code: Reusable Singleton Pool Pattern (PostgreSQL `pg` + MongoDB `mongoose` + Serverless Cache)
*/

// Production PostgreSQL Pool Singleton (`npm install pg`)
function createPgPoolConfig(connectionString) {
  return {
    connectionString,
    max: 10, // Maximum active TCP connections from this Node process
    idleTimeoutMillis: 30_000, // Close idle connections after 30s
    connectionTimeoutMillis: 5_000, // Fail fast rather than hanging requests forever
    // Notice: calling pool.query(...) automatically acquires AND releases the client cleanly!
    // Only use `const client = await pool.connect()` for multi-step transactions, ALWAYS with try/finally { client.release(); }!
  };
}

// Production Mongoose Singleton with Serverless globalThis caching (`npm install mongoose`)
async function connectMongoOnce(mongoose, uri) {
  if (!globalThis.__mongoConnPromise) {
    globalThis.__mongoConnPromise = mongoose.connect(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5_000,
    });
  }
  return globalThis.__mongoConnPromise;
}

// WRONG WAY vs RIGHT WAY transaction pool demo (guaranteed client.release() even on errors!)
async function runTransactionSafely(mockPool, shouldFail = false) {
  // WRONG WAY: `const client = await pool.connect(); await client.query('BEGIN'); throw err;` ->
  // `client.release()` NEVER RUNS -> Pool leaks permanently until app deadlocks!

  // RIGHT WAY: `try { BEGIN -> queries -> COMMIT } catch { ROLLBACK } finally { client.release() }`
  const client = await mockPool.connect();
  const events = [];
  try {
    await client.query("BEGIN");
    events.push("BEGIN");
    if (shouldFail) throw new Error("Insufficient funds");
    await client.query("UPDATE accounts SET balance = balance - 50 WHERE id = 1");
    await client.query("COMMIT");
    events.push("COMMIT");
    return events;
  } catch (err) {
    await client.query("ROLLBACK");
    events.push(`ROLLBACK (${err.message})`);
    return events;
  } finally {
    client.release(); // GUARANTEED release back to pool!
  }
}

/*
6. How it works internally / flow
   `pool.query()` borrows a free socket from `pool.idle`, writes wire protocol packets over TCP,
   waits in `libuv`'s Poll phase for DB response rows, parses results, and returns the socket to
   `pool.idle`. Pooled transactions hold ONE dedicated client exclusively until `COMMIT`/`ROLLBACK`
   + `.release()`.

7. Expected output
   Shows both successful transaction (`BEGIN -> COMMIT -> released`) and failed transaction
   (`BEGIN -> ROLLBACK -> released`), ensuring zero leaked pool clients.

8. Edge cases and gotchas
   - Pool math: If your PostgreSQL allows `max_connections = 100` and you run 8 Node instances (or
     cluster workers) with `max: 20` each -> `8 * 20 = 160` connections -> DB crashes! Size per-worker
     pools so `instances * maxPoolSize < dbMaxConnections`.
   - Forgetting `client.release()` inside a `catch` block silently hangs the entire server once `max`
     requests fail.

9. Performance and security notes
   - Put a DB proxy (PgBouncer / RDS Proxy) in front of PostgreSQL when scaling serverless functions.

10. Common follow-up questions
    Q1: When do you use `pool.query()` vs `pool.connect()` in `node-postgres`?
    A1: Single queries use `pool.query()` (auto-releases). Multi-statement ACID transactions (`BEGIN` /
        `COMMIT`) MUST use one dedicated `client = await pool.connect()` wrapped in `try/finally`.
    Q2: Should you connect to DB inside `app.listen` callback or BEFORE `app.listen`?
    A2: Connect BEFORE `app.listen()` so readiness probes don't route live HTTP traffic to a server
        whose database isn't ready yet!

11. Mistakes to avoid
    - Calling `connect()` inside every route handler.
    - Not releasing transactional clients in a `finally` block.

12. One-line answer
    Create one shared database connection pool at startup so requests reuse warm TCP sockets cleanly,
    and always wrap manual pooled transaction clients in `try/finally` with `client.release()`.
*/


// ============================================================================
// QUESTION 34: Pagination, filtering and sorting in an API (offset vs cursor) (Medium)
// ============================================================================

/*
1. Question title + difficulty
   Pagination, filtering and sorting in an API (offset vs cursor) (Medium)

2. Why interviewers ask this
   `GET /posts` returning 500,000 rows locks RAM and DB CPU, and naive `OFFSET 1000000` slows down
   linearly while skipping/duplicating live feed items!

3. What problem it solves
   Bounds API memory and query latency, supports safe filtering/sorting on allowlisted columns, and
   prevents duplicate/missing items in infinite feeds using cursor pagination.

4. Explanation in simple English
   - **Offset Pagination** (`?page=3&limit=20` -> `SKIP 40 LIMIT 20`):
     - Pros: Easy page-number UI ("Jump to Page 5"), total page count.
     - Cons: On large offsets, DB still scans & discards 1,000,000 rows (`O(offset)`). Plus, if a new
       post arrives at the top, Page 2 shifts and shows duplicates!
   - **Cursor (Keyset) Pagination** (`?afterId=105&limit=20` -> `WHERE id < 105 ORDER BY id DESC LIMIT 20`):
     - Pros: Uses an index (`O(log N)`), constant speed even at row 10 million, zero duplicates when
       new records insert at the top!
     - Cons: Can't easily jump straight to "Page 42".
   - **Safe Filtering & Sorting**: Allowlist sortable columns (`['createdAt', 'price']`) so attackers
     can't pass `?sort=__proto__` or inject SQL ORDER BY clauses; always cap `limit` (`Math.min(reqLimit, 100)`).

5. Code: Runnable API Dataset Query Helper (Allowlisted Filter/Sort + Offset AND Cursor Modes)
*/

const SAMPLE_PRODUCTS = Array.from({ length: 12 }, (_, idx) => ({
  id: idx + 1,
  category: idx % 2 === 0 ? "electronics" : "books",
  price: (idx + 1) * 10,
  name: `Product-${idx + 1}`,
}));

const SORTABLE_FIELDS = new Set(["id", "price", "name"]);

function queryCatalog({ category, sortBy = "id", order = "asc", limit = 4, page = 1, cursor = null }) {
  // 1. Validate & cap limit (prevents `?limit=9999999` OOM attack!)
  const safeLimit = Math.min(Math.max(Number(limit) || 4, 1), 50);

  // 2. Allowlist sort field & direction (prevents SQL/NoSQL sort injection!)
  const safeSort = SORTABLE_FIELDS.has(sortBy) ? sortBy : "id";
  const dir = order === "desc" ? -1 : 1;

  // 3. Filter
  let rows = category ? SAMPLE_PRODUCTS.filter((p) => p.category === category) : [...SAMPLE_PRODUCTS];

  // 4. Sort deterministically (tie-break by `id`!)
  rows.sort((a, b) => {
    if (a[safeSort] < b[safeSort]) return -1 * dir;
    if (a[safeSort] > b[safeSort]) return 1 * dir;
    return (a.id - b.id) * dir;
  });

  // 5A. Cursor-based pagination (fetch limit + 1 to detect `hasMore` without extra COUNT(*) query!)
  if (cursor !== null && cursor !== undefined) {
    const cursorId = Number(cursor);
    const startIdx = rows.findIndex((r) => r.id === cursorId);
    const afterCursor = startIdx >= 0 ? rows.slice(startIdx + 1) : rows;
    const slice = afterCursor.slice(0, safeLimit + 1);
    const hasMore = slice.length > safeLimit;
    const data = hasMore ? slice.slice(0, safeLimit) : slice;
    const nextCursor = hasMore ? data[data.length - 1].id : null;
    return { mode: "cursor", data, meta: { limit: safeLimit, hasMore, nextCursor } };
  }

  // 5B. Offset-based pagination
  const safePage = Math.max(Number(page) || 1, 1);
  const offset = (safePage - 1) * safeLimit;
  const data = rows.slice(offset, offset + safeLimit);
  return {
    mode: "offset",
    data,
    meta: { page: safePage, limit: safeLimit, total: rows.length, totalPages: Math.ceil(rows.length / safeLimit) },
  };
}

/*
6. How it works internally / flow
   1. Clamp `limit` (1..50/100) and check `sortBy` against an explicit `Set`.
   2. In cursor mode, request `limit + 1` rows after `cursor`; if `rows.length === limit + 1`, we know
      `hasMore = true` for FREE without scanning the whole table for `COUNT(*)`!

7. Expected output
   Demonstrates Offset Page 2 (2 electronics items sorted by price desc) AND Cursor pagination passing
   `nextCursor` cleanly with `hasMore` detection.

8. Edge cases and gotchas
   - Sorting on non-unique columns like `createdAt` or `price` breaks cursor pagination unless you use a
     **composite cursor** `(createdAt, id)` so ties have deterministic ordering!
   - Missing `Math.min(limit, MAX_LIMIT)` lets callers fetch all 5M records in one request (`?limit=5000000`).

9. Performance and security notes
   - Create compound database indexes matching your `filter + sort` query (`db.products.createIndex({ category: 1, id: 1 })`)
     so queries avoid full collection scans.

10. Common follow-up questions
    Q1: Why fetch `limit + 1` rows in cursor pagination?
    A1: To know whether a next page exists (`hasMore`) without paying for an expensive `COUNT(*)` scan!
    Q2: When is offset pagination actually better?
    A2: Admin tables with modest row counts where users explicitly need page numbers (`1 2 3 ... 18`).

11. Mistakes to avoid
    - Allowing arbitrary `req.query.sort` into raw SQL string interpolation.
    - Not capping `limit`.
    - Using cursor pagination on a non-unique field without a tie-breaker (`id`).

12. One-line answer
    Always bound `limit` and allowlist filter/sort fields; choose offset pagination for small
    page-numbered tables and indexed cursor pagination (`limit + 1`) for fast, duplicate-free feeds.
*/

// --- Executable Demo ---
async function main() {
  void createPgPoolConfig;
  void connectMongoOnce;

  console.log("=== Q33: Pooled Transaction Lifecycle Simulation ===");
  let checkedOut = 0;
  const mockPool = {
    async connect() {
      checkedOut++;
      return {
        async query() {},
        release() {
          checkedOut--;
        },
      };
    },
  };
  console.log("Success tx:", await runTransactionSafely(mockPool, false), "| leaked:", checkedOut);
  console.log("Failed tx:", await runTransactionSafely(mockPool, true), "| leaked:", checkedOut);

  console.log("\n=== Q34: Offset vs Cursor Pagination & Filtering/Sorting ===");
  console.log(
    "Offset (electronics, price desc, page 2):",
    queryCatalog({ category: "electronics", sortBy: "price", order: "desc", limit: 2, page: 2 })
  );
  const cur1 = queryCatalog({ sortBy: "id", order: "asc", limit: 4, cursor: 0 });
  const cur2 = queryCatalog({ sortBy: "id", order: "asc", limit: 4, cursor: cur1.meta.nextCursor });
  console.log("Cursor Page 1:", cur1);
  console.log("Cursor Page 2:", cur2);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
