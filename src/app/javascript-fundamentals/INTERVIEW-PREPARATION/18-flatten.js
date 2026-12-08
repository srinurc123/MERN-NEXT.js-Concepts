/*
===============================================================================
  FILE: 18-flatten.js
  TOPICS: Recursion, Iterative Stack, Depth Control, Dot-Notation Paths
  QUESTIONS:
   35. Flatten a nested array
   36. Flatten a nested object
===============================================================================
*/

// ============================================================================
// QUESTION 35: Flatten a nested array (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests recursion with an optional `depth` limit, iterative stack-based flattening
   (to avoid stack overflow on very deep nesting), and replacing `Array.prototype.flat()`.

3. What problem it solves:
   Normalizing nested API responses, combining tree/category lists into a single
   selectable list, and implementing polyfills for `Array.prototype.flat`.

4. Approach explained in simple English:
   - Create an empty `result` array.
   - Loop through each item in the input array:
     - If the item is an array AND `depth > 0`:
       recursively flatten that item with `depth - 1` and push its values into `result`.
     - Otherwise:
       push the item directly into `result`.
   - Default `depth = Infinity` flattens all nested levels completely!
*/

// 5. Brute-force / Recursive solution (with optional depth):
function flattenArrayRecursive(arr, depth = Infinity) {
  if (!Array.isArray(arr)) return [];
  const result = [];
  for (const item of arr) {
    // Only recurse if item is an array and we still have remaining depth
    if (Array.isArray(item) && depth > 0) {
      result.push(...flattenArrayRecursive(item, depth - 1));
    } else {
      result.push(item);
    }
  }
  return result;
}

// 6. Optimized solution (Iterative Stack — avoids call-stack overflow on deep arrays):
function flattenArrayIterative(arr, depth = Infinity) {
  if (!Array.isArray(arr)) return [];
  // Store [element, remainingDepth] pairs on an explicit stack
  const stack = arr.map((item) => [item, depth]);
  const result = [];
  // Pop from the end in O(1), then reverse at the end to restore original order
  while (stack.length > 0) {
    const [item, currentDepth] = stack.pop();
    if (Array.isArray(item) && currentDepth > 0) {
      // Push children onto the stack with decremented depth
      for (const child of item) {
        stack.push([child, currentDepth - 1]);
      }
    } else {
      result.push(item);
    }
  }
  // Because we popped from the right, reverse once at the end to preserve left-to-right order
  return result.reverse();
}

/*
7. Dry run (Recursive on [1, [2, [3, 4]], 5], depth = Infinity):
   - 1 -> not array -> result = [1]
   - [2, [3, 4]] -> recurse:
     - 2 -> result = [2]
     - [3, 4] -> recurse -> [3, 4]
     - returns [2, 3, 4]
   - push ...[2, 3, 4] -> result = [1, 2, 3, 4]
   - 5 -> result = [1, 2, 3, 4, 5]

8. Time and space complexity (where N = total elements across all nested arrays, D = max nesting depth):
   - Recursive: Time O(N) visiting every element (note: avoid `concat` in loops which is O(N^2); pushing into shared accumulator is O(N)); Space O(N + D) for result + call stack.
   - Iterative: Time O(N) pushing/popping each element once + single O(N) reverse; Space O(N) for stack & output without call-stack overflow risk.

9. Edge cases:
   - Empty array `[]` -> `[]`, deeply nested empty `[ [], [[]] ]` -> `[]`.
   - `depth = 0` -> returns shallow copy `[1, [2]]`.
   - `depth = 1` on `[1, [2, [3]]]` -> `[1, 2, [3]]`.
   - Mixed data types `[1, "a", null, [true, { x: 1 }]]` -> `[1, "a", null, true, { x: 1 }]`.
   - Huge nested array (10,000 levels deep) -> iterative version succeeds while recursion overflows stack!
*/

// 10. Test calls:
console.log("--- Q35: Flatten a Nested Array ---");
console.log(flattenArrayIterative([1, [2, [3, [4]], 5]]));       // Expected: [1, 2, 3, 4, 5]
console.log(flattenArrayIterative([1, [2, [3, 4]]], 1));          // Expected: [1, 2, [3, 4]]
console.log(flattenArrayIterative([[], [[]], []]));               // Expected: []
console.log(flattenArrayRecursive([1, "a", [null, [true]]]));    // Expected: [1, "a", null, true]

/*
11. Common follow-up questions:
   - Q: Why can `[].concat(...arr)` or `result = result.concat(flatten(item))` be slow?
     A: `concat` allocates and copies the entire growing array on every recursive merge, degrading toward O(N * D) or O(N^2). Pushing into a single accumulator array avoids that!
   - Q: What does `[1, , 3].flat()` do with sparse array holes?
     A: Native `.flat()` skips empty slots (`for (let i = 0; i < arr.length; i++) if (i in arr)`).
   - Q: Why not use `arr.toString().split(",").map(Number)`?
     A: It corrupts strings containing commas, turns `[]` into `[""]`, and breaks non-numeric values!

12. Mistakes to avoid:
   - Using `arr.toString().split(",")`, which destroys types (objects become `"[object Object]"`, strings split on commas).
   - Using `result.push(...flatten(item))` when `flatten(item)` has 200,000 elements (spread into function args can hit `Maximum call stack size exceeded`—loop and `.push` one by one or use `for..of`).
   - Forgetting to support `depth` when asked to mimic `Array.prototype.flat(depth)`.
*/


// ============================================================================
// QUESTION 36: Flatten a nested object (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests recursive traversal of nested objects (and optionally arrays),
   building dot-separated key paths, and cleanly distinguishing plain objects from primitives/null/Dates.

3. What problem it solves:
   Transforming nested JSON configs into flat `.env` / i18n translation keys,
   building query parameters or analytics event properties (`user.address.city: "NYC"`).

4. Approach explained in simple English:
   - Write a recursive helper `flattenObject(obj, parentKey = "", result = {})`.
   - Loop over `Object.entries(obj)`:
     - Construct `newKey = parentKey ? `${parentKey}.${key}` : key`.
     - Decide if `value` should be recursed into:
       it is a non-null object, NOT a `Date`/`RegExp` (and either include arrays or treat arrays by index—here we handle plain objects & arrays cleanly!).
     - If `value` is a non-empty nested object, recurse with `(value, newKey, result)`.
     - Otherwise (primitive, `null`, `Date`, or empty `{}`), set `result[newKey] = value`.
   - Return `result`.
*/

// 5. Brute-force / Recursive solution (flattens nested plain objects):
function flattenObjectRecursive(obj, parentKey = "", result = {}) {
  // Validate top-level input
  if (obj === null || typeof obj !== "object") return result;
  for (const [key, value] of Object.entries(obj)) {
    const newKey = parentKey ? `${parentKey}.${key}` : key;
    // Recurse only on non-null plain objects (or arrays if flattening indices too)
    const isPlainObj =
      value !== null &&
      typeof value === "object" &&
      !(value instanceof Date) &&
      !(value instanceof RegExp) &&
      !Array.isArray(value);
    if (isPlainObj && Object.keys(value).length > 0) {
      flattenObjectRecursive(value, newKey, result);
    } else {
      // Base case: primitive, null, array, Date, or empty {}
      result[newKey] = value;
    }
  }
  return result;
}

// 6. Optimized / Iterative BFS/DFS Stack solution (also supports flattening arrays with dot-index):
function flattenObjectOptimized(obj, { flattenArrays = false } = {}) {
  if (obj === null || typeof obj !== "object") return {};
  const result = {};
  // Explicit stack holding [currentObject, prefixString]
  const stack = [[obj, "", true]];
  while (stack.length > 0) {
    const [current, prefix, isExpandable] = stack.pop();
    if (!isExpandable) {
      result[prefix] = current;
      continue;
    }
    const entries = Object.entries(current);
    // Preserve empty object/array if nested under a key
    if (entries.length === 0 && prefix !== "") {
      result[prefix] = current;
      continue;
    }
    // Push in reverse so stack.pop() processes keys in exact left-to-right order
    for (let i = entries.length - 1; i >= 0; i--) {
      const [key, value] = entries[i];
      const path = prefix ? `${prefix}.${key}` : key;
      const shouldExpand =
        value !== null &&
        typeof value === "object" &&
        !(value instanceof Date) &&
        !(value instanceof RegExp) &&
        (flattenArrays || !Array.isArray(value));
      stack.push([value, path, shouldExpand]);
    }
  }
  return result;
}

/*
7. Dry run (Recursive on { a: 1, user: { name: "Sam", addr: { city: "NYC" } } }):
   - key 'a', val 1 -> result['a'] = 1
   - key 'user', val {...} -> recurse with parentKey = "user":
     - key 'name', val "Sam" -> result["user.name"] = "Sam"
     - key 'addr', val { city: "NYC" } -> recurse with parentKey = "user.addr":
       - key 'city', val "NYC" -> result["user.addr.city"] = "NYC"
   Result: { "a": 1, "user.name": "Sam", "user.addr.city": "NYC" }

8. Time and space complexity (where N = total keys/leaf nodes, D = max nesting depth):
   - Recursive: Time O(N) visiting every key once; Space O(N + D) for output object + recursion call stack.
   - Iterative: Time O(N); Space O(N) for output object + explicit stack (no call-stack overflow risk).

9. Edge cases:
   - Empty object `{}` -> `{}`.
   - Nested empty object `{ a: {} }` -> `{ a: {} }` (not silently lost!).
   - `null` property `{ a: { b: null } }` -> `{ "a.b": null }` (must NOT recurse into `null`!).
   - Arrays inside object `{ tags: ["js", "ts"] }` -> kept as array by default, or `"tags.0": "js"` when `flattenArrays: true`.
   - `Date` inside object -> kept as `Date` instance, not treated as `{}` with 0 enumerable keys.
*/

// 10. Test calls:
console.log("\n--- Q36: Flatten a Nested Object ---");
const sampleObj = {
  id: 1,
  user: {
    name: "Aarav",
    address: { city: "Pune", pin: 411001 },
  },
  meta: null,
  empty: {},
  roles: ["admin", "editor"],
};
console.log("Default (keep arrays):", flattenObjectOptimized(sampleObj));
// Expected: { id: 1, 'user.name': 'Aarav', 'user.address.city': 'Pune', 'user.address.pin': 411001, meta: null, empty: {}, roles: ['admin', 'editor'] }
console.log("With flattenArrays:", flattenObjectOptimized(sampleObj, { flattenArrays: true }));
// Expected includes 'roles.0': 'admin', 'roles.1': 'editor'
console.log("Recursive:", flattenObjectRecursive({ a: { b: { c: 42 } } }));
// Expected: { 'a.b.c': 42 }

/*
11. Common follow-up questions:
   - Q: How would you write the reverse (`unflattenObject`) turning `{ "a.b.c": 1 }` back into `{ a: { b: { c: 1 } } }`?
     A: Split each key by `"."`, walk/create nested objects along the path segments, and assign the value at the leaf segment.
   - Q: What if a key itself contains a dot (e.g., `"v1.0"`)?
     A: Use a configurable separator or escape dots, or use an array path representation.
   - Q: Why check `!(value instanceof Date)`?
     A: `typeof new Date() === "object"` and `Object.keys(new Date())` is `[]`, so without this check a `Date` would accidentally turn into `{}` or be skipped!

12. Mistakes to avoid:
   - Forgetting `value !== null` (`typeof null === "object"`, causing `Object.entries(null)` to throw `TypeError`!).
   - Silently dropping nested empty objects `{ a: {} }` instead of preserving `result["a"] = {}`.
   - Not asking the interviewer whether arrays inside the object should be kept as arrays or flattened into `key.0`, `key.1`.
*/
