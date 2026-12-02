// ============================================================
// 1. CONCEPT NAME: Creating, Listing & Dropping Collections and Databases
// ============================================================

/*
2. WHAT IS IT?
Managing collections and databases in MongoDB (`mongosh` & Node.js driver):
- **Create**: Automatically created on first `insertOne()`, OR explicitly with
  `db.createCollection("users", { validator: ... })`.
- **List**: `show collections` (or `db.getCollectionNames()`).
- **Drop Collection**: `db.users.drop()` (deletes collection + all its indexes!).
- **Drop Database**: `db.dropDatabase()` (deletes entire active database!).

3. WHY DO WE NEED IT?
Explicit `createCollection` is useful when setting schema validation rules upfront;
`drop()`/`dropDatabase()` are essential for resetting test databases cleanly.

4. WHAT PROBLEM DOES IT SOLVE?
Clean setup, inspection, and teardown of collections and test databases.

5. SIMPLE REAL-LIFE ANALOGY
- `createCollection`: Labeling a drawer in advance (with rules on what goes inside).
- `drop()`: Emptying and throwing away one drawer (`users`), while `dropDatabase()`
  empties the entire filing room!

6. SYNTAX
// mongosh:
// db.createCollection("orders")
// show collections
// db.orders.drop()
// db.dropDatabase()
//
// Node.js driver:
// await db.createCollection("orders");
// await db.listCollections().toArray();
// await db.collection("orders").drop();
// await db.dropDatabase();
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1 & 2: Collection Lifecycle Simulation (Create, List, Drop)
const collections = new Map();

function createCollection(name) {
  if (!collections.has(name)) collections.set(name, []);
  return { ok: 1 };
}

function listCollections() {
  return [...collections.keys()];
}

function dropCollection(name) {
  return collections.delete(name); // returns true if dropped
}

createCollection("users");
createCollection("orders");
console.log("1. Collections:", listCollections());
console.log("2. Dropped orders?", dropCollection("orders"));
console.log("3. Remaining:", listCollections());

/*
8. STEP-BY-STEP CODE EXPLANATION
- `createCollection` initializes empty collections.
- `listCollections` mirrors `show collections` / `db.listCollections().toArray()`.
- `dropCollection` deletes the collection and returns `true` (or `false` if absent).

9. EXPECTED OUTPUT
1. Collections: [ 'users', 'orders' ]
2. Dropped orders? true
3. Remaining: [ 'users' ]

10. REAL-WORLD USAGE
Test suite setup/cleanup (`beforeEach` / `afterAll`), applying JSON Schema
validation rules via `db.createCollection("users", { validator: ... })`.

11. COMMON MISTAKES
- Mistake: Running `db.dropDatabase()` without checking `db` first—always run
  `db` in `mongosh` before dropping so you don't wipe the wrong database!
- Note: Dropping a collection ALSO deletes all custom indexes on that collection
  (unlike `deleteMany({})`, which deletes documents while keeping indexes!).

12. INTERVIEW POINTS
1. `db.users.deleteMany({})` vs `db.users.drop()`:
   `deleteMany({})` removes all documents one by one and KEEPS indexes/validation;
   `drop()` removes the entire collection AND its indexes (much faster for wiping!).

13. QUICK REVISION
- Collections auto-create on first insert, or explicitly via `createCollection()`.
- `show collections` lists collections; `db.col.drop()` removes one.
- `drop()` deletes indexes too; `deleteMany({})` keeps indexes.

14. PRACTICE EXERCISES
1. Write the `mongosh` sequence to check current DB, list collections, and drop `temp_logs`.
2. Explain when to use `drop()` vs `deleteMany({})`.
*/
