/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Connecting to MongoDB in Node.js & Reusing MongoClient (Connection Pooling)
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * The official `mongodb` Node.js driver provides `MongoClient` to connect to MongoDB
 * and manage a persistent **connection pool** shared across your entire application.
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Opening a fresh TCP + TLS + authentication handshake to MongoDB takes ~50–200ms!
 * If every HTTP request calls `new MongoClient(...).connect()` and `close()`, your API
 * becomes slow and eventually hits MongoDB's max-connection limit!
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Creating ONE singleton `MongoClient` at startup (or cached on `globalThis` in serverless/Next.js)
 * reuses pooled connections instantly across thousands of concurrent requests.
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Keeping a fleet of delivery vans parked and ready in your garage (connection pool)
 * instead of buying, registering, and scrapping a brand-new van for every pizza delivery!
 *
 * ============================================================
 * 6. SYNTAX (Official `mongodb` Driver — `npm install mongodb`)
 * ============================================================
 * import { MongoClient } from "mongodb"; // or const { MongoClient } = require("mongodb");
 *
 * const uri = process.env.MONGODB_URI; // e.g. "mongodb+srv://<user>:<password>@cluster.mongodb.net/?retryWrites=true"
 * const client = new MongoClient(uri, { maxPoolSize: 20 });
 *
 * let cachedDb = null;
 * async function getDb() {
 *   if (cachedDb) return cachedDb;
 *   await client.connect();
 *   cachedDb = client.db(process.env.MONGODB_DB || "app_db");
 *   return cachedDb;
 * }
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Singleton DB Helper Pattern — Runnable Offline Demo)
// ============================================================
function createDbConnector(uri) {
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is missing!");
  }

  let connectionCount = 0;
  let cachedDb = null;

  // In production, replace with real `new MongoClient(uri)` from the `mongodb` package
  async function connectToDatabase(dbName = "learning_db") {
    if (cachedDb) {
      return cachedDb; // Reuse existing pool!
    }
    connectionCount++;
    // await client.connect();
    // await client.db("admin").command({ ping: 1 });
    cachedDb = {
      databaseName: dbName,
      poolCreatedCount: connectionCount,
      collection: (name) => ({ collectionName: name }),
    };
    return cachedDb;
  }

  return { connectToDatabase, getConnectionCount: () => connectionCount };
}

async function runDemo() {
  // Never hardcode real credentials; always read from process.env!
  const fakeEnvUri = process.env.MONGODB_URI || "mongodb://localhost:27017/demo";
  const dbHelper = createDbConnector(fakeEnvUri);

  // Simulate 3 concurrent API requests calling connectToDatabase()
  const db1 = await dbHelper.connectToDatabase("shop_db");
  const db2 = await dbHelper.connectToDatabase("shop_db");
  const db3 = await dbHelper.connectToDatabase("shop_db");

  console.log("DB1 name:", db1.databaseName, "| same instance as DB2?", db1 === db2, "| same as DB3?", db2 === db3);
  console.log("Total pools created across 3 requests:", dbHelper.getConnectionCount());
}

runDemo();

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. Read `MONGODB_URI` strictly from `process.env` (`.env.local` or secret manager), never committed code.
 * 2. Check `if (cachedDb) return cachedDb;` so subsequent calls reuse the already-open connection pool.
 * 3. Only 1 pool is created across all 3 simulated requests (`getConnectionCount() === 1`).
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * DB1 name: shop_db | same instance as DB2? true | same as DB3? true
 * Total pools created across 3 requests: 1
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Put `lib/mongodb.js` in Next.js / Node.js backend, caching `clientPromise` on `globalThis` in dev
 *   so Hot Module Reloading (HMR) doesn't open hundreds of pools!
 * - Ping DB (`client.db("admin").command({ ping: 1 })`) on `/api/health` readiness checks.
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Calling `await client.close()` inside an API route handler -> breaks connection pooling!
 * - Hardcoding Atlas usernames/passwords in JS files committed to Git.
 * - Forgetting `globalThis` cache in Next.js dev mode, exhausting Atlas free-tier connections during HMR.
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: Why should you reuse `MongoClient` instead of connecting per request?
 *   A: `MongoClient` maintains an internal connection pool. Connecting per request wastes ~50–200ms
 *      on handshakes and can exhaust database connection limits under load.
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - Store URI in `process.env.MONGODB_URI`.
 * - Create ONE `MongoClient` and reuse `client.db(...)`.
 * - In Next.js dev, cache `clientPromise` on `globalThis`.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Write a `lib/db.js` module exporting `getDb()` that caches `clientPromise` safely in Next.js dev mode.
 */
