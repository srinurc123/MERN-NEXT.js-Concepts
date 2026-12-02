// ============================================================
// NODE.JS INTERVIEW PREP: 09 - Buffers and Streams
// ============================================================

/*
Q1. What is the difference between a `Buffer` and a `Stream`?
- Difficulty: Easy / Medium
- What interviewer expects: All-in-memory raw bytes vs chunk-by-chunk processing.
- Short Interview Answer: "A `Buffer` holds a fixed chunk of raw binary data completely in memory (which `fs.readFile` returns by default). A `Stream` processes data piece by piece in small chunks without loading an entire large file into RAM—saving memory and starting output faster."
*/

/*
Q2. Compare Readable vs Writable streams (plus Duplex & Transform), and `pipe` vs `pipeline`.
- Difficulty: Medium
- What interviewer expects: 4 stream types with examples + `pipeline()` error/cleanup advantage.
- Short Interview Answer: "Readable streams produce data (`fs.createReadStream`, HTTP `req`); Writable streams consume data (`fs.createWriteStream`, HTTP `res`). Duplex streams do both (`net.Socket`), and Transform streams modify chunks on the fly (`zlib.createGzip`). `stream/promises`'s `pipeline()` is preferred over `.pipe()` because `pipeline()` propagates errors and cleans up all streams automatically."
*/

/*
Q3. What is Backpressure in Node.js streams?
- Difficulty: Medium / Hard
- What interviewer expects: Fast producer overwhelming slow consumer + `write()` returning `false` + `"drain"`.
- Short Interview Answer: "Backpressure occurs when a Readable stream produces chunks faster than a slow Writable stream can consume them, risking memory overflow. When `writable.write(chunk)` returns `false`, the reader pauses until the writer emits `'drain'`. `.pipe()` and `pipeline()` handle backpressure automatically."
*/

/*
Q4. Difference between `Buffer.alloc()` and `Buffer.allocUnsafe()`?
- Difficulty: Medium
- Short Interview Answer: "`Buffer.alloc(size)` zeroes out the allocated bytes so old memory contents cannot leak. `Buffer.allocUnsafe(size)` skips zeroing for speed, so it may hold leftover data from memory until overwritten."
*/
console.log("Q4 Buffer.alloc(4):", Buffer.alloc(4));
