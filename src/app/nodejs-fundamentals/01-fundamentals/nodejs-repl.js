// ============================================================
// 1. CONCEPT NAME: Node.js REPL (Read-Eval-Print Loop)
// ============================================================

/*
2. WHAT IS IT?
REPL stands for **Read - Eval - Print - Loop**. It is an interactive Node.js
terminal shell (started by typing `node` with NO filename) where you can type
JavaScript expressions and immediately see the results—just like the browser's
DevTools Console!

3. WHY DO WE NEED IT?
Great for quickly testing a built-in module (`path.join`, `crypto.randomUUID()`),
regex, date formatting, or JS expression without creating a temporary file.

4. WHAT PROBLEM DOES IT SOLVE?
Saves time when experimenting or verifying small snippets before writing them
into your codebase.

5. SIMPLE REAL-LIFE ANALOGY
A scratchpad or calculator on your desk: type `2 + 2`, hit Enter, see `4`
immediately, without creating a formal Word document.

6. BASIC SYNTAX
// In terminal:
// $ node               -> enters REPL (`>`)
// > 10 + 20            -> prints `30`
// > _ * 2              -> `_` holds the last evaluated result (`60`)!
// > .help              -> lists special REPL commands
// > .save session.js   -> saves your REPL commands to a file
// > .exit              -> (or Ctrl+C twice / Ctrl+D) exits REPL
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const crypto = require("crypto");

// Example 1 (Simple): Simulating Quick REPL-Style One-Liner Checks
console.log("Quick UUID test:", crypto.randomUUID());
console.log("Quick JSON check:", JSON.stringify({ ok: true, time: Date.now() }));

// Example 2 (Real Node.js Usage): You Can Even Start a Custom REPL Programmatically
const repl = require("repl");
console.log("`node:repl` module available? ->", typeof repl.start === "function");
// In a custom CLI tool, `const r = repl.start("mycli> "); r.context.version = "1.0";`
// exposes custom helpers directly inside an interactive shell!

/*
8. LINE-BY-LINE EXPLANATION
- Running `node` alone starts `node:repl` interactively in your terminal.
- Inside REPL, `_` remembers the last result, and pressing Tab autocompletes
  built-in modules and object methods!

9. EXPECTED OUTPUT
Quick UUID test: <random-uuid>
Quick JSON check: {"ok":true,"time":...}
`node:repl` module available? -> true

10. HOW NODE.JS EXECUTES THIS
REPL runs a 4-step loop: **Read** your typed line -> **Eval**uate it in V8 ->
**Print** the return value -> **Loop** back waiting for your next line.

11. COMMON MISTAKES
- Mistake: Trying to run terminal commands like `npm install` or `ls` INSIDE the
  `>` Node REPL prompt! (Exit REPL first with `.exit` or `Ctrl+D`.)

12. WHEN TO USE IT IN REAL PROJECTS
Quickly testing `URL`, `Buffer`, `crypto`, `Date`, or regex patterns in 5 seconds.

13. IMPORTANT INTERVIEW POINTS
1. What does REPL stand for? **Read-Eval-Print Loop**.
2. What does `_` represent inside the Node.js REPL? The result of the **last
   evaluated expression**.

14. QUICK REVISION NOTES
- Start REPL by typing `node` with no filename.
- `_` holds the last result; Tab autocompletes; `.help` shows dot-commands.
- Exit with `.exit` or `Ctrl+C` twice.

15. PRACTICE EXERCISES
1. Open `node` in your terminal, type `Math.max(4, 9, 2)`, then type `_ * 10`.
2. Type `.help` and `.exit` to practice navigating the REPL.
*/
