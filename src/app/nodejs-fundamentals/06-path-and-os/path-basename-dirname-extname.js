// ============================================================
// 1. CONCEPT NAME: `path.basename()`, `path.dirname()`, and `path.extname()`
// ============================================================

/*
2. WHAT IS IT?
Three quick `node:path` helpers to inspect parts of any file path:
- `path.basename(p, [ext])`: Extracts the filename (`"report.pdf"`, or `"report"` if `ext` passed).
- `path.dirname(p)`: Extracts the parent folder path (`"/var/logs"`).
- `path.extname(p)`: Extracts the file extension including the dot (`".pdf"`).

3. WHY DO WE NEED IT?
Essential for checking uploaded file types (`.png`, `.jpg`, `.pdf`), generating
unique renamed filenames, or finding the parent folder before `mkdir`.

4. WHAT PROBLEM DOES IT SOLVE?
Replaces fragile `.split("/").pop()` or `.split(".").pop()` hacks (which break
on Windows `\` or files with multiple dots like `archive.tar.gz`!).

5. SIMPLE REAL-LIFE ANALOGY
Splitting a full address `"C:/docs/resume.pdf"` into:
- Street (`dirname`): `"C:/docs"`
- File name (`basename`): `"resume.pdf"`
- File type (`extname`): `".pdf"`

6. BASIC SYNTAX
const path = require("node:path");
path.basename("/app/src/server.js");        // "server.js"
path.basename("/app/src/server.js", ".js"); // "server"
path.dirname("/app/src/server.js");         // "/app/src"
path.extname("/app/src/server.js");         // ".js"
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const path = require("node:path");

// Example 1 (Simple): Inspecting Current Script Path
console.log("Full path:", __filename);
console.log("dirname :", path.dirname(__filename));
console.log("basename:", path.basename(__filename));
console.log("no ext  :", path.basename(__filename, path.extname(__filename)));
console.log("extname :", path.extname(__filename));

// Example 2 (Real Node.js Usage): Validating Uploaded File Extensions Safely
function isAllowedImage(filename) {
  const allowed = new Set([".png", ".jpg", ".jpeg", ".webp"]);
  const ext = path.extname(filename).toLowerCase(); // Always lowercase! (.PNG -> .png)
  return allowed.has(ext);
}

console.log("photo.PNG allowed?", isAllowedImage("uploads/photo.PNG")); // true
console.log("hack.exe allowed?", isAllowedImage("uploads/hack.exe"));   // false
console.log("README (no ext):", JSON.stringify(path.extname("README"))); // ""

/*
8. LINE-BY-LINE EXPLANATION
- `path.dirname(__filename)` gives the folder holding this file.
- `path.basename(p, ext)` strips `ext` cleanly when you want just the stem name.
- `path.extname("uploads/photo.PNG").toLowerCase()` safely checks extensions regardless of case.

9. EXPECTED OUTPUT
Full path: ...\path-basename-dirname-extname.js
dirname : ...\06-path-and-os
basename: path-basename-dirname-extname.js
no ext  : path-basename-dirname-extname
extname : .js
photo.PNG allowed? true
hack.exe allowed? false
README (no ext): ""

10. HOW NODE.JS EXECUTES THIS
Scans from the last separator (`/` or `\`) and last `.` cleanly per OS rules.

11. COMMON MISTAKES
- Mistake 1: Forgetting `.toLowerCase()` when checking `path.extname` (`".JPG"` fails `=== ".jpg"`!).
- Mistake 2: Checking `path.extname(".env")` expecting `".env"` -> returns `""` because
  leading dot on dotfiles is treated as filename, not extension!

12. WHEN TO USE IT IN REAL PROJECTS
File upload validation, building output filenames (`report-copy.pdf`), ensuring
parent directory exists with `mkdir(path.dirname(target), { recursive: true })`.

13. IMPORTANT INTERVIEW POINTS
1. What does `path.extname("file")` or `path.extname(".gitignore")` return? Empty string `""`!
2. What does `path.extname("app.test.js")` return? `".js"` (only the LAST extension!).

14. QUICK REVISION NOTES
- `basename` = filename; `dirname` = parent folder; `extname` = `.ext` (last dot).
- Always `.toLowerCase()` extensions before comparing.
- `extname` returns `""` for extensionless files and dotfiles like `.env`.

15. PRACTICE EXERCISES
1. Write a helper `renameWithSuffix(filePath, "-backup")` turning `"a/b/doc.txt"` into `"a/b/doc-backup.txt"`.
2. Check what `path.extname("index.")` returns (`"."`).
*/
