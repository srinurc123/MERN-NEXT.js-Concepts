// ============================================================
// 1. CONCEPT NAME: `insertOne()`
// ============================================================

/*
2. WHAT IS IT?
`insertOne(document)` inserts a **single** document into a MongoDB collection
and returns `{ acknowledged: true, insertedId: ObjectId(...) }`.

3. WHY DO WE NEED IT?
Creating one user on signup, one order at checkout, or one new product.

4. WHAT PROBLEM DOES IT SOLVE?
Safely inserts one structured record and immediately returns its generated `_id`.

5. SIMPLE REAL-LIFE ANALOGY
Adding one new customer registration form into the `users` drawer and getting
back its stamped receipt number (`insertedId`).

6. SYNTAX
// mongosh: db.users.insertOne({ name: "Asha", role: "dev", createdAt: new Date() })
// Node.js: const res = await db.collection("users").insertOne({ name: "Asha" });
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const crypto = require("node:crypto");

// Example 1 & 2: Simulated `insertOne` (Shell + Node.js Driver Pattern)
const usersDb = new Map();

async function insertOneUser(doc) {
  const _id = doc._id ?? crypto.randomUUID();
  if (usersDb.has(_id)) {
    const err = new Error(`E11000 duplicate key error collection: users _id: ${_id}`);
    err.code = 11000;
    throw err;
  }
  const saved = { _id, ...doc };
  usersDb.set(_id, saved);
  return { acknowledged: true, insertedId: _id };
}

async function run() {
  const res = await insertOneUser({
    name: "Asha",
    email: "asha@example.com",
    createdAt: new Date("2026-12-01"),
  });
  console.log("1. insertOne return:", res);

  // Node.js driver equivalent:
  // const res = await db.collection("users").insertOne({ name: "Asha", createdAt: new Date() });
  // console.log(res.insertedId);
}
run();

/*
8. STEP-BY-STEP CODE EXPLANATION
- If `_id` is omitted, MongoDB generates an `ObjectId` automatically.
- Returns `{ acknowledged: true, insertedId }`, NOT the full document!

9. EXPECTED OUTPUT
1. insertOne return: { acknowledged: true, insertedId: '<id>' }

10. REAL-WORLD USAGE
User signup, creating an order, saving a contact form message.

11. COMMON MISTAKES
- Mistake 1: Expecting `const user = await col.insertOne(...)` to return the full
  inserted user object—it ONLY returns `{ acknowledged, insertedId }`!
- Mistake 2: Passing an array `[doc1, doc2]` to `insertOne()` -> use `insertMany()`!

12. INTERVIEW POINTS
1. What does `insertOne()` return? `{ acknowledged: true, insertedId: <ObjectId> }`,
   not the full document.

13. QUICK REVISION
- `insertOne(doc)` inserts 1 document and returns `{ acknowledged, insertedId }`.
- Automatically creates `_id` if omitted.
- Throws `11000` if `_id` (or unique field) already exists.

14. PRACTICE EXERCISES
1. Write a `mongosh` `insertOne` command inserting an order with `{ userId, items: [], total: 499 }`.
2. Check how you'd return `{ _id: res.insertedId, ...doc }` from a Node API handler.
*/
