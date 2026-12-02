// ============================================================
// 1. CONCEPT NAME: Deleting (`unlink`/`rm`) and Renaming/Moving (`rename`) Files
// ============================================================

/*
2. WHAT IS IT?
- `fsp.rename(oldPath, newPath)`: Renames a file OR moves it to another directory.
- `fsp.unlink(filePath)` / `fsp.rm(filePath, { force: true })`: Permanently deletes a file.

3. WHY DO WE NEED IT?
Moving uploaded files from a `/tmp` staging folder into `/uploads`, rotating logs,
and cleaning up temporary or expired files.

4. WHAT PROBLEM DOES IT SOLVE?
Provides clean filesystem lifecycle management without spawning shell `mv` or `rm` commands.

5. SIMPLE REAL-LIFE ANALOGY
- `rename`: Putting a new label on a file folder or moving it to another drawer.
- `unlink` / `rm`: Shredding the file permanently (does NOT go to Recycle Bin!).

6. BASIC SYNTAX
await fsp.rename(oldPath, newPath);
await fsp.unlink(filePath);                 // Throws ENOENT if missing
await fsp.rm(filePath, { force: true });    // Safe: ignores if already missing!
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fsp = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

async function runRenameAndDeleteDemo() {
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), "node-rn-del-"));
  const draftFile = path.join(dir, "draft.txt");
  const finalFile = path.join(dir, "published.txt");

  // 1. Create file -> rename it
  await fsp.writeFile(draftFile, "Article content", "utf8");
  await fsp.rename(draftFile, finalFile);
  console.log("Files after rename:", await fsp.readdir(dir)); // ["published.txt"]

  // 2. Delete file cleanly
  await fsp.unlink(finalFile);
  console.log("Files after unlink:", await fsp.readdir(dir)); // []

  // 3. `rm` with `{ force: true }` doesn't crash even if file is already gone!
  await fsp.rm(finalFile, { force: true });
  console.log("Safe forced rm completed without error.");

  await fsp.rm(dir, { recursive: true, force: true });
}

runRenameAndDeleteDemo();

/*
8. LINE-BY-LINE EXPLANATION
- `fsp.rename(draftFile, finalFile)` renames `draft.txt` to `published.txt`.
- `fsp.unlink(finalFile)` removes `published.txt`.
- `fsp.rm(finalFile, { force: true })` safely succeeds even when `finalFile` doesn't exist.

9. EXPECTED OUTPUT
Files after rename: [ 'published.txt' ]
Files after unlink: []
Safe forced rm completed without error.

10. HOW NODE.JS EXECUTES THIS
Delegates OS `rename` and `unlink` syscalls asynchronously via Libuv.

11. COMMON MISTAKES
- Mistake 1: Using `unlink` on a directory -> throws `EPERM` / `EISDIR`! Use `fsp.rm(dir, { recursive: true })` for folders.
- Mistake 2: Using `rename` across two different disk drives/partitions (throws `EXDEV`)—copy + unlink instead if moving across drives.

12. WHEN TO USE IT IN REAL PROJECTS
Cleaning up uploaded temp files, safe atomic writes (`write temp -> rename over target`),
and removing obsolete files.

13. IMPORTANT INTERVIEW POINTS
1. `fs.unlink` vs `fs.rm`: `unlink` deletes only a single file (and errors if missing);
   `rm(path, { force: true, recursive: true })` works for files & folders and ignores missing paths with `force`.
2. How can `rename` make saving important JSON files safer? Write to `data.tmp.json`
   first, then `rename` over `data.json` so a mid-write crash never leaves a half-written file!

14. QUICK REVISION NOTES
- `rename(old, new)` both renames and moves files within the same filesystem.
- `unlink` deletes a file; `rm(..., { force: true })` safely ignores missing files.
- Deletions bypass the Trash/Recycle Bin—be careful!

15. PRACTICE EXERCISES
1. Write a safe `atomicWriteJson(targetPath, data)` using a `.tmp` file + `rename()`.
2. Try calling `fsp.unlink` on a nonexistent file inside `try/catch` and print `err.code`.
*/
