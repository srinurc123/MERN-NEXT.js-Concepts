/*
===============================================================================
  FILE: 16-objects-basics.js
  TOPICS: Hash Maps, Objects vs Map, Custom Comparators, Sorting Stability
  QUESTIONS:
   31. Frequency counter of elements in an array using an object/Map
   32. Sort an array of objects by a property
===============================================================================
*/

// ============================================================================
// QUESTION 31: Frequency counter of elements in an array using an object/Map (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests the single most common optimization pattern in JS interviews (turning O(n^2)
   nested comparisons into O(n) hash lookups) AND checks knowing why `Map` beats `{}`
   for mixed types or prototype-key safety.

3. What problem it solves:
   Counting votes/tags, building histograms, powering anagram checks, and finding
   mode / top-K frequent items.

4. Approach explained in simple English:
   - Create an empty `Map` (or plain object `{}` if keys are strictly safe strings).
   - Loop through each element `item` in the array.
   - Read its current count `(counts.get(item) || 0)` and set `counts.set(item, current + 1)`.
   - Using `Map` keeps `1` (number) distinct from `"1"` (string) and avoids collisions
     with built-in object keys like `"toString"` or `"constructor"`.
*/

// 5. Brute-force solution (count occurrences with nested loops):
function frequencyCounterBrute(arr) {
  if (!Array.isArray(arr)) return new Map();
  const counts = new Map();
  for (let i = 0; i < arr.length; i++) {
    // Skip elements we already counted in an earlier iteration
    if (counts.has(arr[i])) continue;
    let total = 0;
    for (let j = i; j < arr.length; j++) {
      if (Object.is(arr[j], arr[i])) total++;
    }
    counts.set(arr[i], total);
  }
  return counts;
}

// 6. Optimized solution (Single-pass Map & Object-safe variant):
function frequencyCounterMap(arr) {
  if (!Array.isArray(arr)) return new Map();
  const counts = new Map();
  for (const item of arr) {
    // Increment existing count or start at 1
    counts.set(item, (counts.get(item) || 0) + 1);
  }
  return counts;
}

// Plain-object version using Object.create(null) so prototype keys don't collide
function frequencyCounterObject(arr) {
  if (!Array.isArray(arr)) return {};
  // Null-prototype object avoids collisions with "constructor", "toString", etc.
  const counts = Object.create(null);
  for (const item of arr) {
    counts[item] = (counts[item] || 0) + 1;
  }
  return counts;
}

/*
7. Dry run (Map on ["apple", "banana", "apple", "orange", "banana", "apple"]):
   - "apple"  -> Map { "apple" => 1 }
   - "banana" -> Map { "apple" => 1, "banana" => 1 }
   - "apple"  -> Map { "apple" => 2, "banana" => 1 }
   - "orange" -> Map { "apple" => 2, "banana" => 1, "orange" => 1 }
   - "banana" -> Map { "apple" => 2, "banana" => 2, "orange" => 1 }
   - "apple"  -> Map { "apple" => 3, "banana" => 2, "orange" => 1 }

8. Time and space complexity:
   - Brute-force: Time O(n^2) scanning the array for each unique element; Space O(k) for k unique items.
   - Optimized:   Time O(n) single pass with O(1) average Map insertions; Space O(k) (worst case O(n)).

9. Edge cases:
   - Empty array `[]` -> empty `Map {}`.
   - Mixed types `[1, "1", true, "true"]` -> `Map` keeps all 4 separate (plain `{}` merges `1` & `"1"`!).
   - Prototype key names `["constructor", "toString"]` -> `Map` and `Object.create(null)` both handle safely.
   - `NaN` values `[NaN, NaN]` -> `Map` groups both `NaN`s under count `2`.
*/

// 10. Test calls:
console.log("--- Q31: Frequency Counter (Object / Map) ---");
console.log(Object.fromEntries(frequencyCounterMap(["apple", "banana", "apple", "orange", "banana", "apple"])));
// Expected: { apple: 3, banana: 2, orange: 1 }
console.log(frequencyCounterMap([1, "1", 1]));
// Expected: Map(2) { 1 => 2, '1' => 1 }
console.log(frequencyCounterObject(["constructor", "a", "constructor"]));
// Expected: [Object: null prototype] { constructor: 2, a: 1 }
console.log(frequencyCounterMap([]));
// Expected: Map(0) {}
console.log(Object.fromEntries(frequencyCounterBrute(["x", "y", "x"])));
// Expected: { x: 2, y: 1 }

/*
11. Common follow-up questions:
   - Q: When should you choose `Map` over `{}` in JavaScript?
     A: Choose `Map` whenever keys can be non-strings (numbers, objects), dynamic user input (like `"__proto__"` or `"constructor"`), or when insertion order of numeric keys matters.
   - Q: How do you find the top K most frequent elements after building the frequency Map?
     A: Either sort entries by count descending (`O(u log u)`) or use Bucket Sort by frequency (`O(n)`).
   - Q: What does `Object.groupBy()` (ES2024) do?
     A: Groups items by a callback key into arrays, though for simple counts a `Map` loop is lighter.

12. Mistakes to avoid:
   - Writing `counts[item] = counts[item] + 1 || 1` on `{}` when `item` is `"toString"` (`function toString() {} + 1` becomes `"function ...1"`!).
   - Mutating plain `{}` forgetting that `{}` coerces number `1` and string `"1"` into the same key `"1"`.
   - Returning an empty array instead of an empty Map/Object on `[]`.
*/


// ============================================================================
// QUESTION 32: Sort an array of objects by a property (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests writing custom `Array.prototype.sort` comparators for numbers vs strings,
   avoiding in-place mutation of the original array, and handling missing/nullish fields.

3. What problem it solves:
   Sorting product catalogs by price/rating, sorting user tables by name/join date,
   and multi-column table sorting in React/Next.js dashboards.

4. Approach explained in simple English:
   - Never mutate the caller's array directly—copy it first with `[...arr]` (or `arr.toSorted()`).
   - Pass a comparator `(a, b) => ...` to `.sort()`:
     - Negative return: `a` comes before `b`.
     - Positive return: `b` comes before `a`.
     - `0`: keep relative order (ES2019+ guarantees `.sort()` is stable!).
   - Compare numbers with `valA - valB` and strings with `valA.localeCompare(valB)`.
   - Handle `null` / `undefined` property values consistently (e.g. push them to the end).
*/

// 5. Brute-force solution (Bubble Sort on copied array by property):
function sortByPropertyBrute(items, key, order = "asc") {
  if (!Array.isArray(items)) return [];
  const copy = [...items];
  const dir = order === "desc" ? -1 : 1;
  // Bubble sort: repeatedly swap adjacent out-of-order objects
  for (let i = 0; i < copy.length; i++) {
    for (let j = 0; j < copy.length - 1 - i; j++) {
      const a = copy[j]?.[key];
      const b = copy[j + 1]?.[key];
      const shouldSwap =
        typeof a === "string" && typeof b === "string"
          ? a.localeCompare(b) * dir > 0
          : (a - b) * dir > 0;
      if (shouldSwap) {
        [copy[j], copy[j + 1]] = [copy[j + 1], copy[j]];
      }
    }
  }
  return copy;
}

// 6. Optimized solution (Timsort via Array.prototype.sort with safe comparator):
// Note: Comparison sorting has an O(n log n) lower bound; V8's `.sort()` uses Timsort.
function sortByPropertyOptimized(items, key, order = "asc") {
  if (!Array.isArray(items)) return [];
  const direction = order === "desc" ? -1 : 1;
  // Clone array shallowly so we don't mutate the caller's original array
  return [...items].sort((objA, objB) => {
    const valA = objA?.[key];
    const valB = objB?.[key];
    // Push null/undefined values to the end regardless of asc/desc
    if (valA == null && valB == null) return 0;
    if (valA == null) return 1;
    if (valB == null) return -1;
    // Handle string properties cleanly with localeCompare
    if (typeof valA === "string" && typeof valB === "string") {
      return valA.localeCompare(valB) * direction;
    }
    // Handle Date instances by timestamp
    if (valA instanceof Date && valB instanceof Date) {
      return (valA.getTime() - valB.getTime()) * direction;
    }
    // Handle numeric or boolean comparisons safely (avoids Infinity/NaN subtraction bugs)
    if (valA < valB) return -1 * direction;
    if (valA > valB) return 1 * direction;
    return 0;
  });
}

/*
7. Dry run (Optimized on [{name:"Bob", age:30}, {name:"Alice", age:25}, {name:"Cara", age:30}], key="age", "asc"):
   - Compare Bob(30) vs Alice(25): 30 > 25 -> returns +1 -> Alice before Bob
   - Compare Bob(30) vs Cara(30):  30 === 30 -> returns 0 -> Bob stays before Cara (stable sort!)
   Result: [{name:"Alice", age:25}, {name:"Bob", age:30}, {name:"Cara", age:30}]

8. Time and space complexity:
   - Brute-force (Bubble Sort): Time O(n^2) due to nested swaps; Space O(n) for copied array.
   - Optimized (Timsort):       Time O(n log n) standard comparison sort; Space O(n) for the shallow copy + Timsort merge buffer.

9. Edge cases:
   - Empty array `[]` -> `[]`.
   - Single object `[{ age: 10 }]` -> `[{ age: 10 }]`.
   - Missing or `null` property values -> pushed safely to the end without `NaN` chaos.
   - Equal property values -> original relative order preserved (stable sort).
   - Descending order `order = "desc"` -> reverses comparison cleanly.
*/

// 10. Test calls:
console.log("\n--- Q32: Sort Array of Objects by Property ---");
const users = [
  { name: "Charlie", age: 30 },
  { name: "Alice", age: 25 },
  { name: "Bob", age: 30 },
  { name: "Dave", age: null },
];
console.log("By age asc:", sortByPropertyOptimized(users, "age", "asc"));
// Expected: Alice(25), Charlie(30), Bob(30), Dave(null)
console.log("By name desc:", sortByPropertyOptimized(users, "name", "desc"));
// Expected: Dave, Charlie, Bob, Alice
console.log("Original untouched first item:", users[0].name); // Expected: "Charlie"
console.log("Brute by age asc:", sortByPropertyBrute([{ a: 3 }, { a: 1 }, { a: 2 }], "a"));
// Expected: [{ a: 1 }, { a: 2 }, { a: 3 }]

/*
11. Common follow-up questions:
   - Q: How do you sort by MULTIPLE properties (e.g., sort by `age` ascending, then `name` ascending on ties)?
     A: Check the primary property first; if it returns `0`, return the comparator result of the secondary property (`ageDiff || a.name.localeCompare(b.name)`).
   - Q: What happens if you subtract two strings (`"b" - "a"`) in a comparator?
     A: `"b" - "a"` evaluates to `NaN`, which JS treats as `0`, leaving the array unsorted! Always use `localeCompare` or `< / >`.
   - Q: What is `Array.prototype.toSorted()`?
     A: Introduced in ES2023, `arr.toSorted(cmp)` returns a new sorted array without mutating `arr`.

12. Mistakes to avoid:
   - Mutating the input array (e.g., calling `items.sort(...)` directly inside a React state selector or pure helper).
   - Returning a boolean (`a.age > b.age`) instead of a number (`-1, 0, 1`) from `.sort()`, which fails inconsistently across JS engines!
   - Using `a.name - b.name` on strings (`NaN` breaks sorting).
*/
