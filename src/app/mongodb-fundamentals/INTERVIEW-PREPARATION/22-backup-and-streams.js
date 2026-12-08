/*
===============================================================================
  FILE: 22-backup-and-streams.js
  TOPICS: mongodump, mongorestore, Cloud Snapshots & PITR, Change Streams (`collection.watch()`)
  QUESTIONS:
   43. Backup and restore: mongodump, mongorestore and snapshots
   44. Change streams and real-time updates
===============================================================================
*/

// ============================================================================
// QUESTION 43: Backup and restore: mongodump, mongorestore and snapshots (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests disaster-recovery readiness: knowing the difference between logical dumps
   (`mongodump`/`mongorestore`) vs filesystem/cloud snapshots (and why `--oplog` matters
   for point-in-time consistency!).

3. What problem it solves:
   Recovering accidentally dropped collections/databases, migrating between clusters,
   and meeting compliance RPO/RTO recovery guarantees.

4. Explanation in simple English:
   - **`mongodump` & `mongorestore` (Logical BSON Backup)**:
     - Reads documents over the wire and exports compressed `.bson` + `.metadata.json` (index defs!) files.
     - *Great for*: small-to-medium DBs (< ~100 GB), backing up a single collection, or migrating across MongoDB versions/Atlas tiers.
     - **CRITICAL FLAG `--oplog`**: Without `--oplog`, writes happening *during* a 20-minute `mongodump` leave the backup inconsistent across collections! `--oplog` captures concurrent oplog entries so `mongorestore --oplogReplay` restores an exact consistent point-in-time!
   - **Filesystem / Cloud Snapshots (Physical Backup — Atlas Cloud Backup / EBS LVM)**:
     - Instantaneous block-level snapshot of WiredTiger data files (`fsyncLock` or storage-level copy).
     - *Great for*: huge multi-terabyte production databases (fast restore!) + **Continuous Point-In-Time Recovery (PITR)** replaying oplog down to the exact second before an accidental `drop()`!

5. Sample data (`use ops_db` backup target):
*/
const sampleBackupTarget = [
  { _id: "cfg1", feature: "checkout", enabled: true },
  { _id: "cfg2", feature: "darkMode", enabled: false },
];

/*
6. Query / code (CLI `mongodump` / `mongorestore` + Wrong vs Right):

   // --- Shell / CLI commands (`mongodb-database-tools`) ---

   // WRONG WAY: Running `mongodump` on a busy live database without `--oplog` or `--readPreference=secondary`
   // -> Causes half-finished inconsistent state across collections AND puts heavy read load on Primary!

   // RIGHT WAY 1: Consistent compressed dump from a Secondary with oplog capture
   // mongodump --uri="mongodb+srv://backup_user@cluster.mongodb.net/app_db" \
   //   --oplog --gzip --readPreference=secondary --out=./backups/2026-04-01

   // RIGHT WAY 2: Restore into a staging/recovery database cleanly (dropping old target collections first)
   // mongorestore --uri="mongodb+srv://admin@staging.mongodb.net" \
   //   --oplogReplay --gzip --drop ./backups/2026-04-01

   // Export human-readable JSON/CSV (NO BSON types or indexes! For spreadsheets/analytics only, NOT full DB backup!)
   // mongoexport --uri="..." --collection=orders --type=csv --fields=_id,total,status --out=orders.csv

7. Expected output:
   - `mongodump` outputs `./backups/2026-04-01/app_db/<col>.bson.gz` + `<col>.metadata.json.gz` + `oplog.bson.gz`.
   - `mongorestore --oplogReplay` restores documents, replays the captured oplog tail, AND rebuilds indexes from `.metadata.json`!

8. How it works internally:
   - `mongodump` scans every collection sequentially (reading every document into RAM -> WiredTiger cache eviction risk if run on Primary!) and writes BSON + index metadata.
   - Cloud Snapshots copy underlying WiredTiger volume blocks at rest and pair with archived oplog slices for second-level PITR.

9. Edge cases and gotchas:
   - **`mongoexport` / `mongoimport` trap**: JSON/CSV strips BSON types (`ObjectId`, `Date`, `Decimal128` become strings/numbers!) and does NOT back up index definitions! Always use `mongodump`/`mongorestore` for real backups!
   - **Sharded Cluster Backups**: `mongodump --oplog` does NOT guarantee cluster-wide consistency across multiple shards—use **Atlas Cloud Backups** or MongoDB Ops Manager coordinated snapshots (which stop balancer + take synchronized shard/config snapshots!).
   - **Untested backups aren't backups**: Regularly test `mongorestore` into a staging cluster!

10. Performance notes:
    - Always target a **Secondary** (`--readPreference=secondary`) or dedicated hidden backup node so `mongodump` collection scans don't evict Primary's hot WiredTiger cache!

11. Common follow-up questions:
    - Q: What is the difference between `mongodump` and `mongoexport`?
      A: `mongodump` creates binary BSON backups preserving all BSON types and index metadata; `mongoexport` exports text JSON/CSV (loses BSON fidelity and indexes).
    - Q: Why can't `mongodump --oplog` safely back up a **Sharded Cluster** consistently?
      A: Each shard has its own independent oplog and transactions/chunk migrations span shards—you need cluster-coordinated snapshots (Atlas Backup / Ops Manager).
    - Q: What are **RPO** and **RTO** in backup planning?
      A: **RPO** (Recovery Point Objective: max acceptable data loss window, e.g., 1 minute with PITR); **RTO** (Recovery Time Objective: how fast service is back up, e.g., 15 minutes with physical snapshots vs hours with `mongorestore`!).

12. Mistakes to avoid:
    - Using `mongoexport` JSON files as your production disaster-recovery backup.
    - Running `mongodump` directly against Primary during peak traffic without `--oplog`.

13. One-line answer:
    "Use `mongodump --oplog --gzip` (ideally from a Secondary) for portable logical backups of replica sets under ~100 GB, and use physical storage snapshots with Continuous PITR for large or sharded production clusters."
*/


// ============================================================================
// QUESTION 44: Change streams and real-time updates (Medium / Hard)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests event-driven MongoDB architectures: listening to real-time DB changes
   without polling (`setInterval(() => find())`), handling **resume tokens** for
   zero-missed-events after restarts, and pipeline filtering inside `.watch()`.

3. What problem it solves:
   Live dashboards/notifications, invalidating Redis caches on DB writes, syncing
   search indexes (Elasticsearch/Algolia), and microservice event-driven choreography.

4. Explanation in simple English:
   - **Change Streams (`collection.watch(pipeline, options)`)** let your Node.js app subscribe
     to a real-time stream of `insert`, `update`, `replace`, and `delete` events on a collection,
     database, or entire cluster—powered by the Replica Set **oplog**!
   - You can pass an **aggregation pipeline** directly to `.watch([...])` so MongoDB filters
     and shapes events on the server before sending them over the network!
   - **`fullDocument: "updateLookup"`**: By default, `update` events only include `updateDescription`
     (which fields changed), NOT the whole document. Pass `{ fullDocument: "updateLookup" }`
     (or `"whenAvailable"` with Change Stream Pre/Post-Images in MongoDB 6.0+) to receive the full document!
   - **Resume Tokens**: Every event carries `event._id` (a resume token). Save it periodically so if
     your Node.js worker crashes and restarts, passing `{ resumeAfter: lastToken }` replays missed events seamlessly!

5. Sample data (`use realtime_db` `orders` events):
*/
const sampleChangeEvent = {
  _id: { _data: "82660A..." }, // Resume Token!
  operationType: "update",
  ns: { db: "realtime_db", coll: "orders" },
  documentKey: { _id: "ord101" },
  updateDescription: { updatedFields: { status: "shipped" }, removedFields: [] },
  fullDocument: { _id: "ord101", status: "shipped", userId: "u1" },
};

/*
6. Query / code (mongosh + Node.js `mongodb` driver + Mongoose Change Stream with Resume Token):

   // --- mongosh (requires Replica Set or Atlas cluster!) ---
   use realtime_db;
   // Watch ONLY `insert` or status-change `update` events on `orders`
   // const stream = db.orders.watch(
   //   [
   //     { $match: { operationType: { $in: ["insert", "update"] } } },
   //     { $match: { $or: [{ operationType: "insert" }, { "updateDescription.updatedFields.status": { $exists: true } }] } }
   //   ],
   //   { fullDocument: "updateLookup" }
   // );

   // --- Node.js (`mongodb` driver) production Change Stream listener ---
   // async function watchOrderUpdates(db, getLastToken, saveLastToken) {
   //   const collection = db.collection("orders");
   //   const resumeToken = await getLastToken(); // e.g., stored in Redis or a `checkpoints` collection
   //
   //   const pipeline = [
   //     { $match: { operationType: { $in: ["insert", "update", "replace"] } } },
   //   ];
   //   const options = {
   //     fullDocument: "updateLookup",
   //     ...(resumeToken ? { resumeAfter: resumeToken } : {}),
   //   };
   //
   //   const changeStream = collection.watch(pipeline, options);
   //
   //   changeStream.on("change", async (event) => {
   //     console.log(`Event [${event.operationType}] on order:`, event.documentKey._id);
   //     // Trigger WebSocket push / email / Redis cache invalidation here
   //     await saveLastToken(event._id);
   //   });
   //
   //   changeStream.on("error", async (err) => {
   //     console.error("Change stream error, closing:", err);
   //     await changeStream.close();
   //   });
   //
   //   return changeStream;
   // }

   // --- Mongoose equivalent ---
   // const changeStream = Order.watch([{ $match: { operationType: "insert" } }]);
   // changeStream.on("change", (change) => console.log("New order:", change.fullDocument));

7. Expected output:
   When `db.orders.updateOne({ _id: "ord101" }, { $set: { status: "shipped" } })` executes,
   the listener immediately receives `sampleChangeEvent` with `operationType: "update"`,
   `updateDescription.updatedFields: { status: "shipped" }`, and `fullDocument`!

8. How it works internally:
   - Under the hood, `watch()` opens a **tailable cursor** on the Replica Set oplog (using `readConcern: "majority"` so consumers only see committed, non-rollbackable events!).
   - Because it reads the oplog, Change Streams require a **Replica Set or Sharded Cluster** (never works on standalone `mongod`).

9. Edge cases and gotchas:
   - **`updateLookup` race condition**: `fullDocument: "updateLookup"` queries the *current* document *when the event is read*—if the document was updated twice or deleted 2ms later, `fullDocument` reflects the newer state (or `null` if deleted!). In **MongoDB 6.0+**, enable `changeStreamPreAndPostImages: { enabled: true }` on the collection to read the exact atomic post-image directly from the oplog!
   - **Oplog expiration (`ChangeStreamHistoryLost`)**: If your consumer is offline longer than the oplog retention window, `resumeAfter` fails—re-sync state from scratch and clear the stale resume token.
   - **Delete events**: `operationType: "delete"` does NOT have `fullDocument` by default (only `documentKey: { _id }`, unless pre-images are enabled in MongoDB 6.0+!).

10. Performance notes:
    - Always filter events via the `pipeline` argument inside `.watch(pipeline)` so MongoDB filters at the server instead of streaming irrelevant events to Node.js!
    - For multiple Node.js instances (horizontal scaling), do NOT let all 10 API pods run the same `watch()` and send duplicate emails—run ONE dedicated worker (with leader election or a resume-token lock) pushing to Kafka/Redis/Socket.IO!

11. Common follow-up questions:
    - Q: Why do Change Streams require a Replica Set?
      A: Because Change Streams tail the Replica Set **oplog** and wait for `majority` commit confirmation so rolled-back writes aren't emitted.
    - Q: What happens if you run 5 copies of your Express backend and each calls `Order.watch()`?
      A: All 5 instances receive every change event and process it 5 times! Run a single Change Stream consumer service (or push events into a message queue) and broadcast to WebSocket clients via Redis Pub/Sub.
    - Q: How do you capture the exact document state *before* a delete or update in MongoDB?
      A: In MongoDB 6.0+, enable `db.runCommand({ collMod: "orders", changeStreamPreAndPostImages: { enabled: true } })` and pass `{ fullDocumentBeforeChange: "whenAvailable" }`!

12. Mistakes to avoid:
    - Not persisting `event._id` (resume token), causing missed events whenever the Node.js server restarts or deploys!
    - Polling `db.orders.find({ updatedAt: { $gt: lastCheck } })` every second instead of using Change Streams.

13. One-line answer:
    "Change Streams (`collection.watch(pipeline)`) tail the replica set oplog to stream majority-committed inserts, updates, and deletes in real time—filtered server-side and made crash-safe by persisting each event's `_id` resume token."
*/

if (require.main === module) {
  console.log("22-backup-and-streams loaded:");
  console.log("Sample backup config docs:", sampleBackupTarget.length);
  console.log("Sample change event:", sampleChangeEvent.operationType, sampleChangeEvent.documentKey);
}
