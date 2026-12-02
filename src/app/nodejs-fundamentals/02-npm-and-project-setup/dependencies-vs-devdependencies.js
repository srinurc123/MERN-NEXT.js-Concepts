// ============================================================
// 1. CONCEPT NAME: dependencies vs devDependencies
// ============================================================

/*
2. WHAT IS IT?
Inside `package.json`, packages are split into two sections:
1. `"dependencies"`: Packages your application NEEDS AT RUNTIME in production
   (e.g., `next`, `react`, `dotenv`, `zod`).
2. `"devDependencies"`: Tools needed ONLY while developing, building, formatting,
   or testing (e.g., `eslint`, `prettier`, `nodemon`, `typescript`, `jest`).

3. WHY DO WE NEED IT?
In production deployments (Docker containers / cloud servers), you can run
`npm install --omit=dev` to skip dev tools—making builds faster, smaller, and
reducing security attack surface.

4. WHAT PROBLEM DOES IT SOLVE?
Prevents shipping heavy test runners, linters, and compilers into production servers.

5. SIMPLE REAL-LIFE ANALOGY
Building an office: chairs and lights are `dependencies` (needed every day when
employees work); paintbrushes and ladders are `devDependencies` (only used during
construction/renovation).

6. BASIC SYNTAX
// Install production dependency:   npm install dotenv
// Install dev-only dependency:     npm install -D eslint   (or --save-dev)
// Production-only install:         npm install --omit=dev  (or npm ci --omit=dev)
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fs = require("fs");
const path = require("path");

// Example 1 & 2: Comparing Real `dependencies` vs `devDependencies` in This Repo
const pkgPath = path.resolve(__dirname, "../../../../package.json");
const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));

console.log("Production dependencies:", Object.keys(pkg.dependencies || {}));
console.log("Dev-only dependencies:", Object.keys(pkg.devDependencies || {}));

/*
8. LINE-BY-LINE EXPLANATION
- Reads `package.json` and prints both dependency groups separately.
- Notice `react` and `next` are in `dependencies` (needed to run the app), while
  `eslint` and `typescript` are in `devDependencies` (only used for checking/building).

9. EXPECTED OUTPUT
Production dependencies: [ 'next', 'react', 'react-dom' ]
Dev-only dependencies: [ '@tailwindcss/turbopack', '@types/node', ..., 'eslint', 'typescript' ]

10. HOW NODE.JS EXECUTES THIS
Node itself doesn't check `dependencies` vs `devDependencies` during `require()`—
`npm` uses those two sections when deciding what to install in `--omit=dev` mode!

11. COMMON MISTAKES
- Mistake: Installing a runtime package with `-D` (`npm install -D dotenv`), then
  forgetting why production crashes with `MODULE_NOT_FOUND` after `--omit=dev`!

12. WHEN TO USE IT IN REAL PROJECTS
Ask one question before installing: "Does `node server.js` need this when serving
live users?" Yes -> `dependencies`. No (only tests/lint/types) -> `-D` (`devDependencies`).

13. IMPORTANT INTERVIEW POINTS
1. What is the difference between `dependencies` and `devDependencies`?
   Production runtime vs development/testing/build-only tools.
2. Which flag installs a package as a devDependency? `-D` or `--save-dev`.
3. Which flag skips devDependencies on production servers? `--omit=dev`.

14. QUICK REVISION NOTES
- `dependencies` = required in production (`npm i pkg`).
- `devDependencies` = dev/test/lint tools only (`npm i -D pkg`).
- Use `npm ci --omit=dev` in production builds to skip dev tools.

15. PRACTICE EXERCISES
1. Classify these 4 packages into `dependencies` vs `devDependencies`: `eslint`,
   `dotenv`, `jest`, `date-fns`.
2. Explain what breaks if a runtime library is accidentally saved in `devDependencies`.
*/
