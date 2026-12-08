/*
===============================================================================
  FILE: 24-special-features.js
  TOPICS: TTL Indexes, Capped Collections, GridFS, ObjectId 12-Byte Anatomy & `_id`
  QUESTIONS:
   47. TTL indexes, capped collections and GridFS
   48. ObjectId structure, the _id field and how it is generated
===============================================================================
*/

// ============================================================================
// QUESTION 47: TTL indexes, capped collections and GridFS (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests knowing MongoDB's built-in specialized features so you don't write manual
   cron delete scripts (TTL), roll manual circular buffers (Capped Collections),
   or try stuffing 50 MB videos into a 16 MB BSON document (GridFS).

3. What problem it solves:
   - **TTL Indexes**: Auto-expiring OTPs, sessions, password-reset tokens, and temporary cache docs.
   - **Capped Collections**: Fixed-size circular logs (`max` size/docs) with insertion-order reads (`oplog.rs` uses this!).
   - **GridFS**: Storing files larger than 16 MB (PDFs, audio, video) inside MongoDB as 255 KB chunks.

4. Explanation in simple English:
   - **1. TTL (Time-To-Live) Index**:
     Single-field index on a `Date` field (`{ expiresAt: 1 }, { expireAfterSeconds: 0 }`).
     MongoDB's background thread wakes up every **60 seconds** and deletes expired documents automatically!
     - `expireAfterSeconds: 3600` on `createdAt` -> deletes 1 hour after `createdAt`.
     - `expireAfterSeconds: 0` on `expiresAt` -> deletes right at the specific `expiresAt` timestamp (lets each doc have a custom TTL!).
   - **2. Capped Collections**:
     Fixed-byte-size circular collections (`{ capped: true, size: 10485760, max: 5000 }`).
     Once full, inserting a new document **overwrites the oldest** automatically in O(1)—great for logs,
     EXCEPT you **cannot** delete individual docs (`deleteOne` fails!) or grow docs past initial size!
   - **3. GridFS**:
     Splits files > 16 MB into **255 KB** binary chunks across two collections:
     `fs.files` (metadata: filename, length, uploadDate) and `fs.chunks` (`files_id`, `n`, `data`).
     *(In cloud apps, S3/GCS + storing the URL in MongoDB is usually preferred for public media; GridFS shines for atomic/private/on-prem binary storage with range-seeking!)*

5. Sample data (`use special_db`):
*/
const sampleOtpDoc = {
  _id: "otp1",
  userId: "u1",
  code: "482910",
  expiresAt: new Date("2026-04-01T10:10:00Z"), // Must be a BSON Date!
};

/*
6. Query / code (mongosh TTL + Capped Collection + Node.js GridFSBucket):

   // --- mongosh (fresh database setup) ---
   use special_db;

   // 1. TTL Index: Auto-expire OTPs right at `expiresAt`
   db.otps.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
   db.otps.insertOne({
     _id: "otp1",
     userId: "u1",
     code: "482910",
     expiresAt: new Date(Date.now() + 5 * 60 * 1000) // Expires in 5 minutes
   });

   // WRONG WAY (TTL trap!): Storing `expiresAt: Date.now() + 300000` (a number) or `"2026-04-01T..."` (a string)!
   // -> TTL thread ONLY deletes BSON `Date` values; numbers/strings NEVER expire!

   // 2. Capped Collection (1 MB circular log buffer, max 1000 docs)
   db.createCollection("appLogs", { capped: true, size: 1048576, max: 1000 });
   db.appLogs.insertOne({ level: "info", msg: "Server booted", ts: new Date() });
   // Query in reverse insertion order ultra-fast without an index:
   db.appLogs.find().sort({ $natural: -1 }).limit(10);

   // --- Node.js (`mongodb` driver) GridFS upload/download example ---
   // const { GridFSBucket } = require("mongodb");
   // const fs = require("fs");
   // async function uploadWithGridFS(db, localPath, filename) {
   //   const bucket = new GridFSBucket(db, { bucketName: "uploads" });
   //   return new Promise((resolve, reject) => {
   //     fs.createReadStream(localPath)
   //       .pipe(bucket.openUploadStream(filename, { contentType: "application/pdf" }))
   //       .on("finish", resolve)
   //       .on("error", reject);
   //   });
   // }

7. Expected output:
   - `db.otps.getIndexes()` shows `expiresAt_1` with `expireAfterSeconds: 0`; document disappears automatically within ~60s after `expiresAt`.
   - `db.appLogs.isCapped()` returns `true`.
   - GridFS creates `uploads.files` and `uploads.chunks` (255 KB each), allowing streaming download of partial byte ranges!

8. How it works internally:
   - **TTL**: Background thread runs every 60s on Primary (Secondaries replicate the deletes via oplog—TTL thread does NOT run deletes independently on Secondaries!).
   - **GridFS**: Compound index `{ files_id: 1, n: 1 }` on `fs.chunks` allows seeking straight to byte offset `N` of a 2 GB video without reading the earlier chunks!

9. Edge cases and gotchas:
   - **TTL is NOT instant**: Because the monitor runs every 60s, an OTP at `expiresAt + 15s` might STILL exist in the DB! **Always also check `expiresAt > new Date()`** in your app query!
   - **Capped collections cannot be sharded** and individual `deleteOne()` fails on them.
   - **GridFS vs S3**: Never serve high-traffic public images/videos straight out of GridFS if a CDN + S3 object storage is available—use S3 and store the URL/key in MongoDB!

10. Performance notes:
    - TTL deletes run in batches with low priority; for very high-volume time-series expiration (billions of logs/day), **Time Series collections** or **dropping daily/monthly collections** beats per-document TTL deletion!

11. Common follow-up questions:
    - Q: If my OTP expired 10 seconds ago, can `db.otps.findOne({ code: "482910" })` still return it?
      A: **Yes!** Because the TTL background thread runs once every 60 seconds (and can lag under load), always filter `{ expiresAt: { $gt: new Date() } }` in your verification query!
    - Q: Can you convert an existing regular collection into a capped collection?
      A: Yes, with `db.runCommand({ convertToCapped: "myCol", size: 1048576 })` (though note it locks/rewrites and doesn't auto-preserve secondary indexes).
    - Q: What is the default chunk size in GridFS?
      A: **255 KB** (`261120` bytes), keeping chunks well below 16 MB while avoiding tiny-document overhead.

12. Mistakes to avoid:
    - Relying on TTL alone for security expiration (forgetting `expiresAt > new Date()` check in queries).
    - Trying to store 30 MB file buffers inside a regular document field instead of S3 or GridFS.

13. One-line answer:
    "TTL indexes auto-delete `Date`-typed docs every ~60s, capped collections provide fixed-size circular FIFO buffers, and GridFS stores files larger than 16 MB as 255 KB chunks across `files` and `chunks` collections."
*/


// ============================================================================
// QUESTION 48: ObjectId structure, the _id field and how it is generated (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests exact knowledge of MongoDB's primary key (`_id`), how `ObjectId` avoids
   central coordination bottlenecks in distributed clusters, and why `ObjectId` embeds
   a creation timestamp!

3. What problem it solves:
   Lets clients and multiple distributed app servers generate globally unique,
   roughly time-sortable primary keys independently without asking a central SQL
   auto-increment sequence!

4. Explanation in simple English:
   - Every MongoDB document MUST have a unique, immutable **`_id`** field (automatically indexed!).
   - If you don't provide `_id`, MongoDB (usually the Node.js driver on the client!) generates a **12-byte `ObjectId`** (shown as 24 hex characters, e.g., `"660a1b2c3d4e5f6071829304"`):
     1) **First 4 bytes**: Unix timestamp in **seconds** since epoch (can read via `id.getTimestamp()`!).
     2) **Next 5 bytes**: Random value unique to the machine + process.
     3) **Last 3 bytes**: Incrementing counter starting at a random value (handles up to ~16.7 million IDs per process per second!).
   - Because the 4-byte timestamp comes FIRST, sorting by `{ _id: 1 }` / `{ _id: -1 }` roughly sorts by creation time (to 1-second resolution) for FREE!

5. Sample data (`use ids_db`):
*/
const sampleObjectIdHex = "660a1b2c3d4e5f6071829304"; // 24 hex chars = 12 bytes!

/*
6. Query / code (mongosh + Node.js inspection + Custom `_id` demo):

   // --- mongosh (fresh database setup) ---
   use ids_db;
   db.tickets.insertOne({ title: "Fix login bug" }); // Driver generates 12-byte ObjectId!
   const doc = db.tickets.findOne();
   doc._id;                  // ObjectId("...")
   doc._id.getTimestamp();   // ISODate("2026-...") — extracted directly from first 4 bytes!

   // Custom `_id` (e.g. deterministic natural key or UUID) — valid as long as unique & not an Array!
   db.countries.insertOne({ _id: "IN", name: "India" });

   // WRONG WAY: Passing a raw string `"660a1b2c3d4e5f6071829304"` to `mongodb` native driver `findOne({ _id: idStr })`!
   // Native driver does NOT auto-cast strings to ObjectId (Mongoose does!). Must wrap with `new ObjectId(idStr)`!

   // --- Node.js (`mongodb` driver) ObjectId creation, validation, and timestamp ---
   // const { ObjectId } = require("mongodb");
   // function parseObjectId(idStr) {
   //   if (!ObjectId.isValid(idStr)) throw new Error("Invalid ObjectId");
   //   // Strict 24-hex check (because ObjectId.isValid("12charstring") is true for ANY 12-byte string!)
   //   if (String(new ObjectId(idStr)) !== idStr) throw new Error("Not canonical 24-hex ObjectId");
   //   return new ObjectId(idStr);
   // }

7. Expected output:
   - Inspecting the first 4 bytes (`0x660a1b2c`) of `"660a1b2c3d4e5f6071829304"` yields Unix epoch seconds `1711938348` (`2024-04-01T02:25:48.000Z`).
   - `db.countries.insertOne({ _id: "IN", name: "India" })` stores `"IN"` directly as `_id` (saving space and avoiding extra indexes when `"IN"` is already unique!).

8. How it works internally:
   - Wait—who generates `_id`? Normally the **client driver** (`mongodb` / `mongoose`) generates the `ObjectId` BEFORE sending `insertOne` over the wire! (If omitted in a raw command, `mongod` generates it.) That means Node.js already knows `doc._id` before the network call even finishes!
   - `_id` is **immutable**: you can't `updateOne({ _id: 1 }, { $set: { _id: 2 } })`—you must insert a new doc and delete the old one.

9. Edge cases and gotchas:
   - **`ObjectId.isValid("abcdefghijkl")` returns `true`!** Because `ObjectId` accepts any 12-byte string as well as 24-hex strings! Always verify `String(new ObjectId(str)) === str` if you strictly want 24-hex strings!
   - **`_id` cannot be an Array**: MongoDB throws an error if `_id` is an array (`_id` can be String, Number, ObjectId, or even an Object `{ tenant: "a", seq: 1 }`).
   - **Security / Enumeration note**: Don't expose sequential auto-increment IDs if guessing IDs leaks user counts; `ObjectId` has a 4-byte timestamp (revealing creation time to the second!)—use UUIDv4 or random tokens if creation time itself is sensitive.

10. Performance notes:
    - Storing `ObjectId` (12 bytes) is ~3x smaller than storing a 36-byte UUID string (keeping `_id_` index smaller in RAM!).
    - In **sharded** clusters, ranged sharding on `{ _id: 1 }` creates a monotonic write hotspot because the leading 4-byte timestamp increases every second—use `{ _id: "hashed" }` or a domain shard key!

11. Common follow-up questions:
    - Q: Why did MongoDB choose 12-byte `ObjectId` instead of SQL-style auto-increment `1, 2, 3`?
      A: Auto-increment requires a single centralized lock/counter bottleneck across distributed servers; `ObjectId` lets any app server or shard generate unique IDs independently with zero coordination!
    - Q: Notice `ObjectId` stores time in **seconds**—if 2 docs are inserted in the same second from two different servers, is `.sort({ _id: 1 })` guaranteed exact creation order?
      A: Roughly, NOT strictly down to the millisecond (because bytes 5–9 are machine-random!), so add a millisecond `createdAt` field if exact cross-server ordering matters.
    - Q: What is the difference between `ObjectId` handling in the native `mongodb` driver vs Mongoose?
      A: Mongoose automatically casts valid 24-hex strings to `ObjectId` in queries (`User.findById("660a...")`); the native `mongodb` driver does NOT auto-cast, so you must pass `new ObjectId("660a...")`!

12. Mistakes to avoid:
    - Querying `{ _id: "660a..." }` in the native `mongodb` driver without wrapping in `new ObjectId(...)` (silently returns `null`!).
    - Trusting `ObjectId.isValid("twelve_chars")` without checking 24-hex canonical equality.

13. One-line answer:
    "Every document has an immutable unique `_id` (defaulting to a driver-generated 12-byte `ObjectId`: 4-byte timestamp in seconds + 5-byte machine/process random + 3-byte counter), enabling coordination-free unique IDs and free approximate time sorting."
*/

if (require.main === module) {
  console.log("24-special-features loaded:");
  const timestampSec = parseInt(sampleObjectIdHex.slice(0, 8), 16);
  console.log("Sample OTP expiresAt:", sampleOtpDoc.expiresAt.toISOString());
  console.log("Decoded ObjectId timestamp:", new Date(timestampSec * 1000).toISOString());
}
