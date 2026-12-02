/**
 * ============================================================
 * INTERVIEW PREPARATION — 03: DATA MODELING QUESTIONS
 * ============================================================
 */

const questions = [
  {
    id: 1,
    question: "What is MongoDB's golden rule of schema design?",
    answer:
      "'Data that is accessed together should be stored together.' Unlike SQL where normalization is the default, MongoDB models around the application's primary read/write access patterns.",
  },
  {
    id: 2,
    question: "When should you embed documents instead of referencing them?",
    answer:
      "Embed for 1:1 data (`user.profile`), bounded 1:Few arrays (`order.items`, < ~100 items), data always read together with the parent, and historical snapshots (freezing item `price` inside an order even if the catalog price changes later).",
  },
  {
    id: 3,
    question: "When should you reference documents in separate collections instead of embedding?",
    answer:
      "Reference when child lists can grow unboundedly (comments on viral posts, IoT logs, followers), when child items need independent pagination/querying, or when shared entities (`users`, `products`) update frequently and shouldn't be duplicated everywhere.",
  },
  {
    id: 4,
    question: "Why shouldn't you embed an unbounded array like `post.comments` inside a `posts` document?",
    answer:
      "Unbounded arrays can exceed MongoDB's 16 MB BSON limit, force constant document relocation on disk as the document grows, and slow down fetching a post summary just because it has 50,000 comments.",
  },
  {
    id: 5,
    question: "How do you model a Many:Many relationship (e.g., Users <-> Courses or Followers) in MongoDB?",
    answer:
      "For small/bounded lists, embed an array of IDs on the bounded side (e.g., `student.enrolledCourseIds`). For scalable Many:Many or when you need relationship metadata (`enrolledAt`, `role`, `grade`), use a dedicated bridge collection (`enrollments` with `{ studentId, courseId }`) backed by a compound unique index.",
  },
  {
    id: 6,
    question: "What is the Extended Reference Pattern, and when is controlled duplication smart?",
    answer:
      "Instead of running `$lookup` on every read, duplicate a few small, rarely changing display fields alongside the reference ID (e.g., storing `author: { _id, name }` inside a post). Only duplicate fields that rarely change, and update them with `updateMany` when they do.",
  },
  {
    id: 7,
    question: "Does MongoDB enforce foreign-key constraints or `ON DELETE CASCADE`?",
    answer:
      "No. MongoDB does not validate that a referenced `_id` exists or automatically delete child documents when a parent is deleted—your application code (or a multi-document transaction) must handle cleanup or soft deletes.",
  },
  {
    id: 8,
    question: "What is the Computed Pattern in MongoDB?",
    answer:
      "Precomputing summary values (like `likesCount`, `commentCount`, or `avgRating`) on the parent document and incrementing them atomically via `$inc` on writes, instead of running an expensive aggregation count on every page view.",
  },
];

console.log(`Loaded ${questions.length} Data Modeling interview questions.`);
questions.forEach((q) => console.log(`${q.id}. ${q.question}\n   -> ${q.answer}\n`));
