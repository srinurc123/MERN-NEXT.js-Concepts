// ============================================================
// 1. CONCEPT NAME: `find()` (Querying & Cursor Basics)
// ============================================================

/*
2. WHAT IS IT?
`find(filter, projection)` searches a collection and returns a **Cursor**
pointing to ALL matching documents (not just one!).
- In `mongosh`: `db.products.find({ category: "tech" })` prints up to 20 results automatically.
- In Node.js driver: `db.collection("products").find({ category: "tech" }).toArray()`
  executes the cursor and returns a JavaScript array!

3. WHY DO WE NEED IT?
Fetching lists of products, search results, user orders, or filtered reports.

4. WHAT PROBLEM DOES IT SOLVE?
Returning a Cursor instead of loading 1,000,000 docs into RAM at once lets you
chain `.sort()`, `.limit()`, `.skip()`, or iterate in batches!

5. SIMPLE REAL-LIFE ANALOGY
`find()` hands you a bookmark/pointer (`Cursor`) to the matching shelf—you can
still add "sort by price" and "give me top 10" BEFORE pulling the books out (`.toArray()`).

6. SYNTAX
// mongosh: db.users.find({ isActive: true })
// Node.js: const users = await db.collection("users").find({ isActive: true }).toArray();
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1 & 2: Simulating `find(filter)` Cursor + `.toArray()`
const products = [
  { _id: 1, name: "Keyboard", category: "tech", inStock: true },
  { _id: 2, name: "Lamp", category: "home", inStock: true },
  { _id: 3, name: "Mouse", category: "tech", inStock: false },
];

function findDocs(collection, filter = {}) {
  const matches = collection.filter((doc) =>
    Object.entries(filter).every(([k, v]) => doc[k] === v)
  );
  // Returns cursor-like object supporting `.limit()` and `.toArray()`
  return {
    limit(n) { return matches.slice(0, n); },
    toArray() { return matches; },
  };
}

console.log("1. All tech products:", findDocs(products, { category: "tech" }).toArray());
console.log("2. All docs (empty filter {}):", findDocs(products, {}).limit(2));

/*
8. STEP-BY-STEP CODE EXPLANATION
- Passing `{}` (or no filter) matches ALL documents in the collection.
- Passing `{ category: "tech" }` filters documents where `category === "tech"`.
- In Node.js, `.toArray()` (or `for await (const doc of cursor)`) reads the results.

9. EXPECTED OUTPUT
1. All tech products: [ { _id: 1, name: 'Keyboard', ... }, { _id: 3, name: 'Mouse', ... } ]
2. All docs (empty filter {}): [ { _id: 1, ... }, { _id: 2, ... } ]

10. REAL-WORLD USAGE
Listing products, filtering orders by `userId`, paginated feeds.

11. COMMON MISTAKES
- Mistake: Writing `const users = await db.collection("users").find();` in Node.js
  WITHOUT `.toArray()`! `find()` does NOT return a Promise—it returns a **Cursor**!
  (`users.map(...)` will throw `users.map is not a function`!)

12. INTERVIEW POINTS
1. What does `collection.find()` return in the Node.js MongoDB driver? A **Cursor**
   (call `.toArray()` or iterate with `for await...of`), whereas `findOne()` returns a Promise resolving to a document or `null`!
2. What does `find({})` return if zero documents match? An empty array `[]` (not `null`!).

13. QUICK REVISION
- `find(filter)` returns a Cursor; always call `.toArray()` in Node.js!
- Empty filter `{}` matches every document in the collection.
- No matches -> returns `[]`.

14. PRACTICE EXERCISES
1. Write the Node.js driver line to fetch all `orders` with `status: "paid"` as an array.
2. Why does `collection.find().sort({ price: 1 }).limit(5).toArray()` work?
   (Chaining modifiers on the Cursor before executing!)
*/
