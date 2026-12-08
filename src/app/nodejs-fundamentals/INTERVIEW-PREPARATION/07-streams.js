/**
 * File: 07-streams.js
 * Topics Covered: 4 Stream Types, Memory Efficiency, pipe vs pipeline, Backpressure, Streaming Large Files
 * Node.js Version: Node.js 14+ (stream.pipeline / stream/promises in Node 15+)
 *
 * Questions in this file:
 * (13) What streams are, the 4 types, and why they save memory
 * (14) pipe, pipeline and backpressure, reading a large file with streams
 */

"use strict";

const fs = require("node:fs");
const fsp = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const zlib = require("node:zlib");
const { Readable, Writable, Transform, pipeline } = require("node:stream");
const { pipeline: pipelineAsync } = require("node:stream/promises");

// ============================================================================
// QUESTION 13: What streams are, the 4 types, and why they save memory (Medium)
// ============================================================================

/*
1. Question title + difficulty
   What streams are, the 4 types, and why they save memory (Medium)

2. Why interviewers ask this
   Production Node services handle huge CSV exports, logs, videos, and HTTP bodies. Loading a 2 GB
   file with `fs.readFile` blows V8's default ~2–4 GB heap and crashes with OOM!

3. What problem it solves
   Processes data piece by piece (chunks, default 64 KB for files) so memory stays tiny and constant
   (O(chunkSize)) regardless of total data size, AND reduces Time-To-First-Byte (TTFB).

4. Explanation in simple English
   Streams let you process data sequentially in small chunks instead of buffering everything in RAM.
   The 4 fundamental stream types in Node.js:
   1. Readable: source you read chunks FROM (`fs.createReadStream`, HTTP `req` on server).
   2. Writable: destination you write chunks TO (`fs.createWriteStream`, HTTP `res`, `process.stdout`).
   3. Duplex: BOTH Readable and Writable independently (`net.Socket` TCP socket, WebSocket).
   4. Transform: special Duplex where output is computed from input (`zlib.createGzip()`, `crypto.createCipheriv`).

5. Code: a complete working example with line-by-line comments
*/

async function compareBufferedVsStreamingMemory() {
  const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), "node-stream-mem-"));
  const sampleFile = path.join(tmpDir, "sample.txt");

  try {
    // Create a ~512 KB file using 64 KB chunks
    const chunkLine = "Node.js stream chunk line for memory efficiency benchmark.\n";
    await fsp.writeFile(sampleFile, chunkLine.repeat(9000), "utf8");

    // WRONG WAY for multi-GB files: Loads entire file into one huge Buffer in RAM
    const wholeBuffer = await fsp.readFile(sampleFile);

    // RIGHT WAY: Stream chunk by chunk (constant tiny buffer usage, ~64 KB default highWaterMark)
    let chunkCount = 0;
    let totalBytes = 0;
    const stream = fs.createReadStream(sampleFile, { highWaterMark: 16 * 1024 }); // 16 KB chunks

    for await (const chunk of stream) {
      chunkCount++;
      totalBytes += chunk.length;
    }

    return {
      bufferedBytesLoadedAtOnce: wholeBuffer.length,
      streamedTotalBytes: totalBytes,
      streamedChunkCount: chunkCount,
      chunkSizeUsed: 16 * 1024,
    };
  } finally {
    await fsp.rm(tmpDir, { recursive: true, force: true });
  }
}

/*
6. How it works internally / flow
   Streams extend `EventEmitter` and maintain an internal buffer bounded by `highWaterMark` (default
   16 KB for standard streams, 64 KB for `fs.createReadStream`). Readable streams work in either
   **paused mode** (`read()` / `for await...of`) or **flowing mode** (`'data'` listener / `.pipe()`).

7. Expected output
   Shows whole-file buffered byte size vs streaming in ~16 KB chunks (`chunkCount` > 1), matching
   total byte count while keeping peak chunk buffer constant.

8. Edge cases and gotchas
   - Default `highWaterMark` is **bytes** (`16384`), EXCEPT in `objectMode: true` where it is **16 objects**.
   - Mixing `.on('data')` and `.read()` breaks flowing/paused state—use `for await (const chunk of stream)`
     or `pipeline()` cleanly!
   - Always check `encoding` or partial multi-byte UTF-8 characters when reading raw chunks directly
     (Node's `StringDecoder` or `setEncoding('utf8')` buffers split multi-byte characters safely).

9. Performance and security notes
   - Never attach unbounded stream buffers (`Buffer.concat(chunks)`) to unauthenticated HTTP upload
     requests without enforcing a `maxBytes` limit -> prevents OOM DoS attacks.

10. Common follow-up questions
    Q1: Difference between Duplex and Transform?
    A1: Duplex has two independent channels (e.g., TCP read & write aren't necessarily derived from each
        other), whereas Transform computes its Readable output from its Writable input (e.g. gzip).
    Q2: Can you consume a Readable stream using `for await...of`?
    A2: Yes (since Node 10+), Readable implements `[Symbol.asyncIterator]` and automatically cleans up!

11. Mistakes to avoid
    - Calling `fs.readFile` for streaming downloads/uploads or multi-hundred-MB logs.
    - Converting raw UTF-8 Buffer chunks with `chunk.toString()` manually (can split 3/4-byte emojis
      across chunk boundaries!). Use `setEncoding('utf8')` or `StringDecoder`.

12. One-line answer
    Streams process data in small chunks across 4 types—Readable, Writable, Duplex, and Transform—keeping
    memory usage constant and avoiding out-of-memory crashes on large payloads.
*/


// ============================================================================
// QUESTION 14: pipe, pipeline and backpressure, reading a large file with streams (Medium)
// ============================================================================

/*
1. Question title + difficulty
   pipe, pipeline and backpressure, reading a large file with streams (Medium)

2. Why interviewers ask this
   `src.pipe(dest)` is the classic culprit behind silent memory leaks and unclosed file descriptors
   in Node.js servers when a client disconnects mid-download.

3. What problem it solves
   **Backpressure** prevents a fast producer (fast SSD) from overwhelming a slow consumer (slow mobile
   network or slow disk), and `stream.pipeline()` guarantees error forwarding + resource cleanup.

4. Explanation in simple English
   - Backpressure: Imagine pouring water into a funnel faster than it drains. When `writable.write(chunk)`
     returns `false`, its internal buffer is full (`>= highWaterMark`). The producer MUST pause
     (`readable.pause()`) until the writable emits `'drain'` (`readable.resume()`).
   - `source.pipe(dest)`: Automatically handles backpressure for simple chains, **BUT** has two fatal flaws:
     1. Errors do NOT propagate cleanly (an error on `dest` does not destroy `source`).
     2. If `dest` closes early (e.g., HTTP client cancels download), `source` file handle can leak!
   - `stream.pipeline(src, transform, dest, cb)` (or `stream/promises` `pipeline`):
     Handles backpressure AND **forwards errors AND destroys/closes ALL streams** automatically!

5. Code: a complete working example with line-by-line comments
*/

// Manual Backpressure Demonstration (Readable -> Slow Writable)
function demonstrateManualBackpressure() {
  return new Promise((resolve) => {
    let sent = 0;
    let pauses = 0;
    let drains = 0;

    // Tiny 32-byte highWaterMark so backpressure triggers immediately in our demo
    const slowWriter = new Writable({
      highWaterMark: 32,
      write(chunk, _enc, cb) {
        setTimeout(cb, 5); // Simulate slow disk/network consumer
      },
    });

    const fastReader = new Readable({
      highWaterMark: 16,
      read() {
        if (sent >= 8) {
          this.push(null); // Signal EOF
          return;
        }
        sent++;
        this.push(Buffer.alloc(24, "a")); // Push 24 bytes
      },
    });

    fastReader.on("data", (chunk) => {
      const canContinue = slowWriter.write(chunk);
      if (!canContinue) {
        pauses++;
        fastReader.pause(); // Stop reading because slowWriter's buffer is full!
        slowWriter.once("drain", () => {
          drains++;
          fastReader.resume(); // Safe to resume reading
        });
      }
    });

    fastReader.on("end", () => slowWriter.end());
    slowWriter.on("finish", () => resolve({ chunksSent: sent, pauses, drains }));
  });
}

// WRONG WAY vs RIGHT WAY: pipe() vs stream/promises pipeline()
async function streamLargeFileCompressPipeline() {
  const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), "node-pipeline-"));
  const inputPath = path.join(tmpDir, "large-log.txt");
  const gzipPath = path.join(tmpDir, "large-log.txt.gz");

  try {
    await fsp.writeFile(inputPath, "INFO request handled in 3ms\n".repeat(1000), "utf8");

    // WRONG WAY: fs.createReadStream(in).pipe(zlib.createGzip()).pipe(fs.createWriteStream(out))
    // If gzip or writeStream fails, readStream is NOT automatically destroyed (FD leak!).

    // RIGHT WAY: `stream/promises` pipeline handles backpressure, errors, AND full cleanup!
    const uppercaseTransform = new Transform({
      transform(chunk, _enc, cb) {
        cb(null, chunk.toString("utf8").toUpperCase());
      },
    });

    await pipelineAsync(
      fs.createReadStream(inputPath),
      uppercaseTransform,
      zlib.createGzip(),
      fs.createWriteStream(gzipPath)
    );

    const gzStats = await fsp.stat(gzipPath);
    const origStats = await fsp.stat(inputPath);
    return {
      originalBytes: origStats.size,
      compressedBytes: gzStats.size,
      pipelineAvailableCallbackForm: typeof pipeline === "function",
    };
  } finally {
    await fsp.rm(tmpDir, { recursive: true, force: true });
  }
}

/*
6. How it works internally / flow
   `pipeline()` wraps each stream using `eos()` (`finished`), wires `src.pipe(next)` with backpressure
   propagation (`write() === false` -> `pause()`, `'drain'` -> `resume()`), and on ANY error/close
   calls `stream.destroy()` on all remaining streams in the chain before settling the Promise/callback.

7. Expected output
   Shows manual backpressure pausing & draining multiple times, and `pipeline` compressing 28 KB of
   uppercased logs down to ~100 bytes cleanly with zero leaked descriptors.

8. Edge cases and gotchas
   - Always await `pipelineAsync` inside `try/catch`!
   - When streaming to an Express/HTTP `res`, if the client hits Cancel, `res` closes -> `pipeline`
     rejects with `ERR_STREAM_PREMATURE_CLOSE` (handle gracefully without crashing or calling `res.send`
     after headers are already sent!).

9. Performance and security notes
   - Never ignore the boolean return value of `writable.write()`; ignoring it buffers gigabytes in RAM!

10. Common follow-up questions
    Q1: What triggers the `'drain'` event on a Writable stream?
    A1: Fired when `write()` previously returned `false` (buffer exceeded `highWaterMark`) and the
        internal buffer has emptied back down so writing can safely resume.
    Q2: What happens if you call `stream.pipe(res)` cleanly vs `stream.pipeline(..., res)`?
    A2: With `.pipe()`, if `req` aborts early, `fs.createReadStream` stays open until GC/finalizer;
        `pipeline` immediately calls `.destroy()` and frees the OS file descriptor.

11. Mistakes to avoid
    - Using `.pipe()` in production without attaching `.on('error')` and close cleanup to EVERY stage.
    - Ignoring `writable.write()` returning `false`.

12. One-line answer
    Backpressure pauses fast producers when `write()` returns `false` until `'drain'` fires, and
    `stream.pipeline()` improves on `.pipe()` by automatically cleaning up all streams on error or close.
*/

// --- Executable Demo ---
async function main() {
  console.log("=== Q13: Stream Types & Memory Usage ===");
  console.log(await compareBufferedVsStreamingMemory());

  console.log("\n=== Q14: Backpressure & stream.pipeline ===");
  console.log("Manual backpressure:", await demonstrateManualBackpressure());
  console.log("Gzip Transform pipeline:", await streamLargeFileCompressPipeline());
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
