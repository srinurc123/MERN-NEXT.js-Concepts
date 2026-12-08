/**
 * File: 20-caching-and-queues.js
 * Install: npm install redis bullmq node-cron
 * Topics Covered: Redis Cache-Aside Pattern, TTL & Invalidation, Stampede Protection, BullMQ Background Queues, Cron
 * Node.js Version: Node.js 18+
 *
 * Questions in this file:
 * (39) Caching with Redis: cache-aside pattern, TTL and invalidation
 * (40) Background jobs and queues (BullMQ), and scheduled tasks with cron
 */

"use strict";

// ============================================================================
// QUESTION 39: Caching with Redis: cache-aside pattern, TTL and invalidation (Medium)
// ============================================================================

/*
1. Question title + difficulty
   Caching with Redis: cache-aside pattern, TTL and invalidation (Medium)

2. Why interviewers ask this
   Database reads are 100x slower than RAM lookups. Yet naive caching returns stale data after edits
   or collapses under a "cache stampede" when a hot key expires.

3. What problem it solves
   Cuts DB load and API latency (sub-millisecond Redis reads) while keeping stale windows bounded
   with TTLs and clean write-path invalidation.

4. Explanation in simple English
   - **Cache-Aside (Lazy Loading)** flow:
     1. Read: Check Redis (`GET user:42`).
     2. Cache Hit: Parse JSON and return immediately!
     3. Cache Miss: Query DB -> store in Redis WITH a TTL (`SET key val EX 300`) -> return result.
   - **Cache Invalidation**: Whenever `PATCH /users/42` or `DELETE /users/42` updates the DB,
     immediately delete or update the cache (`DEL user:42`) so readers don't stay stale until TTL!
   - **TTL + Jitter**: Always set an expiration (`EX`), plus small random jitter (`300 + rand(0,30)s`)
     so thousands of keys don't expire at the exact same second (Thundering Herd / Stampede!).
   - **Cache Stampede / Coalescing**: If 500 concurrent requests miss the same cold key at once, store
     the in-flight Promise (or Redis distributed lock) so only ONE hits the DB while 499 await it!

5. Code: Cache-Aside Service with TTL, Write Invalidation & Singleflight Stampede Guard
*/

class TtlCacheWithInFlightCoalescing {
  #store = new Map();
  #inFlight = new Map(); // Singleflight coalescing prevents cache stampedes!

  async getOrLoad(key, ttlMs, dbLoader) {
    const cached = this.#store.get(key);
    if (cached && cached.expiresAt > Date.now()) {
      return { source: "cache", value: JSON.parse(cached.raw) };
    }

    // Coalesce concurrent misses for the same key into ONE DB query!
    if (this.#inFlight.has(key)) {
      const value = await this.#inFlight.get(key);
      return { source: "coalesced-miss", value };
    }

    const loadPromise = (async () => {
      const fresh = await dbLoader();
      // Add +/- 10% TTL jitter so batch keys don't expire simultaneously
      const jitterMs = Math.floor(Math.random() * ttlMs * 0.1);
      this.#store.set(key, {
        raw: JSON.stringify(fresh),
        expiresAt: Date.now() + ttlMs + jitterMs,
      });
      return fresh;
    })();

    this.#inFlight.set(key, loadPromise);
    try {
      const value = await loadPromise;
      return { source: "db", value };
    } finally {
      this.#inFlight.delete(key);
    }
  }

  invalidate(key) {
    return this.#store.delete(key);
  }
}

/*
// Equivalent Redis (`redis` v4+) Cache-Aside snippet:
// const cached = await redisClient.get(`product:${id}`);
// if (cached) return JSON.parse(cached);
// const product = await db.products.findById(id);
// if (product) await redisClient.set(`product:${id}`, JSON.stringify(product), { EX: 300 });
// // On product update/delete:
// await redisClient.del(`product:${id}`);
*/

/*
6. How it works internally / flow
   Redis serves single-threaded in-memory C lookups in ~0.5–1ms over TCP. Storing serialized JSON
   with `EX` delegates expiration to Redis's active/lazy key eviction. Our singleflight `Map` ensures
   concurrent misses share one backend DB promise rather than stampeding 100 identical SQL queries.

7. Expected output
   Demonstrates 3 simultaneous misses coalescing into just `1` DB call (`source: "db"` + 2x
   `"coalesced-miss"`), subsequent fast cache hit (`"cache"`), and fresh reload after invalidation.

8. Edge cases and gotchas
   - **Cache Penetration**: Attackers requesting non-existent `?id=99999999` bypass cache misses to
     hammer the DB endlessly! Solution: cache `"null"` briefly (e.g. `EX: 30`) OR use a Bloom filter.
   - Never cache forever without TTL (`SET k v` without `EX`) -> Redis fills RAM until eviction crash!
   - If Redis crashes or times out, **degrade gracefully** (log warning, fall back to DB) instead of
     taking down the whole API!

9. Performance and security notes
   - Avoid huge keys (>100 KB blobs) in Redis; keep serialized cache entries lean (only needed DTO fields).
   - Never cache private per-user payloads under shared keys like `profile` instead of `profile:${userId}`!

10. Common follow-up questions
    Q1: Cache-aside vs Write-through caching?
    A1: Cache-aside loads lazily on read miss and invalidates on write; Write-through writes to BOTH
        cache and DB synchronously on every write.
    Q2: What happens if two servers update the DB and cache out of order?
    A2: Prefer deleting (`DEL`) the key after DB commit rather than overwriting (`SET`) so concurrent
        writes can't leave older data stuck until TTL.

11. Mistakes to avoid
    - Omitting `EX` TTL when caching in Redis.
    - Forgetting `DEL` on `PATCH`/`DELETE` endpoints.
    - Letting Redis outages return 500s on read endpoints.

12. One-line answer
    Cache-aside reads Redis first, falls back to the DB and populates Redis with a jittered TTL on
    miss, coalesces concurrent misses, and calls `DEL` on writes to avoid stale data.
*/


// ============================================================================
// QUESTION 40: Background jobs and queues (BullMQ), and scheduled tasks with cron (Medium)
// ============================================================================

/*
1. Question title + difficulty
   Background jobs and queues (BullMQ), and scheduled tasks with cron (Medium)

2. Why interviewers ask this
   Sending emails, resizing videos, or generating PDF invoices directly inside `POST /signup` blocks
   responses for seconds and drops work completely if the server restarts mid-request!

3. What problem it solves
   Moves slow or unreliable work off the HTTP request path into durable Redis-backed **job queues**
   with retries/backoff (BullMQ) and runs periodic maintenance cleanly via **cron** without duplicating
   runs across server replicas.

4. Explanation in simple English
   - **Background Queue (`BullMQ`)**:
     - Producer (API route): pushes `{ userId, email }` into Redis (`queue.add('send-welcome', data, { attempts: 3, backoff: { type: 'exponential', delay: 1000 } })`) and immediately returns `202 Accepted`!
     - Worker (separate Node process): pulls jobs asynchronously, executes them, retries failures
       with exponential backoff, and moves permanently failed jobs to a Dead-Letter / Failed state.
   - **Scheduled Tasks (`node-cron` or BullMQ Repeatables)**:
     - Cron syntax: `0 2 * * *` (minute hour day month weekday -> 2:00 AM daily).
     - Distributed Gotcha: If you run 4 Node instances with in-process `node-cron`, ALL 4 servers send
       the 2:00 AM billing report! Use **BullMQ repeatable jobs** (or a Redis distributed lock) so
       exactly ONE worker executes each cron tick!

5. Code: BullMQ Reference Setup + Runnable In-Memory Retryable Job Queue & Cron Matcher Demo
*/

/*
// Production BullMQ (`npm install bullmq`) Producer + Worker:
// const { Queue, Worker } = require("bullmq");
// const connection = { host: "127.0.0.1", port: 6379 };
//
// // 1. Producer (in Express controller):
// const emailQueue = new Queue("emails", { connection });
// await emailQueue.add("welcome", { userId: 42 }, {
//   attempts: 3,
//   backoff: { type: "exponential", delay: 1000 },
//   removeOnComplete: 1000,
// });
//
// // 2. Scheduled Cron via BullMQ Repeatable Job (runs ONCE across entire cluster!):
// await emailQueue.add("daily-digest", {}, { repeat: { pattern: "0 8 * * *" } });
//
// // 3. Worker (separate process `worker.js`):
// new Worker("emails", async (job) => { await sendMail(job.data); }, { connection, concurrency: 5 });
*/

// Runnable Mini Job Queue with Exponential Backoff Retries + Dead-Letter List
class MiniJobQueue {
  #jobs = [];
  #deadLetter = [];
  #completed = [];

  enqueue(name, payload, { maxAttempts = 3 } = {}) {
    this.#jobs.push({ id: this.#completed.length + this.#jobs.length + 1, name, payload, attempts: 0, maxAttempts });
  }

  async drain(processor) {
    while (this.#jobs.length > 0) {
      const job = this.#jobs.shift();
      job.attempts += 1;
      try {
        const result = await processor(job);
        this.#completed.push({ id: job.id, name: job.name, attempts: job.attempts, result });
      } catch (err) {
        if (job.attempts < job.maxAttempts) {
          // Simulated exponential backoff delay (2^attempt * 10ms)
          await new Promise((r) => setTimeout(r, 5 * 2 ** job.attempts));
          this.#jobs.push(job);
        } else {
          this.#deadLetter.push({ id: job.id, name: job.name, attempts: job.attempts, error: err.message });
        }
      }
    }
    return { completed: this.#completed, deadLetter: this.#deadLetter };
  }
}

/*
6. How it works internally / flow
   BullMQ stores job payloads in Redis hashes and uses atomic Lua scripts across Redis Lists/Sorted
   Sets (`wait`, `active`, `delayed`, `completed`, `failed`). When a worker crashes mid-job, Redis
   stalled-job checks automatically move the job back for another worker to recover cleanly.

7. Expected output
   Shows cache-aside hitting DB once across 3 concurrent requests, invalidating cleanly, and `MiniJobQueue`
   retrying a flaky job until success while moving permanently failing jobs to the dead-letter list.

8. Edge cases and gotchas
   - **Idempotency**: At-least-once queues can deliver the SAME job twice if a worker dies right
     after sending an email before acking Redis—make job handlers idempotent!
   - Running `node-cron` inside clustered/multi-pod containers executes the cron N times! Always use
     BullMQ repeatable jobs or external schedulers (EventBridge / K8s CronJob).

9. Performance and security notes
   - Never pass giant raw buffers/files inside Redis job payloads—pass only small IDs/S3 URLs.
   - Set `removeOnComplete` and `removeOnFail` bounds so Redis memory never fills with old job logs.

10. Common follow-up questions
    Q1: Why Redis/BullMQ instead of plain `setTimeout` or in-memory `Array` queues?
    A1: In-memory arrays and timers vanish completely on restart or deploy; Redis persists queued work
        across crashes and supports multiple parallel worker processes.
    Q2: What is a Dead-Letter Queue (DLQ)?
    A2: Storage for jobs that exhausted all retry attempts so engineers can inspect bugs and replay them.

11. Mistakes to avoid
    - Running `node-cron` across 5 server instances without a distributed lock.
    - Calling slow SMTP/webhook APIs synchronously before responding to `POST /register`.
    - Leaving `removeOnComplete` unbounded (slowly fills Redis RAM).

12. One-line answer
    Offload slow or retryable tasks to Redis-backed BullMQ queues with exponential backoff and
    idempotent handlers, and use BullMQ repeatable jobs rather than in-process cron on multi-server setups.
*/

// --- Executable Demo ---
async function main() {
  console.log("=== Q39: Cache-Aside + Singleflight Coalescing ===");
  const cache = new TtlCacheWithInFlightCoalescing();
  let dbCalls = 0;
  const loadProduct = async () => {
    dbCalls++;
    await new Promise((r) => setTimeout(r, 15));
    return { id: 10, name: "SSD 1TB", version: dbCalls };
  };

  // 3 concurrent misses -> ONLY 1 DB call executes!
  const concurrentReads = await Promise.all([
    cache.getOrLoad("prod:10", 5000, loadProduct),
    cache.getOrLoad("prod:10", 5000, loadProduct),
    cache.getOrLoad("prod:10", 5000, loadProduct),
  ]);
  const hitRead = await cache.getOrLoad("prod:10", 5000, loadProduct);
  cache.invalidate("prod:10");
  const postInvalidate = await cache.getOrLoad("prod:10", 5000, loadProduct);

  console.log("3 concurrent misses:", concurrentReads.map((x) => x.source), "total DB calls so far:", dbCalls);
  console.log("Warm cache hit:", hitRead);
  console.log("After invalidate:", postInvalidate, "final DB calls:", dbCalls);

  console.log("\n=== Q40: Background Job Queue Retries & Dead-Letter Demo ===");
  const q = new MiniJobQueue();
  q.enqueue("send-welcome", { email: "a@b.com", failTimes: 1 }, { maxAttempts: 3 });
  q.enqueue("bad-webhook", { url: "http://dead", failTimes: 99 }, { maxAttempts: 2 });

  const stats = await q.drain(async (job) => {
    if (job.attempts <= job.payload.failTimes) {
      throw new Error(`Transient error on attempt ${job.attempts}`);
    }
    return `Processed ${job.name}`;
  });
  console.log("Queue drain outcome:", stats);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
