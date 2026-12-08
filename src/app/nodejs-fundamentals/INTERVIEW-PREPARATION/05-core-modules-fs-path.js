/**
 * File: 05-core-modules-fs-path.js
 * Topics Covered: fs (Sync vs Callback vs Promises), path, os, url, __dirname vs process.cwd()
 * Node.js Version: Node.js 14+ (fs/promises), Node.js 20.11+ (import.meta.dirname in ESM)
 *
 * Questions in this file:
 * (9) The fs module: sync vs callback vs promises, reading and writing files
 * (10) path, os and url modules, and why __dirname and path.join matter
 */

"use strict";

const fs = require("node:fs");
const fsp = require("node:fs/promises");
const path = require("node:path");
const os = require("node:os");
const { URL, fileURLToPath } = require("node:url");

// ============================================================================
// QUESTION 9: The fs module: sync vs callback vs promises, reading and writing files (Easy)
// ============================================================================

/*
1. Question title + difficulty
   The fs module: sync vs callback vs promises, reading and writing files (Easy)

2. Why interviewers ask this
   File I/O appears in almost every backend (logs, configs, uploads, exports). Interviewers test
   whether you avoid blocking the event loop with `*Sync` methods in servers and know modern `fs/promises`.

3. What problem it solves
   Lets Node.js read, write, append, stat, and manage directories safely without freezing concurrent
   requests.

4. Explanation in simple English
   Node's `fs` module provides three flavors for nearly every operation:
   1. Synchronous (`fs.readFileSync`, `fs.writeFileSync`): blocks the main JS thread until done.
      Use ONLY in startup scripts or CLI tools—NEVER inside live HTTP handlers!
   2. Error-first Callbacks (`fs.readFile(path, 'utf8', cb)`): non-blocking via libuv thread pool,
      passes `(err, data)` when complete.
   3. Promises (`require('node:fs/promises')`): modern non-blocking API that pairs cleanly with
      `async/await` and `try/catch`.

5. Code: a complete working example with line-by-line comments
*/

async function demonstrateFsApis() {
  // Use OS temp directory so we never pollute the workspace
  const tempDir = await fsp.mkdtemp(path.join(os.tmpdir(), "node-fs-demo-"));
  const fileSync = path.join(tempDir, "sync.txt");
  const fileCb = path.join(tempDir, "callback.txt");
  const filePromise = path.join(tempDir, "promise.txt");

  try {
    // 1. Sync style (OK ONLY in CLI/startup, blocks event loop!)
    fs.writeFileSync(fileSync, "Written synchronously", "utf8");
    const syncContent = fs.readFileSync(fileSync, "utf8");

    // 2. Callback style (non-blocking)
    const cbContent = await new Promise((resolve, reject) => {
      fs.writeFile(fileCb, "Written via callback", "utf8", (writeErr) => {
        if (writeErr) return reject(writeErr);
        fs.readFile(fileCb, "utf8", (readErr, data) => {
          if (readErr) return reject(readErr);
          resolve(data);
        });
      });
    });

    // 3. Promises style (RIGHT WAY for modern apps!)
    await fsp.writeFile(filePromise, "Line 1\n", "utf8");
    await fsp.appendFile(filePromise, "Line 2\n", "utf8"); // Append without overwriting
    const promiseContent = await fsp.readFile(filePromise, "utf8");
    const stats = await fsp.stat(filePromise);

    return {
      syncContent,
      cbContent,
      promiseContent: promiseContent.trim().replace("\n", " | "),
      sizeBytes: stats.size,
      isFile: stats.isFile(),
    };
  } finally {
    // Clean up temporary directory recursively (Node 14.14+: fs.rm)
    await fsp.rm(tempDir, { recursive: true, force: true });
  }
}

/*
6. How it works internally / flow
   `fsp.readFile` delegates open/read/close system calls to libuv's thread pool (because disk I/O
   lacks portable cross-OS kernel async support). Once read into a Buffer (and decoded if encoding
   like `'utf8'` is specified), the Promise resolves on the main event loop.

7. Expected output
   Writes, appends, and reads temp files using sync, callback, and promise APIs, prints their contents
   and byte size, then deletes the temp directory cleanly.

8. Edge cases and gotchas
   - Calling `readFile(file)` WITHOUT `'utf8'` returns a raw `Buffer`, not a string!
   - `fs.readFile` loads the ENTIRE file into RAM—for large files (GBs), use `fs.createReadStream`!
   - Never check `if (fs.existsSync(p)) readFile(p)` (TOCTOU race condition)—just read and handle
     `err.code === 'ENOENT'`.

9. Performance and security notes
   - Validate user-supplied filenames against path traversal (`../../../etc/passwd`) using
     `path.resolve` + `startsWith(allowedBaseDir + path.sep)` before calling `fs`!

10. Common follow-up questions
    Q1: Difference between `fs.rm` and `fs.unlink`?
    A1: `unlink` removes a single file or symlink; `rm(..., { recursive: true, force: true })` removes
        both files and non-empty directories safely.
    Q2: What does `{ flag: 'wx' }` do in `writeFile`?
    A2: Exclusive create: fails with `EEXIST` if the file already exists (atomic lock creation).

11. Mistakes to avoid
    - Using `fs.readFileSync` inside Express/HTTP route handlers.
    - Hardcoding `"/"` slashes or forgetting `'utf8'`.

12. One-line answer
    Use `fs/promises` with `async/await` for non-blocking server file I/O, reserve `*Sync` methods for
    startup/CLI scripts, and use streams for large files.
*/


// ============================================================================
// QUESTION 10: path, os and url modules, and why __dirname and path.join matter (Easy)
// ============================================================================

/*
1. Question title + difficulty
   path, os and url modules, and why __dirname and path.join matter (Easy)

2. Why interviewers ask this
   Cross-platform bugs (`/` on Linux vs `\` on Windows) and relative-path failures (`./config.json`
   breaking when launched from another folder) are among the top production deployment mistakes.

3. What problem it solves
   Ensures paths work on both Windows and Linux regardless of which directory `node` was invoked
   from, lets you inspect system resources (`os`), and parses URLs safely using the WHATWG URL API.

4. Explanation in simple English
   - `path.join(__dirname, 'a', 'b.txt')`: joins segments using the host OS separator (`\` or `/`)
     and normalizes `..` / `.`.
   - `path.resolve(...)`: builds an absolute path; if an argument starts with `/` (e.g. `'/foo'`),
     `resolve` resets to the root drive, whereas `join` appends it!
   - `__dirname` vs `process.cwd()`:
     `__dirname` is ALWAYS the folder containing the current JS file.
     `process.cwd()` is whichever terminal directory the user ran `node` from!
   - `os`: system info (`cpus`, `freemem`, `totalmem`, `tmpdir`, `platform`, `homedir`).
   - `url`: `new URL('https://api.example.com/users?page=2#top')` parses protocol, host, pathname,
     and `searchParams` safely (avoid legacy deprecated `url.parse()`).

5. Code: a complete working example with line-by-line comments
*/

function demonstratePathOsUrl() {
  // WRONG WAY: String concatenation + process.cwd() assumption
  const wrongPath = __dirname + "/uploads/avatar.png"; // Breaks or mixes slashes on Windows!

  // RIGHT WAY: __dirname + path.join
  const rightJoined = path.join(__dirname, "uploads", "avatar.png");
  const resolvedRootReset = path.resolve("/a", "/b", "c.txt"); // Resets at '/b' -> \b\c.txt or /b/c.txt
  const joinedConcat = path.join("/a", "/b", "c.txt"); // Appends -> /a/b/c.txt

  // Path traversal defense check
  const safeBase = path.resolve(__dirname, "uploads");
  const attackerInput = "../../etc/passwd";
  const candidate = path.resolve(safeBase, attackerInput);
  const isSafeUploadPath = candidate.startsWith(safeBase + path.sep); // FALSE -> blocked!

  // OS module essentials
  const systemSummary = {
    platform: os.platform(),
    arch: os.arch(),
    cpuCount: os.cpus().length,
    freeMemMB: Math.round(os.freemem() / 1024 / 1024),
    tmpDir: os.tmpdir(),
  };

  // WHATWG URL + searchParams (modern standard replacing deprecated url.parse)
  const parsed = new URL("https://shop.example.com:8443/products?category=books&page=2");
  parsed.searchParams.set("sort", "price");
  const esmDirnameEquivalent = path.dirname(fileURLToPath(`file://${__filename.replace(/\\/g, "/")}`));

  return {
    wrongPath,
    rightJoined,
    resolvedRootReset,
    joinedConcat,
    isSafeUploadPath,
    systemSummary,
    parsedUrl: parsed.href,
    pageParam: parsed.searchParams.get("page"),
    esmDirnameEquivalent,
  };
}

/*
6. How it works internally / flow
   `path` inspects `process.platform` (choosing POSIX `/` vs Win32 `\` rules) purely in JS without
   touching the disk. `os` binds directly to C++ `libuv` (`uv_cpu_info`, `uv_get_free_memory`).

7. Expected output
   Prints joined/resolved paths, shows path traversal detection blocking `../../etc/passwd`, OS stats,
   and parsed/mutated `URL` query parameters.

8. Edge cases and gotchas
   - Using `./data.json` with `fs.readFile('./data.json')` resolves relative to `process.cwd()`, NOT
     `__dirname`! Run the script from `/tmp` and `./data.json` fails with `ENOENT`.
   - `path.join('/a', '/b')` gives `/a/b`, while `path.resolve('/a', '/b')` gives `/b`!
   - Legacy `url.parse()` is vulnerable to SSRF/host confusion edge cases and deprecated—use `new URL()`.

9. Performance and security notes
   - Always check `resolvedPath.startsWith(baseDir + path.sep)` (with trailing `path.sep`!) so a
     directory named `/app/uploads-secret` cannot bypass a naive `/app/uploads` prefix check.

10. Common follow-up questions
    Q1: Why did `path.resolve(__dirname, '/uploads')` ignore `__dirname`?
    A1: Leading `/` tells `path.resolve` it is already an absolute root path, discarding prior segments.
    Q2: How do you convert `import.meta.url` to a file path in ESM?
    A2: `fileURLToPath(import.meta.url)` from `node:url`, or directly read `import.meta.dirname` in Node 20.11+.

11. Mistakes to avoid
    - Writing `fs.readFile('./config.json')` instead of `path.join(__dirname, 'config.json')`.
    - Using `url.parse()` instead of `new URL()`.

12. One-line answer
    Always combine `__dirname` with `path.join` so file paths stay independent of the current
    working directory (`process.cwd()`) and portable across Windows and POSIX systems.
*/

// --- Executable Demo ---
async function main() {
  console.log("=== Q9: fs Module (Sync vs Callback vs Promises) ===");
  console.log(await demonstrateFsApis());

  console.log("\n=== Q10: path, os, and url Modules ===");
  console.log(demonstratePathOsUrl());
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
