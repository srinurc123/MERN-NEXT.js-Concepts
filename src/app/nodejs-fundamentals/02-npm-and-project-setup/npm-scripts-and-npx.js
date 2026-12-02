// ============================================================
// 1. CONCEPT NAME: npm Scripts and `npx` Basics
// ============================================================

/*
2. WHAT IS IT?
- **npm scripts**: Shortcut commands defined in `package.json` under `"scripts"`
  (like `"start"`, `"dev"`, `"test"`, `"lint"`) so teammates run `npm run dev`
  instead of memorizing long CLI flags.
- **`npx`** (Node Package Execute): Runs a package binary ONCE without installing
  it globally on your machine (or runs binaries inside local `node_modules/.bin`).

3. WHY DO WE NEED IT?
Global installs (`npm install -g`) cause version conflicts across projects. `npm
scripts` + `npx` keep project tools local and isolated!

4. WHAT PROBLEM DOES IT SOLVE?
Lets you run tools like `npx create-next-app@latest` or `npx eslint .` cleanly
without polluting your global system PATH.

5. SIMPLE REAL-LIFE ANALOGY
- `npm install`: Buying a drill and keeping it in your garage (`node_modules`).
- `npx`: Renting a specialized tool for a one-time job (`npx create-next-app`),
  using it, and returning it without cluttering your garage!

6. BASIC SYNTAX
// In package.json:
// "scripts": { "start": "node index.js", "dev": "node --watch index.js" }
//
// Run "start" or "test" directly:  npm start  |  npm test
// Run custom scripts with `run`:   npm run dev | npm run lint
// Run one-off CLI tool via npx:    npx eslint src/
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fs = require("fs");
const path = require("path");

// Example 1 & 2: Inspecting `scripts` & Local `.bin` Executables Used by `npm`/`npx`
const rootDir = path.resolve(__dirname, "../../../..");
const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, "package.json"), "utf8"));
console.log("Available npm scripts:", pkg.scripts);

const binDir = path.join(rootDir, "node_modules", ".bin");
if (fs.existsSync(binDir)) {
  console.log("Local CLI binaries in .bin:", fs.readdirSync(binDir).slice(0, 8));
}

/*
8. LINE-BY-LINE EXPLANATION
- Reads `"scripts"` from `package.json` (`dev`, `build`, `start`, `lint`).
- Checks `node_modules/.bin`—whenever you run `npm run lint` or `npx eslint`,
  npm/npx automatically puts `node_modules/.bin` on PATH so it runs the local version!

9. EXPECTED OUTPUT
Available npm scripts: { dev: 'next dev', build: 'next build', start: 'next start', lint: 'eslint' }
Local CLI binaries in .bin: [ 'eslint', 'next', ... ]

10. HOW NODE.JS EXECUTES THIS
`npm` spawns your OS shell to execute the command string in `"scripts"`, first
prepending `node_modules/.bin` to `PATH`.

11. COMMON MISTAKES
- Mistake: Writing `npm dev` instead of `npm run dev`!
  Only built-in lifecycle names (`start`, `test`, `stop`, `restart`) work without `run`;
  custom names (`dev`, `build`, `lint`) REQUIRE `npm run <name>`!

12. WHEN TO USE IT IN REAL PROJECTS
- Put project tasks (`start`, `dev`, `lint`, `test`) in `"scripts"`.
- Use `npx` for project generators (`npx create-next-app`) or one-off CLI tools.

13. IMPORTANT INTERVIEW POINTS
1. Difference between `npm` and `npx`?
   `npm` installs/manages packages and runs `package.json` scripts; `npx` executes
   CLI packages directly (checking local `node_modules/.bin` first, or downloading
   temporarily if not installed).
2. Why does `npm start` work without `run`, while `npm dev` fails?
   `start` and `test` are built-in npm shortcuts; custom script names require `npm run`.

14. QUICK REVISION NOTES
- `npm start` / `npm test` omit `run`; custom scripts need `npm run <script>`.
- `npx` executes package CLIs without permanent global installation.
- `npm` scripts automatically find binaries inside `node_modules/.bin`.

15. PRACTICE EXERCISES
1. Add a `"hello": "node -e \"console.log('Hi!')\""` script in a test folder and run `npm run hello`.
2. Run `npx --yes cowsay "Hello Node"` (or `npx eslint --version`) to see `npx` in action.
*/
