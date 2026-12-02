// ============================================================
// A. CONCEPT NAME: The for...of Loop
// ============================================================

// ============================================================
// B. WHAT IS IT?
// ============================================================
/*
Introduced in ES6 (ES2015), `for...of` loops directly over the VALUES of any
"iterable" object in JavaScript — without managing a manual index counter `i`.

Built-in iterables include:
- `Array` (gives each element)
- `String` (gives each character, handling emojis/surrogate pairs properly!)
- `Set` (gives each unique value)
- `Map` (gives each `[key, value]` pair)
- `NodeList` / `arguments` / Generators

Key Term:
- Iterable: Any object that implements the `[Symbol.iterator]` protocol, meaning
  JavaScript knows how to step through its values one by one.
  Note: Plain objects (`{ a: 1, b: 2 }`) are NOT iterable by default!
*/

// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
/*
Before ES6, developers had to write verbose `for (let i = 0; i < arr.length; i++)`
loops just to read values, or use `.forEach()` which has major limitations:
1. Cleaner, bug-free code: No `i`, no off-by-one `<=` bugs, no `arr[i]` clutter.
2. Works with `break`, `continue`, and `return`: Unlike `.forEach()`, you CAN
   exit early from a `for...of` loop.
3. Works with `async / await` sequentially: `await` inside `for...of` pauses
   each iteration cleanly (whereas `.forEach` ignores `await`!).
4. Works uniformly across Arrays, Strings, Sets, and Maps.
*/

// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
/*
Imagine eating chocolates out of a box:
- Classic `for` loop: "Open slot #0, take chocolate #0. Increment slot number.
  Open slot #1, take chocolate #1..."
- `for...of` loop: "For each chocolate in the box, eat it."
You don't care about the slot index number — you just want each item directly!
*/

// ============================================================
// E. SYNTAX
// ============================================================
/*
for (const value of iterable) {
  // `value` is the current item (use `const` if you don't reassign `value`)
}

// Need both index AND value in an array? Use `.entries()` + destructuring:
for (const [index, value] of array.entries()) {
  console.log(index, value);
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

console.log("=== F1. Simple Example: Arrays, Strings, Set, and Map ===");
{
  // 1. Array
  const frameworks = ["React", "Next.js", "Node.js"];
  for (const fw of frameworks) {
    console.log("Framework:", fw);
  }

  // 2. String (handles multi-byte characters/emojis accurately!)
  const word = "JS🚀";
  const chars = [];
  for (const ch of word) {
    chars.push(ch);
  }
  console.log("Characters in 'JS🚀':", chars); // ["J", "S", "🚀"] (note: string[2] alone would split emoji!)

  // 3. Set
  const uniqueTags = new Set(["frontend", "js", "frontend"]);
  for (const tag of uniqueTags) {
    console.log("Unique tag:", tag);
  }

  // 4. Map (destructuring `[key, value]`)
  const rolePermissions = new Map([
    ["admin", "all"],
    ["viewer", "read"],
  ]);
  for (const [role, perm] of rolePermissions) {
    console.log(`Map entry -> ${role}: ${perm}`);
  }
}

console.log("\n=== F2. Practical Developer Example: Validating & Processing Orders with Index ===");
function findFirstOutOfStock(cartItems) {
  // `.entries()` gives `[index, item]` cleanly without a manual `let i = 0`
  for (const [index, item] of cartItems.entries()) {
    if (item.stock <= 0) {
      return `Item at position ${index} ("${item.name}") is out of stock!`;
    }
  }
  return "All items are available!";
}

const cart = [
  { name: "USB-C Cable", stock: 12 },
  { name: "Mechanical Keyboard", stock: 0 },
  { name: "Monitor Stand", stock: 5 },
];
console.log(findFirstOutOfStock(cart));

console.log("\n=== F3. Iterating a Plain Object Safely via Object.entries() ===");
{
  const envConfig = { PORT: 3000, NODE_ENV: "production", REGION: "ap-south-1" };

  // Plain objects aren't iterable directly, so convert with Object.entries / keys / values
  for (const [key, val] of Object.entries(envConfig)) {
    console.log(`${key}=${val}`);
  }
}

// ============================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================
/*
Tracing `findFirstOutOfStock(cart)` in F2:
1. `cart.entries()` creates an Array Iterator that yields `[0, item0]`, `[1, item1]`, `[2, item2]`.
2. Iteration 1: Destructures `index = 0`, `item = { name: "USB-C Cable", stock: 12 }`.
   - `item.stock <= 0` is `false`. Continues to next item.
3. Iteration 2: Destructures `index = 1`, `item = { name: "Mechanical Keyboard", stock: 0 }`.
   - `item.stock <= 0` is `true`.
   - `return` immediately exits BOTH the `for...of` loop and the function!
4. Never visits index 2 ("Monitor Stand").

Expected Output for F2:
Item at position 1 ("Mechanical Keyboard") is out of stock!
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================

console.log("\n=== H. Common Mistakes ===");

// Mistake 1: Trying to use `for...of` directly on a plain object `{}`
{
  const user = { name: "Aarav", role: "Developer" };
  try {
    // Incorrect: Plain objects do not have [Symbol.iterator]
    for (const val of user) {
      console.log(val);
    }
  } catch (err) {
    console.log("Mistake 1 (Plain object in for...of):", err.message); // user is not iterable
  }

  // Correct: Use `Object.keys(user)`, `Object.values(user)`, or `Object.entries(user)`
  console.log("Mistake 1 (Fixed with Object.values):");
  for (const val of Object.values(user)) {
    console.log(" ", val);
  }
}

// Mistake 2: Reassigning the loop variable expecting it to mutate the array
{
  const prices = [100, 200];
  for (let price of prices) {
    price = price * 2; // only reassigns the local variable `price`, NOT the array!
  }
  console.log("Mistake 2 (Array unchanged after reassigning loop var):", prices); // [100, 200]
  // Use `.map()` or index assignment `prices[i] *= 2` if you want a modified array.
}

// Mistake 3: Confusing `for...of` with `for...in` on an array
{
  const colors = ["red", "green"];
  // `for...in` gives STRING indices ("0", "1") + any custom properties!
  // `for...of` gives actual VALUES ("red", "green").
  console.log("Mistake 3 (for...of gives values):");
  for (const color of colors) {
    console.log(" ", color);
  }
}

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
/*
- Use `for...of` as your DEFAULT loop when:
  - Reading values from Arrays, Strings, Sets, or Maps.
  - You want to `break`, `continue`, or `return` early from inside a loop.
  - You need sequential `await` inside an `async` function (`for (const id of ids) { await fetch(...) }`).
  - You want both index and value cleanly using `arr.entries()`.
- Use `.map()` / `.filter()` / `.reduce()` instead when:
  - You are transforming or filtering an array into a new array declaratively (very common in React JSX rendering).
*/

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
/*
1. `for...of` vs `.forEach()` (Very common interview question!):
   - `for...of` supports `break`, `continue`, `return` (exits outer function), and `await`.
   - `.forEach()` CANNOT `break` or `continue` (`return` only skips the current callback), and does NOT await async callbacks!
2. Why does `for...of` fail on `{ a: 1 }`?
   Because `for...of` relies on the Iterable Protocol (`obj[Symbol.iterator]`), which
   plain objects don't implement by default. Use `Object.entries(obj)` instead.
3. Why `const` works in `for (const x of arr)`:
   Each iteration creates a fresh block scope with a brand new `const x` binding
   (it is NOT reassigning the same `const`).
4. Emoji / Unicode safety:
   `"😀".length` is `2`, so `for (let i = 0; i < str.length; i++)` splits emojis
   into broken surrogate halves, whereas `for (const ch of "😀")` yields `"😀"` as 1 character!
*/

// ============================================================
// K. QUICK REVISION
// ============================================================
/*
- `for...of` iterates over VALUES of iterables (Array, String, Set, Map).
- It does NOT work directly on plain `{}` objects — pair it with `Object.entries(obj)`.
- Use `arr.entries()` when you also need the index: `for (const [i, v] of arr.entries())`.
- Supports `break`, `continue`, `return`, and sequential `async/await` (unlike `.forEach`).
- Use `const` in the header unless you need to reassign the local loop variable.
*/

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
/*
Q1. Given `const text = "hello world";`, use `for...of` to count how many vowels
    (`a, e, i, o, u`) appear in `text`.
    Hint: Create `const vowels = new Set(["a", "e", "i", "o", "u"]);` and check `vowels.has(ch)`.
    Expected output: `3`.

Q2. Given `const scores = new Map([["Alice", 85], ["Bob", 92], ["Cara", 78]]);`,
    use `for...of` with destructuring to find the name of the highest scorer.
    Hint: Track `topName` and `topScore = -Infinity`, then loop `for (const [name, score] of scores)`.
    Expected output: `"Bob"`.
*/
