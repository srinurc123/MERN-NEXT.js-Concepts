// ============================================================
// 1. CONCEPT NAME: Creating a Node.js Project, `npm init`, and Running Files
// ============================================================

/*
2. WHAT IS IT?
Every Node.js project starts in a project folder initialized with `npm init -y`,
which creates a `package.json` manifest file. You then create `.js` files (like
`index.js` or `src/server.js`) and run them using `node index.js`.

3. WHY DO WE NEED IT?
Without `package.json`, Node doesn't know your project's dependencies, start
scripts, or whether you are using CommonJS or ES Modules.

4. WHAT PROBLEM DOES IT SOLVE?
Standardizes project setup so any teammate can clone your repo, run `npm install`,
and immediately start the app with `npm start`.

5. SIMPLE REAL-LIFE ANALOGY
Opening a new restaurant: `mkdir my-app && npm init -y` gets your business
license (`package.json`) ready before you start buying ingredients (`npm install`).

6. BASIC SYNTAX
// Terminal steps:
// mkdir my-node-app
// cd my-node-app
// npm init -y          -> creates default package.json immediately
// node index.js        -> executes index.js
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fs = require("fs");
const path = require("path");

// Example 1 (Simple): Checking How `node` Executes This Script
console.log("Executed binary:", path.basename(process.execPath));
console.log("Running script:", path.basename(process.argv[1]));

// Example 2 (Real Node.js Usage): Inspecting Nearest Project `package.json`
const rootPkg = path.resolve(__dirname, "../../../../package.json");
if (fs.existsSync(rootPkg)) {
  const pkg = JSON.parse(fs.readFileSync(rootPkg, "utf8"));
  console.log("Found project:", pkg.name, "| version:", pkg.version);
}

/*
8. LINE-BY-LINE EXPLANATION
- `process.execPath` points to the `node` executable (`node.exe`).
- `process.argv[1]` is the path of the JavaScript file passed to `node`.
- `fs.existsSync` + `JSON.parse` checks and reads the nearest `package.json`.

9. EXPECTED OUTPUT
Executed binary: node.exe
Running script: creating-project-and-npm-init.js
Found project: fundamentals | version: 0.1.0

10. HOW NODE.JS EXECUTES THIS
`node <file>` launches V8 on that entry file; any `require()` calls resolve
relative files or look up `node_modules` walking upward toward the project root.

11. COMMON MISTAKES
- Mistake: Running `node index.js` from the wrong parent folder -> `MODULE_NOT_FOUND`!
  Always verify `pwd` / current directory or check `ls` before running `node`.

12. WHEN TO USE IT IN REAL PROJECTS
Always run `npm init -y` at the start of any new Node.js script, CLI, or backend.

13. IMPORTANT INTERVIEW POINTS
1. What does `npm init -y` do? Generates a default `package.json` without interactive prompts.
2. What is the difference between `node app.js` and `npm start`? `node app.js` runs
   a file directly; `npm start` runs whatever command is defined under `"scripts.start"`.

14. QUICK REVISION NOTES
- Start projects with `npm init -y` to generate `package.json`.
- Run files using `node path/to/file.js`.
- Keep `.gitignore` excluding `node_modules/` and `.env`.

15. PRACTICE EXERCISES
1. In a temporary folder, run `npm init -y` and inspect the generated `package.json`.
2. Create an `index.js` inside it and run `node index.js`.
*/
