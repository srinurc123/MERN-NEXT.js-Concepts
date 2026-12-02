/**
 * 1. CONCEPT NAME
 * Built-in `fetch()`, `AbortController`, and `AbortSignal.timeout()` in Node.js
 *
 * 2. WHAT IS IT?
 * Since Node 18+, `fetch()`, `Request`, `Response`, `Headers`, and `AbortController`
 * are built directly into Node.js (powered by Undici)—so you don't need third-party
 * packages for standard HTTP client requests or cancellation timeouts!
 *
 * 3. WHY DO WE NEED IT?
 * Backend services regularly call external APIs (payment gateways, webhooks, auth services).
 * Without timeouts (`AbortController` / `AbortSignal.timeout`), a hung upstream API ties
 * up sockets indefinitely.
 *
 * 4. REAL-LIFE ANALOGY
 * Calling customer support and setting a 5-minute kitchen timer (`AbortSignal.timeout(5000)`):
 * if nobody answers before the timer rings, you hang up cleanly instead of waiting forever.
 *
 * 5. SYNTAX
 * // Option A: Automatic timeout (Node 17.3+ / 18+):
 * const res = await fetch("https://api.example.com/users", {
 *   signal: AbortSignal.timeout(3000),
 * });
 * if (!res.ok) throw new Error(`HTTP ${res.status}`);
 * const data = await res.json();
 *
 * // Option B: Manual cancellation with AbortController:
 * const controller = new AbortController();
 * setTimeout(() => controller.abort(), 2000);
 * await fetch(url, { signal: controller.signal });
 */

const http = require("node:http");

async function runFetchAndAbortDemo() {
  // Start a local test HTTP server (fast route + intentionally slow route)
  const server = http.createServer((req, res) => {
    if (req.url === "/fast") {
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, msg: "Fast response!" }));
    }
    if (req.url === "/slow") {
      setTimeout(() => {
        if (!res.writableEnded) {
          res.writeHead(200);
          res.end("Too late");
        }
      }, 300);
      return;
    }
    res.writeHead(404).end("Not found");
  });

  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    // 1. Successful fetch
    const res = await fetch(`${baseUrl}/fast`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    console.log("1. Fetch OK:", await res.json());

    // 2. Abort slow request cleanly after 40ms using AbortSignal.timeout!
    try {
      await fetch(`${baseUrl}/slow`, { signal: AbortSignal.timeout(40) });
    } catch (err) {
      console.log("2. Aborted slow call cleanly:", err.name); // TimeoutError or AbortError
    }
  } finally {
    server.close();
  }
}

runFetchAndAbortDemo();

/*
 * 6. KEY INTERVIEW POINTS & COMMON MISTAKES
 * - Unlike `axios`, `fetch()` does NOT reject on HTTP `404` or `500`! Always check `if (!res.ok)`.
 * - `AbortController` also works across Node APIs (`timers/promises`, `fs.readFile`, `http.get`).
 * - Always drain or cancel unused `Response` bodies so sockets return cleanly to the pool.
 */
