// ============================================================
// A. CONCEPT NAME: ES Modules (import/export) & JSON
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
1. **ES Modules (ESM)**: Standard JS module system for splitting code across files:
   - Named exports (`export const PI = 3.14; export function add() {}`) -> imported with `{}`.
   - Default export (`export default function Page() {}`) -> 1 per file, imported without `{}`.
2. **JSON (JavaScript Object Notation)**: Text format (`'{"id":1}'`) for sending data
   over APIs/localStorage:
   - `JSON.stringify(val)`: JS value -> JSON string.
   - `JSON.parse(str)`: JSON string -> JS value.
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- ESM enables clean code splitting, tree-shaking (removing unused exports in Next.js/Vite
  bundles), and isolated file scope.
- JSON is the universal format for REST APIs, `localStorage`, and `package.json`.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
- **ES Modules**: Shipping labeled parts (`export { wheel, engine }`) vs one main
  product (`export default Car`) between factories.
- **JSON**: Vacuum-packing an object into a flat text string (`JSON.stringify`) to
  ship across the internet, then unpacking it back into a live object (`JSON.parse`).
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
// --- Exporting (math.js) ---
// export const add = (a, b) => a + b;      // named export
// export default class Calculator {}       // default export (max 1 per file)

// --- Importing (app.js) ---
// import Calculator, { add as sum } from "./math.js";
// import * as MathUtils from "./math.js";  // namespace import

// --- JSON ---
const jsonStr = JSON.stringify(obj, null, 2); // pretty-print with 2 spaces
const parsed  = JSON.parse(jsonStr);
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): JSON.stringify & JSON.parse + Replacer/Pretty-printing
console.log("--- Example 1: JSON ---");
const payload = {
  id: 101,
  name: "Asha",
  password: "secret",
  temp: undefined,    // DROPPED by JSON.stringify!
  fn: () => "hi",     // DROPPED by JSON.stringify!
  createdAt: new Date("2026-01-01T00:00:00Z"), // becomes ISO string!
};

// Replacer array or function lets you exclude sensitive fields like `password`
const safeJson = JSON.stringify(
  payload,
  (key, value) => (key === "password" ? undefined : value),
  2
);
console.log("Serialized JSON:\n" + safeJson);
console.log("Parsed back:", JSON.parse(safeJson));

// Example 2 (Practical): Handling circular references & dynamic `import()` note
console.log("\n--- Example 2: Circular Reference Trap ---");
const node = { name: "Root" };
node.self = node; // circular reference!

try {
  JSON.stringify(node);
} catch (err) {
  console.log("Circular JSON error:", err.name, "-", err.message);
}

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Example 1)
// ============================================================
1. `JSON.stringify` visits each key of `payload`.
2. Drops `temp: undefined` and `fn: () => "hi"` (JSON only supports string, number,
   boolean, null, array, plain object).
3. Converts `Date` via `.toISOString()` into a string.
4. Replacer returns `undefined` for `"password"` -> omits `"password"` too!
5. `JSON.parse(safeJson)` rebuilds a plain JS object (`createdAt` stays a string!).

Expected Output:
--- Example 1: JSON ---
Serialized JSON:
{
  "id": 101,
  "name": "Asha",
  "createdAt": "2026-01-01T00:00:00.000Z"
}
Parsed back: { id: 101, name: 'Asha', createdAt: '2026-01-01T00:00:00.000Z' }

--- Example 2: Circular Reference Trap ---
Circular JSON error: TypeError - Converting circular structure to JSON
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. JSON syntax rules: keys MUST use double quotes, NO trailing commas, NO comments!
try {
  JSON.parse("{ name: 'Asha', }"); // single quotes & trailing comma -> SyntaxError!
} catch (err) {
  console.log("Mistake 1 (invalid JSON string):", err.name);
}

// 2. Using `JSON.parse(JSON.stringify(obj))` to deep clone -> loses `Date`, `Map`, `Set`,
//    `undefined`, functions, and `NaN` (`NaN` becomes `null`!). Use `structuredClone(obj)`!

// 3. Importing a named export WITHOUT `{}` -> imports the `default` export instead!

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- ESM: Prefer named exports for utilities (better refactoring & autocomplete); use default
  exports when frameworks require them (Next.js `page.tsx`).
- JSON: API serialization and `localStorage` persistence (always wrap `JSON.parse` in `try/catch`).
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. CommonJS (`require` / `module.exports`) vs ES Modules (`import` / `export`):
   - CJS loads **synchronously** at runtime (copies values); ESM is **static** (analyzed
     before execution, enabling **tree-shaking**) and supports live bindings + top-level `await`.
2. Dynamic `import("./heavyChart.js")` returns a `Promise` for code-splitting / lazy loading.
3. Values dropped or altered by `JSON.stringify`: `undefined`, functions, `Symbol`s (dropped);
   `NaN`/`Infinity` -> `null`; `Date` -> ISO string.
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- Named export: `export const x` -> `import { x }`; Default export: `export default X` -> `import X`.
- ESM is static (tree-shakeable); CommonJS `require` is dynamic.
- `JSON.stringify` drops `undefined`, functions, and `Symbol`s, and crashes on circular refs.
- Always wrap `JSON.parse(...)` in `try / catch`.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. What does `JSON.stringify({ a: undefined, b: NaN, c: 1 })` return?
    Hint: `undefined` properties are omitted; `NaN` becomes `null`. Answer: `'{"b":null,"c":1}'`.

Q2. What is the difference between `export const foo = 1` and `export default foo` when importing?
    Hint: Named requires `{ foo }` (exact name unless aliased with `as`); default can be imported with any name without `{}`.
*/
