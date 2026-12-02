// ============================================================
// 1. CONCEPT NAME: Building a Simple Command-Line (CLI) Notes App
// ============================================================

/*
2. WHAT IS IT?
A runnable CLI application built with ZERO external packages—combining
`process.argv`, `fs/promises`, `path`, and `try/catch` to support `add`, `list`,
and `remove` commands!

3. WHY DO WE NEED IT?
Shows how CLI tools (like `npm` or `eslint` helpers) read commands from `process.argv`
and persist data on disk.

4. WHAT PROBLEM DOES IT SOLVE?
Automates developer tasks cleanly from the terminal.

5. SIMPLE REAL-LIFE ANALOGY
A terminal notepad: type `node cli.js add "Buy milk"`, `node cli.js list`, or
`node cli.js remove 1`.

6. BASIC SYNTAX
// node simple-cli-notes-app.js add "Study Event Loop"
// node simple-cli-notes-app.js list
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fsp = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

async function loadNotes(filePath) {
  try {
    return JSON.parse(await fsp.readFile(filePath, "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
}

async function runNotesCommand(filePath, [command, ...args]) {
  const notes = await loadNotes(filePath);

  if (command === "add") {
    const text = args.join(" ").trim();
    if (!text) return "Error: Please provide note text.";
    const note = { id: notes.length + 1, text };
    notes.push(note);
    await fsp.writeFile(filePath, JSON.stringify(notes, null, 2), "utf8");
    return `Added note #${note.id}: "${note.text}"`;
  }

  if (command === "list") {
    return notes.length ? notes : "No notes found.";
  }

  if (command === "remove") {
    const id = Number(args[0]);
    const filtered = notes.filter((n) => n.id !== id);
    await fsp.writeFile(filePath, JSON.stringify(filtered, null, 2), "utf8");
    return `Removed note #${id}. Remaining: ${filtered.length}`;
  }

  return "Usage: add <text> | list | remove <id>";
}

async function main() {
  const cliArgs = process.argv.slice(2);

  if (cliArgs.length > 0) {
    // Persistent store when invoked via CLI arguments (`node simple-cli-notes-app.js add "Study"`)
    const persistentPath = path.join(os.tmpdir(), "node-fundamentals-cli-notes.json");
    console.log(await runNotesCommand(persistentPath, cliArgs));
  } else {
    // Isolated self-demo when run with no CLI args (cleans up temp file!)
    const demoPath = path.join(os.tmpdir(), `cli-notes-demo-${process.pid}.json`);
    console.log(await runNotesCommand(demoPath, ["add", "Learn Node streams"]));
    console.log(await runNotesCommand(demoPath, ["add", "Practice Event Loop"]));
    console.log("Notes list:", await runNotesCommand(demoPath, ["list"]));
    console.log(await runNotesCommand(demoPath, ["remove", "1"]));
    await fsp.rm(demoPath, { force: true });
  }
}

main();

/*
8. LINE-BY-LINE EXPLANATION
- `process.argv.slice(2)` extracts `[command, ...args]` cleanly.
- `runNotesCommand` loads existing JSON array (default `[]` on `ENOENT`), performs
  `add` / `list` / `remove`, and writes back cleanly.

9. EXPECTED OUTPUT
Added note #1: "Learn Node streams"
Added note #2: "Practice Event Loop"
Notes list: [ { id: 1, text: 'Learn Node streams' }, { id: 2, text: 'Practice Event Loop' } ]
Removed note #1. Remaining: 1

10. HOW NODE.JS EXECUTES THIS
Node parses `process.argv` at startup and executes async `fs/promises` file reads/writes.

11. COMMON MISTAKES
- Mistake: Not checking `if (!text)` before saving an empty note, or crashing if
  the JSON file doesn't exist yet on the very first `list`.

12. WHEN TO USE IT IN REAL PROJECTS
Project automation scripts, code generators, file migration tools.

13. IMPORTANT INTERVIEW POINTS
1. How do you read command-line arguments in Node.js? `process.argv.slice(2)` (or `util.parseArgs` in Node 18.3+!).
2. How do you return a failure code from a CLI script? `process.exitCode = 1`.

14. QUICK REVISION NOTES
- `process.argv.slice(2)` captures user commands and flags.
- Handle missing storage file (`ENOENT`) gracefully with `[]`.
- Keep CLI logic inside a testable function separate from `process.argv`.

15. PRACTICE EXERCISES
1. Add a `"clear"` command that resets the notes file to `[]`.
2. Add a `"search <keyword>"` command filtering notes case-insensitively.
*/
