// ============================================================
// 1. CONCEPT NAME: Readable & Writable Streams (`data`, `end`, `finish`, `error`)
// ============================================================

/*
2. WHAT IS IT?
Using `fs.createReadStream()` and `fs.createWriteStream()` directly and listening
to core stream lifecycle events:
- Readable events: `"data"` (chunk arrived), `"end"` (no more data), `"error"`.
- Writable events: `"finish"` (all writes flushed), `"error"`.

3. WHY DO WE NEED IT?
Lets you inspect, count, or transform chunks while reading/writing files
without holding the whole file in memory.

4. WHAT PROBLEM DOES IT SOLVE?
Gives fine-grained control over streaming reads/writes and error handling.

5. SIMPLE REAL-LIFE ANALOGY
Pouring water bucket-by-bucket (`"data"` chunks) until the well is empty (`"end"`),
and writing checks until the ledger closes (`"finish"`).

6. BASIC SYNTAX
const rs = fs.createReadStream(path, { encoding: "utf8", highWaterMark: 16 * 1024 });
rs.on("data", (chunk) => { ... });
rs.on("end", () => { ... });
rs.on("error", (err) => { ... });
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "node-rw-stream-"));
const sourcePath = path.join(tmpDir, "input.txt");
const outPath = path.join(tmpDir, "output.txt");

fs.writeFileSync(sourcePath, "ABCDEFGH".repeat(10), "utf8"); // 80 bytes

// Example 1 (Simple): Reading in Small Chunks (`highWaterMark: 20` bytes per chunk)
const readStream = fs.createReadStream(sourcePath, {
  encoding: "utf8",
  highWaterMark: 20, // Small chunk size just to observe multiple `"data"` events!
});

let chunkCount = 0;
readStream.on("data", (chunk) => {
  chunkCount += 1;
  console.log(`Chunk #${chunkCount} (${chunk.length} chars)`);
});

readStream.on("end", () => {
  console.log(`Read finished in ${chunkCount} chunks!`);

  // Example 2 (Real Node.js Usage): Writing Lines with a Writable Stream
  const writeStream = fs.createWriteStream(outPath, { encoding: "utf8" });
  writeStream.write("Log line 1\n");
  writeStream.write("Log line 2\n");
  writeStream.end("Final line\n"); // MUST call .end() to flush & trigger `"finish"`!

  writeStream.on("finish", () => {
    console.log("Write stream finished! Bytes written:", fs.statSync(outPath).size);
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });
});

readStream.on("error", (err) => console.error("Read error:", err.message));

/*
8. LINE-BY-LINE EXPLANATION
- `highWaterMark: 20` sets buffer chunk size to 20 bytes, so an 80-byte file emits 4 chunks.
- `"end"` fires once all bytes are read.
- `writeStream.write(...)` queues writes and `writeStream.end(...)` closes the file,
  emitting `"finish"` when flushed to disk.

9. EXPECTED OUTPUT
Chunk #1 (20 chars)
Chunk #2 (20 chars)
Chunk #3 (20 chars)
Chunk #4 (20 chars)
Read finished in 4 chunks!
Write stream finished! Bytes written: 33

10. HOW NODE.JS EXECUTES THIS
Libuv reads 20 bytes at a time asynchronously, emitting `"data"` events on the
main thread without ever buffering all 80 bytes together.

11. COMMON MISTAKES
- Mistake 1: Forgetting `stream.on("error", ...)` -> a missing file crashes Node!
- Mistake 2: Forgetting `writeStream.end()` -> file stays open and `"finish"` never fires!

12. WHEN TO USE IT IN REAL PROJECTS
Streaming CSV/log exports, reading HTTP request chunks, processing large text files.

13. IMPORTANT INTERVIEW POINTS
1. Readable `"end"` vs Writable `"finish"`: `"end"` means no more data to READ;
   `"finish"` means `.end()` was called and all data has been flushed to WRITE.
2. What does `highWaterMark` control? The internal buffer threshold (default 64KB
   for `fs.createReadStream`, 16KB for general streams).

14. QUICK REVISION NOTES
- Always attach `"error"` listeners on streams.
- Readable emits `"data"` -> `"end"`; Writable emits `"finish"` after `.end()`.
- Default `fs.createReadStream` chunk size (`highWaterMark`) is 64KB.

15. PRACTICE EXERCISES
1. Count total newlines (`\n`) in a large file using `createReadStream` without `readFile`.
2. Verify what happens if you forget `writeStream.end()` before checking file contents.
*/
