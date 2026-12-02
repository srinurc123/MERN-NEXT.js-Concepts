// ============================================================
// A. CONCEPT NAME: Map Data Structure (and WeakMap Note)
// ============================================================

/*
B. WHAT IS IT?
`Map` is an ES6 key-value collection similar to a plain `Object`, EXCEPT:
- Keys can be ANY type (strings, numbers, objects, functions—not just strings!).
- Preserves exact insertion order and gives instant `.size`.
- Built for frequent additions/deletions (`.set`, `.get`, `.has`, `.delete`).
(Note: `WeakMap` only allows object keys and lets GC clean them up when unreferenced.)

C. WHY DO WE NEED IT?
Plain objects `{}` convert all keys to strings (`obj[1]` becomes `obj["1"]`),
inherit prototype keys (`toString`), and require `Object.keys(obj).length` for size.
`Map` solves all three cleanly!

D. REAL-LIFE EXAMPLE
A coat-check ticket system: you can hand in any item/badge as the key (even an
object!) and look up your coat instantly using `.get(key)`.

E. SYNTAX
const map = new Map();
map.set("theme", "dark");
map.get("theme");  // "dark"
map.has("theme");  // true
map.size;          // 1
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Counting Frequencies with `Map`
const votes = ["react", "vue", "react", "next", "react"];
const counts = new Map();

for (const framework of votes) {
  counts.set(framework, (counts.get(framework) ?? 0) + 1);
}

console.log("Framework votes:", Object.fromEntries(counts));

// Example 2 (Real-World): Fast ID Lookup Map (Replacing Repeated `.find()`)
const users = [
  { id: 1, name: "Asha" },
  { id: 2, name: "Rohan" },
];
const orders = [
  { orderId: "o1", userId: 2 },
  { orderId: "o2", userId: 1 },
];

// Build O(1) lookup table once (keeps numeric key `1` as number, not `"1"`)
const userById = new Map(users.map((u) => [u.id, u]));

const enrichedOrders = orders.map((order) => ({
  ...order,
  customerName: userById.get(order.userId)?.name ?? "Unknown",
}));

console.log("Enriched orders:", enrichedOrders);

// 3. `WeakMap`: holds object keys weakly (auto garbage-collected when key object drops)
const privateMeta = new WeakMap();
let sessionObj = { id: "s1" };
privateMeta.set(sessionObj, { createdAt: Date.now() });
console.log("WeakMap has session?", privateMeta.has(sessionObj));
sessionObj = null; // Original object can now be garbage-collected cleanly!

/*
G. STEP-BY-STEP EXECUTION
1. `counts` tracks occurrences using `.get(framework) ?? 0` + 1.
2. `new Map(users.map(u => [u.id, u]))` turns `[id, user]` pairs into a fast lookup Map.
3. `userById.get(order.userId)` finds each customer in `O(1)` instead of scanning `users`.

Expected Output:
Framework votes: { react: 3, vue: 1, next: 1 }
Enriched orders: [ { orderId: 'o1', userId: 2, customerName: 'Rohan' }, { orderId: 'o2', userId: 1, customerName: 'Asha' } ]
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake: Writing `map["key"] = 123` instead of `map.set("key", 123)`!
//   Bracket syntax sets a regular object property, NOT a Map entry (`map.get("key")` stays `undefined`!).

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Use `Object` for fixed JSON data models (`{ id, name, email }`).
// - Use `Map` for dynamic dictionaries, caches, frequency counters, or non-string keys.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Key differences between `Map` and `Object`:
//    - Key types: `Map` allows ANY type; `Object` only strings/Symbols.
//    - Size: `map.size` is `O(1)`; `Object.keys(obj).length` is `O(n)`.
//    - Prototype collisions: `Map` has no default keys (`"toString"` won't clash!).
//    - JSON: `JSON.stringify(map)` gives `"{}"`! Convert with `Object.fromEntries(map)` first.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Always use `.set()`, `.get()`, `.has()`, `.delete()`, and `.size`.
// - Great for `O(1)` lookup caches and frequency maps.
// - `WeakMap` holds object keys weakly to avoid memory leaks.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. What does `JSON.stringify(new Map([["a", 1]]))` return? (`"{}"`)
// 2. How do you convert a `Map` back into a plain object? (`Object.fromEntries(map)`)
