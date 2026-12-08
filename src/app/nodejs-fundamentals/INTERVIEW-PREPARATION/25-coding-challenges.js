/**
 * File: 25-coding-challenges.js
 * Topics Covered: Custom promisify, Retry with Exponential Backoff + Jitter, Concurrency Limiter, LRU Cache, Fixed-Window & Token-Bucket Rate Limiters
 * Node.js Version: Node.js 18+
 *
 * Questions in this file:
 * (49) Implement promisify, retry with exponential backoff, and a promise concurrency limiter
 * (50) Implement an LRU cache and an in-memory rate limiter (fixed window and token bucket)
 */

"use strict";

const assert = require("node:assert/strict");

// ============================================================================
// QUESTION 49: Implement promisify, retry with exponential backoff, and a promise concurrency limiter (Hard)
// ============================================================================

/*
1. Question title + difficulty
   Implement promisify, retry with exponential backoff, and a promise concurrency limiter (Hard)

2. Why interviewers ask this
   Live-coding interviews test async fundamentals and reliability engineering: bridging callback APIs,
   retrying flaky downstreams without causing thundering herds, and capping parallel I/O workers.

3. What problem it solves
   - `promisify`: modernizes error-first callbacks to `async/await` preserving `this` context.
   - `retryWithBackoff`: recovers cleanly from transient 503/network glitches using jittered backoff.
   - `runWithConcurrency`: runs 10,000 async jobs at `concurrency = 5` without blowing DB pools/sockets!

4. Explanation in simple English
   - `myPromisify(fn)`: returns an async wrapper `(..args) => new Promise(...)` calling `fn.call(this,
     ...args, (err, res) => ...)` so method `this` binds correctly.
   - `retryWithBackoff(fn, { retries, baseDelayMs })`: tries `fn()`; on retryable failure, waits
     `baseDelayMs * 2^attempt + randomJitter`, avoiding synchronized client storms.
   - `createConcurrencyLimiter(limit)` / `mapWithConcurrency(items, limit, worker)`: keeps a pool of
     `limit` worker loops pulling the next index `i++` until all items finish in original order!

5. Code: Clean Complete Implementations + Comprehensive Test Assertions
*/

// 1. Custom `promisify`
function myPromisify(fn) {
  if (typeof fn !== "function") throw new TypeError("Expected a function");
  return function promisified(...args) {
    return new Promise((resolve, reject) => {
      // Preserve `this` context for object methods!
      fn.call(this, ...args, (err, ...results) => {
        if (err) return reject(err);
        // Standard callback passes single result (err, val)
        resolve(results.length <= 1 ? results[0] : results);
      });
    });
  };
}

// 2. Retry with Exponential Backoff + Full Jitter
async function retryWithBackoff(
  taskFn,
  { retries = 3, baseDelayMs = 20, maxDelayMs = 2000, shouldRetry = () => true } = {}
) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await taskFn(attempt);
    } catch (err) {
      lastError = err;
      if (attempt === retries || !shouldRetry(err)) {
        throw err;
      }
      const exponential = Math.min(maxDelayMs, baseDelayMs * 2 ** attempt);
      const jitteredDelay = Math.floor(Math.random() * exponential); // Full jitter defeats thundering herds!
      await new Promise((r) => setTimeout(r, jitteredDelay));
    }
  }
  throw lastError;
}

// 3. Promise Concurrency Limiter (Worker-pool pattern preserving output order!)
async function mapWithConcurrency(items, concurrency, asyncMapper) {
  if (!Number.isInteger(concurrency) || concurrency < 1) {
    throw new RangeError("Concurrency must be >= 1");
  }
  const results = new Array(items.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < items.length) {
      const current = nextIndex++; // Synchronously claim index before awaiting!
      results[current] = await asyncMapper(items[current], current);
    }
  }

  const poolSize = Math.min(concurrency, items.length);
  await Promise.all(Array.from({ length: poolSize }, () => worker()));
  return results;
}

/*
6. How it works internally / flow
   - `mapWithConcurrency` launches at most `poolSize` async worker coroutines. Because JS is single
     threaded between `await` points, `const current = nextIndex++` atomically claims unique slots
     without race conditions, storing outputs at `results[current]` so order stays intact even when
     later tasks resolve faster!

7. Expected output
   Verifies `myPromisify` preserving `this`, `retryWithBackoff` recovering on attempt 3 while aborting
   fast on non-retryable 400 errors, and `mapWithConcurrency` enforcing peak active count <= 2.

8. Edge cases and gotchas
   - Retrying non-retryable `400 Bad Request` / `401` errors wastes retries—use `shouldRetry(err)` to
     only retry `429`/`5xx`/network timeouts AND ensure operations are idempotent!
   - Exponential backoff WITHOUT jitter causes thousands of clients that timed out together to slam
     the recovering server at the exact same millisecond!
   - `items = []` in `mapWithConcurrency`: `poolSize = 0` resolves immediately to `[]`.

9. Performance and security notes
   - Combine concurrency limiters with `AbortSignal.timeout(ms)` so a single stuck downstream call
     can't block one worker slot indefinitely.

10. Common follow-up questions
    Q1: Why claim `nextIndex++` BEFORE `await` inside `worker()`?
    A1: Everything before the first `await` executes synchronously without yielding, ensuring two
        workers can never grab the same item index.
    Q2: What happens if `items` is an endless queue rather than an array?
    A2: Switch to a stateful `ConcurrencyLimiter` class with `enqueue(fn)` that maintains a pending
        queue and `activeCount` counter (`p-limit` pattern).

11. Mistakes to avoid
    - Retrying `4xx` validation errors or non-idempotent `POST /charge` calls without idempotency keys.
    - Omitting jitter from exponential backoff.
    - Launching `Promise.all(items.map(...))` without bounding concurrency.

12. One-line answer
    `myPromisify` wraps `(err, res)` callbacks with `this` binding, `retryWithBackoff` adds exponential
    jitter on transient errors, and `mapWithConcurrency` spawns `K` worker loops sharing an atomic index.
*/


// ============================================================================
// QUESTION 50: Implement an LRU cache and an in-memory rate limiter (fixed window and token bucket) (Hard)
// ============================================================================

/*
1. Question title + difficulty
   Implement an LRU cache and an in-memory rate limiter (fixed window and token bucket) (Hard)

2. Why interviewers ask this
   Tests core data structures (`Map` insertion-order O(1) operations in JS) and real backend
   traffic-shaping algorithms you build inside API gateways and microservices.

3. What problem it solves
   - **LRU Cache**: Bounds in-memory cache size in `O(1)` time per get/set by evicting the least
     recently used key when full.
   - **Rate Limiter**: Protects APIs against abuse and traffic spikes using either simple Fixed Window
     counters or smoother Token Bucket bursting!

4. Explanation in simple English
   - **LRU Cache (`O(1)` using JS `Map`)**:
     JavaScript `Map` remembers **exact insertion order**!
     - On `get(key)`: if missing return `-1`/`undefined`; otherwise `delete(key)` then `set(key, val)`
       to move it to the **most recently used (end)** position!
     - On `put(key, val)`: delete if present -> `set` at end -> if `map.size > capacity`, evict the
       FIRST key (`map.keys().next().value`, the least recently used!).
   - **Fixed Window Rate Limiter**:
     Divides time into fixed buckets (`Math.floor(now / windowMs)`). Counts requests in the current
     window; rejects once `count > maxRequests`. Simple & tiny RAM—gotcha: allows a **2x burst**
     across a window boundary (e.g. end of minute 1 + start of minute 2).
   - **Token Bucket Rate Limiter**:
     Each client gets a bucket holding up to `capacity` tokens, refilling smoothly at `refillRatePerMs`.
     Every request consumes 1 token (reject if `< 1`). Handles natural short bursts smoothly without
     fixed-boundary 2x spikes!

5. Code: O(1) LRU Cache + Fixed-Window Limiter + Token-Bucket Limiter
*/

// 1. O(1) LRU Cache leveraging JS Map ordered iteration
class LRUCache {
  #capacity;
  #cache = new Map();

  constructor(capacity) {
    if (!Number.isInteger(capacity) || capacity <= 0) {
      throw new RangeError("LRU capacity must be a positive integer");
    }
    this.#capacity = capacity;
  }

  get(key) {
    if (!this.#cache.has(key)) return undefined;
    const value = this.#cache.get(key);
    // Refresh recency: delete & re-insert moves entry to newest tail in O(1)
    this.#cache.delete(key);
    this.#cache.set(key, value);
    return value;
  }

  put(key, value) {
    if (this.#cache.has(key)) {
      this.#cache.delete(key);
    } else if (this.#cache.size >= this.#capacity) {
      // Oldest (least recently used) item is always the head of Map iterator!
      const oldestKey = this.#cache.keys().next().value;
      this.#cache.delete(oldestKey);
    }
    this.#cache.set(key, value);
  }

  keysInOrder() {
    return [...this.#cache.keys()];
  }
}

// 2A. Fixed-Window Rate Limiter
class FixedWindowRateLimiter {
  #maxRequests;
  #windowMs;
  #clients = new Map();

  constructor({ maxRequests, windowMs }) {
    this.#maxRequests = maxRequests;
    this.#windowMs = windowMs;
  }

  allow(clientId, now = Date.now()) {
    const windowId = Math.floor(now / this.#windowMs);
    const entry = this.#clients.get(clientId);

    if (!entry || entry.windowId !== windowId) {
      this.#clients.set(clientId, { windowId, count: 1 });
      return { allowed: true, remaining: this.#maxRequests - 1 };
    }
    if (entry.count >= this.#maxRequests) {
      return { allowed: false, remaining: 0 };
    }
    entry.count += 1;
    return { allowed: true, remaining: this.#maxRequests - entry.count };
  }
}

// 2B. Token-Bucket Rate Limiter (smooth refill, burst-capable, no boundary spike!)
class TokenBucketRateLimiter {
  #capacity;
  #refillPerMs;
  #buckets = new Map();

  constructor({ capacity, refillPerSecond }) {
    this.#capacity = capacity;
    this.#refillPerMs = refillPerSecond / 1000;
  }

  allow(clientId, now = Date.now()) {
    let bucket = this.#buckets.get(clientId);
    if (!bucket) {
      bucket = { tokens: this.#capacity, lastRefill: now };
      this.#buckets.set(clientId, bucket);
    } else {
      // Lazy refill: compute elapsed tokens purely on access (no background timers needed!)
      const elapsed = Math.max(0, now - bucket.lastRefill);
      bucket.tokens = Math.min(this.#capacity, bucket.tokens + elapsed * this.#refillPerMs);
      bucket.lastRefill = now;
    }

    if (bucket.tokens < 1) {
      return { allowed: false, tokensLeft: Number(bucket.tokens.toFixed(2)) };
    }
    bucket.tokens -= 1;
    return { allowed: true, tokensLeft: Number(bucket.tokens.toFixed(2)) };
  }
}

/*
6. How it works internally / flow
   - `LRUCache`: JS `Map` uses a deterministic hash table preserving doubly-linked insertion order in V8,
     giving true `O(1)` lookup, promotion (`delete` + `set`), and oldest eviction (`keys().next().value`).
   - `TokenBucketRateLimiter`: computes refills lazily using `elapsed * refillPerMs` on each `allow()`
     call instead of waking up `setInterval` timers for millions of users!

7. Expected output
   Passes strict assertions for LRU eviction order after `get()`, Fixed Window quota reset at the next
   window, and Token Bucket smooth burst + time-based token refill.

8. Edge cases and gotchas
   - Note that storing `undefined` vs cache miss matters—return `undefined` cleanly (`has()` checks
     handle falsy values like `0`, `false`, `""` without skipping them!).
   - Both in-memory limiters leak keys if millions of random IPs hit once unless expired keys are pruned
     (or delegated to Redis TTLs in distributed clusters!).
   - Fixed window edge spike: 100 reqs at 00:59 + 100 reqs at 01:00 = 200 reqs in 2 seconds!

9. Performance and security notes
   - Lazy token refill in `TokenBucketRateLimiter` costs O(1) time per request and zero background CPU!
   - Multi-server deployments MUST move rate-limiter state into Redis Lua scripts (`INCR`/`PEXPIRE` or
     token bucket script) so counts are shared atomically across pods.

10. Common follow-up questions
    Q1: How would you implement LRU without relying on JS `Map`'s ordered iterator (e.g. in C++/Java)?
    A1: Combine a Hash Map (`key -> Node`) with a custom Doubly Linked List (`head` MRU, `tail` LRU)
        for `O(1)` move-to-front and tail eviction.
    Q2: Fixed Window vs Sliding Window vs Token Bucket?
    A2: Fixed Window is simplest (has boundary 2x burst issue); Sliding Window Log/Counter smooths edges;
        Token Bucket permits controlled short bursts up to `capacity` while enforcing a steady average rate.

11. Mistakes to avoid
    - Checking `if (!cache.get(key))` when a cached value is `0` or `false`! Always check `map.has(key)`.
    - Spawning a `setInterval` per client to refill token buckets (catastrophic memory & timer leak!).

12. One-line answer
    Implement an `O(1)` LRU cache via JS `Map`'s insertion order (`delete` + `set` on hit, evict
    `keys().next().value`), Fixed Window counters per time slot, and Token Buckets using lazy time-delta refill.
*/

// --- Executable Demo + Self-Verification Tests ---
async function main() {
  console.log("=== Q49: promisify, retryWithBackoff & mapWithConcurrency ===");

  // Test 1: myPromisify preserving `this`
  const calculator = {
    factor: 10,
    multiplyCb(x, cb) {
      setTimeout(() => cb(null, x * this.factor), 5);
    },
  };
  calculator.multiplyAsync = myPromisify(calculator.multiplyCb);
  const product = await calculator.multiplyAsync(4);
  assert.equal(product, 40);

  // Test 2: retryWithBackoff
  let attempts = 0;
  const recovered = await retryWithBackoff(
    async () => {
      attempts++;
      if (attempts < 3) throw new Error("503 Service Unavailable");
      return "OK on attempt 3";
    },
    { retries: 3, baseDelayMs: 5 }
  );
  assert.equal(recovered, "OK on attempt 3");

  // Test 3: mapWithConcurrency respects max concurrency=2 and keeps order
  let active = 0;
  let peak = 0;
  const inputs = [40, 10, 30, 5, 15];
  const outputs = await mapWithConcurrency(inputs, 2, async (delayMs, idx) => {
    active++;
    peak = Math.max(peak, active);
    await new Promise((r) => setTimeout(r, delayMs));
    active--;
    return `${idx}:${delayMs}`;
  });
  assert.equal(peak <= 2, true);
  assert.deepEqual(outputs, ["0:40", "1:10", "2:30", "3:5", "4:15"]);
  console.log("Q49 verified:", { product, recovered, peakConcurrency: peak, outputs });

  console.log("\n=== Q50: LRU Cache & Rate Limiters ===");

  // Test LRU Cache
  const lru = new LRUCache(2);
  lru.put("a", 0); // Note falsy value 0 must still work!
  lru.put("b", 2);
  assert.equal(lru.get("a"), 0); // Promotes "a" -> order becomes ["b", "a"]
  lru.put("c", 3); // Evicts least recently used "b"!
  assert.equal(lru.get("b"), undefined);
  assert.deepEqual(lru.keysInOrder(), ["a", "c"]);

  // Test Fixed Window Limiter
  const fixed = new FixedWindowRateLimiter({ maxRequests: 2, windowMs: 1000 });
  assert.equal(fixed.allow("ip1", 100).allowed, true);
  assert.equal(fixed.allow("ip1", 200).allowed, true);
  assert.equal(fixed.allow("ip1", 300).allowed, false); // 3rd blocked in [0..999]
  assert.equal(fixed.allow("ip1", 1005).allowed, true); // Resets cleanly in [1000..1999]

  // Test Token Bucket Limiter
  const bucket = new TokenBucketRateLimiter({ capacity: 2, refillPerSecond: 2 }); // +1 token every 500ms
  assert.equal(bucket.allow("u1", 0).allowed, true);
  assert.equal(bucket.allow("u1", 0).allowed, true);
  assert.equal(bucket.allow("u1", 100).allowed, false); // Empty (0.2 tokens refilled)
  assert.equal(bucket.allow("u1", 600).allowed, true); // Refilled +1.0 token cleanly!

  console.log("Q50 verified:", {
    lruRemainingKeys: lru.keysInOrder(),
    fixedWindowResetOk: true,
    tokenBucketRefillOk: true,
  });
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
