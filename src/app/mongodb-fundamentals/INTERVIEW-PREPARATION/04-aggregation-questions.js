/**
 * ============================================================
 * INTERVIEW PREPARATION — 04: AGGREGATION QUESTIONS
 * ============================================================
 */

const questions = [
  {
    id: 1,
    question: "What is the Aggregation Pipeline and how does it work?",
    answer:
      "An aggregation pipeline (`collection.aggregate([stage1, stage2, ...])`) processes documents through a sequential series of stages inside MongoDB. Each stage transforms the documents and passes the result to the next stage.",
  },
  {
    id: 2,
    question: "Why should `$match` and `$sort` usually be placed at the very start of a pipeline?",
    answer:
      "Filtering early shrinks the number of documents entering heavier stages (`$group`, `$unwind`, `$lookup`), and ONLY leading `$match` / `$sort` stages (before transformative stages) can utilize standard collection indexes.",
  },
  {
    id: 3,
    question: "In `$group`, what does `{ _id: null }` do, and how do you count documents?",
    answer:
      "`_id: null` puts ALL incoming documents into a single bucket to calculate overall totals/averages. To count documents per group, use `{ count: { $sum: 1 } }` (adding `1` for every document in the bucket).",
  },
  {
    id: 4,
    question: "How do you write SQL's `WHERE ... GROUP BY ... HAVING ...` in MongoDB?",
    answer:
      "First `$match` (SQL `WHERE`) -> then `$group` (SQL `GROUP BY`) -> then a second `$match` on the grouped result fields (SQL `HAVING`, e.g. `{ $match: { totalSpent: { $gte: 5000 } } }`).",
  },
  {
    id: 5,
    question: "What does `$unwind` do, and what happens to documents with an empty `[]` array?",
    answer:
      "`$unwind` flattens an array field, outputting one document per array element. By default, documents where the array is `[]`, `null`, or missing are DROPPED unless you set `{ path: '$field', preserveNullAndEmptyArrays: true }`.",
  },
  {
    id: 6,
    question: "How does `$lookup` work and what type is the output field?",
    answer:
      "`$lookup` performs a LEFT OUTER JOIN between the pipeline collection and another collection in the same database (`from`, `localField`, `foreignField`, `as`). Its output `as` field is ALWAYS an array (empty `[]` if no match was found).",
  },
  {
    id: 7,
    question: "What is the difference between `$project` and `$addFields` (`$set`)?",
    answer:
      "`$project` reshapes documents by keeping ONLY the fields you explicitly list (`1` or computed expressions)—except `_id`, which is still included by default unless `_id: 0`. `$addFields` keeps all existing fields and just adds or updates specific computed fields.",
  },
  {
    id: 8,
    question: "Does `$group` preserve input sort order?",
    answer:
      "No. `$group` scrambles document order, so you must place `$sort` AFTER `$group` if you want sorted summary buckets (like Top 5 categories).",
  },
  {
    id: 9,
    question: "What is the difference between `$push` and `$addToSet` inside `$group`?",
    answer:
      "`$push` collects all values from every document in the group (allowing duplicates); `$addToSet` collects only distinct/unique values.",
  },
  {
    id: 10,
    question: "Why do you see `$fieldName` vs `fieldName` in aggregation stages?",
    answer:
      "When referencing the VALUE of a field inside expressions (`$sum: '$amount'`, `_id: '$city'`, `$multiply: ['$price', '$qty']`), prefix with `$`. As an object key (`{ $sort: { total: -1 } }`), no `$` is used.",
  },
];

console.log(`Loaded ${questions.length} Aggregation interview questions.`);
questions.forEach((q) => console.log(`${q.id}. ${q.question}\n   -> ${q.answer}\n`));
