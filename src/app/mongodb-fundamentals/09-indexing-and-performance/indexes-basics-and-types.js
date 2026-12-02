/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Indexes in MongoDB: Basics and Core Index Types
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * An index is a small, sorted B-tree lookup structure storing the values of specific
 * fields along with pointers to the full documents on disk—so MongoDB doesn't have
 * to scan every document in the collection (`COLLSCAN`).
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Without an index, finding 1 user out of 5,000,000 requires reading all 5,000,000
 * documents one by one! With an index, MongoDB jumps straight to the match in ~20 steps.
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Turns slow O(n) collection scans and 100MB-limited in-memory sorts into fast
 * O(log n) index lookups (`IXSCAN`).
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Finding "Recursion" in a 900-page textbook: flipping straight to the Alphabetical Index
 * at the back (`IXSCAN`) vs reading page 1 through page 900 line by line (`COLLSCAN`).
 *
 * ============================================================
 * 6. SYNTAX (Core Index Types)
 * ============================================================
 * // 1. Single-field index:
 * db.users.createIndex({ email: 1 }, { unique: true });
 *
 * // 2. Compound index (multiple fields — order matters! ESR rule):
 * db.orders.createIndex({ userId: 1, createdAt: -1 });
 *
 * // 3. Multikey index (automatically created when indexing an array field!):
 * db.posts.createIndex({ tags: 1 });
 *
 * // 4. TTL index (auto-deletes expired docs, e.g. sessions/OTPs after 3600s!):
 * db.sessions.createIndex({ createdAt: 1 }, { expireAfterSeconds: 3600 });
 *
 * // 5. Text index (basic keyword search on strings):
 * db.articles.createIndex({ title: "text", body: "text" });
 * db.articles.find(
 *   { $text: { $search: "mongodb indexing" } },
 *   { score: { $meta: "textScore" } }
 * ).sort({ score: { $meta: "textScore" } });
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable O(n) vs Index Lookup Demo)
// ============================================================
// Build 100,000 simulated user documents
const users = Array.from({ length: 100000 }, (_, i) => ({
  _id: i + 1,
  email: `user${i + 1}@example.com`,
}));

// Simulate an Index (sorted lookup map -> O(1)/O(log n))
const emailIndex = new Map(users.map((u) => [u.email, u]));
const targetEmail = "user99950@example.com";

// 1. COLLSCAN simulation (linear scan)
let stepsCollscan = 0;
let foundLinear = null;
for (const u of users) {
  stepsCollscan++;
  if (u.email === targetEmail) {
    foundLinear = u;
    break;
  }
}

// 2. IXSCAN simulation (index lookup)
const foundIndexed = emailIndex.get(targetEmail);

console.log("Found via COLLSCAN:", foundLinear._id, "| docs examined:", stepsCollscan);
console.log("Found via Index:", foundIndexed._id, "| direct index lookup (~1 step vs 99,950!)");

// Compound Index Prefix Rule Example:
console.log("Compound Index { userId: 1, status: 1, createdAt: -1 } speeds up:");
console.log(" - { userId }");
console.log(" - { userId, status }");
console.log(" - { userId, status, createdAt }");
console.log("Does NOT efficiently speed up { status } alone (missing prefix userId)!");

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. MongoDB creates a unique index on `_id` automatically for every collection.
 * 2. Without an index on `email`, finding `user99950` examined 99,950 documents!
 * 3. With a B-tree index on `email`, MongoDB jumps straight to the record.
 * 4. Compound indexes follow the **left-prefix rule**: `{ a: 1, b: 1, c: 1 }` covers queries
 *    on `(a)`, `(a, b)`, and `(a, b, c)`—not `(b)` alone.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Found via COLLSCAN: 99950 | docs examined: 99950
 * Found via Index: 99950 | direct index lookup (~1 step vs 99,950!)
 * Compound Index { userId: 1, status: 1, createdAt: -1 } speeds up: ...
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Unique index on `users.email` (fast login + prevents duplicate signups).
 * - Compound index `{ tenantId: 1, status: 1, createdAt: -1 }` following the **ESR Rule**
 *   (**E**quality fields first, **S**ort fields second, **R**ange fields last!).
 * - TTL index for OTPs (`expireAfterSeconds: 300`).
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Indexing EVERY field blindly: every extra index slows down `insert`, `update`, and `delete`
 *   (because all indexes must be updated on every write) and eats RAM!
 * - Ignoring the compound index order: putting a Range field (`createdAt`) before an Equality
 *   field (`status`) weakens the index!
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: What is the ESR rule for compound indexes?
 *   A: Put **E**quality filters first, **S**ort fields next, and **R**ange filters (`$gt`, `$lt`) last.
 * - Q: Why is indexing every field a bad idea?
 *   A: Indexes consume memory/disk and add write overhead on every insert, update, and delete.
 * - Q: Which index does MongoDB create by default on every collection?
 *   A: A unique ascending index on `{ _id: 1 }`.
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - Single, Compound, Unique, Multikey (arrays), TTL, Text indexes.
 * - Compound indexes obey Left-Prefix + ESR (Equality, Sort, Range).
 * - Balance fast reads against slower writes and RAM usage.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. For `db.orders.find({ customerId: "u1", total: { $gte: 500 } }).sort({ createdAt: -1 })`,
 *    what is the optimal compound index using the ESR rule?
 *    Answer: `{ customerId: 1, createdAt: -1, total: 1 }`.
 */
