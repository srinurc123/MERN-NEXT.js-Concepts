/**
 * ============================================================
 * INTERVIEW PREPARATION — 07: DIFFERENCE QUESTIONS (12 PAIRS)
 * ============================================================
 */

const comparisons = [
  {
    pair: "1. SQL vs NoSQL (PostgreSQL vs MongoDB)",
    diff: "SQL uses fixed tables/rows with JOINs and foreign keys; MongoDB stores flexible JSON-like BSON documents in collections and optimizes reads by embedding related data together.",
  },
  {
    pair: "2. JSON vs BSON",
    diff: "JSON is UTF-8 text supporting basic types only; BSON is binary, faster for MongoDB to traverse, and supports ObjectId, Date, Int32/64, Decimal128, and Binary.",
  },
  {
    pair: "3. find() vs findOne()",
    diff: "`find()` returns a Cursor to zero or more documents (requires `.toArray()` in Node.js); `findOne()` immediately returns a single document or `null`.",
  },
  {
    pair: "4. insertOne() vs insertMany()",
    diff: "`insertOne(doc)` inserts 1 document and returns `insertedId`; `insertMany(docs, { ordered })` batches multiple inserts in one round-trip and returns `insertedIds`.",
  },
  {
    pair: "5. updateOne() vs replaceOne()",
    diff: "`updateOne()` modifies specific fields using `$` operators (`$set`, `$inc`) while preserving other fields; `replaceOne()` overwrites the entire document body (except `_id`) and forbids `$` operators.",
  },
  {
    pair: "6. updateOne() vs updateMany()",
    diff: "`updateOne()` stops after modifying the first matching document; `updateMany()` modifies ALL matching documents (each document write is atomic individually).",
  },
  {
    pair: "7. deleteOne() vs deleteMany() (and drop())",
    diff: "`deleteOne()` removes at most 1 match; `deleteMany()` deletes all matches while keeping collection indexes; `drop()` destroys the entire collection and its indexes.",
  },
  {
    pair: "8. $push vs $addToSet",
    diff: "`$push` always appends elements (allowing duplicates); `$addToSet` inserts only if the value is not already in the array.",
  },
  {
    pair: "9. Embedding vs Referencing",
    diff: "Embedding nests child objects/arrays inside parent (1 fast read, 1:1 / 1:Few bounded); Referencing stores `_id` links across collections (scalable for unbounded 1:Many / Many:Many).",
  },
  {
    pair: "10. $match vs $group",
    diff: "`$match` filters individual documents like SQL `WHERE`; `$group` combines multiple documents into summary buckets by `_id` using accumulators (`$sum`, `$avg`) like SQL `GROUP BY`.",
  },
  {
    pair: "11. $lookup vs Embedding",
    diff: "`$lookup` joins another collection at read time (good for independent/unbounded data, slower at high traffic); Embedding pre-stores child data inside parent for zero-join single reads.",
  },
  {
    pair: "12. COLLSCAN vs IXSCAN & Single vs Compound Index",
    diff: "`COLLSCAN` reads every document in the collection O(n); `IXSCAN` jumps directly via B-tree index O(log n). Single indexes sort 1 field; Compound indexes sort multiple fields obeying Left-Prefix & ESR.",
  },
  {
    pair: "13. updateOne() vs findOneAndUpdate()",
    diff: "`updateOne()` modifies 1 match and returns write stats (`matchedCount`, `modifiedCount`). `findOneAndUpdate()` updates atomically and returns the document itself (`{ returnDocument: 'before' | 'after' }`).",
  },
  {
    pair: "14. countDocuments() vs estimatedDocumentCount()",
    diff: "`countDocuments(filter)` scans/counts exact matching docs (accepts filters). `estimatedDocumentCount()` reads collection metadata in O(1) for instant whole-collection totals (no filter).",
  },
  {
    pair: "15. $in vs $all",
    diff: "`$in: ['js', 'node']` matches if a field equals AT LEAST ONE value in the list; `$all: ['js', 'node']` requires an array field to contain EVERY listed value.",
  },
];

console.log(`Loaded ${comparisons.length} MongoDB Difference Questions.`);
comparisons.forEach((c) => console.log(`${c.pair}\n  -> ${c.diff}\n`));
