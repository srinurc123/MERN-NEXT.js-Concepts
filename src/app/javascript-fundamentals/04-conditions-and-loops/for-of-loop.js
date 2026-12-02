// ============================================================
// A. CONCEPT NAME: The for...of Loop
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
`for...of` (ES6) loops directly over the **VALUES** of any iterable object —
no manual `i` counter needed.

Built-in iterables: `Array`, `String` (emoji-safe!), `Set`, `Map`, `NodeList`,
`arguments`, Generators.
Note: Plain objects `{ a: 1 }` are NOT iterable (`Symbol.iterator` is missing).
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Cleaner than `for (let i = 0; ...)` — zero off-by-one bugs.
- Supports `break`, `continue`, and `return` (unlike `.forEach()`).
- Works sequentially with `async / await` (`for (const id of ids) await fetch(id)`),
  whereas `.forEach` ignores `await`.
- Works uniformly across Arrays, Strings, Sets, and Maps.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
Eating chocolates from a box:
- Classic `for`: "Open slot #0, take chocolate #0, add 1..."
- `for...of`: "For each chocolate in the box, eat it." You get values directly.
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
for (const value of iterable) { ... }

// With index + value:
for (const [index, value] of array.entries()) { ... }

// Plain object (convert to iterable first):
for (const [key, value] of Object.entries(obj)) { ... }
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Array, String (emoji-safe), Set, and Map
console.log("--- Example 1 ---");

for (const tech of ["JS", "React"]) {
  console.log("Array value:", tech);
}

// `for...of` handles multi-byte emojis as 1 character (unlike `str[i]`!)
console.log("String chars:", [..."A🚀"]); // uses same iterator protocol -> ["A", "🚀"]

for (const tag of new Set(["api", "api", "ui"])) {
  console.log("Set value:", tag);
}

const roles = new Map([["admin", "all"], ["guest", "read"]]);
for (const [role, perm] of roles) {
  console.log(`Map: ${role} -> ${perm}`);
}

// Example 2 (Practical): Early exit with `.entries()` + Plain object via `Object.entries()`
function findFirstOutOfStock(cart) {
  for (const [index, item] of cart.entries()) {
    if (item.stock === 0) return `#${index} (${item.name}) is out of stock`;
  }
  return "All in stock";
}

console.log("\n--- Example 2 ---");
console.log(findFirstOutOfStock([{ name: "Mouse", stock: 5 }, { name: "Desk", stock: 0 }]));

const env = { PORT: 3000, MODE: "prod" };
for (const [k, v] of Object.entries(env)) {
  console.log(`${k}=${v}`);
}

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (findFirstOutOfStock in Example 2)
// ============================================================
1. `cart.entries()` yields `[0, { name: "Mouse", stock: 5 }]` -> `stock === 0` is false.
2. Next yields `[1, { name: "Desk", stock: 0 }]` -> `stock === 0` is true.
3. `return` exits the `for...of` loop and function immediately.

Expected Output:
--- Example 1 ---
Array value: JS
Array value: React
String chars: [ 'A', '🚀' ]
Set value: api
Set value: ui
Map: admin -> all
Map: guest -> read

--- Example 2 ---
#1 (Desk) is out of stock
PORT=3000
MODE=prod
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Using `for...of` directly on a plain `{}` object
try {
  for (const v of { a: 1 }) console.log(v);
} catch (err) {
  console.log("Mistake 1 (plain object):", err.message); // { a: 1 } is not iterable
}

// 2. Reassigning the loop variable expecting the array to change
const prices = [10, 20];
for (let p of prices) {
  p = p * 2; // only changes local `p`, NOT `prices`!
}
console.log("Mistake 2 (prices unchanged):", prices); // [10, 20]

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Default loop for reading Arrays, Strings, Sets, and Maps.
- Whenever you need `break`, `continue`, `return`, or sequential `await`.
- Use `.map()` / `.filter()` instead when returning a new transformed array.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. `for...of` vs `.forEach()`: `for...of` supports `break`, `continue`, `return`, and `await`; `.forEach()` does NOT.
2. Why `const` works in `for (const x of arr)`: each iteration creates a new block scope with a fresh `x`.
3. Why `for...of` fails on `{}`: plain objects don't implement `[Symbol.iterator]` (use `Object.entries(obj)`).
4. `for await...of`: async variant used in Node.js to consume streams or arrays of promises sequentially.
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- `for...of` iterates **values** of iterables (`Array`, `String`, `Set`, `Map`).
- Use `arr.entries()` for `[index, value]`.
- Plain objects need `Object.keys()` / `Object.values()` / `Object.entries()`.
- Supports `break`, `continue`, `return`, and `async/await`.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Count how many vowels (`a,e,i,o,u`) are in `"javascript"` using `for...of`.
    Hint: Use `new Set(["a", "e", "i", "o", "u"]).has(ch)`. Expected: `3`.

Q2. Given `new Map([["A", 10], ["B", 25], ["C", 15]])`, use `for...of` to find the key with the highest value.
    Hint: Destructure `[key, val]` and track `maxKey` / `maxVal`. Expected: `"B"`.
*/
