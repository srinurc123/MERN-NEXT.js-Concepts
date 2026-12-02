/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * countDocuments(), estimatedDocumentCount(), and distinct()
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * - `countDocuments(filter)`: Counts documents matching a filter accurately.
 * - `estimatedDocumentCount()`: Instant total count of a whole collection from metadata (no filter).
 * - `distinct(field, filter)`: Returns an array of unique values for one field.
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Pagination needs total item counts (`Page 1 of 12`), dashboards display KPI counts
 * ("240 Active Users"), and dropdown filters need unique options ("Categories: Books, Tech").
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Fetching 50,000 full documents into Node.js just to check `.length` or extract
 * unique categories wastes huge RAM and network bandwidth. MongoDB computes counts
 * and distinct values right on the server.
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Asking a librarian "How many mystery books do we have?" (`countDocuments`) or
 * "What genres exist on these shelves?" (`distinct`) instead of carrying every book
 * out to the parking lot to count them yourself.
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // mongosh / Node.js driver:
 * await db.collection("orders").countDocuments({ status: "paid" });
 * await db.collection("orders").estimatedDocumentCount();
 * await db.collection("products").distinct("category", { inStock: true });
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Simulation)
// ============================================================
const products = [
  { _id: 1, name: "Laptop", category: "Electronics", inStock: true },
  { _id: 2, name: "Mouse", category: "Electronics", inStock: true },
  { _id: 3, name: "Desk Chair", category: "Furniture", inStock: false },
  { _id: 4, name: "Clean Code", category: "Books", inStock: true },
  { _id: 5, name: "Keyboard", category: "Electronics", inStock: false },
];

function countDocuments(collection, filter = {}) {
  return collection.filter((doc) =>
    Object.entries(filter).every(([k, v]) => doc[k] === v)
  ).length;
}

function estimatedDocumentCount(collection) {
  return collection.length; // In real MongoDB, reads fast collection metadata!
}

function distinct(collection, field, filter = {}) {
  const unique = new Set();
  for (const doc of collection) {
    const matches = Object.entries(filter).every(([k, v]) => doc[k] === v);
    if (matches && doc[field] !== undefined) {
      unique.add(doc[field]);
    }
  }
  return [...unique];
}

// Example 1: Pagination count for in-stock items
console.log("Total products (metadata):", estimatedDocumentCount(products));
console.log("In-stock count:", countDocuments(products, { inStock: true }));

// Example 2: Populate filter dropdown with unique categories
console.log("All categories:", distinct(products, "category"));
console.log("In-stock categories:", distinct(products, "category", { inStock: true }));

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. `estimatedDocumentCount` returns 5 instantly without scanning documents.
 * 2. `countDocuments(products, { inStock: true })` counts only docs matching `inStock: true` (3).
 * 3. `distinct(products, "category")` collects unique categories (`Electronics`, `Furniture`, `Books`).
 * 4. Passing `{ inStock: true }` excludes `"Furniture"` because its only item is out of stock.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Total products (metadata): 5
 * In-stock count: 3
 * All categories: [ 'Electronics', 'Furniture', 'Books' ]
 * In-stock categories: [ 'Electronics', 'Books' ]
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Calculating `totalPages = Math.ceil(totalMatching / pageSize)` for paginated tables.
 * - Populating dynamic sidebar filter lists (brands, countries, categories).
 * - Displaying badge numbers like unread message counts.
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Using deprecated `db.collection.count()` (use `countDocuments` or `estimatedDocumentCount`).
 * - Calling `countDocuments({})` on huge collections when `estimatedDocumentCount()` is instant.
 * - Running `distinct()` on fields with millions of unique IDs (can exceed MongoDB's 16MB result limit;
 *   use an aggregation pipeline `$group` instead for huge cardinality).
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: `countDocuments({})` vs `estimatedDocumentCount()`?
 *   A: `countDocuments({})` scans documents/indexes for an exact count (supports filters);
 *      `estimatedDocumentCount()` reads collection metadata in O(1) time (no filter allowed).
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - `countDocuments(filter)` -> exact filtered count.
 * - `estimatedDocumentCount()` -> fast O(1) total count without filter.
 * - `distinct(field, filter)` -> unique values array (under 16MB).
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. In a collection of 10 million logs, how do you get the fastest approximate total count?
 * 2. Write a query to list all distinct `city` values of users where `country: "India"`.
 */
