/*
================================================================================
A. CONCEPT NAME: Array Destructuring and Spread Operator (`...`)
================================================================================

B. WHAT IS IT?
--------------------------------------------------------------------------------
Array destructuring and the spread/rest operator (`...`) are ES6 (2015) syntax
features that make unpacking, copying, and combining arrays much cleaner.

Technical terms explained simply:
- Array Destructuring: Pulling values out of an array by their POSITION (index
  0, 1, 2...) into separate variables in a single line.
- Rest pattern (`...rest` on the LEFT side of `=`): Collects "all remaining
  elements" into a new array. Must ALWAYS be the last item!
- Spread operator (`...arr` on the RIGHT side or inside `[...]` / `fn(...)`):
  Expands (unpacks) an iterable's items out into individual elements.

C. WHY DO WE NEED IT?
--------------------------------------------------------------------------------
Before ES6, grabbing elements meant writing repetitive lines like `const a = arr[0];
const b = arr[1];`, swapping variables needed a `temp` variable, and merging or
copying arrays required verbose `.concat()` or `.slice()` calls.

Real project usage:
- React (`useState` / custom hooks):
  `const [count, setCount] = useState(0);` uses array destructuring!
  `setItems([...items, newItem])` uses spread to update state immutably.
- Node.js / Fullstack:
  Parsing `split()` results (`const [scheme, token] = authHeader.split(" ")`),
  or merging results from parallel promises (`[...page1, ...page2]`).

D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
--------------------------------------------------------------------------------
Think of a stack of moving boxes labeled `[Box1, Box2, Box3, Box4]`:
- Destructuring `[first, second]` is handing Box1 to Alice and Box2 to Bob.
- Skipping `[, , third]` is ignoring Box1 and Box2, and grabbing only Box3.
- Rest `[head, ...remainingBoxes]` is taking Box1 yourself and putting all the
  remaining boxes into a smaller bundle called `remainingBoxes`.
- Spread `[...teamA, ...teamB]` is dumping two boxes of LEGO bricks onto one
  table so they mix together into a single pile.

E. SYNTAX
--------------------------------------------------------------------------------
// Positional extraction, skipping, defaults, and rest:
const [first, , third = "defaultVal", ...restItems] = sourceArray;

// Swapping two variables without a temporary variable:
[a, b] = [b, a];

// Spread to copy, merge, or pass arguments:
const copy = [...sourceArray];
const merged = [...arrA, "middle", ...arrB];
const maxNum = Math.max(...numberArray);
*/

// ============================================================================
// F. EXAMPLES
// ============================================================================

// Example 1: Beginner-friendly example (Extraction, skipping, defaults, rest, swap)
function beginnerDestructuringAndSpreadExample() {
  console.log("--- Example 1: Beginner Destructuring, Swap & Spread ---");

  const colors = ["red", "green", "blue", "yellow"];

  // 1. Positional extraction + skipping index 1 + rest
  const [primary, , tertiary, ...extraColors] = colors;
  console.log("primary:", primary, "| tertiary:", tertiary, "| extraColors:", JSON.stringify(extraColors));

  // 2. Default values (only triggered when the value is `undefined`)
  const scores = [95];
  const [mathScore, scienceScore = 0] = scores;
  console.log("mathScore:", mathScore, "| scienceScore (default):", scienceScore);

  // 3. Swapping two variables cleanly in one line
  let left = "Coffee";
  let right = "Tea";
  [left, right] = [right, left];
  console.log("After swap -> left:", left, "| right:", right);

  // 4. Merging and copying with spread (`...`)
  const partA = [1, 2];
  const partB = [3, 4];
  const combined = [...partA, 99, ...partB];
  console.log("Merged with spread:", JSON.stringify(combined));
}

// Example 2: Practical real-world developer example (React-style tuple, header parsing & immutable state)
function realWorldDestructuringAndSpreadExample() {
  console.log("\n--- Example 2: Real-world Tuple, Auth Header & Immutable State ---");

  // 1. React `useState`-style hook pattern returning `[value, setter]`
  function createCounter(initialValue) {
    let value = initialValue;
    const getValue = () => value;
    const increment = () => {
      value += 1;
      return value;
    };
    return [getValue, increment];
  }

  // Callers can name destructured array variables whatever they want!
  const [getPage, nextPage] = createCounter(1);
  console.log("Initial page:", getPage(), "| After nextPage():", nextPage());

  // 2. Parsing an HTTP Authorization header in Node.js middleware
  const authHeader = "Bearer eyJhbGciOiJIUzI1NiJ9";
  const [scheme = "", token = ""] = authHeader.split(" ");
  console.log("Auth scheme:", scheme, "| Token present?", token.length > 0);

  // 3. Immutable state update + `Math.max(...arr)` argument spreading
  const cart = ["Mouse", "Keyboard"];
  const updatedCart = [...cart, "Webcam"]; // Does not mutate `cart`
  const prices = [25, 80, 120, 45];
  const highestPrice = Math.max(...prices);

  console.log("Original cart:", JSON.stringify(cart));
  console.log("Updated cart:", JSON.stringify(updatedCart));
  console.log("Highest price:", highestPrice);
}

/*
// ============================================================================
// G. STEP-BY-STEP EXECUTION (Tracing Example 1)
// ============================================================================
1. `colors` is `["red", "green", "blue", "yellow"]`.
2. `const [primary, , tertiary, ...extraColors] = colors`:
   - `primary` gets index `0` (`"red"`).
   - Index `1` (`"green"`) is skipped because of the empty slot `, ,`.
   - `tertiary` gets index `2` (`"blue"`).
   - `...extraColors` collects all remaining elements from index `3` onward: `["yellow"]`.
3. `scores` is `[95]`. `scores[1]` is `undefined`, so `scienceScore` falls back to
   its default value `0`.
4. `[left, right] = [right, left]`:
   - JavaScript first builds the temporary right-hand array `["Tea", "Coffee"]`.
   - Then destructures `"Tea"` into `left` and `"Coffee"` into `right`.
5. `[...partA, 99, ...partB]` unpacks `1, 2`, inserts `99`, then unpacks `3, 4`
   into a brand-new array `[1, 2, 99, 3, 4]`.

Expected Output (when running `node array-destructuring-and-spread.js`):
--- Example 1: Beginner Destructuring, Swap & Spread ---
primary: red | tertiary: blue | extraColors: ["yellow"]
mathScore: 95 | scienceScore (default): 0
After swap -> left: Tea | right: Coffee
Merged with spread: [1,2,99,3,4]

--- Example 2: Real-world Tuple, Auth Header & Immutable State ---
Initial page: 1 | After nextPage(): 2
Auth scheme: Bearer | Token present? true
Original cart: ["Mouse","Keyboard"]
Updated cart: ["Mouse","Keyboard","Webcam"]
Highest price: 120
*/

// ============================================================================
// H. COMMON MISTAKES
// ============================================================================
function commonMistakesExample() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Expecting a default value to apply when the element is `null` or `0`
  // Defaults ONLY trigger on `undefined`!
  const values = [null, 0, undefined];
  const [a = 10, b = 20, c = 30] = values;
  console.log("Mistake 1 - Defaults only trigger on undefined -> a:", a, "| b:", b, "| c:", c);

  // Mistake 2: Destructuring `undefined` or `null` (e.g., failed regex `.match()` or missing API array)
  const missingResult = null;
  try {
    const [firstItem] = missingResult; // Throws TypeError!
    console.log(firstItem);
  } catch (err) {
    console.log("Error:", err.name, "-", err.message);
  }

  // Correct approach: Provide a fallback `|| []` or `?? []`
  const [safeFirst = "fallback"] = missingResult ?? [];
  console.log("Correct (nullish fallback):", safeFirst);

  // Mistake 3: Putting the rest element anywhere other than the LAST position
  // Note: Writing `const [...head, last] = [1, 2, 3];` causes a compile-time
  // `SyntaxError: Rest element must be last element`.
  // Correct way to get everything except the last element:
  const nums = [10, 20, 30, 40];
  const headItems = nums.slice(0, -1);
  const lastItem = nums[nums.length - 1];
  console.log("Correct way to split head & last:", JSON.stringify(headItems), "| last:", lastItem);
}

/*
// ============================================================================
// I. WHEN SHOULD I USE IT?
// ============================================================================
Use array destructuring when:
- A function returns a fixed-position pair/tuple (like React `useState`,
  `Object.entries(obj)` giving `[key, value]`, or `Promise.all([userReq, postsReq])`).
- You want to swap two variables cleanly without a temporary variable.

Use the spread operator (`...`) when:
- Creating a new shallow copy (`[...arr]`) or merging arrays (`[...a, ...b]`).
- Adding/prepending items immutably (`[newItem, ...arr]`).
- Passing array values as individual arguments (`Math.min(...nums)`).

Do NOT use `[...hugeArray]` blindly in tight loops or when `hugeArray` has
1,000,000+ items with `Math.max(...hugeArray)`, because spreading huge arrays
into function arguments can hit the JS call-stack limit (`RangeError`)!

// ============================================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================================
1. Rest vs Spread (same `...` syntax, opposite roles):
   - Rest (`const [a, ...rest] = arr`): PACKS remaining items into an array (left side).
   - Spread (`const copy = [...arr]`): UNPACKS items out of an iterable (right side).
2. Works on ANY iterable, not just arrays:
   Strings (`[..."hi"]` -> `["h", "i"]`), `Set` (`[...new Set(arr)]` to deduplicate!),
   `Map`, and `NodeList`.
3. Default value rule:
   Defaults only activate for strict `undefined`, NOT `null`, `false`, `0`, or `""`.
4. Shallow copy warning:
   `[...arr]` only copies top-level elements. Nested objects/arrays inside still
   share references with the original array!
5. Stack overflow edge case:
   `Math.max(...veryLargeArray)` spreads every item onto the call stack and can
   throw `RangeError: Maximum call stack size exceeded` on very large arrays
   (100,000+ elements). Use `reduce()` for huge arrays.

// ============================================================================
// K. QUICK REVISION
// ============================================================================
- Destructuring unpacks arrays by position: `const [first, , third] = arr`.
- Default values (`= val`) only run when the extracted item is `undefined`.
- Rest (`...rest`) collects remaining items into an array and MUST be last.
- Swap variables cleanly with `[a, b] = [b, a]`.
- Spread (`[...a, ...b]`) unpacks iterables to copy, merge, or pass arguments.

// ============================================================================
// L. PRACTICE QUESTIONS
// ============================================================================
1. Given `const raw = ["2026", "12", "02"]`, use array destructuring to extract
   `year` and `day` (skipping `"12"`), and also swap `year` and `day` afterward.
   - Hint: Use `[year, , day] = raw` and `[year, day] = [day, year]`.
   - Expected behavior: Initially `year = "2026"`, `day = "02"`; after swap `year = "02"`, `day = "2026"`.

2. Given `const tags = ["js", "react", "js", "node"]`, use `Set` and the spread
   operator to create a new array of unique tags, then prepend `"typescript"` to it.
   - Hint: Combine `[...new Set(tags)]` with `"typescript"` at the front.
   - Expected behavior: `["typescript", "js", "react", "node"]`.
*/

// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
function main() {
  beginnerDestructuringAndSpreadExample();
  realWorldDestructuringAndSpreadExample();
  commonMistakesExample();
}

main();
