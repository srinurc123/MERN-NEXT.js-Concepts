/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Sorting in MongoDB (Ascending `1`, Descending `-1`, Multi-field)
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * `.sort({ field: 1 })` sorts query results in ascending order (`1`) or
 * descending order (`-1`), and supports multi-level tie-breaking.
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Almost every UI list has an order: newest posts first (`createdAt: -1`),
 * cheapest products first (`price: 1`), or leaderboard ranking (`score: -1, name: 1`).
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Sorts directly inside MongoDB (ideally using an index!) before applying `.limit()`,
 * so you don't have to download 100,000 rows into Node.js just to show the top 10.
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Sorting exam results first by highest score (`-1`), and whenever two students tie,
 * sorting alphabetically by name (`1`).
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // mongosh / Node.js driver:
 * db.products.find({ category: "Tech" }).sort({ price: 1 });
 * db.posts.find().sort({ isPinned: -1, createdAt: -1 });
 *
 * // Note: Even though you chain .find().sort().limit(),
 * // MongoDB ALWAYS sorts BEFORE taking limit()!
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Simulation)
// ============================================================
const products = [
  { _id: 1, name: "Mouse", category: "Tech", price: 600, rating: 4.5 },
  { _id: 2, name: "Keyboard", category: "Tech", price: 1500, rating: 4.8 },
  { _id: 3, name: "USB Hub", category: "Tech", price: 600, rating: 4.9 },
  { _id: 4, name: "Webcam", category: "Tech", price: 2500, rating: 4.2 },
];

// Example 1: Single-field ascending sort (price: 1)
const byPriceAsc = [...products].sort((a, b) => a.price - b.price);
console.log("Example 1 (price: 1):", byPriceAsc.map((p) => `${p.name}(${p.price})`));

// Example 2: Multi-field sort — price ascending, then rating descending on ties
const multiSort = [...products].sort((a, b) => {
  if (a.price !== b.price) return a.price - b.price; // price: 1
  return b.rating - a.rating; // rating: -1
});
console.log(
  "Example 2 (price: 1, rating: -1):",
  multiSort.map((p) => `${p.name}(₹${p.price}, ★${p.rating})`)
);

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. `1` means smallest-to-largest / A-to-Z / oldest-to-newest.
 * 2. `-1` means largest-to-smallest / Z-to-A / newest-to-oldest.
 * 3. In JavaScript objects, key insertion order matters: `{ price: 1, rating: -1 }`
 *    sorts by `price` first, then breaks ties (`Mouse` and `USB Hub` both 600) by `rating` desc.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Example 1 (price: 1): [ 'Mouse(600)', 'USB Hub(600)', 'Keyboard(1500)', 'Webcam(2500)' ]
 * Example 2 (price: 1, rating: -1): [ 'USB Hub(₹600, ★4.9)', 'Mouse(₹600, ★4.5)', 'Keyboard(₹1500, ★4.8)', 'Webcam(₹2500, ★4.2)' ]
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Feed timelines: `.sort({ createdAt: -1 })`.
 * - Pinned posts + recent posts: `.sort({ isPinned: -1, createdAt: -1 })`.
 * - Tie-breaker with `_id: 1` for stable pagination!
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Sorting large collections without an index: MongoDB limits in-memory sorts to 100 MB
 *   and throws a sort memory error unless indexed (or `allowDiskUse` is set).
 * - Sorting without a unique tie-breaker (like `_id: 1`) during pagination—tied values can jump pages!
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: What happens if you write `.find().limit(10).sort({ price: 1 })`?
 *   A: MongoDB ALWAYS executes `.sort()` BEFORE `.limit()`, regardless of chaining order.
 * - Q: Why add `_id: 1` as a second sort field?
 *   A: Ensures deterministic order when the primary sort field (`createdAt` or `price`) has ties.
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - `1` = ascending, `-1` = descending.
 * - Multi-field sort evaluates keys in order.
 * - Index your sort fields to avoid slow 100 MB in-memory sort limits.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Write a query to get the 5 newest published blog posts, breaking timestamp ties by `_id`.
 */
