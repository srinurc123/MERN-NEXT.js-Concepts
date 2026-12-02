/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * CRUD in Node.js Driver: Update and Delete (`updateOne`, `findOneAndUpdate`, `deleteOne`)
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * Official Node.js `mongodb` driver patterns for updating documents, returning the
 * updated document in a single call (`findOneAndUpdate`), and deleting safely.
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * REST `PATCH` and `DELETE` endpoints must verify whether a record existed (`matchedCount`
 * or `deletedCount`), prevent mass-assignment security bugs, and return updated JSON cleanly.
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Eliminates the extra `findOne()` after `updateOne()` via `findOneAndUpdate`, and
 * demonstrates safe field whitelisting so attackers cannot inject `role: "admin"`!
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Instead of submitting an address-change form and then lining up again to ask for a
 * copy of your updated profile (`updateOne` + `findOne`), `findOneAndUpdate` updates it
 * and hands back your updated copy in one trip!
 *
 * ============================================================
 * 6. SYNTAX (Official `mongodb` Driver v6+)
 * ============================================================
 * // updateOne + checking matchedCount:
 * const res = await db.collection("todos").updateOne(
 *   { _id: new ObjectId(id), userId },
 *   { $set: { completed: true, updatedAt: new Date() } }
 * );
 * if (res.matchedCount === 0) return { status: 404 };
 *
 * // findOneAndUpdate (returns updated doc directly!):
 * const updated = await db.collection("todos").findOneAndUpdate(
 *   { _id: new ObjectId(id), userId },
 *   { $set: safeUpdates },
 *   { returnDocument: "after", projection: { internalNotes: 0 } }
 * );
 * // Note: In mongodb driver v6+, findOneAndUpdate returns the document directly (or null),
 * // whereas v4/v5 returned { value: doc }. Always check your driver version!
 *
 * // deleteOne:
 * const del = await db.collection("todos").deleteOne({ _id: new ObjectId(id), userId });
 * if (del.deletedCount === 0) return { status: 404 };
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Driver-Pattern Demo)
// ============================================================
const todos = [
  { _id: "t1", userId: "u1", title: "Learn Aggregation", completed: false, roleOverride: false },
  { _id: "t2", userId: "u2", title: "Secret Todo", completed: false },
];

// Security Helper: Whitelist allowed fields before $set (prevents mass-assignment attacks!)
function pickAllowed(body, allowedKeys) {
  const safe = {};
  for (const key of allowedKeys) {
    if (body[key] !== undefined) safe[key] = body[key];
  }
  return safe;
}

// Simulate PATCH /todos/:id
function patchTodo(id, currentUserId, reqBody) {
  const safeUpdates = pickAllowed(reqBody, ["title", "completed"]);
  if (Object.keys(safeUpdates).length === 0) {
    return { status: 400, error: "No valid fields to update" };
  }

  // Filter includes BOTH _id AND owner userId!
  const doc = todos.find((t) => t._id === id && t.userId === currentUserId);
  if (!doc) return { status: 404, error: "Todo not found" };

  Object.assign(doc, safeUpdates, { updatedAt: new Date().toISOString() });
  return { status: 200, data: doc };
}

// Simulate DELETE /todos/:id
function deleteTodo(id, currentUserId) {
  const idx = todos.findIndex((t) => t._id === id && t.userId === currentUserId);
  if (idx === -1) return { status: 404, deletedCount: 0 };
  todos.splice(idx, 1);
  return { status: 200, deletedCount: 1 };
}

// Example 1: Attacker tries injecting `userId` or `roleOverride` -> stripped out!
console.log("PATCH t1 (mass assignment blocked):", patchTodo("t1", "u1", { completed: true, userId: "hacker", roleOverride: true }));

// Example 2: User u1 tries deleting u2's todo -> 404!
console.log("DELETE t2 by wrong user u1:", deleteTodo("t2", "u1"));

// Example 3: User u1 deletes own todo t1 -> 200!
console.log("DELETE t1 by owner u1:", deleteTodo("t1", "u1"));

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. `pickAllowed` strips unapproved fields (`userId`, `roleOverride`), stopping mass-assignment bugs.
 * 2. Both `PATCH` and `DELETE` include `userId: currentUserId` in the MongoDB filter so users
 *    can only modify/delete their own documents!
 * 3. Checking `matchedCount === 0` or `deletedCount === 0` cleanly detects missing/unauthorized IDs.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * PATCH t1 (mass assignment blocked): { status: 200, data: { _id: 't1', userId: 'u1', title: 'Learn Aggregation', completed: true, roleOverride: false, updatedAt: '...' } }
 * DELETE t2 by wrong user u1: { status: 404, deletedCount: 0 }
 * DELETE t1 by owner u1: { status: 200, deletedCount: 1 }
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Always return `404` when `matchedCount === 0` or `deletedCount === 0`.
 * - Never spread raw `req.body` into `$set: req.body`!
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Writing `{ $set: req.body }`: an attacker could send `{ "$set": ... }` or `{ "isAdmin": true }`!
 * - Checking `modifiedCount === 0` instead of `matchedCount === 0` for 404! If the user saves
 *   the form without changing text, `matchedCount` is `1` and `modifiedCount` is `0`—that's 200 OK, NOT 404!
 * - Passing deprecated `{ new: true }` (Mongoose syntax) to native driver `findOneAndUpdate` instead of `{ returnDocument: "after" }`.
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: In an update API, should you return 404 when `modifiedCount === 0` or `matchedCount === 0`?
 *   A: `matchedCount === 0`! If the document matched but already had the exact same field values,
 *      `modifiedCount` is `0` even though the document exists.
 * - Q: What option returns the updated document in native MongoDB driver's `findOneAndUpdate`?
 *   A: `{ returnDocument: "after" }` (NOT `{ new: true }`, which is Mongoose!).
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - Whitelist `req.body` fields before `$set`.
 * - Check `matchedCount === 0` (updates) and `deletedCount === 0` (deletes) for 404.
 * - Use `{ returnDocument: "after" }` in native driver `findOneAndUpdate`.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Write a `findOneAndUpdate` query that increments `views` by 1 on a blog post `_id` and
 *    returns the updated post.
 */
