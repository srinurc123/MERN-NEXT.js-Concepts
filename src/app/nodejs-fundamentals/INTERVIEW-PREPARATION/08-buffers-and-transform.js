/**
 * File: 08-buffers-and-transform.js
 * Topics Covered: Buffer Creation, Encodings (utf8, hex, base64), Binary Data, Custom Transform Streams
 * Node.js Version: Node.js 18+ (Buffer.alloc / Buffer.from introduced in Node 4.5+/6+, replacing new Buffer)
 *
 * Questions in this file:
 * (15) Buffers: creation, encoding, base64 and binary data
 * (16) Build a custom Transform stream (uppercase converter, or a line-by-line CSV parser)
 */

"use strict";

const { Transform, Readable } = require("node:stream");
const { pipeline } = require("node:stream/promises");

// ============================================================================
// QUESTION 15: Buffers: creation, encoding, base64 and binary data (Medium)
// ============================================================================

/*
1. Question title + difficulty
   Buffers: creation, encoding, base64 and binary data (Medium)

2. Why interviewers ask this
   TCP packets, uploaded images, cryptographic keys, and JWT payloads are raw binary bytes. V8
   strings are UTF-16, whereas `Buffer` handles raw binary memory outside V8's GC string heap.

3. What problem it solves
   Lets Node.js read, slice, concatenate, hash, and encode/decode raw bytes cleanly across encodings
   like UTF-8, hex, and Base64/Base64URL without corrupting binary data as strings.

4. Explanation in simple English
   - `Buffer` is a fixed-size chunk of raw binary memory allocated outside V8's string heap (a subclass
     of JavaScript `Uint8Array`).
   - Safe creation methods:
     1. `Buffer.from(strOrBytes, encoding)`: creates a Buffer from an existing string, array, or Buffer.
     2. `Buffer.alloc(size)`: allocates `size` bytes and **zeros them out** (safe!).
     3. `Buffer.allocUnsafe(size)`: skips zero-filling for speed—may contain **old sensitive RAM bytes**
        (passwords/keys!) until overwritten.
   - Never use deprecated `new Buffer()` (removed/deprecated for security & type-confusion flaws).
   - Encodings: `'utf8'`, `'hex'`, `'base64'`, `'base64url'` (Node 15+, great for JWTs!).

5. Code: a complete working example with line-by-line comments
*/

function demonstrateBufferOperations() {
  // 1. Create Buffer from UTF-8 text (note: multi-byte emoji takes 4 bytes even though length is 2!)
  const text = "Hi 🚀";
  const utf8Buf = Buffer.from(text, "utf8");
  const charLength = text.length; // JS string length
  const byteLength = utf8Buf.length; // Actual byte length in UTF-8

  // 2. Encode to Base64, Base64URL (URL-safe for JWTs), and Hex
  const asBase64 = utf8Buf.toString("base64");
  const asBase64Url = utf8Buf.toString("base64url");
  const asHex = utf8Buf.toString("hex");
  const roundTripText = Buffer.from(asBase64, "base64").toString("utf8");

  // 3. Safe allocation vs unsafe allocation
  const safeZeroed = Buffer.alloc(4); // Always [0, 0, 0, 0]
  // WRONG WAY: Returning `Buffer.allocUnsafe(64)` over HTTP without filling leaks old heap bytes!
  const safeFilled = Buffer.allocUnsafe(4).fill(0);

  // 4. Concatenating binary chunks safely (never use `+` on Buffers -> converts to string!)
  const part1 = Buffer.from([0x4e, 0x6f]); // "No"
  const part2 = Buffer.from([0x64, 0x65]); // "de"
  const combined = Buffer.concat([part1, part2]).toString("utf8");

  // 5. Beware: .subarray() shares underlying memory with original Buffer!
  const original = Buffer.from("ABCD");
  const view = original.subarray(0, 2);
  view[0] = 0x5a; // 'Z' -> mutates `original` too -> "ZBCD"!

  return {
    charLength,
    byteLength,
    asBase64,
    asBase64Url,
    asHex,
    roundTripText,
    safeZeroedHex: safeZeroed.toString("hex"),
    safeFilledHex: safeFilled.toString("hex"),
    combined,
    sharedSubarrayEffect: original.toString("utf8"),
  };
}

/*
6. How it works internally / flow
   `Buffer` wraps a C++ slab/ArrayBuffer backing store allocated outside V8's main JS heap (counted
   under `external` / `arrayBuffers` in `process.memoryUsage()`). Small allocations (`<= 4 KB`, half of
   8 KB pool) slice from an internal pre-allocated pool to minimize C++ `malloc` calls.

7. Expected output
   Demonstrates UTF-8 byte length > string length for emojis, Base64/Hex conversions, safe zeroed
   `Buffer.alloc`, binary concatenation, and `.subarray()` shared memory mutation.

8. Edge cases and gotchas
   - `str.length !== Buffer.byteLength(str, 'utf8')` whenever non-ASCII/emoji characters appear—always
     use `Buffer.byteLength` for HTTP `Content-Length` headers!
   - Doing `buf1 + buf2` silently coerces both Buffers to strings and corrupts binary payloads—use
     `Buffer.concat([buf1, buf2])` (or collect chunks into an array once).
   - `Buffer.from(number)` throws a `TypeError`; `new Buffer(10)` used to allocate garbage memory!

9. Performance and security notes
   - Avoid `Buffer.allocUnsafe` for untrusted network replies unless `.fill()` overwrites every byte.
   - Pre-computing `Buffer.concat(chunks, totalBytes)` avoids O(n) length scan.

10. Common follow-up questions
    Q1: Why does `Buffer.concat` need an array instead of accumulating `buf = Buffer.concat([buf, chunk])` inside a loop?
    A1: Concatenating inside a loop copies memory repeatedly (O(n^2)); collect into `chunks.push(chunk)`
        and call `Buffer.concat(chunks)` once at `'end'`.
    Q2: What is the difference between `base64` and `base64url`?
    A2: `base64url` replaces `+` with `-`, `/` with `_`, and omits trailing `=` padding so tokens work
        safely in URLs and HTTP headers without percent-encoding.

11. Mistakes to avoid
    - Using `string.length` instead of `Buffer.byteLength(string)` for `Content-Length`.
    - Using `+` or template strings to combine binary Buffers.
    - Calling `Buffer.allocUnsafe()` and leaving part of the buffer unwritten.

12. One-line answer
    `Buffer` stores raw binary bytes outside V8's string heap (`Buffer.from`, `Buffer.alloc`), supports
    UTF-8/hex/Base64 encoding, and powers all binary file and network I/O in Node.js.
*/


// ============================================================================
// QUESTION 16: Build a custom Transform stream (uppercase converter, or a line-by-line CSV parser) (Medium)
// ============================================================================

/*
1. Question title + difficulty
   Build a custom Transform stream (uppercase converter, or a line-by-line CSV parser) (Medium)

2. Why interviewers ask this
   Shows whether you can actually BUILD a streaming processor rather than merely calling `.pipe()`,
   especially handling chunk boundaries that split a line right in the middle!

3. What problem it solves
   Lets you transform/parse multi-gigabyte logs or CSV datasets line-by-line in constant memory,
   converting incoming arbitrary byte chunks into structured records cleanly.

4. Explanation in simple English
   Step 1: Extend `Transform` from `node:stream` and implement two lifecycle methods:
           `_transform(chunk, encoding, callback)` and `_flush(callback)`.
   Step 2: Basic version (Uppercase converter): convert each chunk to uppercase and call `this.push(out); callback();`.
   Step 3: Production version (Line-by-line CSV Parser with `objectMode: true`):
           A chunk might cut a CSV row in half! Hold a `this.remainder = ""` string buffer across
           chunks, split on `\n`, keep the incomplete trailing fragment in `this.remainder`, parse
           complete rows with headers into JS objects (`this.push(record)`), and emit the final
           trailing line inside `_flush(callback)` when the stream ends!

5. Code: Basic Uppercase Transform + Improved Line-by-Line CSV Parser Transform
*/

// BASIC VERSION: Uppercase Transform Stream
class UppercaseTransform extends Transform {
  _transform(chunk, _encoding, callback) {
    try {
      this.push(chunk.toString("utf8").toUpperCase());
      callback();
    } catch (err) {
      callback(err);
    }
  }
}

// IMPROVED PRODUCTION-STYLE VERSION: Streaming Line-by-Line CSV Parser (handles split chunks!)
class CsvLineParserTransform extends Transform {
  constructor(options = {}) {
    // readableObjectMode emits JS objects downstream while accepting binary Buffer/string input!
    super({ writableObjectMode: false, readableObjectMode: true, ...options });
    this.remainder = ""; // Holds partial line across chunk boundaries
    this.headers = null;
  }

  _transform(chunk, _encoding, callback) {
    try {
      this.remainder += chunk.toString("utf8");
      const lines = this.remainder.split(/\r?\n/);
      // Last element may be incomplete unless the chunk ended right on \n -> save it for next chunk
      this.remainder = lines.pop() ?? "";

      for (const line of lines) {
        this.#processLine(line);
      }
      callback();
    } catch (err) {
      callback(err);
    }
  }

  _flush(callback) {
    try {
      // Process the final line if the file didn't end with a trailing newline!
      if (this.remainder.trim().length > 0) {
        this.#processLine(this.remainder);
      }
      this.remainder = "";
      callback();
    } catch (err) {
      callback(err);
    }
  }

  #processLine(rawLine) {
    const trimmed = rawLine.trim();
    if (!trimmed) return;
    const cols = trimmed.split(",").map((c) => c.trim());
    if (!this.headers) {
      this.headers = cols; // First non-empty line defines object keys
      return;
    }
    const rowObj = {};
    for (let i = 0; i < this.headers.length; i++) {
      rowObj[this.headers[i]] = cols[i] ?? "";
    }
    this.push(rowObj);
  }
}

/*
6. How it works internally / flow
   Downstream pulls -> `Transform` forwards writes to `_transform(chunk, enc, cb)` -> calling
   `cb()` tells Node's stream machinery that chunk processing finished and the next chunk can arrive
   (preserving backpressure automatically!). On `end()`, Node calls `_flush(cb)` once before `EOF`.

7. Expected output
   Demonstrates UppercaseTransform on text chunks AND CsvLineParserTransform parsing chunks split
   mid-row (including no trailing newline!) into `{ id, name, role }` objects.

8. Edge cases and gotchas
   - NEVER assume one `'data'` chunk equals one complete line—OS packets and 64 KB blocks slice lines
     arbitrarily mid-word! Always keep a `remainder` buffer + `_flush`.
   - Always call `callback()` (or `callback(err)`) inside `_transform` and `_flush`; forgetting it hangs
     the stream forever.
   - Real-world CSV with quoted commas (`"Doe, Jane",30`) needs an RFC 4180 parser rather than `.split(',')`.

9. Performance and security notes
   - Enforce a maximum line buffer length inside `_transform` so a malicious file with zero newlines
     (1 GB on one line) cannot trigger unbounded string allocation.

10. Common follow-up questions
    Q1: What is `_flush()` used for?
    A1: Runs right before the Readable side emits `EOF` (`null`), letting you emit any buffered tail data.
    Q2: When do you set `readableObjectMode: true` without `objectMode: true`?
    A2: When your Transform accepts raw binary chunks (`Buffer`) on input but emits parsed JS objects
        on output (just like our CSV parser!).

11. Mistakes to avoid
    - Splitting every chunk by `\n` without saving `lines.pop()` across chunks (silently breaks lines!).
    - Forgetting `_flush()` (loses the very last row if the file lacks a trailing newline).

12. One-line answer
    A custom `Transform` stream implements `_transform(chunk, enc, cb)` and `_flush(cb)`—buffering
    partial line fragments across chunk boundaries so massive inputs parse in constant memory.
*/

// --- Executable Demo ---
async function main() {
  console.log("=== Q15: Buffer Operations ===");
  console.log(demonstrateBufferOperations());

  console.log("\n=== Q16: Custom Transform Streams ===");
  // 1. Uppercase demo
  let upperOut = "";
  const upperSource = Readable.from(["hello ", "node ", "streams!"]);
  const upperStream = upperSource.pipe(new UppercaseTransform());
  for await (const c of upperStream) {
    upperOut += c.toString("utf8");
  }
  console.log("Uppercase output:", upperOut);

  // 2. CSV parser with intentionally nasty mid-line chunk boundaries and NO trailing newline
  const uglyChunks = Readable.from([
    "id,name,ro",
    "le\n1,Alice,Engine",
    "er\n2,Bob,Admin\n3,Ch",
    "arlie,Viewer",
  ]);
  const csvParser = new CsvLineParserTransform();
  const parsedRows = [];

  await pipeline(uglyChunks, csvParser, async function collect(source) {
    for await (const row of source) {
      parsedRows.push(row);
    }
  });
  console.log("Parsed CSV objects across split chunks:", parsedRows);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
