// ============================================================
// 1. CONCEPT NAME: Streams Basics & The 4 Stream Types
// ============================================================

/*
2. WHAT IS IT?
A **Stream** lets you read or write data **piece by piece (in small chunks)**
instead of loading the entire file or payload into RAM all at once.

Node.js has 4 main types of streams (all extend `EventEmitter`):
1. **Readable**: Source you read data FROM (`fs.createReadStream`, HTTP `req`).
2. **Writable**: Destination you write data TO (`fs.createWriteStream`, HTTP `res`).
3. **Duplex**: Both Readable and Writable independently (TCP `net.Socket`).
4. **Transform**: A Duplex stream that modifies/transforms data passing through
   (`zlib.createGzip()` compressing chunks on the fly!).

3. WHY DO WE NEED IT?
Reading a 2GB log file with `fs.readFile()` tries to allocate 2GB of RAM and
crashes your server! Streaming processes it in 64KB chunks using ~64KB of RAM!

4. WHAT PROBLEM DOES IT SOLVE?
Memory efficiency and fast Time-To-First-Byte (start sending/processing immediately).

5. SIMPLE REAL-LIFE ANALOGY
Watching Netflix (Stream) vs downloading a full 10GB movie file first before
watching second 1 (`Buffer` / `readFile`).

6. BASIC SYNTAX
const { Transform } = require("node:stream");
// Readable -> .pipe(Transform) -> Writable
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const { Readable, Writable, Transform } = require("node:stream");

// Example 1 (Simple): Creating a Custom Readable & Transform Stream
const sourceStream = Readable.from(["hello ", "node ", "streams!"]);

const upperCaseTransform = new Transform({
  transform(chunk, _encoding, callback) {
    // Modify each chunk as it passes through!
    callback(null, chunk.toString().toUpperCase());
  },
});

const outputChunks = [];
const collectorWritable = new Writable({
  write(chunk, _encoding, callback) {
    outputChunks.push(chunk.toString());
    callback(); // Signal ready for next chunk
  },
});

sourceStream
  .pipe(upperCaseTransform)
  .pipe(collectorWritable)
  .on("finish", () => {
    console.log("1. Transformed stream output:", outputChunks.join(""));
  });

// Example 2 (Real Node.js Usage): Built-in `zlib.createGzip()` Transform Stream
const zlib = require("node:zlib");
const gzip = zlib.createGzip();
console.log("2. Is zlib.createGzip a Transform stream?", typeof gzip.transform === "function" || typeof gzip._transform === "function");

/*
8. LINE-BY-LINE EXPLANATION
- `Readable.from([...])` creates a Readable stream emitting 3 string chunks.
- `Transform` converts each chunk to uppercase and passes it downstream.
- `Writable` collects each chunk and calls `callback()`, firing `"finish"` when done.

9. EXPECTED OUTPUT
2. Is zlib.createGzip a Transform stream? true
1. Transformed stream output: HELLO NODE STREAMS!

10. HOW NODE.JS EXECUTES THIS
Data flows chunk-by-chunk through internal buffers (~16KB–64KB `highWaterMark`)
without ever holding the whole dataset in RAM at once.

11. COMMON MISTAKES
- Mistake: Forgetting to call `callback()` inside a custom `Writable` or `Transform`
  -> stream hangs forever after the first chunk!

12. WHEN TO USE IT IN REAL PROJECTS
Large file uploads/downloads, CSV/log parsing, gzip compression, video/audio streaming.

13. IMPORTANT INTERVIEW POINTS
1. Name the 4 types of streams in Node.js with 1 real example of each:
   Readable (`fs.createReadStream`), Writable (`fs.createWriteStream`),
   Duplex (`net.Socket`), Transform (`zlib.createGzip`).
2. Why are streams memory-efficient? They process fixed small chunks instead of
   loading entire files into RAM.

14. QUICK REVISION NOTES
- Streams process data chunk by chunk (low RAM, fast startup).
- 4 types: Readable, Writable, Duplex, Transform.
- All Node.js streams are `EventEmitter` instances.

15. PRACTICE EXERCISES
1. Write a `Transform` stream that replaces spaces with hyphens (`-`).
2. Identify whether `req` and `res` in `http.createServer((req, res) => ...)` are
   Readable or Writable streams (`req` = Readable, `res` = Writable!).
*/
