// ============================================================
// 1. CONCEPT NAME: Working with Directories (`mkdir`, `readdir`, `rm`)
// ============================================================

/*
2. WHAT IS IT?
Managing folders in Node.js:
- `fsp.mkdir(dir, { recursive: true })`: Creates a folder AND any missing parent folders.
- `fsp.readdir(dir, { withFileTypes: true })`: Lists files/subfolders (returning `Dirent`
  objects with `.isFile()` and `.isDirectory()`!).
- `fsp.rm(dir, { recursive: true, force: true })`: Removes a folder and everything inside it.

3. WHY DO WE NEED IT?
Ensuring upload/log directories exist on startup, scanning folders for files,
and cleaning up temporary build/cache directories.

4. WHAT PROBLEM DOES IT SOLVE?
Prevents `ENOENT` on nested folders and avoids needing extra `fs.stat()` calls
just to tell files apart from subfolders!

5. SIMPLE REAL-LIFE ANALOGY
- `mkdir({ recursive: true })`: Building nested folders `2026/12/invoices` in one shot.
- `readdir({ withFileTypes: true })`: Listing a drawer and knowing right away which
  items are sheets of paper (`.isFile()`) vs inner folders (`.isDirectory()`).

6. BASIC SYNTAX
await fsp.mkdir(nestedDir, { recursive: true });
const entries = await fsp.readdir(nestedDir, { withFileTypes: true });
await fsp.rm(nestedDir, { recursive: true, force: true });
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fsp = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

async function runDirectoryDemo() {
  const baseDir = path.join(os.tmpdir(), `node-dir-demo-${Date.now()}`);
  const subDir = path.join(baseDir, "2026", "reports");

  // 1. Create nested directories safely (`recursive: true` won't fail if folder already exists!)
  await fsp.mkdir(subDir, { recursive: true });
  await fsp.writeFile(path.join(baseDir, "readme.txt"), "hi", "utf8");

  // 2. List entries with types (`withFileTypes: true` avoids extra stat() calls!)
  const entries = await fsp.readdir(baseDir, { withFileTypes: true });
  const summary = entries.map((e) => ({
    name: e.name,
    type: e.isDirectory() ? "folder" : "file",
  }));
  console.log("Directory contents:", summary);

  // 3. Remove entire tree cleanly
  await fsp.rm(baseDir, { recursive: true, force: true });
  console.log("Cleaned up directory tree.");
}

runDirectoryDemo();

/*
8. LINE-BY-LINE EXPLANATION
- `mkdir(subDir, { recursive: true })` creates `baseDir`, `2026`, and `reports` in one call.
- `readdir(baseDir, { withFileTypes: true })` returns `Dirent` objects so `e.isDirectory()` works instantly.
- `fsp.rm(baseDir, { recursive: true, force: true })` deletes the entire folder tree.

9. EXPECTED OUTPUT
Directory contents: [
  { name: '2026', type: 'folder' },
  { name: 'readme.txt', type: 'file' }
]
Cleaned up directory tree.

10. HOW NODE.JS EXECUTES THIS
Libuv invokes OS directory syscalls asynchronously and resolves Promises when done.

11. COMMON MISTAKES
- Mistake 1: Calling `fsp.mkdir("a/b/c")` WITHOUT `{ recursive: true }` -> fails with `ENOENT`
  if `"a"` doesn't exist, or `EEXIST` if `"a/b/c"` already exists!
- Mistake 2: Using old `fsp.rmdir(dir)` on a non-empty folder -> fails with `ENOTEMPTY`!
  Use `fsp.rm(dir, { recursive: true, force: true })` in Node 14.14+.

12. WHEN TO USE IT IN REAL PROJECTS
Creating upload/export directories at startup, listing files in a directory,
recursively walking project files.

13. IMPORTANT INTERVIEW POINTS
1. Why pass `{ recursive: true }` to `mkdir`? Creates missing parent folders AND
   doesn't throw `EEXIST` if the folder already exists.
2. Why pass `{ withFileTypes: true }` to `readdir`? Avoids calling `fs.stat()` on
   every entry just to check `.isFile()` vs `.isDirectory()`.

14. QUICK REVISION NOTES
- Always use `mkdir(dir, { recursive: true })`.
- Use `readdir(dir, { withFileTypes: true })` to distinguish files and folders fast.
- Use `rm(dir, { recursive: true, force: true })` to delete folders safely.

15. PRACTICE EXERCISES
1. List all `.js` files inside `05-filesystem/` using `readdir(..., { withFileTypes: true })`.
2. Write a small recursive function that finds all files inside nested subdirectories.
*/
