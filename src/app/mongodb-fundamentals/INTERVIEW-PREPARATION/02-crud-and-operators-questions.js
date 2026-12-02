/**
 * ============================================================
 * INTERVIEW PREPARATION — 02: CRUD & OPERATORS QUESTIONS
 * ============================================================
 */

const questions = [
  {
    id: 1,
    question: "What is the difference between `insertOne()` and `insertMany()`?",
    answer:
      "`insertOne(doc)` inserts one document and returns `{ acknowledged, insertedId }`. `insertMany(docs, { ordered })` inserts an array in one batch, returning `{ acknowledged, insertedIds }`. By default `ordered: true` stops on the first error; `ordered: false` continues inserting remaining valid documents.",
  },
  {
    id: 2,
    question: "What does `find()` return vs `findOne()`?",
    answer:
      "`find()` returns a Cursor (lazy pointer to matching results—needs `.toArray()` in the Node.js driver); `findOne()` returns a single document object directly, or `null` if no document matches.",
  },
  {
    id: 3,
    question: "What is the difference between `matchedCount` and `modifiedCount` in `updateOne()`?",
    answer:
      "`matchedCount` is the number of documents matching the filter; `modifiedCount` is how many actually changed on disk. If you `$set` a field to the exact value it already holds, `matchedCount` is 1 and `modifiedCount` is 0.",
  },
  {
    id: 4,
    question: "Why should you use `$inc` instead of reading a number in Node.js, adding 1, and calling `$set`?",
    answer:
      "`$inc` executes atomically inside MongoDB. Reading and writing with `$set` creates a race condition where concurrent requests overwrite each other and lose counts.",
  },
  {
    id: 5,
    question: "What happens if you pass `{ upsert: true }` to `updateOne()`, and what does `$setOnInsert` do?",
    answer:
      "If a match exists, MongoDB updates it; if no match exists, MongoDB inserts a new document combining filter equality fields and update operators. `$setOnInsert` sets fields (like `createdAt`) ONLY when an insert occurs, never overwriting them on updates.",
  },
  {
    id: 6,
    question: "Why is `$elemMatch` important when querying arrays of objects?",
    answer:
      "Without `$elemMatch`, conditions like `{ 'items.sku': 'A', 'items.qty': { $gt: 5 } }` can match a document where one element has `sku: 'A'` and a DIFFERENT element has `qty: 6`. `$elemMatch` forces all conditions to match the SAME array element.",
  },
  {
    id: 7,
    question: "What is the difference between `{ phone: null }`, `{ phone: { $exists: false } }`, and `{ phone: { $type: 'null' } }`?",
    answer:
      "`{ phone: null }` matches BOTH documents where `phone` is `null` AND documents missing the `phone` key. `{ $exists: false }` matches ONLY missing keys. `{ $type: 'null' }` matches ONLY documents where `phone` exists and equals `null`.",
  },
  {
    id: 8,
    question: "How does `{ 'address.city': 'Pune' }` differ from `{ address: { city: 'Pune' } }` in `$set`?",
    answer:
      "Dot notation (`'address.city'`) updates ONLY `city` while preserving `street` and `zip`. Passing a plain object `{ address: { city: 'Pune' } }` replaces the entire `address` subdocument, wiping out sibling fields.",
  },
  {
    id: 9,
    question: "What does the positional `$` operator do in array updates?",
    answer:
      "`$` updates the FIRST array element that matched the query filter (e.g., filter `{ 'items.sku': 'PEN' }` + `{ $set: { 'items.$.qty': 3 } }`). Using `$` without matching the array in the filter throws an error.",
  },
  {
    id: 10,
    question: "What is the one exception when mixing inclusion (`1`) and exclusion (`0`) in projection?",
    answer:
      "You cannot mix `1` and `0` in the same projection EXCEPT `_id: 0`, which can be excluded alongside included fields: `{ name: 1, email: 1, _id: 0 }`.",
  },
  {
    id: 11,
    question: "Why does `.skip(100000).limit(20)` get slow, and what should you use instead?",
    answer:
      "MongoDB still scans and discards all 100,000 skipped entries before returning 20. Instead, use cursor/keyset pagination (`db.orders.find({ _id: { $lt: lastSeenId } }).sort({ _id: -1 }).limit(20)`), which jumps directly via an index in O(log n).",
  },
  {
    id: 12,
    question: "What happens if you write `.find().limit(5).sort({ createdAt: -1 })`?",
    answer:
      "MongoDB ALWAYS applies `.sort()` BEFORE `.limit()`, regardless of chaining order—so you still get the newest 5 documents.",
  },
  {
    id: 13,
    question: "How do `$[]` and `arrayFilters` (`$[elem]`) differ from positional `$`?",
    answer:
      "Positional `$` updates ONLY the first matching array element. `$[]` updates ALL elements in the array, while `$[elem]` combined with `arrayFilters: [{ 'elem.qty': { $gt: 2 } }]` updates ALL elements matching a condition.",
  },
];

console.log(`Loaded ${questions.length} CRUD & Operators interview questions.`);
questions.forEach((q) => console.log(`${q.id}. ${q.question}\n   -> ${q.answer}\n`));
