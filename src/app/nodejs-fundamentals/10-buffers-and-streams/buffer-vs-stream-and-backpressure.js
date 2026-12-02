// ============================================================
// 1. CONCEPT NAME: Buffer vs Stream & Backpressure Basics
// ============================================================

/*
2. WHAT IS IT?
- **Buffer vs Stream**:
  - `Buffer` (e.g. `fs.readFile`): Loads ALL data into RAM first, then processes it.
  - `Stream` (e.g. `fs.createReadStream`): Processes small chunks sequentially as they arrive.
- **Backpressure**: What happens when a fast Readable stream produces data FASTER
  than a slow Writable stream (like a slow disk or network socket) can write it!
  If `writable.write(chunk)` returns `false`, the reader MUST `.pause()` until
  the writer emits `"drain"`.

3. WHY DO WE NEED IT?
Without backpressure, a fast file reader feeding a slow client connection piles
up gigabytes of un-sent chunks in RAM until Node crashes (`Out of Memory`)!

4. WHAT PROBLEM DOES IT SOLVE?
Keeps memory usage flat even when reading from a fast SSD and writing to a slow 3G client.

5. SIMPLE REAL-LIFE ANALOGY
A sink drain (`Writable`) and a faucet (`Readable`): if the faucet pours faster
than the drain empties, the sink overflows (`RAM spike`)! Backpressure turns down
the faucet (`stream.pause()`) until the sink empties (`"drain"` event), then resumes!

6. BASIC SYNTAX
// Manual backpressure handling (what .pipe() / pipeline() does automatically!):
if (!writable.write(chunk)) {
  readable.pause();
  writable.once("drain", () => readable.resume());
}
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const { Writable } = require("node:stream");

// Example 1 & 2: Observing `writable.write()` Returning `false` (Backpressure Signal!)
const slowWriter = new Writable({
  highWaterMark: 16, // Tiny 16-byte buffer to trigger backpressure immediately
  write(chunk, _enc, callback) {
    // Simulate slow disk/network taking 10ms per write
    setTimeout(callback, 10);
  },
});

const canKeepWriting1 = slowWriter.write(Buffer.from("12345678")); // 8 bytes (< 16)
console.log("Write 1 (8 bytes) -> ok to continue?", canKeepWriting1); // true

const canKeepWriting2 = slowWriter.write(Buffer.from("1234567890")); // +10 = 18 bytes (>= 16!)
console.log("Write 2 (10 bytes, buffer full!) -> ok to continue?", canKeepWriting2); // false!

slowWriter.once("drain", () => {
  console.log("3. 'drain' fired -> safe to resume writing!");
  slowWriter.end();
});

/*
8. LINE-BY-LINE EXPLANATION
- `slowWriter` has a 16-byte `highWaterMark` and takes 10ms per chunk.
- Write 1 (8 bytes) fits under 16 bytes -> `.write()` returns `true`.
- Write 2 pushes buffered data to 18 bytes (>= 16) -> `.write()` returns `false`
  (backpressure warning: slow down!).
- Once `slowWriter` flushes its queue, it emits `"drain"`, signaling it's safe to resume.

9. EXPECTED OUTPUT
Write 1 (8 bytes) -> ok to continue? true
Write 2 (10 bytes, buffer full!) -> ok to continue? false
3. 'drain' fired -> safe to resume writing!

10. HOW NODE.JS EXECUTES THIS
Writable streams track buffered byte size vs `highWaterMark`. Returning `false`
does NOT discard the chunk—it signals the producer to pause until `"drain"`.

11. COMMON MISTAKES
- Mistake: Ignoring `writable.write()` returning `false` in custom loops (`while`
  loop calling `.write()` millions of times) -> RAM spikes and Node crashes!
  Always use `.pipe()` / `pipeline()` or pause for `"drain"`.

12. WHEN TO USE IT IN REAL PROJECTS
Use `pipeline()` / `.pipe()` whenever connecting streams—they handle `"drain"`
and `.pause()`/`.resume()` automatically!

13. IMPORTANT INTERVIEW POINTS
1. Buffer vs Stream: Buffer holds all bytes in RAM at once (simple, good for small
   data); Stream processes chunks incrementally (low memory, great for large files/network).
2. What is Backpressure in Node.js streams? A flow-control mechanism where a slow
   Writable signals a fast Readable to pause (`write()` returns `false`) until `"drain"`.

14. QUICK REVISION NOTES
- Buffer = all-at-once in memory; Stream = chunk-by-chunk.
- Backpressure prevents fast readers from flooding slow writers and exhausting RAM.
- `.pipe()` and `pipeline()` manage backpressure automatically.

15. PRACTICE EXERCISES
1. List 2 scenarios where a `Buffer` (`readFile`) is fine vs 2 where a `Stream` is mandatory.
2. What event does a Writable stream emit after `write()` returned `false` and its buffer empties? (`"drain"`)
*/
