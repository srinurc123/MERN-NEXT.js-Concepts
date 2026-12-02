// ============================================================
// A. CONCEPT NAME: npm, package.json, and dependencies vs devDependencies
// ============================================================

/*
B. WHAT IS IT?
- `npm` (Node Package Manager): Tool to install third-party libraries (`react`,
  `axios`) and run project scripts (`npm run dev`).
- `package.json`: Project manifest listing name, scripts, and package versions.
- `package-lock.json`: Records the EXACT installed versions so every teammate &
  server gets identical builds.
- `dependencies` vs `devDependencies`:
  - `dependencies`: Needed in PRODUCTION when the app runs (`next`, `react`, `express`).
  - `devDependencies`: Needed ONLY during development/build/testing (`eslint`, `typescript`, `jest`).

C. WHY DO WE NEED IT?
Separating `devDependencies` keeps production Docker images / server installs
smaller and faster, while `package-lock.json` prevents "works on my machine" bugs.

D. REAL-LIFE EXAMPLE
Building a house: `dependencies` are the bricks and pipes inside the finished
house (`react`, `next`); `devDependencies` are the scaffolding and tape measures
used while building (`eslint`, `typescript`).

E. SYNTAX
// Install production dependency:   npm install axios
// Install dev-only dependency:     npm install -D eslint
// Semantic Versioning (SemVer):    "16.4.6" -> MAJOR.MINOR.PATCH
//   "^16.4.6" allows compatible minor/patch updates (16.x.x)
//   "~16.4.6" allows only patch updates (16.4.x)
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Let's inspect the REAL package.json in this project using Node's `fs` & `path`!
const fs = require("fs");
const path = require("path");

const pkgPath = path.resolve(__dirname, "../../../../package.json");
if (fs.existsSync(pkgPath)) {
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  console.log("Project name:", pkg.name);
  console.log("Scripts:", Object.keys(pkg.scripts || {}));
  console.log("Production dependencies:", Object.keys(pkg.dependencies || {}));
  console.log("Dev dependencies:", Object.keys(pkg.devDependencies || {}));
} else {
  console.log("package.json not found at:", pkgPath);
}

/*
G. STEP-BY-STEP EXECUTION
1. Resolves the path up to the root `package.json` of this `fundamentals` repo.
2. Reads and parses the JSON, then prints `scripts`, `dependencies`, and `devDependencies`.

Expected Output:
Project name: fundamentals
Scripts: [ 'dev', 'build', 'start', 'lint' ]
Production dependencies: [ 'next', 'react', 'react-dom' ]
Dev dependencies: [ '@tailwindcss/turbopack', '@types/node', ... 'eslint', 'typescript' ]
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Deleting or ignoring `package-lock.json` in `.gitignore` (commit it for apps!).
// Mistake 2: Running `npm install` and committing `node_modules/` to Git (ALWAYS ignore `node_modules/`!).

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Use `npm install <pkg>` for runtime libraries (`zod`, `axios`, `react`).
// - Use `npm install -D <pkg>` for linters, test runners, and type definitions.
// - Use `npm ci` in CI/CD pipelines to install exact `package-lock.json` versions cleanly.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Difference between `dependencies` and `devDependencies` (`npm install --omit=dev`).
// 2. Difference between `^` (caret: minor+patch) and `~` (tilde: patch only) in SemVer.
// 3. Why does `package-lock.json` exist? Locks exact sub-dependency tree for reproducible builds.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - `dependencies` = production runtime; `devDependencies` = local dev/test/build tools.
// - Commit `package-lock.json`; never commit `node_modules/`.
// - SemVer: `MAJOR.MINOR.PATCH` (`^` locks major, `~` locks major+minor).

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. Should `eslint` go in `dependencies` or `devDependencies`? (`devDependencies`)
// 2. If version is `"^1.2.3"`, can `npm update` install `2.0.0`? (No—`^` stays on major `1.x.x`!)
