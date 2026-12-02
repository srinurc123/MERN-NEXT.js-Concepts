/**
 * ============================================================
 * INTERVIEW PREPARATION — 01: MONGODB FUNDAMENTALS QUESTIONS
 * ============================================================
 * Target Level: ~1 Year Experience MERN / Backend Developer
 */

const questions = [
  {
    id: 1,
    question: "What is MongoDB, and why do developers use it?",
    answer:
      "MongoDB is a document-oriented NoSQL database that stores data as JSON-like BSON documents inside collections instead of rigid rows and tables. Developers use it for flexible schemas, natural mapping to JavaScript objects, fast single-document reads/writes, and horizontal scalability.",
  },
  {
    id: 2,
    question: "How do SQL concepts map to MongoDB?",
    answer:
      "Database -> Database, Table -> Collection, Row -> Document (BSON), Column -> Field, Primary Key -> `_id` (ObjectId by default), Foreign Key JOIN -> Embedding or Referencing + `$lookup`.",
  },
  {
    id: 3,
    question: "What is BSON and how is it different from JSON?",
    answer:
      "JSON is a human-readable text format supporting basic types (string, number, boolean, null, array, object). BSON (Binary JSON) is MongoDB's binary storage format—it is faster to parse, encodes length prefixes for quick scanning, and adds rich types like ObjectId, Date, Int32/Int64, Decimal128, and Binary.",
  },
  {
    id: 4,
    question: "What is ObjectId and what information does its 12 bytes contain?",
    answer:
      "ObjectId is MongoDB's default 12-byte unique primary key for `_id`. It consists of: 4 bytes Unix timestamp (seconds), 5 bytes random value per machine/process, and 3 bytes incrementing counter. You can extract creation time via `id.getTimestamp()` and sort roughly by creation time.",
  },
  {
    id: 5,
    question: "Does a database or collection exist immediately when you run `use shop_db` in mongosh?",
    answer:
      "No. MongoDB creates databases and collections lazily—they are only persisted on disk when you insert your first document (or explicitly call `db.createCollection()`).",
  },
  {
    id: 6,
    question: "What is the maximum document size in MongoDB, and why does that limit exist?",
    answer:
      "16 MB per BSON document. It prevents a single oversized document from exhausting server RAM or network bandwidth. For files bigger than 16 MB, store them in object storage (S3/R2) or GridFS and save only the URL/metadata in MongoDB.",
  },
  {
    id: 7,
    question: "Is MongoDB completely schema-less?",
    answer:
      "No—it has a flexible schema by default (different documents in a collection can have different fields), AND you can enforce strict rules at the database level using `$jsonSchema` validation.",
  },
  {
    id: 8,
    question: "Can two documents in the same collection have the same `_id`?",
    answer:
      "No. MongoDB automatically creates a unique index on `_id` for every collection, and `_id` is immutable (cannot be changed after insertion).",
  },
  {
    id: 9,
    question: "When would you choose PostgreSQL/SQL over MongoDB?",
    answer:
      "Choose SQL for heavily normalized relational data with complex multi-table JOINs, strict fixed tabular schemas, or complex financial/ERP reporting; choose MongoDB for hierarchical/evolving documents, fast iteration, catalog/CMS data, and workloads matching embedded documents.",
  },
  {
    id: 10,
    question: "What is MongoDB Atlas vs MongoDB Compass vs mongosh?",
    answer:
      "MongoDB Atlas is the managed cloud hosting service; Compass is the visual desktop GUI to inspect schemas, documents, and indexes; `mongosh` is the official interactive JavaScript command-line shell.",
  },
];

console.log(`Loaded ${questions.length} Fundamentals interview questions.`);
questions.forEach((q) => console.log(`${q.id}. ${q.question}\n   -> ${q.answer}\n`));
