/**
 * ============================================================
 * INTERVIEW PREPARATION — 05: INDEXING & PERFORMANCE QUESTIONS
 * ============================================================
 */

const questions = [
  {
    id: 1,
    question: "What is an index in MongoDB and how does it improve read speed?",
    answer:
      "An index is a compact B-tree data structure mapping field values (in sorted order) to document locations on disk. Instead of scanning every document (`COLLSCAN`, O(n)), MongoDB locates matching records in O(log n) (`IXSCAN`).",
  },
  {
    id: 2,
    question: "What is the tradeoff of adding too many indexes?",
    answer:
      "Every write (`insert`, `update` of indexed fields, `delete`) must also update all matching indexes, slowing down writes. Indexes also consume valuable RAM (MongoDB performs best when active indexes fit in memory).",
  },
  {
    id: 3,
    question: "What is a Compound Index and what is the ESR rule?",
    answer:
      "A compound index indexes multiple fields in a single B-tree (`{ status: 1, createdAt: -1, price: 1 }`). Follow the **ESR Rule** when ordering keys: **E**quality fields first, **S**ort fields second, **R**ange fields (`$gt`, `$lt`) last.",
  },
  {
    id: 4,
    question: "What is the Left-Prefix Rule for compound indexes?",
    answer:
      "An index on `{ a: 1, b: 1, c: 1 }` can serve queries filtering on `(a)`, `(a, b)`, or `(a, b, c)`, but CANNOT efficiently serve queries filtering on `(b)` or `(c)` alone because `a` is missing.",
  },
  {
    id: 5,
    question: "What are Multikey and TTL indexes?",
    answer:
      "A **Multikey index** is created automatically when you index an array field (`tags: 1`)—MongoDB indexes every element of the array. A **TTL (Time-To-Live) index** automatically deletes documents after `expireAfterSeconds` (great for sessions, OTPs, and temp logs).",
  },
  {
    id: 6,
    question: "Why does a unique index fail if two users don't have a `phone` field, and how do you fix it?",
    answer:
      "By default, missing fields are indexed as `null`, so the second user without `phone` triggers an `E11000` duplicate `null` error. Fix it using `partialFilterExpression: { phone: { $exists: true } }` (or `{ sparse: true }`).",
  },
  {
    id: 7,
    question: "What does `.explain('executionStats')` show and what numbers indicate a healthy query?",
    answer:
      "It reveals the winning query plan and real execution metrics. Look for `IXSCAN` (not `COLLSCAN`), `totalDocsExamined` close to `nReturned` (ideally 1:1), low `executionTimeMillis`, and no unindexed in-memory `SORT` stage.",
  },
  {
    id: 8,
    question: "What is a Covered Query?",
    answer:
      "A query where both the filter fields AND every projected field exist inside the index (with `_id: 0` if `_id` isn't in that index). MongoDB answers it purely from RAM without reading any document from disk (`totalDocsExamined: 0`).",
  },
  {
    id: 9,
    question: "Why do unanchored regex queries like `/shoe/i` cause slow queries?",
    answer:
      "A case-insensitive or mid-string regex without a leading `^` anchor cannot traverse the sorted prefix of a standard B-tree index, forcing MongoDB to scan every index key or collection document.",
  },
];

console.log(`Loaded ${questions.length} Indexing & Performance interview questions.`);
questions.forEach((q) => console.log(`${q.id}. ${q.question}\n   -> ${q.answer}\n`));
