// ============================================================
// 1. CONCEPT NAME: Buffers in Node.js (`Buffer.from`, `Buffer.alloc`, Length & Encoding)
// ============================================================

/*
2. WHAT IS IT?
A **Buffer** is a fixed-size chunk of raw binary memory (bytes `0–255`) in Node.js
used to handle binary data—files, TCP packets, images, and encodings (`utf8`,
`base64`, `hex`).

3. WHY DO WE NEED IT?
JavaScript originally only had text strings. When Node added filesystem and
network servers, it needed a fast way to store and manipulate raw binary bytes.

4. WHAT PROBLEM DOES IT SOLVE?
Prevents corrupting binary files (images/PDFs/zips) and lets Node measure exact
byte sizes and convert between `utf8`, `base64`, and `hex`.

5. SIMPLE REAL-LIFE ANALOGY
A shipping crate with fixed slots (`Buffer.alloc(10)` = 10 empty zeroed slots,
`Buffer.from("Hi")` = crate pre-packed with bytes `[72, 105]`).

6. BASIC SYNTAX
const b1 = Buffer.from("Hello", "utf8"); // Create from string/array
const b2 = Buffer.alloc(8);              // Allocate 8 zero-filled bytes safely
b1.length;                               // Number of BYTES (not characters!)
b1.toString("base64");                   // Convert encoding
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1 (Simple): `Buffer.from`, `Buffer.alloc`, `.length` & Encodings
const textBuf = Buffer.from("Hi 🚀", "utf8");
console.log("String char length :", "Hi 🚀".length);  // 5 (UTF-16 code units)
console.log("Buffer byte length :", textBuf.length);   // 7! ('H'=1, 'i'=1, ' '=1, '🚀'=4)
console.log("Hex encoding       :", textBuf.toString("hex"));
console.log("Base64 encoding    :", textBuf.toString("base64"));

// Safe zero-initialized allocation:
const emptyBuf = Buffer.alloc(5);
emptyBuf.write("AB");
console.log("Buffer.alloc(5)    :", emptyBuf); // <Buffer 41 42 00 00 00>

// Example 2 (Real Node.js Usage): Combining Binary Chunks (`Buffer.concat`)
const chunks = [Buffer.from("Hello, "), Buffer.from("Buffer!")];
const combined = Buffer.concat(chunks);
console.log("Concatenated:", combined.toString("utf8"));

/*
8. LINE-BY-LINE EXPLANATION
- `Buffer.from("Hi 🚀", "utf8")` encodes emoji `🚀` into 4 UTF-8 bytes, so `.length` is `7` bytes!
- `Buffer.alloc(5)` allocates 5 bytes filled with `0x00` (safe—no old memory leftovers).
- `Buffer.concat(chunks)` merges multiple stream/HTTP chunks cleanly into one Buffer.

9. EXPECTED OUTPUT
String char length : 5
Buffer byte length : 7
Hex encoding       : 486920f09f9a80
Base64 encoding    : SGkg8J+agA==
Buffer.alloc(5)    : <Buffer 41 42 00 00 00>
Concatenated: Hello, Buffer!

10. HOW NODE.JS EXECUTES THIS
Buffers wrap raw memory allocations (`Uint8Array` subclasses) outside V8's string heap.

11. COMMON MISTAKES
- Mistake 1: Using deprecated/unsafe `new Buffer(...)` or `Buffer.allocUnsafe()` without
  overwriting all bytes (can expose old sensitive RAM data!). Always use `Buffer.alloc()` or `Buffer.from()`.
- Mistake 2: Doing `chunk1 + chunk2` with `+` on Buffers (converts to corrupted UTF-8
  strings on multi-byte boundaries!)—always use `Buffer.concat(chunks)`!

12. WHEN TO USE IT IN REAL PROJECTS
Collecting HTTP request bodies, converting Base64 payloads, crypto hashing, and binary file headers.

13. IMPORTANT INTERVIEW POINTS
1. `Buffer.alloc()` vs `Buffer.allocUnsafe()`: `alloc` zeroes memory (safe, slightly
   slower); `allocUnsafe` is faster but may contain leftover old memory data!
2. Why use `Buffer.concat(chunks)` instead of `body += chunk`? Splitting a multi-byte
   UTF-8 emoji across two chunks corrupts characters if decoded chunk-by-chunk with `+`!

14. QUICK REVISION NOTES
- `Buffer` stores raw binary bytes; `.length` is always in BYTES.
- Use `Buffer.from()` and `Buffer.alloc()` (never `new Buffer()`).
- Combine chunks safely with `Buffer.concat(chunks)`.

15. PRACTICE EXERCISES
1. Encode `"node:secret"` to Base64 and decode it back to `"utf8"`.
2. Check `Buffer.byteLength("₹100")` vs `"₹100".length`.
*/
