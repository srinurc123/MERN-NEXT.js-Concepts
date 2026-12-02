// ============================================================
// 1. CONCEPT NAME: npm Commands and Understanding `node_modules`
// ============================================================

/*
2. WHAT IS IT?
- `npm` (Node Package Manager): The default CLI tool for installing, updating,
  and removing JavaScript packages from the npm registry.
- `node_modules/`: The local folder where `npm` downloads all packages and their
  nested sub-dependencies so `require("pkg")` / `import "pkg"` can find them.

3. WHY DO WE NEED IT?
Instead of reinventing date parsers, test runners, or linters from scratch,
`npm` lets you install battle-tested packages in seconds and recreate `node_modules`
on any machine via `npm install`.

4. WHAT PROBLEM DOES IT SOLVE?
Automates downloading, version resolution, and dependency management.

5. SIMPLE REAL-LIFE ANALOGY
- `package.json` is your recipe book.
- `npm install` goes to the supermarket and fills your pantry (`node_modules/`).
- You share the recipe (`package.json`), NOT the giant heavy pantry (`node_modules/`),
  on GitHub!

6. BASIC SYNTAX
// npm install <pkg>       (or `npm i <pkg>`) -> installs & saves to dependencies
// npm install             -> installs everything listed in package.json
// npm uninstall <pkg>     -> removes package from node_modules & package.json
// npm update <pkg>        -> updates within allowed SemVer range in package.json
// npm list --depth=0      -> lists top-level installed packages
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fs = require("fs");
const path = require("path");

// Example 1 & 2: Inspecting `.gitignore` & `node_modules` Structure Safely
const rootDir = path.resolve(__dirname, "../../../..");
const gitignore = fs.readFileSync(path.join(rootDir, ".gitignore"), "utf8");
const ignoresNodeModules = gitignore.includes("node_modules");

console.log("Does .gitignore exclude node_modules?", ignoresNodeModules);

const nodeModulesDir = path.join(rootDir, "node_modules");
if (fs.existsSync(nodeModulesDir)) {
  const sampleEntries = fs.readdirSync(nodeModulesDir).slice(0, 6);
  console.log("Sample entries in node_modules:", sampleEntries);
}

/*
8. LINE-BY-LINE EXPLANATION
- Reads `.gitignore` to confirm `node_modules` is excluded from version control.
- Lists the first 6 folders inside `node_modules` (you'll see both direct
  packages and sub-dependencies!).

9. EXPECTED OUTPUT
Does .gitignore exclude node_modules? true
Sample entries in node_modules: [ '.bin', '@eslint', ... ]

10. HOW NODE.JS EXECUTES THIS
When you call `require("some-pkg")`, Node looks in `./node_modules/some-pkg`,
then `../node_modules/some-pkg`, walking up parent folders until found.

11. COMMON MISTAKES
- Mistake 1: Committing `node_modules/` to Git (thousands of files, bloats repo!).
- Mistake 2: Manually deleting a single subfolder inside `node_modules` instead of
  running `npm uninstall <pkg>` (leaves stale entries in `package.json` & lockfile!).

12. WHEN TO USE IT IN REAL PROJECTS
Use `npm i`, `npm uninstall`, `npm update`, and `npm outdated` to manage packages cleanly.

13. IMPORTANT INTERVIEW POINTS
1. Why is `node_modules` never pushed to Git? It can be huge (hundreds of MB) and
   OS-specific native binaries may differ—anyone can rebuild it with `npm install`.
2. How does `require("pkg")` locate `"pkg"`? Walks upward through `node_modules` folders.

14. QUICK REVISION NOTES
- `npm install`, `npm uninstall`, `npm update` manage packages cleanly.
- `node_modules/` holds downloaded packages—always keep it in `.gitignore`.
- `npm` resolves dependencies automatically via `package.json` + `package-lock.json`.

15. PRACTICE EXERCISES
1. Check `.gitignore` in this project to see what else besides `node_modules` is ignored.
2. Run `npm list --depth=0` in your terminal to view top-level installed packages.
*/
