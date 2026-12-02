// ============================================================
// NODE.JS INTERVIEW PREP: 15 - Node.js Coding Problems (All 21 Problems)
// ============================================================
// Every problem includes: Problem statement, Input/Output, Approach, Step-by-step
// logic, Complete runnable solution, Line-by-line notes, Edge cases & Error handling.

const fs = require("node:fs");
const fsp = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const http = require("node:http");
const EventEmitter = require("node:events");
const { pipeline } = require("node:stream/promises");

async function runAll21Problems() {
  const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), "node-coding-21-"));
  const fileA = path.join(tmpDir, "notes.txt");
  const fileB = path.join(tmpDir, "notes-copy.txt");
  const renamedFile = path.join(tmpDir, "notes-renamed.txt");
  const jsonFile = path.join(tmpDir, "config.json");
  const subDir = path.join(tmpDir, "nested", "logs");

  // 1. Write data into a file asynchronously
  // Approach: Use `fsp.writeFile(path, text, "utf8")` inside async/await; overwrites or creates.
  await fsp.writeFile(fileA, "Line 1\n", "utf8");
  console.log("1. Written fileA");

  // 2. Append data to a file
  // Approach: Use `fsp.appendFile(path, text, "utf8")` so existing content stays intact.
  await fsp.appendFile(fileA, "Line 2\n", "utf8");
  console.log("2. Appended to fileA");

  // 3. Read a file asynchronously (+ handle ENOENT edge case)
  // Approach: `fsp.readFile(path, "utf8")` inside try/catch checking `err.code === "ENOENT"`.
  async function readAsyncSafe(target) {
    try {
      return await fsp.readFile(target, "utf8");
    } catch (err) {
      if (err.code === "ENOENT") return null;
      throw err;
    }
  }
  console.log("3. Read fileA:", JSON.stringify(await readAsyncSafe(fileA)));

  // 4. Copy a file
  // Approach: `fsp.copyFile(src, dest)` copies cleanly without loading into JS strings.
  await fsp.copyFile(fileA, fileB);
  console.log("4. Copied fileA -> fileB");

  // 5. Rename a file
  // Approach: `fsp.rename(oldPath, newPath)` renames/moves on same disk; throws ENOENT if missing.
  await fsp.rename(fileB, renamedFile);
  console.log("5. Renamed fileB -> notes-renamed.txt");

  // 6. Create a directory (with nested parents)
  // Approach: Always pass `{ recursive: true }` so missing parents & existing dir don't throw.
  await fsp.mkdir(subDir, { recursive: true });
  console.log("6. Created nested dir");

  // 7. List files in a directory (distinguishing files vs folders)
  // Approach: `fsp.readdir(dir, { withFileTypes: true })` gives `.isFile()` / `.isDirectory()`.
  const entries = await fsp.readdir(tmpDir, { withFileTypes: true });
  console.log("7. Listed dir:", entries.map((e) => `${e.name}(${e.isDirectory() ? "dir" : "file"})`));

  // 8. Write JSON data
  // Approach: Serialize with `JSON.stringify(data, null, 2)` and write UTF-8.
  async function writeJson(target, data) {
    await fsp.writeFile(target, JSON.stringify(data, null, 2), "utf8");
  }
  await writeJson(jsonFile, { app: "NodePrep", port: 3000 });
  console.log("8. Wrote JSON file");

  // 9. Read JSON data (+ handle missing file vs corrupted JSON)
  // Approach: Read UTF-8 -> `JSON.parse`; return fallback on ENOENT, throw clear message on bad JSON.
  async function readJson(target, fallback = {}) {
    try {
      return JSON.parse(await fsp.readFile(target, "utf8"));
    } catch (err) {
      if (err.code === "ENOENT") return fallback;
      throw new Error(`Invalid JSON in ${target}: ${err.message}`);
    }
  }
  console.log("9. Read JSON:", await readJson(jsonFile));

  // 10 & 11. Create a custom module + Import & export modules
  // Approach: Write helper exporting `{ greet }` via `module.exports`, load via `require()`.
  const helperModPath = path.join(tmpDir, "greeter.js");
  await fsp.writeFile(helperModPath, `module.exports = { greet: (n) => "Hello, " + n };`, "utf8");
  const { greet } = require(helperModPath);
  console.log("10 & 11. Custom module greet:", greet("Developer"));

  // 12. Create a custom EventEmitter
  // Approach: Extend `EventEmitter`, register `.on()` + `"error"` listener, emit custom events.
  class JobQueue extends EventEmitter {
    enqueue(job) {
      if (!job) return this.emit("error", new Error("Empty job"));
      this.emit("job:added", job);
    }
  }
  const queue = new JobQueue();
  queue.on("job:added", (j) => console.log("12. EventEmitter job:", j));
  queue.on("error", (e) => console.log("12. Emitter error:", e.message));
  queue.enqueue({ id: 1, task: "resize-image" });

  // 13, 14 & 15. Basic HTTP server + Handle different HTTP methods + Return JSON responses
  // Approach: `http.createServer`, parse `pathname` with `new URL`, branch on `req.method`, `res.end(JSON.stringify(...))`.
  const server = http.createServer(async (req, res) => {
    const { pathname } = new URL(req.url, "http://localhost");
    res.setHeader("Content-Type", "application/json");
    if (req.method === "GET" && pathname === "/ping") {
      res.statusCode = 200;
      return res.end(JSON.stringify({ ok: true }));
    }
    if (req.method === "POST" && pathname === "/echo") {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
        res.statusCode = 201;
        return res.end(JSON.stringify(parsed));
      } catch {
        res.statusCode = 400;
        return res.end(JSON.stringify({ error: "Invalid JSON" }));
      }
    }
    res.statusCode = 404;
    return res.end(JSON.stringify({ error: "Not found" }));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const getPing = await (await fetch(`${base}/ping`)).json();
  const postEcho = await (await fetch(`${base}/echo`, { method: "POST", body: JSON.stringify({ msg: "hi" }) })).json();
  console.log("13, 14, 15. HTTP GET & POST JSON:", getPing, postEcho);
  await new Promise((r) => server.close(r));

  // 16. Read command-line arguments
  // Approach: Slice `process.argv.slice(2)` (ignoring node executable & script path).
  function parseArgs(argv = process.argv.slice(2)) {
    return argv.length ? argv : ["--sample=demo"];
  }
  console.log("16. CLI args:", parseArgs());

  // 17. Read environment variables safely (with defaults & type conversion)
  // Approach: Read from `process.env`, convert numbers/booleans explicitly (`=== "true"`).
  function getEnvPort(env = process.env) {
    return Number(env.PORT) || 3000;
  }
  console.log("17. Env port:", getEnvPort({ PORT: "4000" }));

  // 18 & 19. Use Promises & async/await with filesystem operations (parallel + sequential)
  // Approach: `Promise.all` reads both files concurrently via `fsp.readFile`.
  const [aText, rText] = await Promise.all([
    fsp.readFile(fileA, "utf8"),
    fsp.readFile(renamedFile, "utf8"),
  ]);
  console.log("18 & 19. Parallel async/await lengths:", aText.length, rText.length);

  // 20. Read/copy a large file using streams
  // Approach: `pipeline(createReadStream, createWriteStream)` handles chunks + backpressure + errors.
  const streamCopy = path.join(tmpDir, "streamed.txt");
  await pipeline(fs.createReadStream(fileA), fs.createWriteStream(streamCopy));
  console.log("20. Streamed copy bytes:", (await fsp.stat(streamCopy)).size);

  // 21. Handle errors properly (async try/catch + custom error + never swallow silently)
  // Approach: Wrap risky calls in `try/catch`, preserve error context, handle expected codes.
  async function safeDivideFileCount(divisor) {
    try {
      if (divisor === 0) throw new RangeError("Divisor cannot be 0");
      return 10 / divisor;
    } catch (err) {
      console.log("21. Handled error cleanly:", err.name, "-", err.message);
      return null;
    }
  }
  await safeDivideFileCount(0);

  // 22. Bounded Concurrency Batch Runner (Avoids `EMFILE: too many open files`)
  async function runInBatches(items, limit, worker) {
    const out = [];
    for (let i = 0; i < items.length; i += limit) {
      out.push(...(await Promise.all(items.slice(i, i + limit).map(worker))));
    }
    return out;
  }
  console.log("22. Batched squares:", await runInBatches([1, 2, 3, 4, 5], 2, async (n) => n * n));

  // 23. Promise with Timeout Wrapper (`withTimeout`)
  async function withTimeout(promise, ms) {
    const timeout = new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`Timed out after ${ms}ms`)), ms).unref?.()
    );
    return Promise.race([promise, timeout]);
  }
  console.log("23. withTimeout:", await withTimeout(Promise.resolve("Done"), 100));

  // Cleanup temp directory
  delete require.cache[require.resolve(helperModPath)];
  await fsp.rm(tmpDir, { recursive: true, force: true });
}

runAll21Problems();
