// ============================================================
// NODE.JS INTERVIEW PREP: 03 - npm and Modules
// ============================================================

/*
Q1. What is the difference between `npm` and `npx`?
- Difficulty: Easy
- What interviewer expects: Package manager (`npm`) vs one-off CLI runner (`npx`).
- Common Mistake: Thinking `npx` installs packages permanently into `package.json`.
- Short Interview Answer: "`npm` installs, updates, and manages packages in `node_modules` and runs `package.json` scripts. `npx` executes package CLI binaries directly (checking local `node_modules/.bin` first, or downloading temporarily) without polluting global installs."
*/

/*
Q2. Explain `package.json` vs `package-lock.json`, and `dependencies` vs `devDependencies`.
- Difficulty: Easy
- What interviewer expects: Version ranges & scripts vs exact lock tree; runtime vs dev-only packages.
- Short Interview Answer: "`package.json` defines project metadata, scripts, and SemVer ranges (like `^1.2.0`), while `package-lock.json` locks the exact installed versions of every package and sub-dependency for reproducible builds. `dependencies` are needed in production runtime, whereas `devDependencies` (like `eslint` or `jest`) are only needed during development and testing."
*/

/*
Q3. Compare CommonJS vs ES Modules (`require` vs `import`).
- Difficulty: Medium
- What interviewer expects: Syntax, sync dynamic vs static async, `"type": "module"`, `__dirname`.
- Common Mistake: Forgetting `.js` extension is required for relative imports in Node ES Modules.
- Short Interview Answer: "CommonJS uses `require()` and `module.exports`—it loads modules synchronously and dynamically at runtime and provides `__dirname`. ES Modules use `import` and `export`—they are statically analyzed before execution, enable tree-shaking and top-level `await`, run in strict mode automatically, and are enabled via `'type': 'module'` or `.mjs`."
*/

/*
Q4. What is the difference between `exports` and `module.exports`?
- Difficulty: Medium
- What interviewer expects: Reference trap (`exports = fn` leaves `module.exports` as `{}`).
- Short Interview Answer: "`exports` starts as a shorthand reference pointing to `module.exports`, and `require()` always returns `module.exports`. Adding `exports.add = add` works because it mutates the shared object, but reassigning `exports = fn` breaks the reference and exports `{}`—so always assign single exports to `module.exports`."
*/

/*
Q5. How does Module Caching work in Node.js?
- Difficulty: Medium
- What interviewer expects: `require.cache`, executes once, singleton pitfall.
- Short Interview Answer: "Node caches modules in `require.cache` after the first `require()`. Any subsequent `require()` for the same resolved file returns the cached `module.exports` without re-running the file—so export a factory function or class if callers need separate fresh instances."
*/
console.log("Q5 cache keys count:", Object.keys(require.cache).length);
