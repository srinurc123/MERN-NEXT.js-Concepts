/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Array Update Operators: $push, $addToSet, and $each
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * - `$push`: Appends an item to an array (allows duplicates).
 * - `$addToSet`: Appends an item ONLY IF it is not already in the array (prevents duplicates).
 * - `$each`: Modifier used with `$push` or `$addToSet` to append MULTIPLE items at once.
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Adding tags, appending comments, recording user roles, or adding items to a wishlist
 * shouldn't require fetching the whole array to Node.js and replacing it with `$set`.
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Prevents overwriting concurrent array additions (two comments posted together both survive!)
 * and guarantees uniqueness natively with `$addToSet`.
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * - `$push`: Adding an item to a grocery receipt (if you buy two apples, "Apple" appears twice).
 * - `$addToSet`: Adding a skill to your LinkedIn profile (if "Node.js" is already there, ignore duplicate).
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // mongosh:
 * db.posts.updateOne({ _id: "p1" }, { $push: { comments: newComment } });
 * db.posts.updateOne({ _id: "p1" }, { $addToSet: { tags: "mongodb" } });
 * db.posts.updateOne(
 *   { _id: "p1" },
 *   { $addToSet: { tags: { $each: ["nodejs", "backend", "mongodb"] } } }
 * );
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Simulation)
// ============================================================
const post = {
  _id: "p1",
  title: "MongoDB Guide",
  tags: ["database", "nosql"],
  comments: ["Great post!"],
};

function updateArrays(doc, ops) {
  if (ops.$push) {
    for (const [field, val] of Object.entries(ops.$push)) {
      doc[field] = doc[field] || [];
      if (val && Array.isArray(val.$each)) {
        doc[field].push(...val.$each);
        if (val.$slice !== undefined) doc[field] = doc[field].slice(val.$slice);
      } else {
        doc[field].push(val);
      }
    }
  }
  if (ops.$addToSet) {
    for (const [field, val] of Object.entries(ops.$addToSet)) {
      doc[field] = doc[field] || [];
      const items = val && Array.isArray(val.$each) ? val.$each : [val];
      for (const item of items) {
        if (!doc[field].includes(item)) doc[field].push(item);
      }
    }
  }
}

// Example 1: $push allows duplicates (useful for comments/history logs)
updateArrays(post, { $push: { comments: "Very helpful" } });
updateArrays(post, { $push: { comments: "Very helpful" } });

// Example 2: $addToSet with $each ignores already-present "nosql"
updateArrays(post, { $addToSet: { tags: { $each: ["nosql", "crud", "crud"] } } });

// Example 3: $push with $each and $slice (-3 keeps only the latest 3 activity logs)
updateArrays(post, {
  $push: { recentLogins: { $each: ["Mon", "Tue", "Wed", "Thu"], $slice: -3 } },
});

console.log("Updated post:", post);

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. Calling `$push` twice adds `"Very helpful"` twice to `comments`.
 * 2. `$addToSet` + `$each` adds `"crud"` once and skips `"nosql"` and the duplicate `"crud"`.
 * 3. Combining `$push`, `$each`, and `$slice: -3` caps `recentLogins` to the newest 3 items!
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Updated post: {
 *   _id: 'p1',
 *   title: 'MongoDB Guide',
 *   tags: [ 'database', 'nosql', 'crud' ],
 *   comments: [ 'Great post!', 'Very helpful', 'Very helpful' ],
 *   recentLogins: [ 'Tue', 'Wed', 'Thu' ]
 * }
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Adding unique roles/badges/likes (`$addToSet: { likedBy: userId }`).
 * - Keeping a capped "last 10 viewed products" list (`$push` + `$each` + `$slice: -10`).
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Writing `$push: { tags: ["a", "b"] }` without `$each`: pushes ONE nested array `[["a", "b"]]`
 *   instead of two string elements!
 * - Using `$addToSet` with objects containing timestamps—objects are compared as full BSON equality,
 *   so differing timestamps still count as distinct objects!
 * - Unbounded `$push` arrays growing near MongoDB's 16MB document limit (use `$slice` or a separate collection).
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: What happens if you forget `$each` in `$push: { tags: ["a", "b"] }`?
 *   A: MongoDB inserts the entire array as a single nested element instead of flattening it.
 * - Q: `$push` vs `$addToSet`?
 *   A: `$push` always appends; `$addToSet` checks membership first and avoids duplicates.
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - `$push`: append always.
 * - `$addToSet`: append only if unique.
 * - `$each`: pass multiple values cleanly without nesting an array.
 * - `$slice`: keep array bounded in size.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Add `"VIP"` and `"Verified"` uniquely to `user.badges` in one `updateOne` call.
 * 2. Keep only the last 5 search terms in `user.searchHistory` when pushing `"laptop"`.
 */
