// ============================================================
// 1. CONCEPT NAME: `path` Module (`path.join` vs `path.resolve`)
// ============================================================

/*
2. WHAT IS IT?
`node:path` handles file and directory paths safely across Windows (`\`) and
macOS/Linux (`/`):
- `path.join(...segments)`: Simply joins segments together using the OS separator
  and cleans up extra slashes (`/` or `..`).
- `path.resolve(...segments)`: Resolves segments from right-to-left into an
  **ABSOLUTE** path (using `process.cwd()` if no leading `/` / drive letter exists).

3. WHY DO WE NEED IT?
Manually gluing paths like `__dirname + "/data/users.json"` breaks on Windows
or creates messy double slashes (`//`). `path.join` works identically on every OS!

4. WHAT PROBLEM DOES IT SOLVE?
Cross-OS path compatibility (Windows `\` vs Linux/Mac `/`) and safe relative path resolution.

5. SIMPLE REAL-LIFE ANALOGY
- `path.join("a", "b")`: Gluing street + house number together (`"a/b"`).
- `path.resolve("a", "b")`: Giving full GPS coordinates from the root of the disk
  (`"C:\\...\\a\\b"`), and treating any leading `"/b"` as jumping straight to root!

6. BASIC SYNTAX
const path = require("node:path");
const file = path.join(__dirname, "data", "users.json");
const abs = path.resolve("src", "index.js");
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const path = require("node:path");

// Example 1 (Simple): `path.join` vs `path.resolve`
console.log("join relative:", path.join("users", "profile", "..", "avatar.png"));
console.log("resolve from cwd:", path.resolve("users", "avatar.png"));

// Example 2 (Real Node.js Usage): Crucial Difference When a Segment Starts with `/`!
console.log("join with '/b':", path.join("/a", "/b"));       // Joins -> "/a/b" (or "\\a\\b")
console.log("resolve with '/b':", path.resolve("/a", "/b")); // Resets to root! -> "/b" (or "C:\\b")

// Best practice for reading a file relative to THIS script:
const readmePath = path.join(__dirname, "..", "README.md");
console.log("Target README path:", readmePath);

/*
8. LINE-BY-LINE EXPLANATION
- `path.join("users", "profile", "..", "avatar.png")` resolves `..` -> `"users\\avatar.png"` (Win) or `"users/avatar.png"` (POSIX).
- `path.resolve("users", "avatar.png")` prepends `process.cwd()` to guarantee an absolute path.
- Passing `"/b"` to `path.resolve("/a", "/b")` treats `"/b"` as a new root path and drops `"/a"`!

9. EXPECTED OUTPUT
join relative: users\avatar.png (or users/avatar.png)
resolve from cwd: <cwd>\users\avatar.png
join with '/b': \a\b
resolve with '/b': C:\b (or /b)
Target README path: ...\nodejs-fundamentals\README.md

10. HOW NODE.JS EXECUTES THIS
`node:path` performs pure string manipulation using `path.sep` (`\` on Windows, `/` on POSIX)—it never touches the actual disk!

11. COMMON MISTAKES
- Mistake 1: Hardcoding `"/"` or `"\\"` manually in paths.
- Mistake 2: Using `path.resolve(__dirname, userSubPath)` when `userSubPath` starts
  with `"/"` (like `"/uploads/pic.png"`)—`resolve` throws away `__dirname`! Use `path.join` or strip leading slashes!

12. WHEN TO USE IT IN REAL PROJECTS
- Use `path.join(__dirname, ...)` to build paths relative to the current file.
- Use `path.resolve(...)` when you need an absolute path from `process.cwd()`.

13. IMPORTANT INTERVIEW POINTS
1. `path.join` vs `path.resolve`: `join` simply concatenates & normalizes (stays
   relative if inputs are relative); `resolve` always outputs an absolute path and
   resets on any segment starting with `/`.
2. Does `node:path` check if a file actually exists on disk? No—pure path string math!

14. QUICK REVISION NOTES
- Always use `path.join` / `path.resolve` instead of string concatenation.
- `path.join("/a", "/b")` -> `/a/b`; `path.resolve("/a", "/b")` -> `/b`.
- Combine `__dirname` with `path.join` for location-independent file paths.

15. PRACTICE EXERCISES
1. Log `path.join(__dirname, "test", "..", "file.txt")` and verify `..` collapses.
2. Test `path.resolve("a", "b")` vs `path.resolve("/a", "/b")`.
*/
