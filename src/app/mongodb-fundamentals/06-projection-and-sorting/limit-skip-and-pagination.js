/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * limit(), skip(), and Pagination Patterns
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * - `limit(n)`: Returns at most `n` documents.
 * - `skip(k)`: Skips the first `k` documents before returning results.
 * Together, they implement classic offset pagination (`Page 2` = skip 10, limit 10).
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * A database might hold 500,000 products, but a browser screen only shows 20 per page.
 * Fetching all 500,000 would crash Node.js memory and freeze the UI.
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Sends small, fast slices of data per request—and introduces cursor pagination
 * to keep deep scrolling fast at scale.
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Reading a 500-page book 10 pages at a time (`limit(10)`), flipping past the first
 * 20 pages to reach Chapter 3 (`skip(20)`).
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // Offset Pagination (good for small/medium datasets & page numbers):
 * const page = 2, pageSize = 10;
 * db.products.find().sort({ _id: 1 }).skip((page - 1) * pageSize).limit(pageSize);
 *
 * // Cursor / Keyset Pagination (fast for infinite scroll on millions of rows!):
 * db.posts.find({ _id: { $lt: lastSeenId } }).sort({ _id: -1 }).limit(10);
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Simulation)
// ============================================================
const posts = Array.from({ length: 12 }, (_, i) => ({
  _id: 101 + i,
  title: `Post #${i + 1}`,
}));

// Example 1: Offset Pagination (page 2, 5 items per page)
function getOffsetPage(data, page = 1, pageSize = 5) {
  const safePage = Math.max(1, page);
  const skip = (safePage - 1) * pageSize;
  const sorted = [...data].sort((a, b) => b._id - a._id); // newest first
  const items = sorted.slice(skip, skip + pageSize);
  return {
    items,
    page: safePage,
    pageSize,
    totalItems: data.length,
    totalPages: Math.ceil(data.length / pageSize),
  };
}

console.log("Example 1 (Offset Page 2):", getOffsetPage(posts, 2, 5));

// Example 2: Cursor / Keyset Pagination (no skip! jumps via indexed _id)
function getCursorPage(data, lastSeenId = null, limit = 5) {
  const sorted = [...data].sort((a, b) => b._id - a._id);
  const filtered = lastSeenId ? sorted.filter((p) => p._id < lastSeenId) : sorted;
  const items = filtered.slice(0, limit);
  const nextCursor = items.length === limit ? items[items.length - 1]._id : null;
  return { items, nextCursor };
}

const firstFeed = getCursorPage(posts, null, 5);
const secondFeed = getCursorPage(posts, firstFeed.nextCursor, 5);
console.log("Example 2a (Cursor Page 1):", firstFeed.items.map((p) => p._id), "cursor:", firstFeed.nextCursor);
console.log("Example 2b (Cursor Page 2):", secondFeed.items.map((p) => p._id), "cursor:", secondFeed.nextCursor);

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. Offset pagination skips `(page - 1) * pageSize` items (for page 2, skip 5, take 5).
 * 2. Cursor pagination remembers the last `_id` seen (`108`), then queries `_id < 108`
 *    using an index—O(log n) even on page 10,000!
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Example 1 (Offset Page 2): items [107..103], page 2, totalItems 12, totalPages 3
 * Example 2a (Cursor Page 1): [ 112, 111, 110, 109, 108 ] cursor: 108
 * Example 2b (Cursor Page 2): [ 107, 106, 105, 104, 103 ] cursor: 103
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Admin tables with "Page 1, 2, 3..." -> `skip` + `limit` + `countDocuments`.
 * - Social media infinite scroll / chat history -> cursor pagination (`_id: { $lt: lastId }`).
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Using `skip(500000)` in production: MongoDB still has to scan and discard all 500,000 rows!
 * - Forgetting `.sort()` when using `skip`/`limit`: results come in unpredictable disk order,
 *   causing duplicate or missing items across pages.
 * - Not capping `limit` from `req.query.limit` (a user passing `?limit=999999` could overload your server).
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: Why does `skip()` get slow on large offsets, and what is the alternative?
 *   A: `skip(N)` scans and discards N index entries before returning data. Cursor/keyset
 *      pagination (`{ _id: { $gt: lastId } }.limit(20)`) uses the index to jump directly in O(log n).
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - `skip = (page - 1) * limit`.
 * - Always pair `skip` + `limit` with deterministic `.sort({ ..., _id: 1 })`.
 * - Use cursor pagination for deep lists / infinite scroll.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Calculate `skip` and `limit` for `page = 4` with `pageSize = 25`.
 * 2. Write a cursor pagination query for messages older than `lastMsgId` sorted newest first.
 */
