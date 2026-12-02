// ============================================================
// 1. CONCEPT NAME: package.json and package-lock.json
// ============================================================

/*
2. WHAT IS IT?
- `package.json`: The project's blueprint/manifest—lists project name, `"main"`
  entry file, `"type"` (`"commonjs"` or `"module"`), `"scripts"`, and `"dependencies"`
  with flexible version ranges (like `"^1.2.0"`).
- `package-lock.json`: Auto-generated file recording the EXACT resolved version
  and download integrity hash of every installed package and its sub-dependencies.

3. WHY DO WE NEED IT?
`package.json` allows safe compatible updates (`^`), while `package-lock.json`
guarantees that your laptop, teammate's Mac, and the production server install
the EXACT same dependency tree.

4. WHAT PROBLEM DOES IT SOLVE?
Prevents "it worked on my laptop yesterday, why did production break today?"
when a sub-package pushes an unexpected update.

5. SIMPLE REAL-LIFE ANALOGY
- `package.json` is a grocery list: "Milk (1L), Bread (any fresh loaf)".
- `package-lock.json` is the exact store receipt showing which brand, batch, and
  price you actually bought so you can re-order identically next time!

6. BASIC SYNTAX
// Key package.json fields:
// {
//   "name": "my-service",
//   "version": "1.0.0",
//   "main": "src/index.js",
//   "type": "commonjs",
//   "scripts": { "start": "node src/index.js", "dev": "node --watch src/index.js" },
//   "dependencies": {}
// }
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fs = require("fs");
const path = require("path");

// Example 1 & 2: Inspecting Real `package.json` and `package-lock.json` in This Repo
const rootDir = path.resolve(__dirname, "../../../..");
const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, "package.json"), "utf8"));

console.log("Name:", pkg.name, "| Private:", Boolean(pkg.private));
console.log("Scripts:", pkg.scripts);

const lockExists = fs.existsSync(path.join(rootDir, "package-lock.json"));
console.log("Has package-lock.json?", lockExists);

/*
8. LINE-BY-LINE EXPLANATION
- `path.resolve(__dirname, "../../../..")` climbs up to the `fundamentals` root.
- `pkg.private: true` prevents accidentally publishing private apps to public npm.
- `fs.existsSync` confirms `package-lock.json` sits alongside `package.json`.

9. EXPECTED OUTPUT
Name: fundamentals | Private: true
Scripts: { dev: 'next dev', build: 'next build', start: 'next start', lint: 'eslint' }
Has package-lock.json? true

10. HOW NODE.JS EXECUTES THIS
Node reads `"type"` in the nearest `package.json` to decide whether `.js` files
default to CommonJS (`"commonjs"`) or ES Modules (`"module"`).

11. COMMON MISTAKES
- Mistake 1: Manually editing `package-lock.json` by hand (always let `npm` manage it).
- Mistake 2: Adding `package-lock.json` to `.gitignore` in an application repo
  (commit `package-lock.json` so every build uses identical versions!).

12. WHEN TO USE IT IN REAL PROJECTS
Always commit both `package.json` and `package-lock.json` to Git; run `npm ci`
in CI/CD pipelines for clean, lockfile-exact installs.

13. IMPORTANT INTERVIEW POINTS
1. `package.json` vs `package-lock.json`: `package.json` defines desired version
   ranges and scripts; `package-lock.json` locks exact installed versions & sub-dependencies.
2. `npm install` vs `npm ci`: `npm ci` deletes `node_modules` and installs strictly
   from `package-lock.json` without modifying it (faster & safer for CI/CD).

14. QUICK REVISION NOTES
- `package.json` = project metadata, scripts, and version ranges.
- `package-lock.json` = exact locked dependency tree for reproducible installs.
- Always commit `package-lock.json` for apps; use `npm ci` in CI pipelines.

15. PRACTICE EXERCISES
1. Inspect `package.json` in this repo and list 2 dependencies and 2 devDependencies.
2. Look up what `"type": "module"` changes in `package.json`.
*/
