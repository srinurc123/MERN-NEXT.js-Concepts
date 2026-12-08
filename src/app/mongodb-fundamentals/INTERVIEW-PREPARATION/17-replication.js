/*
===============================================================================
  FILE: 17-replication.js
  TOPICS: Replica Sets, Primary/Secondary/Arbiter, Oplog, Elections, Read Preference, Write & Read Concern
  QUESTIONS:
   33. Replica sets: primary, secondary and elections
   34. Read preference, write concern and read concern
===============================================================================
*/

// ============================================================================
// QUESTION 33: Replica sets: primary, secondary and elections (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests understanding of MongoDB high availability, automatic failover, how the
   **oplog** syncs data, and why replica sets use an odd number of voting members (e.g. 3 or 5).

3. What problem it solves:
   Eliminates single points of failure—if the Primary database server crashes or goes
   down for maintenance, a Secondary automatically takes over within seconds without data loss.

4. Explanation in simple English:
   - A **Replica Set** is a group of `mongod` nodes storing the exact same dataset (minimum 3 nodes in production):
     - **Primary (1 node)**: receives ALL writes (and reads by default). Logs every write into its capped `local.oplog.rs` collection.
     - **Secondaries (2+ nodes)**: continuously tail/copy the Primary's **oplog** asynchronously and apply the same idempotent operations to stay in sync.
     - **Arbiter (optional, votes only)**: stores NO data, only breaks election ties—prefer a real data-bearing Secondary whenever possible!
   - **Elections**: Nodes exchange heartbeats every **2 seconds**. If the Primary is unreachable for **10 seconds** (`electionTimeoutMillis`), Secondaries hold an election; the most up-to-date eligible node winning a **strict majority of votes** becomes the new Primary!

5. Sample data (`rs.status()` / `local.oplog.rs` structure):
*/
const sampleReplicaSetTopology = [
  { _id: 0, name: "mongo-node-1:27017", stateStr: "PRIMARY", health: 1, optimeDate: new Date("2026-04-01T12:00:05Z") },
  { _id: 1, name: "mongo-node-2:27017", stateStr: "SECONDARY", health: 1, optimeDate: new Date("2026-04-01T12:00:05Z") },
  { _id: 2, name: "mongo-node-3:27017", stateStr: "SECONDARY", health: 1, optimeDate: new Date("2026-04-01T12:00:04Z") },
];

/*
6. Query / code (mongosh replica set commands + connection string):

   // --- mongosh (admin/replica-set inspection) ---
   // Initialize a replica set (e.g., 3-node cluster)
   // rs.initiate({
   //   _id: "rs0",
   //   members: [
   //     { _id: 0, host: "mongo1:27017", priority: 2 }, // Higher priority prefers becoming Primary
   //     { _id: 1, host: "mongo2:27017", priority: 1 },
   //     { _id: 2, host: "mongo3:27017", priority: 1 }
   //   ]
   // });

   // Check cluster health, Primary/Secondary roles, and replication lag
   // rs.status();
   // rs.printSecondaryReplicationInfo();

   // Inspect recent oplog entries (must be on `local` database)
   // use local;
   // db.oplog.rs.find().sort({ $natural: -1 }).limit(3);

   // --- Node.js (`mongodb` driver) multi-host replica set URI ---
   // const uri = "mongodb://mongo1:27017,mongo2:27017,mongo3:27017/app_db?replicaSet=rs0";
   // WRONG WAY: Connecting to only ONE host (`mongodb://mongo1:27017/app_db`) without `?replicaSet=rs0`!
   // If mongo1 crashes and mongo2 becomes Primary, the app breaks or writes fail!

7. Expected output:
   - `rs.status().members` displays 1 `PRIMARY` and 2 `SECONDARY` nodes with `health: 1` and lag ~0s.
   - On Primary crash, `mongo2` or `mongo3` wins majority (2 out of 3 votes) and becomes `PRIMARY` automatically within ~10–12 seconds.

8. How it works internally:
   - **Oplog idempotency**: Every oplog entry is transformed into an **idempotent** operation (e.g., `$inc: { count: 1 }` is stored in the oplog as `$set: { count: 42 }`), so replaying an oplog entry twice produces the exact same state!
   - **Majority voting math**: With 3 nodes, 1 can fail (2/3 majority remains). With 2 nodes + no arbiter, losing 1 node leaves 1/2 (NOT > 50%!), so **NO Primary can be elected**! With 4 nodes, losing 2 leaves 2/4 (still no majority)—which is why **odd counts (3, 5, 7)** are standard!

9. Edge cases and gotchas:
   - **Split-brain & Rollbacks**: If an isolated old Primary accepted `w: 1` writes during a network partition before stepping down, those un-replicated writes are **rolled back** when it rejoins the new Primary! (`w: "majority"` prevents rolling back acknowledged writes!)
   - **Oplog window too small**: If a Secondary is offline longer than the oplog retention window, it falls off the oplog and requires a full **Initial Sync**!

10. Performance notes:
    - Adding Secondaries improves read scaling (when readPreference permits) and fault tolerance, though `w: "majority"` waits for >50% of data nodes to ack writes.

11. Common follow-up questions:
    - Q: Why do we prefer 3 data-bearing nodes (P-S-S) over 2 data nodes + 1 Arbiter (P-S-A)?
      A: With P-S-A, if one data node goes down for maintenance, only 1 data copy exists—`w: "majority"` writes block or data durability drops!
    - Q: How many nodes can fail in a 5-member replica set while still electing a Primary?
      A: Up to **2 nodes** (3 of 5 votes remain = strict majority).
    - Q: What is the **oplog**?
      A: A special capped collection (`local.oplog.rs`) on each replica set member recording an ordered, idempotent log of all data-modifying operations.

12. Mistakes to avoid:
    - Thinking a 2-node replica set survives 1 node failing (`1/2` is not a strict majority!).
    - Putting only 1 host in your Node.js connection URI instead of the full seed list / SRV URI (`mongodb+srv://...`).

13. One-line answer:
    "A replica set pairs one Primary (handling writes and logging to the oplog) with Secondaries that replicate the oplog; if the Primary fails, nodes holding a strict majority of votes elect a new Primary automatically."
*/


// ============================================================================
// QUESTION 34: Read preference, write concern and read concern (Medium / Hard)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests tuning MongoDB's CAP/consistency vs latency guarantees per query—critical
   for avoiding stale reads, rolled-back payments, and distributed system surprises.

3. What problem it solves:
   Lets you choose strong consistency for payments (`w: "majority"`, `readConcern: "majority"`,
   `primary`) while allowing fast eventual-consistency analytics on Secondaries!

4. Explanation in simple English:
   - **1. Read Preference** (*WHERE* to read from):
     - `primary` (default): always reads latest committed data from Primary.
     - `primaryPreferred`: Primary if available, else Secondary (availability fallback).
     - `secondary` / `secondaryPreferred`: reads from Secondaries (offloads heavy analytics, **may return stale data** due to replication lag!).
     - `nearest`: lowest network latency node regardless of role.
   - **2. Write Concern** (*HOW MANY* nodes must confirm a write before returning OK):
     - `{ w: 1 }`: Primary acknowledges (fast, but risks rollback if Primary crashes before replicating!).
     - `{ w: "majority", j: true }`: **majority** of voting data nodes wrote to their on-disk **journal** (`j: true`)—guarantees zero rollback of acknowledged data! (Default in MongoDB 5.0+ is `w: "majority"`!)
   - **3. Read Concern** (*HOW DURABLE/ISOLATED* the data you read must be):
     - `"local"` (default): returns node's latest data (even if not yet majority-replicated—could roll back!).
     - `"majority"`: returns ONLY data committed by a majority of nodes (cannot be rolled back!).
     - `"linearizable"`: strongest single-doc read on Primary (checks majority right now so even a partitioned Primary can't return stale reads!).

5. Sample data (`use consistency_db`):
*/
const sampleWriteReadConfigs = {
  paymentConfig: { writeConcern: { w: "majority", j: true }, readConcern: { level: "majority" }, readPreference: "primary" },
  analyticsConfig: { writeConcern: { w: 1 }, readConcern: { level: "local" }, readPreference: "secondaryPreferred" },
};

/*
6. Query / code (mongosh + Node.js driver + Wrong vs Right):

   // --- mongosh (fresh database setup / query options) ---
   use consistency_db;

   // RIGHT WAY for Payments / Orders: Strong durability + no dirty/rolled-back reads
   db.payments.insertOne(
     { _id: "pay1", amount: 500, status: "captured" },
     { writeConcern: { w: "majority", j: true, wtimeout: 5000 } }
   );
   db.payments.find({ _id: "pay1" }).readConcern("majority").readPref("primary");

   // RIGHT WAY for Heavy Reporting / Dashboards: Offload to Secondary
   db.analytics.find({ date: "2026-04-01" }).readPref("secondaryPreferred");

   // WRONG WAY: Writing with `{ w: 1 }` and reading with `readPref("secondary")` expecting read-your-own-writes!
   // Because Secondary replication is asynchronous, reading immediately from a Secondary can return `null`!

   // --- Node.js (`mongodb` driver) equivalent ---
   // await db.collection("payments").insertOne(
   //   { _id: "pay1", amount: 500 },
   //   { writeConcern: { w: "majority", j: true } }
   // );
   // const doc = await db.collection("payments").findOne(
   //   { _id: "pay1" },
   //   { readConcern: { level: "majority" }, readPreference: "primary" }
   // );

7. Expected output:
   - `insertOne(..., { writeConcern: { w: "majority", j: true } })` returns `{ acknowledged: true, insertedId: "pay1" }` ONLY after a majority of replica set nodes flush the journal.
   - `readPref("secondaryPreferred")` routes the query to a Secondary node if healthy.

8. How it works internally:
   - With `w: "majority"`, Primary writes locally and waits for oplog acks from at least `floor(N/2)` data-bearing secondaries before replying to the client.
   - With `readConcern: "majority"`, WiredTiger reads from its tracked **majority commit point** snapshot instead of the newest uncommitted tip.

9. Edge cases and gotchas:
   - **Read-your-own-writes broken by `secondary`**: Immediately writing a profile update and reading `readPref("secondary")` often shows the OLD profile! Use `primary` (or MongoDB Causal Consistency sessions).
   - **Secondary overload during failover**: If you rely on `secondary` reads for production traffic and lose one Secondary, remaining nodes may get overwhelmed unless sized properly.
   - **`w: 0` (fire-and-forget)**: Returns immediately without even waiting for Primary ack—never use for important business data (only disposable telemetry if ever).

10. Performance notes:
    - `w: "majority"` adds 1 cross-node replication RTT (~1–5ms same region, higher cross-region), trading tiny latency for strong durability.
    - SQL comparison: PostgreSQL `synchronous_commit = on` / `remote_apply` and `ISOLATION LEVEL REPEATABLE READ` / `SERIALIZABLE`.

11. Common follow-up questions:
    - Q: Why might `{ writeConcern: { w: 1 } }` lose an acknowledged payment during a crash?
      A: If Primary acknowledges the write to the client and crashes 1ms later *before* Secondaries pull the oplog entry, the newly elected Primary won't have that write (so when the old Primary recovers, it rolls it back!).
    - Q: How do you guarantee "causal consistency" (read-your-own-writes) even if reading from Secondaries?
      A: Use a `ClientSession` with `{ causalConsistency: true }` (passes `afterClusterTime` so the Secondary waits until it has replicated past your last write!).
    - Q: What does `wtimeout: 5000` do?
      A: Prevents a `w: "majority"` write from hanging forever if too many Secondaries are unreachable (note: if it times out, the write ALREADY succeeded on Primary!).

12. Mistakes to avoid:
    - Thinking `readPreference: "secondary"` magically scales writes (writes ALWAYS go to Primary!).
    - Confusing `writeConcern` (`w: "majority"` -> durability) with `readConcern` (`level: "majority"` -> isolation from rollbacks).

13. One-line answer:
    "Read Preference picks which node serves reads (`primary` vs `secondary`), Write Concern guarantees how many nodes journal a write before acknowledging (`w: 'majority'`), and Read Concern controls whether reads only see majority-committed data (`level: 'majority'`)."
*/

if (require.main === module) {
  console.log("17-replication loaded:");
  console.log("Replica set members:", sampleReplicaSetTopology.map((m) => `${m.name}:${m.stateStr}`));
  console.log("Payment config:", sampleWriteReadConfigs.paymentConfig);
}
