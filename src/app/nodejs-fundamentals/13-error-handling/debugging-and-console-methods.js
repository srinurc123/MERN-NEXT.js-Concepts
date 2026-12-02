// ============================================================
// 1. CONCEPT NAME: Basic Debugging Techniques & Console Methods
// ============================================================

/*
2. WHAT IS IT?
Practical ways to inspect values, measure timings, and trace bugs in Node.js:
- `console.log()` / `console.error()` / `console.warn()`
- `console.table(arrayOrObj)`: Prints clean readable tables in terminal.
- `console.time("label")` & `console.timeEnd("label")`: Measures elapsed milliseconds.
- `console.dir(obj, { depth: null })`: Expands deeply nested objects.
- `node --inspect app.js`: Connects Chrome DevTools / VS Code breakpoints!

3. WHY DO WE NEED IT?
Good debugging saves hours compared to guessing blindly!

4. WHAT PROBLEM DOES IT SOLVE?
Reveals hidden `[Object]` nesting, measures slow code, and separates error logs (`stderr`) from normal logs (`stdout`).

5. SIMPLE REAL-LIFE ANALOGY
A car mechanic's toolkit: stopwatch (`console.time`), checklist table (`console.table`),
and diagnostic scanner (`node --inspect` breakpoints).

6. BASIC SYNTAX
console.time("load");
// ...work...
console.timeEnd("load");
console.table([{ id: 1, status: "ok" }]);
console.dir(nestedObj, { depth: null });
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1 (Simple): Timing Code + Printing Deep Objects & Tables
console.time("sumLoop");
let total = 0;
for (let i = 0; i < 100000; i++) total += i;
console.timeEnd("sumLoop");

const users = [
  { id: 1, name: "Asha", role: "admin" },
  { id: 2, name: "Rohan", role: "editor" },
];
console.table(users);

// Example 2 (Real Node.js Usage): `console.dir` Depth + `console.error` + Stack Traces
const deepPayload = { req: { user: { profile: { permissions: ["read", "write"] } } } };
console.log("Normal log truncates:", deepPayload);
console.dir(deepPayload, { depth: null }); // Shows full nested array!

// `console.error` writes to `stderr` (can be redirected separately from `stdout` logs!)
console.error("[ERROR] Sample diagnostic message on stderr");

/*
8. LINE-BY-LINE EXPLANATION
- `console.time("sumLoop")` / `console.timeEnd("sumLoop")` prints exact ms taken.
- `console.table(users)` formats array of objects as columns.
- `console.dir(..., { depth: null })` expands objects past Node's default depth-2 limit.

9. EXPECTED OUTPUT
sumLoop: <x.xxx>ms
┌─────────┬───────┬─────────┬──────────┐ ...
Normal log truncates: { req: { user: { profile: [Object] } } }
{ req: { user: { profile: { permissions: [ 'read', 'write' ] } } } }
[ERROR] Sample diagnostic message on stderr

10. HOW NODE.JS EXECUTES THIS
`console.log` writes to `process.stdout`; `console.error`/`warn` write to `process.stderr`.

11. COMMON MISTAKES
- Mistake 1: Removing `console.log` debugging and forgetting `debugger;` statements or
  leaving sensitive `req.headers.authorization` logs in production!
- Mistake 2: Seeing `[Object]` in `console.log` and thinking the data is missing—it's
  just truncated at depth 2! Use `console.dir(obj, { depth: null })`.

12. WHEN TO USE IT IN REAL PROJECTS
- Quick checks: `console.table`, `console.dir(..., { depth: null })`, `console.time`.
- Tough bugs: Run `node --inspect-brk app.js` and open `chrome://inspect` (or VS Code JavaScript Debug Terminal) to step line-by-line!

13. IMPORTANT INTERVIEW POINTS
1. `console.log` vs `console.error`: Writes to `stdout` vs `stderr` (essential in
   Docker/Linux log collectors that separate errors from info logs).
2. How do you debug a Node.js app with breakpoints? `node --inspect app.js` or VS Code debugger.

14. QUICK REVISION NOTES
- `console.table` for arrays; `console.dir(obj, { depth: null })` for deep objects.
- `console.time` / `timeEnd` for quick benchmarks.
- `node --inspect` attaches Chrome/VS Code breakpoints cleanly.

15. PRACTICE EXERCISES
1. Use `console.time` to time `JSON.stringify` on a 1,000-item array.
2. Practice running `node --inspect-brk` or setting a breakpoint in VS Code.
*/
