/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Controlled Data Duplication & Choosing Structure by Access Patterns
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * In SQL you normalize strictly to avoid repeating any field. In MongoDB you often
 * duplicate small, rarely-changing fields (Extended Reference Pattern, e.g., storing
 * `authorName` next to `authorId` on a post) so reads don't need a join!
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Storage is cheap, but database joins on every home-feed request are expensive.
 * Designing around HOW the app reads/writes data (access patterns) yields 10x faster APIs.
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Eliminates `$lookup` joins on high-traffic read endpoints (feeds, product cards,
 * order lists) while still keeping a source-of-truth reference `_id`.
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * A shipping label prints the customer's Name + City right on the box (`extended reference`),
 * plus their Customer ID—so the delivery driver doesn't have to phone HQ to read the box!
 *
 * ============================================================
 * 6. SYNTAX (Extended Reference Pattern)
 * ============================================================
 * // Source of truth in `users`:
 * { _id: "u1", name: "Asha", email: "asha@ex.com", bio: "..." }
 *
 * // Post stores `authorId` PLUS frequently-displayed `authorName`:
 * { _id: "p1", title: "MongoDB Performance", authorId: "u1", authorName: "Asha" }
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Tradeoff Demo)
// ============================================================
const users = new Map([["u1", { _id: "u1", name: "Asha", avatar: "asha.png" }]]);
const posts = [
  {
    _id: "p1",
    title: "Fast Feeds in MongoDB",
    // Extended reference: duplicate small display fields + keep authorId!
    author: { _id: "u1", name: "Asha" },
  },
];

// Example 1: Reading feed requires ZERO join/lookup!
console.log("Example 1 (Single-query feed render):", posts);

// Example 2: What happens when Asha changes her display name?
// Tradeoff: You must ALSO update duplicated copies (either updateMany or background job).
function renameUser(userId, newName) {
  const user = users.get(userId);
  if (user) user.name = newName;
  // Sync duplicated name on posts: db.posts.updateMany({ "author._id": userId }, { $set: { "author.name": newName } })
  for (const post of posts) {
    if (post.author._id === userId) post.author.name = newName;
  }
}

renameUser("u1", "Asha Verma");
console.log("Example 2 (After syncing duplicated field):", posts[0]);

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. `posts` embeds only `{ _id: "u1", name: "Asha" }`—the tiny subset needed on feed cards—
 *    instead of the user's whole bio, passwordHash, and settings.
 * 2. Reading 20 feed posts takes 1 fast query with zero `$lookup`.
 * 3. When a user renames themselves (rare!), `updateMany` syncs `author.name` on their posts.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Example 1 (Single-query feed render): [ { _id: 'p1', title: 'Fast Feeds in MongoDB', author: { _id: 'u1', name: 'Asha' } } ]
 * Example 2 (After syncing duplicated field): { _id: 'p1', title: 'Fast Feeds in MongoDB', author: { _id: 'u1', name: 'Asha Verma' } }
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Duplicating `authorName` on blog posts/comments (names rarely change).
 * - Duplicating `productTitle` & `priceAtOrder` inside `orders` (historically shouldn't change!).
 * - Keeping a precomputed `commentCount` or `avgRating` field on `posts` (Computed Pattern).
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Duplicating rapidly changing fields (like `productStock` or `userOnlineStatus`)—syncing fails!
 * - Designing MongoDB schemas BEFORE listing your app's top read/write queries.
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: What is the Extended Reference Pattern, and what is its tradeoff?
 *   A: Duplicating a few frequently read fields from a referenced document inside the main document
 *      to avoid joins on reads. Tradeoff: slightly more storage and extra write logic if that field changes.
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - Design MongoDB schemas around your app's read/write access patterns.
 * - Duplicate small, rarely-changing display fields; NEVER duplicate volatile fields like stock/balance.
 * - Always keep the source-of-truth `_id` alongside duplicated fields.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. List two fields safe to duplicate on an `order` document, and one field that should NEVER be duplicated.
 */
