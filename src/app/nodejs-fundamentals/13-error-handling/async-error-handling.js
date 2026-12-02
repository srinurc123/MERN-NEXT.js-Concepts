// ============================================================
// 1. CONCEPT NAME: Handling Asynchronous Errors (Callbacks, Promises, async/await)
// ============================================================

/*
2. WHAT IS IT?
Synchronous `try/catch` CANNOT catch errors thrown later inside callbacks or
unawaited Promises! Each async style has its own proper error-handling rule:
1. **Callbacks**: Check `if (err) return cb(err);` (error-first).
2. **Promises**: Attach `.catch(err => ...)` at the end of the chain.
3. **async/await**: Wrap `await` calls inside `try { ... } catch (err) { ... }`.

3. WHY DO WE NEED IT?
Uncaught async errors crash the Node.js process or leave HTTP requests hanging forever!

4. WHAT PROBLEM DOES IT SOLVE?
Guarantees every async failure is caught cleanly without crashing your server.

5. SIMPLE REAL-LIFE ANALOGY
You can't catch a ball that hasn't been thrown yet—sync `try/catch` closes its
mitt right away, missing a ball thrown 2 seconds later by `setTimeout`!

6. BASIC SYNTAX
// Wrong: try { fs.readFile(p, cb); } catch (e) {}  <- misses async errors!
// Right: try { await fsp.readFile(p); } catch (e) {}
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const path = require("node:path");

const missingFile = path.join(__dirname, "missing-file-xyz.txt");

// 1. Callback error handling
fs.readFile(missingFile, "utf8", (err, data) => {
  if (err) {
    console.log("1. Callback caught:", err.code);
    return;
  }
  console.log(data);
});

// 2. Promise `.catch()` handling
fsp.readFile(missingFile, "utf8")
  .then((data) => console.log(data))
  .catch((err) => console.log("2. Promise .catch() caught:", err.code));

// 3. async/await `try/catch` handling
async function loadSafely() {
  try {
    return await fsp.readFile(missingFile, "utf8");
  } catch (err) {
    console.log("3. async/await try/catch caught:", err.code);
    return null;
  }
}
loadSafely();

/*
8. LINE-BY-LINE EXPLANATION
- All 3 styles attempt to read a nonexistent file (`ENOENT`).
- Callback handles `err` inside its callback; Promise catches via `.catch()`;
  `async/await` catches the awaited rejection inside `try/catch`.

9. EXPECTED OUTPUT
1. Callback caught: ENOENT
2. Promise .catch() caught: ENOENT
3. async/await try/catch caught: ENOENT

10. HOW NODE.JS EXECUTES THIS
When Libuv fails to open `missingFile`, it passes the `ENOENT` Error into the
callback or rejects the Promise—running on a later Event Loop tick.

11. COMMON MISTAKES
- Mistake 1: `try { setTimeout(() => { throw new Error("x"); }, 10); } catch {}`
  -> DOES NOT CATCH! Put `try/catch` INSIDE the callback (or wrap in a Promise).
- Mistake 2: Inside `try/catch`, writing `return asyncFn()` instead of `return await asyncFn()`!

12. WHEN TO USE IT IN REAL PROJECTS
Always handle errors in callbacks, Promise chains, and `async/await` routes!

13. IMPORTANT INTERVIEW POINTS
1. Why doesn't `try { fs.readFile("bad", cb); } catch (e) {}` catch `ENOENT`?
   Because `fs.readFile` starts the work and returns immediately; `try/catch` exits
   before the error happens later in the Event Loop!
2. Why use `return await` inside `try/catch`? So rejections settle inside `try` and enter `catch`.

14. QUICK REVISION NOTES
- Sync `try/catch` catches sync throws AND `await`ed rejections—NOT callbacks or `setTimeout`.
- Always check `if (err) return` in callbacks and `.catch()` on Promise chains.
- Always use `return await` inside `try/catch`.

15. PRACTICE EXERCISES
1. Write a `readJsonOrDefault(path, fallback)` function using `async/await` + `try/catch`.
2. Explain what happens if you omit `.catch()` on a rejecting Promise chain in Node 22.
*/
