// ============================================================
// 1. CONCEPT NAME: Reading Files (`fs/promises` `readFile`)
// ============================================================

/*
2. WHAT IS IT?
Reading file contents from disk into your Node.js program using
`fs.promises.readFile(filePath, "utf8")`.

3. WHY DO WE NEED IT?
Loading JSON config files, HTML templates, user data files, or `.txt` files.

4. WHAT PROBLEM DOES IT SOLVE?
Safely loads file contents asynchronously with proper `ENOENT` ("file not found")
error handling.

5. SIMPLE REAL-LIFE ANALOGY
Opening a folder in a filing cabinet: you check if the file exists (`try/catch`
for `ENOENT`), read it as English text (`"utf8"`), or grab raw bytes (`Buffer`).

6. BASIC SYNTAX
const fsp = require("node:fs/promises");
const text = await fsp.readFile("./data.txt", "utf8"); // string
const raw = await fsp.readFile("./image.png");         // Buffer
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fsp = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

async function runReadExamples() {
  const samplePath = path.join(os.tmpdir(), `read-demo-${Date.now()}.json`);
  await fsp.writeFile(samplePath, JSON.stringify({ app: "NodeLib", port: 3000 }), "utf8");

  // Example 1 (Simple): Reading as UTF-8 String vs Raw Buffer
  const rawBuffer = await fsp.readFile(samplePath);
  const textContent = await fsp.readFile(samplePath, "utf8");
  console.log("Without encoding -> is Buffer?", Buffer.isBuffer(rawBuffer), "| bytes:", rawBuffer.length);
  console.log("With 'utf8' -> parsed JSON:", JSON.parse(textContent));

  // Example 2 (Real Node.js Usage): Safe File Reader Handling `ENOENT` Gracefully
  async function readFileOrNull(filePath) {
    try {
      return await fsp.readFile(filePath, "utf8");
    } catch (err) {
      if (err.code === "ENOENT") {
        return null; // File doesn't exist yet—return safe fallback instead of crashing!
      }
      throw err; // Re-throw unexpected errors (like permission denied EACCES)
    }
  }

  console.log("Missing file result:", await readFileOrNull(path.join(os.tmpdir(), "no-such-file-123.txt")));
  await fsp.rm(samplePath, { force: true });
}

runReadExamples();

/*
8. LINE-BY-LINE EXPLANATION
- Calling `readFile` without `"utf8"` returns a raw `Buffer`.
- Calling `readFile(path, "utf8")` returns a string ready for `JSON.parse()`.
- Checking `err.code === "ENOENT"` lets you gracefully handle missing files without
  swallowing real permission or disk errors.

9. EXPECTED OUTPUT
Without encoding -> is Buffer? true | bytes: 30
With 'utf8' -> parsed JSON: { app: 'NodeLib', port: 3000 }
Missing file result: null

10. HOW NODE.JS EXECUTES THIS
Libuv reads the full file in the background and resolves the Promise with the
contents (or rejects with `err.code = "ENOENT"` if missing).

11. COMMON MISTAKES
- Mistake 1: Checking `fs.existsSync()` BEFORE `readFile()` (race condition + extra
  sync disk call!). Just call `readFile()` directly inside `try/catch` and check `err.code === "ENOENT"`.
- Mistake 2: Using `readFile()` on a 2GB video file (loads entire 2GB into RAM—use Streams instead!).

12. WHEN TO USE IT IN REAL PROJECTS
Small-to-medium files (configs, JSON stores, templates, small uploads). For large
files (50MB+), use `fs.createReadStream()`.

13. IMPORTANT INTERVIEW POINTS
1. What does `ENOENT` mean? **Error NO ENTry**—the file or directory does not exist.
2. Why not use `readFile()` for huge files? It buffers the ENTIRE file in memory at once.

14. QUICK REVISION NOTES
- Always pass `"utf8"` when reading text/JSON files.
- Handle missing files via `try/catch` checking `err.code === "ENOENT"`.
- Use Streams for large files so RAM stays low.

15. PRACTICE EXERCISES
1. Write a helper `readJsonSafe(filePath, defaultVal)` returning `defaultVal` on `ENOENT`.
2. Read `package.json` from this repo and print its `"name"` field.
*/
