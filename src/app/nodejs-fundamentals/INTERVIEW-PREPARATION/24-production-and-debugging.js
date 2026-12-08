/**
 * File: 24-production-and-debugging.js
 * Install: npm install -g pm2
 * Topics Covered: PM2, Docker, Nginx Reverse Proxy, Liveness vs Readiness Health Checks, CI/CD, Memory Leaks, --inspect & Heap Snapshots
 * Node.js Version: Node.js 18+ (`node:v8` getHeapSnapshot / getHeapStatistics built-in; `--inspect` built-in)
 *
 * Questions in this file:
 * (47) Deployment: PM2, Docker, nginx reverse proxy, health checks and CI/CD basics
 * (48) Memory leaks, profiling and debugging (--inspect, heap snapshots, common causes of leaks)
 */

"use strict";

const http = require("node:http");
const v8 = require("node:v8");

// ============================================================================
// QUESTION 47: Deployment: PM2, Docker, nginx reverse proxy, health checks and CI/CD basics (Medium)
// ============================================================================

/*
1. Question title + difficulty
   Deployment: PM2, Docker, nginx reverse proxy, health checks and CI/CD basics (Medium)

2. Why interviewers ask this
   Code that only works on `localhost:3000` fails in production without process management, container
   packaging, TLS termination, zero-downtime health probes, and automated CI checks.

3. What problem it solves
   Runs Node.js reliably in production across crashes and deployments, fronts it securely behind
   nginx, distinguishes alive vs ready containers, and automates test + build + deploy pipelines.

4. Explanation in simple English
   - **PM2** (for VMs/bare metal): Daemon process manager that keeps Node alive after crashes, sets
     cluster instances (`instances: "max"`), rotates logs, and supports zero-downtime `pm2 reload`.
   - **Docker**: Packages exact Node version + dependencies reproducibly. Use multi-stage builds,
     `npm ci --omit=dev`, slim/alpine images, non-root `USER node`, and `CMD ["node", "server.js"]`
     (so `SIGTERM` reaches Node!). Inside Docker/Kubernetes, run 1 Node process per container and scale pods!
   - **Nginx Reverse Proxy**: Sits on ports 80/443 in front of Node (port 3000): terminates TLS/HTTPS,
     serves static assets cleanly, enforces request timeouts/rate limits, forwards `X-Forwarded-For` &
     WebSocket Upgrade headers (`proxy_http_version 1.1`), and balances multiple upstreams.
   - **Health Checks (`/healthz` vs `/readyz`)**:
     - Liveness (`/healthz`): Is the Node event loop responsive? Returns `200`. (Never depend on
       external third-party APIs here or a minor outage triggers a crash restart loop!).
     - Readiness (`/readyz`): Are DB + Redis connected AND NOT shutting down? Returns `200` when
       ready for traffic, or `503` during startup / `SIGTERM` drain!
   - **CI/CD Basics**: On PR/push -> lint -> test -> security audit (`npm audit`) -> build Docker
     image -> push -> rolling deploy + smoke check `/readyz`.

5. Code: Live `/healthz` + `/readyz` Server + Production PM2 / Docker / Nginx Config Templates
*/

function createHealthProbeServer({ checkDbReady, isShuttingDown }) {
  return http.createServer(async (req, res) => {
    if (req.url === "/healthz" && req.method === "GET") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ status: "alive", pid: process.pid, uptime: Math.round(process.uptime()) }));
      return;
    }

    if (req.url === "/readyz" && req.method === "GET") {
      const dbOk = await checkDbReady().catch(() => false);
      if (isShuttingDown() || !dbOk) {
        res.writeHead(503, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ status: "not-ready", dbOk, shuttingDown: isShuttingDown() }));
        return;
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ status: "ready" }));
      return;
    }

    res.writeHead(404).end();
  });
}

// Reference Production Deployment Configs:
const PM2_ECOSYSTEM_CONFIG = {
  apps: [
    {
      name: "api-server",
      script: "./server.js",
      instances: "max", // Cluster across all CPU cores
      exec_mode: "cluster",
      max_memory_restart: "512M",
      env_production: { NODE_ENV: "production", PORT: 3000 },
    },
  ],
};

/*
// Multi-stage Dockerfile (non-root user, cached npm ci, clean SIGTERM):
//   FROM node:22-alpine AS deps
//   WORKDIR /app
//   COPY package*.json ./
//   RUN npm ci --omit=dev
//
//   FROM node:22-alpine AS runner
//   WORKDIR /app
//   ENV NODE_ENV=production
//   COPY --from=deps /app/node_modules ./node_modules
//   COPY . .
//   USER node
//   EXPOSE 3000
//   CMD ["node", "server.js"]

// Nginx Reverse Proxy snippet:
//   location / {
//     proxy_pass http://127.0.0.1:3000;
//     proxy_http_version 1.1;
//     proxy_set_header Upgrade $http_upgrade;
//     proxy_set_header Connection "upgrade";
//     proxy_set_header Host $host;
//     proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
//     proxy_set_header X-Forwarded-Proto $scheme;
//   }
*/

/*
6. How it works internally / flow
   Orchestrator (K8s/ALB) polls `/readyz` every few seconds. When DB disconnects or `SIGTERM` sets
   `shuttingDown = true`, `/readyz` immediately flips to `503` -> Load Balancer drains traffic away
   from that instance cleanly BEFORE stopping it.

7. Expected output
   Boots the health server, confirms `/healthz` returns `200`, confirms `/readyz` flips cleanly from
   `200 ready` to `503 not-ready` during DB outage or shutdown drain.

8. Edge cases and gotchas
   - Running `node` as `root` inside Docker allows container breakout escalation if an RCE occurs—
     always use `USER node`!
   - Using both PM2 cluster mode AND Kubernetes multi-pod replicas duplicates process orchestration
     unnecessarily (1 process per container in K8s is best practice!).
   - Omitting `app.set('trust proxy', 1)` in Express behind nginx makes `req.ip` always show nginx's
     IP (`127.0.0.1`) and `req.protocol` show `'http'`.

9. Performance and security notes
   - Use `.dockerignore` (`node_modules`, `.git`, `.env`) so secrets never bake into Docker image layers!

10. Common follow-up questions
    Q1: Difference between `pm2 restart` and `pm2 reload`?
    A1: `restart` kills all workers at once (brief downtime); `reload` restarts clustered workers one-by-one
        waiting for each new worker to start listening (`0s` downtime).
    Q2: Why separate `/healthz` (liveness) from `/readyz` (readiness)?
    A2: If the DB blinks for 3 seconds, `/readyz` returns `503` pausing incoming traffic WITHOUT K8s
        restarting every pod in a cascade!

11. Mistakes to avoid
    - Running Docker containers as `root` or using `CMD ["npm", "start"]`.
    - Putting external Stripe/third-party ping checks inside `/healthz`.

12. One-line answer
    Deploy Dockerized non-root `node server.js` images (or PM2 cluster on VMs) behind an nginx TLS
    reverse proxy with separate `/healthz` liveness and `/readyz` readiness probes.
*/


// ============================================================================
// QUESTION 48: Memory leaks, profiling and debugging (--inspect, heap snapshots, common causes of leaks) (Medium)
// ============================================================================

/*
1. Question title + difficulty
   Memory leaks, profiling and debugging (--inspect, heap snapshots, common causes of leaks) (Medium)

2. Why interviewers ask this
   "Our Node API restarts every 6 hours with `JavaScript heap out of memory`." Fixing leaks in
   production requires knowing common leak causes and how to capture V8 heap snapshots cleanly.

3. What problem it solves
   Identifies retained objects preventing V8 Garbage Collection from reclaiming memory, plus CPU/event
   loop bottlenecks.

4. Explanation in simple English
   - **Common Causes of Memory Leaks in Node.js**:
     1. Unbounded global caches / `Map` / `Array` growing per request with no max size or TTL!
     2. Forgotten EventEmitter listeners (`emitter.on(...)` inside a route handler without `.off()`).
     3. Uncleared `setInterval` timers or closures capturing huge request/buffer objects forever.
     4. Unconsumed streams keeping references buffered.
   - **How to Debug & Profile**:
     1. Run `node --inspect app.js` -> open `chrome://inspect` in Chrome DevTools -> **Memory** tab.
     2. Take **Heap Snapshot #1** -> send test traffic -> force GC -> take **Heap Snapshot #2** ->
        use **"Comparison"** view ("Objects allocated between Snapshot 1 and 2") sorted by **Delta / Retained Size**!
     3. In production without `--inspect`, trigger `v8.writeHeapSnapshot()` on a signal (e.g. `SIGUSR2`)
        or inspect `process.memoryUsage()` + `v8.getHeapStatistics()`.
     4. For CPU spikes / event-loop freezes: run `node --cpu-prof app.js` (or `clinic doctor/flame`)
        and load the `.cpuprofile` flamegraph in Chrome DevTools Performance tab!

5. Code: Leak Example (Wrong vs Right) + Built-In `node:v8` Heap Diagnostics
*/

// WRONG WAY: Unbounded global array/Map retaining every request payload forever!
const leakyHistory = [];
function handleRequestLeaky(payload) {
  leakyHistory.push({ ts: Date.now(), payload }); // Grows forever -> OOM crash!
}

// RIGHT WAY: Use WeakMap (for object-keyed metadata GC'd automatically) or bounded LRU / TTL Map!
const safeObjectMetadata = new WeakMap(); // Automatically GC'd when request object dies!
function handleRequestSafe(reqObj, meta) {
  safeObjectMetadata.set(reqObj, meta);
}

function inspectV8HeapDiagnostics() {
  const stats = v8.getHeapStatistics();
  return {
    usedHeapMB: Number((stats.used_heap_size / 1024 / 1024).toFixed(2)),
    totalHeapMB: Number((stats.total_heap_size / 1024 / 1024).toFixed(2)),
    heapSizeLimitMB: Number((stats.heap_size_limit / 1024 / 1024).toFixed(2)),
    mallocedMemoryMB: Number((stats.malloced_memory / 1024 / 1024).toFixed(2)),
  };
}

/*
6. How it works internally / flow
   V8 splits heap into New Space (short-lived objects scavenged fast) and Old Space (long-lived
   Mark-Sweep-Compact). Any object reachable from GC Roots (`global`, active closures, timers,
   unremoved `EventEmitter` listeners) CANNOT be freed, causing Sawtooth heap baseline to climb steadily.

7. Expected output
   Prints V8 heap statistics (`usedHeapMB`, `heapSizeLimitMB`), confirms `/healthz` and `/readyz` probe
   transitions, and outputs PM2 config sanity check.

8. Edge cases and gotchas
   - **Never expose `--inspect=0.0.0.0:9229` on a public server IP!** Anyone reaching port 9229 gets
     full remote code execution (`process.mainModule.require`)! Always bind `127.0.0.1` via SSH tunnel.
   - `v8.writeHeapSnapshot()` **freezes the event loop** while serializing gigabytes of heap to disk—
     take a pod out of the load balancer (`/readyz` -> 503) BEFORE dumping a heap snapshot in production!

9. Performance and security notes
   - Check `--max-old-space-size=1536` inside 2 GB Docker containers (leaving room for OS, RSS, Buffers,
     and C++ addons below the container's cgroup memory limit).

10. Common follow-up questions
    Q1: How do you distinguish a memory leak from normal GC activity?
    A1: Normal memory forms a steady sawtooth wave returning to the same baseline after GC; a leak
        shows the post-GC baseline climbing monotonically until OOM!
    Q2: What happens if you take only ONE heap snapshot?
    A2: It is hard to tell legitimate caches from leaks; taking 2–3 snapshots across load and using
        Chrome DevTools "Objects allocated between Snapshot 1 and 2" isolates the exact leaking class!

11. Mistakes to avoid
    - Exposing `--inspect=0.0.0.0` publicly.
    - Fixing memory leaks simply by raising `--max-old-space-size` (only delays the crash!).

12. One-line answer
    Common Node memory leaks come from unbounded caches, unremoved listeners, and lingering timers/closures;
    diagnose them using `--inspect` or `v8.writeHeapSnapshot()` by comparing consecutive heap snapshots
    in Chrome DevTools.
*/

// --- Executable Demo ---
async function main() {
  void PM2_ECOSYSTEM_CONFIG;
  void handleRequestLeaky;
  void handleRequestSafe;

  console.log("=== Q47: Live /healthz & /readyz Probe Test ===");
  let dbHealthy = true;
  let draining = false;
  const server = createHealthProbeServer({
    checkDbReady: async () => dbHealthy,
    isShuttingDown: () => draining,
  });

  const port = await new Promise((r) => server.listen(0, "127.0.0.1", () => r(server.address().port)));
  try {
    const h = await fetch(`http://127.0.0.1:${port}/healthz`);
    const rOk = await fetch(`http://127.0.0.1:${port}/readyz`);
    draining = true; // Simulate SIGTERM shutdown initiated
    const rDrain = await fetch(`http://127.0.0.1:${port}/readyz`);

    console.log("/healthz (200):", h.status, await h.json());
    console.log("/readyz healthy (200):", rOk.status, await rOk.json());
    console.log("/readyz during shutdown (503):", rDrain.status, await rDrain.json());
  } finally {
    await new Promise((r) => server.close(r));
  }

  console.log("\n=== Q48: V8 Heap Diagnostics ===");
  console.log("V8 heap stats:", inspectV8HeapDiagnostics());
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
