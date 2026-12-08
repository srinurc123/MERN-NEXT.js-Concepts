/*
===============================================================================
  FILE: 18-sharding.js
  TOPICS: Sharding Architecture (mongos, Config Servers, Shards), Shard Key Selection, Hashed vs Ranged, Chunks & Jumbo Chunks
  QUESTIONS:
   35. What sharding is and how to choose a shard key
   36. Hashed vs ranged sharding, chunks, the balancer and jumbo chunks
===============================================================================
*/

// ============================================================================
// QUESTION 35: What sharding is and how to choose a shard key (Medium / Hard)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests horizontal scaling architecture—when vertical scaling (bigger CPU/RAM) hits
   limits, how MongoDB distributes collections across shards via `mongos`, and why
   choosing a bad shard key causes catastrophic hotspots!

3. What problem it solves:
   Scales write throughput, storage capacity, and RAM working set beyond what any
   single server can hold (terabytes/petabytes and millions of ops/sec).

4. Explanation in simple English:
   - **Sharding** splits one logical collection across multiple independent replica sets (**Shards**):
     - **`mongos` (Query Router)**: stateless router apps connect to; routes queries to the right shard(s) (or merges scatter-gather results).
     - **Config Servers (CSRS)**: replica set storing cluster metadata & which shard owns which key range.
     - **Shards**: replica sets storing actual subsets of data.
   - **3 Golden Rules for Choosing a Shard Key**:
     1) **High Cardinality**: lots of distinct values (e.g., `userId`, NOT `country` or `boolean`!). Low cardinality prevents splitting!
     2) **Low Frequency (Even Distribution)**: no single value holds 80% of documents (avoids giant un-splittable hotspots!).
     3) **Good Query Isolation (Targeted Queries)**: your most common queries include the shard key so `mongos` hits **1 shard** instead of **scatter-gather** across all 20 shards!

5. Sample data (`use sharded_app`):
*/
const sampleShardedEvents = [
  { _id: "e1", tenantId: "t_acme", createdAt: new Date("2026-04-01T10:00:00Z"), event: "login" },
  { _id: "e2", tenantId: "t_beta", createdAt: new Date("2026-04-01T10:01:00Z"), event: "purchase" },
  { _id: "e3", tenantId: "t_acme", createdAt: new Date("2026-04-01T10:02:00Z"), event: "logout" },
];

/*
6. Query / code (mongosh sharding setup + Wrong vs Right Shard Key):

   // --- mongosh (connected to `mongos` router) ---
   // Enable sharding on database
   // sh.enableSharding("sharded_app");

   // WRONG WAY 1 (Low Cardinality): `status` only has 3 values ("pending", "paid", "failed") -> max 3 chunks ever!
   // sh.shardCollection("sharded_app.orders", { status: 1 });

   // WRONG WAY 2 (Monotonic Hotspot): `createdAt` or `_id` (ObjectId) grows strictly upward -> ALL new writes hit ONLY the last shard!
   // sh.shardCollection("sharded_app.events", { createdAt: 1 });

   // RIGHT WAY (Compound Shard Key): High cardinality + write distribution + targeted queries per tenant!
   // sh.shardCollection("sharded_app.events", { tenantId: 1, createdAt: 1 });
   // (Or `{ userId: "hashed" }` when exact equality queries on `userId` dominate and you want even write spread!)

   // Targeted query (hits ONLY the shard owning `t_acme`!)
   // db.events.find({ tenantId: "t_acme" }).sort({ createdAt: -1 }).limit(20);

   // Scatter-gather query (missing shard key `tenantId` -> `mongos` must query ALL shards!)
   // db.events.find({ event: "purchase" });

   // Inspect shard distribution & explain
   // db.events.getShardDistribution();
   // db.events.find({ tenantId: "t_acme" }).explain("executionStats"); // Look for `SINGLE_SHARD` vs `SHARD_MERGE`!

7. Expected output:
   - Query WITH `tenantId`: `explain()` shows `winningPlan.stage: "SINGLE_SHARD"` (fast!).
   - Query WITHOUT `tenantId`: `explain()` shows `SHARD_MERGE` hitting every shard!

8. How it works internally:
   - `mongos` caches the chunk-to-shard routing table from Config Servers in memory.
   - Because `{ tenantId: 1, createdAt: 1 }` is indexed automatically (required for every shard key!), `mongos` hashes/compares `tenantId` to route directly to the owning shard.
   - MongoDB 5.0+ also supports **`reshardCollection`** (online resharding) if you pick a suboptimal shard key, though it's still heavy!

9. Edge cases and gotchas:
   - **Unique Indexes on Sharded Collections**: A unique index MUST include the entire shard key as a prefix! (Otherwise one shard wouldn't know if another shard holds a duplicate value!)
   - **Monotonically increasing keys (`_id` / `createdAt`)**: With ranged sharding, every new insert goes to `MaxKey`, overloading ONE shard while 9 other shards sit idle on writes!
   - **Sharding too early**: Don't shard a 5 GB database—a single 3-node replica set easily handles hundreds of GBs and high throughput; shard only when vertical limits or compliance/geo-locality require it.

10. Performance notes:
    - Always check `SINGLE_SHARD` vs `SHARD_MERGE` in `explain()` for top API queries.
    - Compound shard keys (`{ region: 1, userId: 1 }`) support Zone Sharding (data residency in EU vs US shards!).

11. Common follow-up questions:
    - Q: Why does sharding on `createdAt` (or `ObjectId` `_id`) cause a write bottleneck?
      A: Because timestamps and `ObjectId`s increase monotonically, every new write lands in the highest chunk `[x, MaxKey]` on a single shard!
    - Q: Why can't you enforce `{ email: 1 }, { unique: true }` if your shard key is `{ userId: 1 }`?
      A: Because `userId` doesn't contain `email`, so enforcing uniqueness on `email` across shards would require a cross-shard check on every insert!
    - Q: What is a **Scatter-Gather** query?
      A: A query missing the shard key (or its prefix), forcing `mongos` to broadcast the query to every shard and merge results—hurting tail latency as shards grow.

12. Mistakes to avoid:
    - Picking a low-cardinality shard key (`country`, `gender`, `status`).
    - Picking a monotonically increasing ranged shard key (`createdAt`, `ObjectId`) on a write-heavy workload.

13. One-line answer:
    "Sharding distributes data horizontally across replica sets via `mongos` routers and Config Servers; pick a shard key with high cardinality, even write distribution, and alignment with your most frequent queries to avoid scatter-gather and write hotspots."
*/


// ============================================================================
// QUESTION 36: Hashed vs ranged sharding, chunks, the balancer and jumbo chunks (Medium / Hard)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests deep operational understanding of how MongoDB partitions data (`ranged` vs `hashed`),
   how `chunks` split/migrate via the **Balancer**, and how **Jumbo Chunks** break cluster balance.

3. What problem it solves:
   Explains why range queries need ranged sharding while monotonic IDs need hashed sharding,
   and how to diagnose and fix uneven disk usage across shards!

4. Explanation in simple English:
   - **Ranged Sharding (`{ userId: 1 }`)**:
     Divides key space into contiguous ranges (e.g., `["a".."m")`, `["m".."z")`).
     *Pros*: Range queries (`{ age: { $gte: 20, $lte: 30 } }`) hit 1 or few shards!
     *Cons*: Monotonic keys (`createdAt`, `ObjectId`) overload the last shard with writes.
   - **Hashed Sharding (`{ _id: "hashed" }`)**:
     Applies an MD5 hash to the key so sequential IDs spread **uniformly/randomly** across all shards!
     *Pros*: Eliminates monotonic write hotspots!
     *Cons*: Range queries (`$gt`, `$lt`) become scatter-gather across ALL shards (hashes don't preserve order!).
   - **Chunks & The Balancer**:
     Each shard stores contiguous key ranges called **Chunks** (default max size **128 MB**; configurable).
     When one shard holds too many chunks/data compared to others, the background **Balancer**
     migrates chunks between shards until balanced.
   - **Jumbo Chunks**:
     If millions of documents share the **exact same shard key value** (e.g., `tenantId: "mega_corp"` = 5 GB),
     MongoDB CANNOT split a single value across two chunks—marking it a **`jumbo` chunk**, which the Balancer
     refuses to move, causing one shard's disk to fill up!

5. Sample data (`config.chunks` conceptual view):
*/
const sampleChunks = [
  { _id: "c1", min: { tenantId: "MinKey" }, max: { tenantId: "t_acme" }, shard: "shard01", jumbo: false },
  { _id: "c2", min: { tenantId: "t_acme" }, max: { tenantId: "t_beta" }, shard: "shard02", jumbo: true }, // Mega-tenant un-splittable!
  { _id: "c3", min: { tenantId: "t_beta" }, max: { tenantId: "MaxKey" }, shard: "shard01", jumbo: false },
];

/*
6. Query / code (mongosh hashed vs ranged & balancer/jumbo inspection):

   // --- mongosh (connected to `mongos`) ---
   // Hashed sharding (great for evenly spreading monotonic ObjectId writes!)
   // sh.shardCollection("sharded_app.logs", { _id: "hashed" });

   // Ranged sharding (great for range queries + sorting on shard key!)
   // sh.shardCollection("sharded_app.metrics", { sensorId: 1, ts: 1 });

   // Compound Hashed Shard Key (MongoDB 4.4+): prefix ranged `category`, hashed `itemId`!
   // sh.shardCollection("sharded_app.catalog", { category: 1, itemId: "hashed" });

   // Check cluster balance & find jumbo chunks in `config.chunks`
   // sh.status();
   // use config;
   // db.chunks.find({ jumbo: true });

   // Control Balancer window (e.g., run only during off-peak hours 1 AM - 5 AM)
   // db.settings.updateOne(
   //   { _id: "balancer" },
   //   { $set: { activeWindow: { start: "01:00", stop: "05:00" } } },
   //   { upsert: true }
   // );

7. Expected output:
   - `sh.status()` prints shards, databases, sharded collections, chunk counts per shard, and balancer state.
   - `db.chunks.find({ jumbo: true })` reveals `[ c2 ]` if a single shard-key value grew beyond the chunk size limit!

8. How it works internally:
   - **Auto-Split / Migration**: As a chunk grows past the target chunk size (default 128 MB, or 64 MB in older versions), `mongos`/shard splits the metadata range in half. In MongoDB 6.0+, balancing balances by **data size** (bytes per shard) rather than just chunk count!
   - **Jumbo Flag**: When a chunk exceeds max chunk size AND all documents share one identical shard key value (indivisible range), MongoDB flags `jumbo: true` to stop the Balancer from repeatedly failing to split/move it.

9. Edge cases and gotchas:
   - **Hashed shard keys CANNOT be `unique: true`!** (Hash collisions or cross-shard uniqueness aren't supported on hashed indexes.)
   - **Floating-point shard keys with hashed**: Hashed indexes truncate 64-bit floats (`1.5` vs `1.9`?)—wait: MongoDB hashes the truncated 64-bit integer part of floats, so `2.1` and `2.9` produce the **same hash**! Never use floating-point numbers as hashed keys!
   - **How to fix a Jumbo Chunk**:
     1) Best long-term fix: **Refined / Compound Shard Key** (`sh.refineCollectionShardKey` adds a suffix field like `createdAt` or `_id` so identical `tenantId` values become splittable!), OR `reshardCollection`.

10. Performance notes:
    - Schedule balancer `activeWindow` off-peak if chunk migrations compete with peak-hour disk I/O and network bandwidth.
    - Compound hashed keys (`{ tenantId: 1, _id: "hashed" }`) isolate queries to one tenant while spreading huge tenants evenly!

11. Common follow-up questions:
    - Q: How do you fix a Jumbo Chunk without downtime?
      A: Use `db.adminCommand({ refineCollectionShardKey: "db.col", key: { tenantId: 1, _id: 1 } })` (adds a suffix field to make keys granular and splittable!) or `reshardCollection`!
    - Q: Why can't you run an efficient range query `{ _id: { $gt: id1, $lt: id2 } }` on `{ _id: "hashed" }`?
      A: Hashing scrambles adjacent values across random shards, forcing a scatter-gather query to every shard!
    - Q: What changed in the Balancer in MongoDB 6.0+?
      A: Chunks only split when migrated/necessary and the balancer balances based on actual **data size on shards** rather than raw chunk count.

12. Mistakes to avoid:
    - Choosing `{ _id: "hashed" }` when your main queries do range scans or time-window sorting on `_id`.
    - Ignoring low-cardinality prefixes without a tie-breaker suffix, creating un-splittable Jumbo Chunks.

13. One-line answer:
    "Ranged sharding preserves key order for fast range queries (but risks monotonic write hotspots), while hashed sharding spreads writes evenly across shards; chunks (128 MB) are moved by the Balancer unless identical keys create an un-splittable Jumbo Chunk."
*/

if (require.main === module) {
  console.log("18-sharding loaded:");
  console.log("Sample events:", sampleShardedEvents.length);
  console.log("Jumbo chunks detected:", sampleChunks.filter((c) => c.jumbo).map((c) => c._id));
}
