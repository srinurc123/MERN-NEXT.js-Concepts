// ============================================================
// 1. CONCEPT NAME: Writing and Appending Files (`writeFile` vs `appendFile`)
// ============================================================

/*
2. WHAT IS IT?
- `writeFile(path, data)`: Creates a new file OR **OVERWRITES** the entire file if
  it already exists!
- `appendFile(path, data)`: Creates the file if missing, or **ADDS** new data to
  the END without erasing existing contents.

3. WHY DO WE NEED IT?
- `writeFile`: Saving updated JSON state, exporting reports, creating config files.
- `appendFile`: Writing log lines (`app.log`), audit trails, CSV rows.

4. WHAT PROBLEM DOES IT SOLVE?
Separates full-file replacement (`writeFile`) from incremental logging (`appendFile`).

5. SIMPLE REAL-LIFE ANALOGY
- `writeFile`: Erasing the whiteboard completely and writing new content.
- `appendFile`: Writing a new line at the bottom of a notebook page.

6. BASIC SYNTAX
await fsp.writeFile(filePath, "Fresh content\n", "utf8");
await fsp.appendFile(logPath, "New log line\n", "utf8");
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fsp = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

async function runWriteAndAppendDemo() {
  const filePath = path.join(os.tmpdir(), `write-append-${Date.now()}.log`);

  // 1. writeFile creates (or overwrites!) the file
  await fsp.writeFile(filePath, "Line 1: Server started\n", "utf8");

  // 2. appendFile adds to the end safely
  await fsp.appendFile(filePath, "Line 2: User logged in\n", "utf8");
  await fsp.appendFile(filePath, "Line 3: Request completed\n", "utf8");

  console.log("After write + 2 appends:\n" + (await fsp.readFile(filePath, "utf8")).trim());

  // 3. Calling writeFile again REPLACES everything!
  await fsp.writeFile(filePath, "Reset: Clean log\n", "utf8");
  console.log("After second writeFile:", (await fsp.readFile(filePath, "utf8")).trim());

  await fsp.rm(filePath, { force: true });
}

runWriteAndAppendDemo();

/*
8. LINE-BY-LINE EXPLANATION
- First `writeFile` writes `"Line 1..."`.
- Two `appendFile` calls add `"Line 2..."` and `"Line 3..."` (notice `\n` for new lines!).
- Second `writeFile` wipes previous lines and leaves only `"Reset: Clean log"`.

9. EXPECTED OUTPUT
After write + 2 appends:
Line 1: Server started
Line 2: User logged in
Line 3: Request completed
After second writeFile: Reset: Clean log

10. HOW NODE.JS EXECUTES THIS
`writeFile` opens the file with write/truncate flags (`"w"`), whereas `appendFile`
opens with append flag (`"a"`).

11. COMMON MISTAKES
- Mistake 1: Calling `writeFile` inside a logger expecting it to add lines (wipes past logs!).
- Mistake 2: Writing to a folder that doesn't exist yet (`logs/app.log` when `logs/`
  isn't created -> `ENOENT`!). Fix: call `await fsp.mkdir(path.dirname(filePath), { recursive: true })` first!

12. WHEN TO USE IT IN REAL PROJECTS
- `writeFile`: Atomic/full JSON or config saves.
- `appendFile`: Simple log files (or `createWriteStream({ flags: "a" })` for high-volume logs).

13. IMPORTANT INTERVIEW POINTS
1. What does `writeFile` do if the file already exists? Overwrites its contents completely!
2. What error do you get if the parent directory of `filePath` doesn't exist? `ENOENT`.

14. QUICK REVISION NOTES
- `writeFile` creates or overwrites; `appendFile` creates or adds to the end.
- Always include `\n` when appending text log lines.
- Ensure parent directory exists with `mkdir(..., { recursive: true })`.

15. PRACTICE EXERCISES
1. Write a `logEvent(msg)` helper that appends `[ISO_TIMESTAMP] msg\n` to a temp log file.
2. Add `mkdir(path.dirname(file), { recursive: true })` before writing into a nested path.
*/
