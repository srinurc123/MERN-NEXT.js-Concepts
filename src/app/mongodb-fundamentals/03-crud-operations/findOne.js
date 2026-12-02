// ============================================================
// 1. CONCEPT NAME: `findOne()` (and `find()` vs `findOne()`)
// ============================================================

/*
2. WHAT IS IT?
`findOne(filter, options)` returns the **FIRST matching document** as a plain
object—or **`null`** if no document matches!
Unlike `find()`, `findOne()` does NOT return a cursor, so you do NOT call `.toArray()`.

3. WHY DO WE NEED IT?
Looking up a unique record by `_id`, finding a user by `email` during login, or
fetching a single blog post by `slug`.

4. WHAT PROBLEM DOES IT SOLVE?
Stops scanning as soon as 1 match is found and returns the document directly (or `null`).

5. SIMPLE REAL-LIFE ANALOGY
- `find()`: "Bring me a list of all books by this author" (always a list `[]`).
- `findOne()`: "Hand me the ONE book with ISBN #123" (either the book or nothing `null`).

6. SYNTAX
// mongosh & Node.js:
// const user = await db.collection("users").findOne({ email: "asha@example.com" });
// if (!user) { return null; } // handle 404
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

const users = [
  { _id: "u1", email: "asha@example.com", role: "admin" },
  { _id: "u2", email: "rohan@example.com", role: "user" },
];

function findOneDoc(collection, filter = {}) {
  return (
    collection.find((doc) =>
      Object.entries(filter).every(([k, v]) => doc[k] === v)
    ) ?? null
  );
}

console.log("1. Found user:", findOneDoc(users, { email: "asha@example.com" }));
console.log("2. Missing user:", findOneDoc(users, { email: "nobody@example.com" }));

/*
8. STEP-BY-STEP CODE EXPLANATION
- `findOneDoc` checks `users` and returns the first match (`u1`), or `null` when missing.
- In real MongoDB Node driver, `await col.findOne({ _id: new ObjectId(id) })`
  returns either `{ ... }` or `null`.

9. EXPECTED OUTPUT
1. Found user: { _id: 'u1', email: 'asha@example.com', role: 'admin' }
2. Missing user: null

10. REAL-WORLD USAGE
Login (`findOne({ email })`), product detail page (`findOne({ slug })`),
checking if a resource exists before updating.

11. COMMON MISTAKES
- Mistake 1: Calling `.toArray()` on `findOne()` -> `TypeError`!
- Mistake 2: Trying `user.name` without checking `if (!user)` first (`findOne` returns `null` when missing!).

12. INTERVIEW POINTS
1. `find()` vs `findOne()`:
   - `find()`: Returns a **Cursor** (`.toArray()` gives `[...]` or `[]` when empty).
   - `findOne()`: Returns a **Promise** resolving to a single **document** (or `null` when missing).
2. If multiple documents match `findOne({ role: "user" })`, what happens? Returns
   the first matching document in natural/index order.

13. QUICK REVISION
- `findOne()` returns a single document or `null` (never an array or cursor).
- Always check `if (!doc)` for `404` handling.
- Never call `.toArray()` on `findOne()`.

14. PRACTICE EXERCISES
1. Write a Node.js `findUserById(db, id)` checking `ObjectId.isValid(id)` before `findOne`.
2. What does `find({ a: 999 }).toArray()` return vs `findOne({ a: 999 })`? (`[]` vs `null`)
*/
