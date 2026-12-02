// ============================================================
// 1. CONCEPT NAME: Buffer Core Module Introduction
// ============================================================

/*
2. WHAT IS IT?
`Buffer` is a built-in global Node.js class (also importable from `"node:buffer"`)
used to hold and work with raw **binary data** (sequences of bytes) directly in memory.
(See folder `10-buffers-and-streams/` for full Buffer & Stream details!)

3. WHY DO WE NEED IT?
Standard JavaScript strings are great for text, NOT raw binary bytes from images,
PDFs, TCP sockets, or encrypted data. Node.js created `Buffer` to handle binary data cleanly.

4. WHAT PROBLEM DOES IT SOLVE?
Lets Node read/write files, images, and network packets efficiently without
corrupting binary bytes.

5. SIMPLE REAL-LIFE ANALOGY
Think of a Buffer as a tray holding raw bytes (numbers 0–255) before translating
them into readable text (`"utf8"`) or image pixels.

6. BASIC SYNTAX
const buf = Buffer.from("Hello Node", "utf8");
console.log(buf);            // <Buffer 48 65 6c 6c 6f 20 4e 6f 64 65>
console.log(buf.toString()); // "Hello Node"
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const { Buffer } = require("node:buffer");

// Example 1 (Simple): Text <-> Buffer <-> Base64
const greetingBuf = Buffer.from("NodeJS", "utf8");
console.log("Raw bytes:", greetingBuf);
console.log("Byte length:", greetingBuf.length);
console.log("As Base64:", greetingBuf.toString("base64"));

// Example 2 (Real Node.js Usage): Decoding a Base64 String (e.g. Basic Auth / Payload)
const encoded = "YWRtaW46cGFzc3dvcmQ="; // Base64 string
const decoded = Buffer.from(encoded, "base64").toString("utf8");
console.log("Decoded UTF-8:", decoded);

/*
8. LINE-BY-LINE EXPLANATION
- `Buffer.from("NodeJS", "utf8")` stores each character's byte value (6 bytes).
- `.toString("base64")` encodes binary bytes into ASCII Base64 text.
- `Buffer.from(encoded, "base64").toString("utf8")` decodes Base64 back to readable text.

9. EXPECTED OUTPUT
Raw bytes: <Buffer 4e 6f 64 65 4a 53>
Byte length: 6
As Base64: Tm9kZUpT
Decoded UTF-8: admin:password

10. HOW NODE.JS EXECUTES THIS
Buffers allocate fixed-size raw memory outside V8's normal string heap so C++
file/network APIs can read/write bytes directly.

11. COMMON MISTAKES
- Mistake: Confusing `str.length` (characters) with `Buffer.byteLength(str)` (bytes)!
  For emojis like `"🚀"`, `str.length` is `2`, while UTF-8 byte length is `4`!

12. WHEN TO USE IT IN REAL PROJECTS
Handling `fs.readFile(path)` without `"utf8"`, Base64 encoding/decoding, crypto hashes,
and collecting HTTP request body chunks.

13. IMPORTANT INTERVIEW POINTS
1. Why does Node.js need `Buffer` when JS already has strings? Because JS strings
   are UTF-16 text, while files, TCP sockets, and images are raw binary byte streams.
2. What does `fs.readFile("file.txt")` return if you omit `"utf8"`? A `Buffer`!

14. QUICK REVISION NOTES
- `Buffer` stores raw binary bytes in Node.js (globally available).
- `Buffer.from()` creates a Buffer from text/arrays; `.toString("utf8"|"base64")` converts back.
- Deep dive covered in `10-buffers-and-streams/buffers-basics.js`.

15. PRACTICE EXERCISES
1. Convert `"Hello"` to Base64 and back to UTF-8 using `Buffer`.
2. Check `Buffer.byteLength("🚀")` vs `"🚀".length`.
*/
