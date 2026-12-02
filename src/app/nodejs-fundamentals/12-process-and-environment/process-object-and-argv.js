// ============================================================
// 1. CONCEPT NAME: `process` Object (`argv`, `cwd`, `pid`, `platform`, `exit`)
// ============================================================

/*
2. WHAT IS IT?
`process` gives your script direct access to CLI inputs and OS process controls:
- `process.argv`: Array of command-line arguments (`[nodeExecPath, scriptPath, ...userArgs]`).
- `process.cwd()`: Directory where `node` was launched from.
- `process.pid`: Numeric OS Process ID.
- `process.platform`: OS string (`"win32"`, `"linux"`, `"darwin"`).
- `process.exit(code)`: Immediately stops Node (`0` = success, `1` = error).

3. WHY DO WE NEED IT?
Essential for building CLI scripts, checking arguments (`--port=4000`, `add`),
and returning proper success/failure exit codes to CI/CD pipelines.

4. WHAT PROBLEM DOES IT SOLVE?
Lets Node scripts accept user commands from the terminal and signal pass/fail to the OS.

5. SIMPLE REAL-LIFE ANALOGY
Launching an app from command prompt with sticky notes attached (`process.argv.slice(2)`),
checking which folder you stood in (`cwd()`), and returning a thumbs-up (`0`) or
thumbs-down (`1`) when exiting.

6. BASIC SYNTAX
const userArgs = process.argv.slice(2); // Skip [nodePath, scriptPath]
console.log("Args:", userArgs);
// process.exit(1); // Stops immediately with failure status!
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const path = require("node:path");

// Example 1 (Simple): Inspecting `process.argv`, `cwd()`, `pid`, `platform`
console.log("Node binary :", path.basename(process.execPath));
console.log("Script file :", path.basename(process.argv[1]));
console.log("User CLI args:", process.argv.slice(2));
console.log("PID:", process.pid, "| Platform:", process.platform);
console.log("CWD:", process.cwd());

// Example 2 (Real Node.js Usage): Parsing `--key=value` Flags from `process.argv`
function parseCliFlags(argvArray) {
  const flags = {};
  for (const arg of argvArray) {
    if (arg.startsWith("--")) {
      const [key, val = "true"] = arg.slice(2).split("=");
      flags[key] = val;
    }
  }
  return flags;
}

// Simulate running: `node app.js --port=4000 --verbose`
const simulatedArgv = ["node", "app.js", "--port=4000", "--verbose"];
console.log("Parsed CLI flags:", parseCliFlags(simulatedArgv.slice(2)));

/*
8. LINE-BY-LINE EXPLANATION
- `process.argv[0]` is Node's binary path; `process.argv[1]` is the script path;
  index `2+` are the arguments typed by the user!
- `parseCliFlags` strips `--` and splits on `=` cleanly.

9. EXPECTED OUTPUT
Node binary : node.exe
Script file : process-object-and-argv.js
User CLI args: []
PID: <number> | Platform: win32
CWD: <current folder>
Parsed CLI flags: { port: '4000', verbose: 'true' }

10. HOW NODE.JS EXECUTES THIS
The OS passes CLI arguments to Node's C++ startup code, which populates `process.argv`.

11. COMMON MISTAKES
- Mistake 1: Reading `process.argv[0]` expecting your first CLI argument—use `process.argv.slice(2)`!
- Mistake 2: Calling `process.exit(0)` immediately while async `fs.writeFile` or HTTP
  logs are still flushing! Prefer letting the Event Loop exit naturally or setting `process.exitCode = 1`.

12. WHEN TO USE IT IN REAL PROJECTS
CLI tools, database seed scripts, build scripts (`--env=prod`), fatal startup errors.

13. IMPORTANT INTERVIEW POINTS
1. `process.env` vs `process.argv`: `process.env` holds key-value environment variables
   from the OS/`.env`; `process.argv` is an array of CLI arguments passed to `node`.
2. Why is setting `process.exitCode = 1` often safer than `process.exit(1)`?
   `process.exit()` kills Node immediately (cutting off pending logs/writes), whereas
   `process.exitCode = 1` lets pending cleanup finish first!

14. QUICK REVISION NOTES
- Always slice user CLI args with `process.argv.slice(2)`.
- `process.cwd()` = launch directory; `__dirname` = file directory.
- Exit code `0` = success; non-zero (`1`) = failure.

15. PRACTICE EXERCISES
1. Run `node process-object-and-argv.js hello world` and observe `process.argv.slice(2)`.
2. Write a script that reads two numbers from `process.argv.slice(2)` and prints their sum.
*/
