/**
 * ============================================================
 * INTERVIEW PREPARATION — 06: VALIDATION, TRANSACTIONS & DRIVER QUESTIONS
 * ============================================================
 */

const questions = [
  {
    id: 1,
    question: "How does MongoDB validate schemas natively without Mongoose?",
    answer:
      "Using `$jsonSchema` inside collection `validator` rules (set via `createCollection` or `collMod`). Failed inserts/updates reject with error code `121` (`Document failed validation`).",
  },
  {
    id: 2,
    question: "What do `validationLevel: 'moderate'` and `validationAction: 'warn'` mean?",
    answer:
      "`validationLevel: 'moderate'` validates new inserts and updates to valid documents, without breaking updates to legacy documents that were already invalid. `validationAction: 'warn'` logs failures instead of rejecting writes—useful before turning on `'error'`.",
  },
  {
    id: 3,
    question: "How do you guarantee a field like `email` is unique under concurrent requests?",
    answer:
      "Create a unique index (`createIndex({ email: 1 }, { unique: true })`), normalize case (`toLowerCase()`), and catch error code `11000` (`E11000`) to return HTTP `409 Conflict`. Relying only on `findOne()` before `insertOne()` has a race condition.",
  },
  {
    id: 4,
    question: "When do you need a multi-document transaction vs single-document atomicity?",
    answer:
      "Writes to ONE document are always atomic in MongoDB (e.g., `findOneAndUpdate` checking `stock >= qty` and applying `$inc`). You only need a multi-document transaction (`session.withTransaction`) when multiple separate documents/collections must succeed or fail together (like transferring money between two account documents).",
  },
  {
    id: 5,
    question: "What are two common mistakes when using MongoDB transactions in Node.js?",
    answer:
      "1) Forgetting to pass `{ session }` into EVERY read/write inside `withTransaction` (queries missing `{ session }` execute outside the transaction!). 2) Running transactions on a standalone local server without initializing a Replica Set.",
  },
  {
    id: 6,
    question: "Why should you reuse a single `MongoClient` instance across your Node.js app?",
    answer:
      "`MongoClient` manages an internal connection pool. Reconnecting per HTTP request adds TLS/auth latency and risks exhausting database connections. In Next.js dev mode, cache the client promise on `globalThis` across HMR reloads.",
  },
  {
    id: 7,
    question: "Name three differences between `mongosh` syntax and the official Node.js `mongodb` driver.",
    answer:
      "1) Node `find()` returns a Cursor requiring `await cursor.toArray()`. 2) Projection in Node goes inside `{ projection: { ... } }` as the 2nd options argument, not a top-level argument. 3) Native `findOneAndUpdate` uses `{ returnDocument: 'after' }` (and v6 returns the doc/null directly).",
  },
  {
    id: 8,
    question: "How should you safely convert an ID from `req.params.id` before querying `_id` in Node.js?",
    answer:
      "Validate both 24-hex format (`/^[a-f\\d]{24}$/i.test(id)`) AND `ObjectId.isValid(id)` before `new ObjectId(id)`—note `bson`'s `ObjectId.isValid()` returns `true` for ANY 12-character string like `'12characters'`! Return HTTP `400` if invalid instead of crashing with `BSONError`.",
  },
  {
    id: 9,
    question: "What is Write Concern (`w: 'majority'`) in MongoDB?",
    answer:
      "Write Concern controls how many replica-set nodes must persist a write before acknowledging success. `w: 'majority'` ensures the primary and a majority of nodes have written the change (preventing rollback data loss during failover).",
  },
];

console.log(`Loaded ${questions.length} Validation, Transactions & Driver interview questions.`);
questions.forEach((q) => console.log(`${q.id}. ${q.question}\n   -> ${q.answer}\n`));
