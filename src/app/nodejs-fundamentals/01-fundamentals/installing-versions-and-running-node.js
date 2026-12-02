// ============================================================
// 1. CONCEPT NAME: Installing, Version Checking, and Running Node.js
// ============================================================

/*
2. WHAT IS IT?
Before writing Node.js apps, you install Node.js (prefer the **LTS — Long Term
Support** even-numbered version like v20 or v22 for production stability), verify
versions in your terminal, and execute `.js` files with `node filename.js`.

3. WHY DO WE NEED IT?
Modern features (`fetch`, `node --watch`, `--env-file`, `fs.promises`) depend on
your Node version. Knowing how to check and switch versions avoids team mismatches.

4. WHAT PROBLEM DOES IT SOLVE?
Prevents "syntax error on my server" bugs when local Node is v22 and production
server runs v18.

5. SIMPLE REAL-LIFE ANALOGY
Like checking your Python/Java version or phone OS before installing an app—LTS
is the rock-solid stable release, while Current has the newest experimental features.

6. BASIC SYNTAX
// Terminal commands:
// node -v                -> checks Node.js version (e.g., v22.14.0)
// npm -v                 -> checks npm version
// node app.js            -> runs app.js
// node --watch app.js    -> auto-restarts on file save (built into Node 18.11+!)
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1 (Simple): Checking Node Version Programmatically
console.log("Node.js version string:", process.version);
console.log("Platform & CPU arch:", process.platform, process.arch);

// Example 2 (Real Node.js Usage): Enforcing a Minimum Node Version at Startup
function assertMinimumNodeVersion(minMajor) {
  // `process.version` looks like "v22.14.0" -> strip "v" and split on "."
  const major = Number(process.version.slice(1).split(".")[0]);
  if (major < minMajor) {
    console.error(`Node ${minMajor}+ required. Found ${process.version}.`);
    process.exit(1);
  }
  console.log(`Version check passed! Running Node major v${major} (>= v${minMajor}).`);
}

assertMinimumNodeVersion(18);

/*
8. LINE-BY-LINE EXPLANATION
- `process.version` returns `"v22.14.0"`.
- `.slice(1).split(".")[0]` extracts `"22"`, converted to number `22`.
- If `major < minMajor`, `process.exit(1)` exits cleanly with an error code.

9. EXPECTED OUTPUT
Node.js version string: v22.14.0
Platform & CPU arch: win32 x64
Version check passed! Running Node major v22 (>= v18).

10. HOW NODE.JS EXECUTES THIS
`node` reads the file, checks `process.version` exposed by Node's C++ bootstrap,
and prints the result synchronously.

11. COMMON MISTAKES
- Mistake 1: Installing the odd-numbered "Current" release (e.g. v23) for production
  instead of **LTS** (even-numbered: v20, v22).
- Mistake 2: Running `node file.js` from the wrong working directory without checking `pwd`.

12. WHEN TO USE IT IN REAL PROJECTS
- Use **nvm** (`nvm-windows` or `nvm` on Mac/Linux) to switch Node versions per project.
- Document required version in `package.json` under `"engines": { "node": ">=20" }`.
- Use `node --watch server.js` in development instead of extra restart tools!

13. IMPORTANT INTERVIEW POINTS
1. What is the difference between Node **LTS** and **Current**?
   LTS (even major versions like 20, 22) receives 30 months of stability/security
   fixes and is recommended for production; Current (odd versions) gets experimental features.
2. How do you auto-restart a Node script on changes without third-party packages? `node --watch`.

14. QUICK REVISION NOTES
- Always pick **LTS** (even versions) for real projects and production servers.
- Check versions with `node -v` and `npm -v`; switch cleanly using `nvm`.
- Built-in `node --watch app.js` restarts on file edits automatically.

15. PRACTICE EXERCISES
1. Run `node -v` and `npm -v` in your terminal.
2. Try changing `assertMinimumNodeVersion(18)` to `99` temporarily to observe the fail check.
*/
