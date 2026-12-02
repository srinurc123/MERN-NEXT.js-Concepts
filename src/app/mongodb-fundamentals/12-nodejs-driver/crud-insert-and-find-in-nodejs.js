/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * CRUD in Node.js Driver: Insert and Find (`insertOne`, `insertMany`, `find`, `findOne`)
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * Official asynchronous (`async`/`await`) `mongodb` driver APIs for creating and
 * reading documents in Node.js, including `ObjectId` conversion and cursor `.toArray()`.
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * In real backend APIs (Next.js Route Handlers, Server Actions, Node services),
 * you interact with MongoDB through the async `mongodb` driver—NOT `mongosh` syntax!
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Bridges subtle syntax differences between `mongosh` and Node.js:
 * - Node driver returns a Cursor for `find()`, so you MUST call `.toArray()`.
 * - Projections go inside `{ projection: {...} }` as the 2nd options object!
 * - String IDs from URLs (`"/users/65f..."`) must be converted with `new ObjectId(id)`.
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * `find()` returns a claim ticket (Cursor); chaining `.sort().limit().toArray()`
 * tells the warehouse exactly how to box and deliver the items before handing them over!
 *
 * ============================================================
 * 6. SYNTAX (Official `mongodb` Driver)
 * ============================================================
 * const { ObjectId } = require("mongodb");
 * const users = db.collection("users");
 *
 * // Insert:
 * const { insertedId } = await users.insertOne({ name: "Asha", email: "a@ex.com" });
 *
 * // Find One by ObjectId:
 * const user = await users.findOne(
 *   { _id: new ObjectId(id) },
 *   { projection: { passwordHash: 0 } }
 * );
 *
 * // Find Many (must chain cursor methods THEN await .toArray()!):
 * const list = await users
 *   .find({ active: true }, { projection: { name: 1, email: 1 } })
 *   .sort({ createdAt: -1 })
 *   .skip(0)
 *   .limit(20)
 *   .toArray();
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Driver-Shape Simulation)
// ============================================================
// Mini ObjectId + Collection wrapper mirroring exact official `mongodb` Node driver signatures!
let counter = 1;
class MockObjectId {
  constructor(id) {
    this.value = id || `660a0000000000000000000${counter++}`;
  }
  static isValid(id) {
    // Note: Real `bson` ObjectId.isValid() returns true for ANY 12-char string (like "12characters")!
    // Always add a 24-char hex check when validating REST/URL parameters:
    return typeof id === "string" && /^[a-f\d]{24}$/i.test(id);
  }
  toString() {
    return this.value;
  }
}

function createMockCollection(initial = []) {
  const docs = [...initial];
  return {
    async insertOne(doc) {
      const toInsert = { _id: doc._id || new MockObjectId(), ...doc };
      docs.push(toInsert);
      return { acknowledged: true, insertedId: toInsert._id };
    },
    async findOne(filter, options = {}) {
      const match = docs.find((d) =>
        Object.entries(filter).every(([k, v]) => String(d[k]) === String(v))
      );
      if (!match) return null;
      if (options.projection?.passwordHash === 0) {
        const { passwordHash: _ignored, ...safe } = match;
        return safe;
      }
      return match;
    },
    find(filter = {}, options = {}) {
      let result = docs.filter((d) =>
        Object.entries(filter).every(([k, v]) => d[k] === v)
      );
      const cursor = {
        sort(spec) {
          const [[field, dir]] = Object.entries(spec);
          result = [...result].sort((a, b) => (a[field] - b[field]) * dir);
          return cursor;
        },
        limit(n) {
          result = result.slice(0, n);
          return cursor;
        },
        async toArray() {
          return result.map((d) => {
            if (options.projection?.passwordHash === 0) {
              const { passwordHash: _ignored, ...safe } = d;
              return safe;
            }
            return d;
          });
        },
      };
      return cursor;
    },
  };
}

async function main() {
  const usersCol = createMockCollection();

  // Example 1: Insert user & read insertedId
  const insertRes = await usersCol.insertOne({
    name: "Asha",
    email: "asha@ex.com",
    passwordHash: "secret_hash",
    active: true,
    score: 90,
  });
  await usersCol.insertOne({ name: "Rohan", email: "rohan@ex.com", passwordHash: "h2", active: true, score: 95 });
  console.log("Inserted ID:", String(insertRes.insertedId));

  // Example 2: Validate ID before querying findOne with projection
  const requestedId = String(insertRes.insertedId);
  if (!MockObjectId.isValid(requestedId)) {
    throw new Error("Invalid ID format (400 Bad Request)");
  }
  const foundUser = await usersCol.findOne(
    { _id: new MockObjectId(requestedId) },
    { projection: { passwordHash: 0 } }
  );
  console.log("findOne (safe projection):", foundUser);

  // Example 3: find() -> sort() -> limit() -> toArray()
  const topUsers = await usersCol
    .find({ active: true }, { projection: { passwordHash: 0 } })
    .sort({ score: -1 })
    .limit(2)
    .toArray();
  console.log("find().sort().limit().toArray():", topUsers.map((u) => `${u.name}(${u.score})`));
}

main();

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. `await collection.insertOne(...)` returns `{ acknowledged, insertedId }`.
 * 2. Before `new ObjectId(id)`, always validate with `ObjectId.isValid(id)` so invalid URL params
 *    return `400 Bad Request` cleanly instead of throwing a `BSONError` 500!
 * 3. `collection.find(...)` returns a synchronous Cursor—you chain `.sort().skip().limit()` and
 *    then `await cursor.toArray()` to actually execute the query.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Inserted ID: 660a00000000000000000001
 * findOne (safe projection): { _id: MockObjectId { value: '...' }, name: 'Asha', email: 'asha@ex.com', active: true, score: 90 }
 * find().sort().limit().toArray(): [ 'Rohan(95)', 'Asha(90)' ]
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - `GET /api/products` -> `find(filter, { projection }).sort(...).skip(...).limit(...).toArray()`.
 * - `GET /api/products/:id` -> `ObjectId.isValid(id)` + `findOne({ _id: new ObjectId(id) })`.
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Writing `const items = await col.find({})` WITHOUT `.toArray()`—you get a Cursor object, not an array!
 * - Passing `findOne({ _id: "65f..." })` as a string instead of `new ObjectId(id)` when `_id` is an ObjectId!
 * - Writing `find(filter, { password: 0 })` in Node.js driver instead of `find(filter, { projection: { password: 0 } })`!
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: Why does `collection.find()` in Node.js NOT have `await` directly on `.find()`, or why do we call `.toArray()`?
 *   A: `find()` returns a Cursor (no network request yet!) so you can chain `.sort()`, `.skip()`, and `.limit()`
 *      first, then execute and materialize results with `await cursor.toArray()` (or iterate via `for await (const doc of cursor)` for huge streams).
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - Always validate string IDs with `ObjectId.isValid(id)` before `new ObjectId(id)`.
 * - Wrap projections in `{ projection: { ... } }` in Node.js driver.
 * - Chain `.sort().limit()` BEFORE `.toArray()`.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. If a collection has 1,000,000 documents to export to CSV, why use `for await (const doc of cursor)`
 *    instead of `await cursor.toArray()`?
 */
