// ============================================================
// 1. CONCEPT NAME: Reading and Writing JSON Files Safely (Practical Helper)
// ============================================================

/*
2. WHAT IS IT?
A reusable Node.js helper module pattern for loading and saving JSON data files
safely using `node:fs/promises` + `node:path` + atomic temp-file writes.

3. WHY DO WE NEED IT?
Simple Node scripts, CLI tools, and local config stores often persist data in
`.json` files without needing a full database.

4. WHAT PROBLEM DOES IT SOLVE?
Handles missing files (`ENOENT`), corrupted JSON, missing parent folders, and
prevents half-written JSON files.

5. SIMPLE REAL-LIFE ANALOGY
Writing an updated draft on a fresh sheet (`file.tmp`) first, and swapping it
over the official sheet (`rename`) only once completely written!

6. BASIC SYNTAX
const data = await readJson(filePath, defaultValue);
await writeJson(filePath, updatedData);
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fsp = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

async function readJson(filePath, fallback = {}) {
  try {
    const raw = await fsp.readFile(filePath, "utf8");
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === "ENOENT") return fallback;
    throw new Error(`Failed reading JSON at ${filePath}: ${err.message}`);
  }
}

async function writeJson(filePath, data) {
  await fsp.mkdir(path.dirname(filePath), { recursive: true });
  const tempPath = `${filePath}.${process.pid}.tmp`;
  await fsp.writeFile(tempPath, JSON.stringify(data, null, 2), "utf8");
  await fsp.rename(tempPath, filePath); // Atomic replace
}

async function main() {
  const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), "node-json-store-"));
  const settingsPath = path.join(tmpDir, "config", "settings.json");

  // 1. First read returns fallback because file doesn't exist yet
  const settings = await readJson(settingsPath, { theme: "light", retries: 3 });
  console.log("1. Initial settings:", settings);

  // 2. Update and save cleanly
  settings.theme = "dark";
  await writeJson(settingsPath, settings);

  // 3. Re-read from disk
  console.log("2. Saved settings:", await readJson(settingsPath));

  await fsp.rm(tmpDir, { recursive: true, force: true });
}

main();

/*
8. LINE-BY-LINE EXPLANATION
- `readJson` returns `fallback` only on `ENOENT`; invalid JSON throws a clear Error.
- `writeJson` ensures the parent folder exists, pretty-prints with `JSON.stringify(data, null, 2)`,
  writes to a `.tmp` file, and atomically replaces `filePath` via `rename`.

9. EXPECTED OUTPUT
1. Initial settings: { theme: 'light', retries: 3 }
2. Saved settings: { theme: 'dark', retries: 3 }

10. HOW NODE.JS EXECUTES THIS
All filesystem calls execute asynchronously via `fs/promises` + Libuv.

11. COMMON MISTAKES
- Mistake: Returning `fallback` on ALL errors (including `SyntaxError` from corrupted JSON),
  which silently wipes out user data on the next save! Only fallback on `ENOENT`.

12. WHEN TO USE IT IN REAL PROJECTS
CLI configs, local state stores, build artifacts, seed scripts.

13. IMPORTANT INTERVIEW POINTS
1. Why write to a temp file and `rename()` instead of writing straight to `settings.json`?
   If the process crashes mid-`writeFile`, the original file stays intact instead of corrupted!

14. QUICK REVISION NOTES
- Handle `ENOENT` with a clean default fallback.
- Use `mkdir(path.dirname(file), { recursive: true })` before writing.
- Pretty-print JSON with `JSON.stringify(data, null, 2)`.

15. PRACTICE EXERCISES
1. Export `{ readJson, writeJson }` as a reusable module and require it from another script.
2. Test what happens when you pass a file containing broken JSON `{bad` to `readJson`.
*/
