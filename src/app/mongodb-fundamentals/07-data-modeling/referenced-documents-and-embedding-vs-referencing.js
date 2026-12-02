/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Referenced Documents & Embedding vs Referencing
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * Referencing (normalizing) stores child or shared entities in a separate collection
 * and links them by storing their `_id` (just like foreign keys in SQL), then joining
 * via a second query or `$lookup`.
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Embedding fails when a child list can grow forever (millions of comments or logs)
 * or when shared data changes frequently (if an Author changes their bio, updating
 * 5,000 embedded copies across articles would be painful).
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Avoids the 16MB document limit, prevents stale duplicated data for shared entities,
 * and allows querying/paginating child records independently.
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * A library card lists your Book IDs (`bookIds: ["B10", "B42"]`) rather than gluing
 * the entire 400-page books onto your library card!
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // Referencing (2 collections: users + posts):
 * // users: { _id: "u1", name: "Asha", bio: "Backend Dev" }
 * // posts: { _id: "p1", title: "MongoDB Tips", authorId: "u1" }
 *
 * // Fetch via 2 fast queries or $lookup aggregation:
 * const post = await db.collection("posts").findOne({ _id: "p1" });
 * const author = await db.collection("users").findOne({ _id: post.authorId });
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Decision Helper & Simulation)
// ============================================================
const users = [
  { _id: "u1", name: "Asha", email: "asha@ex.com" },
  { _id: "u2", name: "Rohan", email: "rohan@ex.com" },
];

const comments = [
  { _id: "c1", postId: "p1", authorId: "u1", text: "Great article!" },
  { _id: "c2", postId: "p1", authorId: "u2", text: "Thanks for sharing!" },
];

// Example 1: Resolving references efficiently in JS (avoids N+1 queries using $in)
function getCommentsWithAuthors(postId) {
  const postComments = comments.filter((c) => c.postId === postId);
  const authorIds = [...new Set(postComments.map((c) => c.authorId))];
  // Equivalent to: db.users.find({ _id: { $in: authorIds } })
  const authorMap = new Map(
    users.filter((u) => authorIds.includes(u._id)).map((u) => [u._id, u])
  );
  return postComments.map((c) => ({
    ...c,
    authorName: authorMap.get(c.authorId)?.name ?? "Unknown",
  }));
}

console.log("Example 1 (Batched reference lookup):", getCommentsWithAuthors("p1"));

// Example 2: Quick decision matrix
const decisionGuide = {
  EMBED: ["1:1 profiles/addresses", "1:Few (<100) order line items", "Snapshot historical data"],
  REFERENCE: ["1:Many unbounded (comments, logs)", "Many:Many (students <-> courses)", "Frequently updated shared data (users, products)"],
};
console.log("Example 2 (Embed vs Reference):", decisionGuide);

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. `comments` references `postId` and `authorId` instead of duplicating user email/bio on every comment.
 * 2. Instead of querying `users` once per comment (N+1 problem!), we gather unique `authorIds`
 *    and fetch them in ONE batched `$in` query (or `$lookup`).
 * 3. The decision matrix clarifies when to embed vs reference.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Example 1 (Batched reference lookup): [
 *   { _id: 'c1', postId: 'p1', authorId: 'u1', text: 'Great article!', authorName: 'Asha' },
 *   { _id: 'c2', postId: 'p1', authorId: 'u2', text: 'Thanks for sharing!', authorName: 'Rohan' }
 * ]
 * Example 2 (Embed vs Reference): { EMBED: [...], REFERENCE: [...] }
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Referencing `userId` in `orders`, `posts`, `comments`, and `notifications`.
 * - Creating an index on the reference field (`db.comments.createIndex({ postId: 1 })`)!
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Forgetting to index the foreign reference field (`authorId`, `postId`) -> slow lookups!
 * - Fetching references inside a `for` loop (`for (c of comments) await users.findOne(...)`) = N+1 slow!
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: When should you choose Referencing over Embedding?
 *   A: When child documents can grow unboundedly (1:Squillions), need to be queried/paginated
 *      independently, or represent shared entities updated often in one place.
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - Referencing stores `_id` links across collections.
 * - Always index foreign reference keys (`postId`, `userId`).
 * - Resolve lists with batched `$in` or `$lookup`, never inside a loop.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. In an e-commerce app, should `order.items[].price` be referenced from `products` or embedded?
 *    Why? (Hint: what happens if the seller changes product price tomorrow?)
 */
