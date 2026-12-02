// ============================================================
// 1. CONCEPT NAME: `pipe()`, `pipeline()`, and Handling Large Files
// ============================================================

/*
2. WHAT IS IT?
- `readable.pipe(writable)`: Connects a Readable stream directly to a Writable
  stream—automatically moving chunks AND handling backpressure!
- `stream/promises` `pipeline(source, ...transforms, dest)`: Modern Promise-based
  version of `.pipe()` that ALSO cleans up streams and catches errors cleanly!

3. WHY DO WE NEED IT?
Copying or compressing a 1GB file with `pipe()` / `pipeline()` uses almost zero
RAM (~64KB) and takes a single readable statement.

4. WHAT PROBLEM DOES IT SOLVE?
Replaces manual `on("data", chunk => dest.write(chunk))` boilerplate AND prevents
memory leaks when a stream errors halfway through.

5. SIMPLE REAL-LIFE ANALOGY
Connecting a garden hose (`pipe`) from a water tank (`Readable`) to a barrel
(`Writable`) instead of carrying cups back and forth by hand!

6. BASIC SYNTAX
const { pipeline } = require("node:stream/promises");
await pipeline(fs.createReadStream(src), fs.createWriteStream(dest));
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const zlib = require("node:zlib");
const { pipeline } = require("node:stream/promises");

async function runLargeFilePipelineDemo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "node-pipe-demo-"));
  const srcFile = path.join(dir, "big-sample.txt");
  const copyFile = path.join(dir, "copy.txt");
  const gzFile = path.join(dir, "big-sample.txt.gz");

  // Create a sample file (~100 KB)
  fs.writeFileSync(srcFile, "Node.js Streams save RAM!\n".repeat(4000), "utf8");

  // Example 1 (Simple): Classic `pipe()` to Copy File
  await new Promise((resolve, reject) => {
    fs.createReadStream(srcFile)
      .on("error", reject)
      .pipe(fs.createWriteStream(copyFile))
      .on("finish", resolve)
      .on("error", reject);
  });
  console.log("1. Copied via pipe() -> bytes:", fs.statSync(copyFile).size);

  // Example 2 (Real Node.js Usage): `pipeline()` + Gzip Compression with Automatic Cleanup!
  await pipeline(
    fs.createReadStream(srcFile),
    zlib.createGzip(),
    fs.createWriteStream(gzFile)
  );
  console.log("2. Compressed via pipeline() -> .gz bytes:", fs.statSync(gzFile).size);

  fs.rmSync(dir, { recursive: true, force: true });
}

runLargeFilePipelineDemo();

/*
8. LINE-BY-LINE EXPLANATION
- `pipe()` streams `srcFile` -> `copyFile` using fixed small memory chunks.
- `pipeline(read, gzip, write)` compresses the file on the fly (`104 KB` -> `<1 KB`!)
  and returns a Promise that cleans up all streams if any step errors.

9. EXPECTED OUTPUT
1. Copied via pipe() -> bytes: 100000
2. Compressed via pipeline() -> .gz bytes: <small compressed size>

10. HOW NODE.JS EXECUTES THIS
`pipe`/`pipeline` listens to `"data"` and `"drain"` events internally, pausing the
reader if the disk writer falls behind (automatic backpressure!).

11. COMMON MISTAKES
- Mistake: Using `.pipe()` WITHOUT error handlers on EVERY stream in the chain!
  `.pipe()` does NOT forward errors! Prefer `stream/promises`'s `pipeline()`, which
  catches errors from ANY stream in the chain and destroys all others cleanly.

12. WHEN TO USE IT IN REAL PROJECTS
Always prefer `require("node:stream/promises").pipeline(...)` over raw `.pipe()`
for file copies, HTTP file downloads, and compression!

13. IMPORTANT INTERVIEW POINTS
1. `stream.pipe()` vs `stream.pipeline()`: `pipe()` does NOT propagate errors or
   destroy upstream streams if the destination closes early (risk of memory leak);
   `pipeline()` handles errors and cleanup automatically!
2. How do you serve/copy a 2GB file in Node without running out of memory?
   Stream it with `fs.createReadStream(file)` + `pipeline()`!

14. QUICK REVISION NOTES
- `pipe()` connects Readable -> Writable with automatic backpressure.
- Prefer `stream/promises` `pipeline()` because it handles errors and cleanup cleanly.
- Streaming large files keeps RAM usage tiny and constant.

15. PRACTICE EXERCISES
1. Use `pipeline()` + `zlib.createGunzip()` to decompress `gzFile` back to text.
2. Explain why `readStream.pipe(res)` in an HTTP server is better than `fs.readFile` + `res.end`.
*/
