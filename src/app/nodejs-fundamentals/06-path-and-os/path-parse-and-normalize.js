// ============================================================
// 1. CONCEPT NAME: `path.parse()` and `path.normalize()`
// ============================================================

/*
2. WHAT IS IT?
- `path.parse(p)`: Breaks a path into a clean object `{ root, dir, base, ext, name }`.
- `path.format(obj)`: Opposite of `parse`—rebuilds a path string from that object.
- `path.normalize(p)`: Cleans up messy paths containing extra slashes (`//`),
  single dots (`.`), or parent dots (`..`).

3. WHY DO WE NEED IT?
When you need ALL parts of a path at once (especially `name` without extension +
`dir` + `ext`) or want to clean messy user/config paths before comparing them.

4. WHAT PROBLEM DOES IT SOLVE?
Replaces calling `dirname` + `basename` + `extname` separately, and eliminates
redundant `//` or `/./` segments.

5. SIMPLE REAL-LIFE ANALOGY
- `path.parse()`: Taking apart a labeled file path into 5 neat compartments in one step.
- `path.normalize()`: Straightening out messy directions ("go left, step back, go straight")
  into the shortest clean path.

6. BASIC SYNTAX
const parsed = path.parse("/users/asha/notes.txt");
// { root: '/', dir: '/users/asha', base: 'notes.txt', ext: '.txt', name: 'notes' }
const clean = path.normalize("/users//asha/./docs/../notes.txt");
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const path = require("node:path");

// Example 1 (Simple): Inspecting `path.parse()` and `path.normalize()`
const info = path.parse(__filename);
console.log("Parsed current file:", info);

const messy = "src//app/./nodejs/../nodejs/server.js";
console.log("Normalized:", path.normalize(messy));

// Example 2 (Real Node.js Usage): Generating a Thumbnail Path from Any Image Path
function makeThumbnailPath(imagePath) {
  const { dir, name, ext } = path.parse(imagePath);
  return path.format({ dir, name: `${name}-thumb`, ext });
}

console.log("Thumbnail path:", makeThumbnailPath("uploads/avatars/profile.png"));

/*
8. LINE-BY-LINE EXPLANATION
- `path.parse(__filename)` extracts `{ root, dir, base, ext, name }` in one call.
- `path.normalize` collapses `//`, `./`, and `nodejs/..` into `"src\\app\\nodejs\\server.js"`.
- `path.format` ignores `base` if `name` + `ext` are provided, cleanly outputting `"uploads\\avatars\\profile-thumb.png"`.

9. EXPECTED OUTPUT
Parsed current file: { root: '...', dir: '...', base: 'path-parse-and-normalize.js', ext: '.js', name: 'path-parse-and-normalize' }
Normalized: src\app\nodejs\server.js (or / on POSIX)
Thumbnail path: uploads/avatars\profile-thumb.png (or / on POSIX)

10. HOW NODE.JS EXECUTES THIS
Both run synchronously in memory as pure string operations with zero disk I/O.

11. COMMON MISTAKES
- Mistake: Modifying `parsed.name` and passing BOTH `base` and `name` to `path.format(parsed)`!
  In `path.format(obj)`, `base` takes priority over `name`/`ext`—delete `parsed.base`
  first or construct `{ dir, name, ext }`!

12. WHEN TO USE IT IN REAL PROJECTS
Building derived filenames (`-thumb`, `.min.js`, `-v2`), normalizing paths before
equality checks.

13. IMPORTANT INTERVIEW POINTS
1. Which properties does `path.parse()` return? `root`, `dir`, `base`, `ext`, `name`.
2. Security tip: Never rely on `path.normalize(userInput)` alone to prevent path
   traversal (`../../etc/passwd`)—resolve to an absolute path and verify it starts
   with your safe base directory (`resolved.startsWith(safeBase + path.sep)`)!

14. QUICK REVISION NOTES
- `path.parse()` splits a path into `{ root, dir, base, ext, name }`.
- `path.format()` rebuilds a path (omit `base` when changing `name` or `ext`).
- `path.normalize()` removes redundant slashes, `.`, and `..`.

15. PRACTICE EXERCISES
1. Use `path.parse` + `path.format` to change `"data/users.json"` to `"data/users.backup.json"`.
2. Run `path.normalize("a/b/../../c/./d.txt")` and predict the result (`"c/d.txt"`).
*/
