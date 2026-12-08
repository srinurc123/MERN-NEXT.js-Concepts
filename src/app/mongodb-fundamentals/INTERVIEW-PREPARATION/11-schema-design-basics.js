/*
===============================================================================
  FILE: 11-schema-design-basics.js
  TOPICS: Embedding vs Referencing, Data Modeling (1:1, 1:Few, 1:Many, Many:Many)
  QUESTIONS:
   21. Embedding vs referencing
   22. Modeling one-to-one, one-to-many and many-to-many relationships
===============================================================================
*/

// ============================================================================
// QUESTION 21: Embedding vs referencing (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests MongoDB's single most important design skill: deciding whether related data
   lives INSIDE the parent document (denormalized embedding) or in a SEPARATE collection
   (normalized referencing).

3. What problem it solves:
   Balances ultra-fast single-query reads (embedding) against avoiding the 16 MB limit,
   unbounded array growth, and stale duplicated updates (referencing).

4. Explanation in simple English:
   - **Rule of thumb**: *"Data that is accessed together should be stored together."*
   - **Embed (Denormalize)** when:
     1) Relationship is 1:1 or **1:Few** (bounded! e.g., 1–10 addresses, 5 order line items).
     2) Child data is always read/displayed alongside the parent.
     3) You want a point-in-time snapshot (e.g., product price at the moment an order was placed) OR single-document atomic updates!
   - **Reference (Normalize)** when:
     1) Relationship is **1:Many (unbounded)** or **1:Millions** (e.g., a post with 50,000 comments, sensor logs).
     2) Child data is frequently updated independently or shared across many parents (e.g., `author` profile across 500 blog posts).
     3) Embedding would risk exceeding the **16 MB document size limit** or create huge multikey index rewrites.

5. Sample data (`use modeling_db`):
*/
const embeddedOrderExample = {
  _id: "ord101",
  userId: "u1", // Referenced: user profile lives in `users` collection
  shippingAddress: { city: "Pune", pin: "411001" }, // Embedded: 1:1 snapshot for this order
  items: [
    // Embedded: bounded 1:Few snapshot of price at checkout time
    { productId: "p1", name: "Keyboard", priceAtPurchase: 120, qty: 1 },
  ],
};

/*
6. Query / code (mongosh + Wrong vs Right modeling):

   // --- mongosh (fresh database setup) ---
   use modeling_db;

   // WRONG WAY: Embedding 100,000 comments inside a `posts` document!
   // - Bloats every post read even when showing only post title
   // - Hits 16 MB BSON limit -> writes crash!
   // db.posts.insertOne({ _id: "post1", title: "Hello", comments: [ /* thousands of comments! *\/ ] });

   // RIGHT WAY (Hybrid): Embed bounded `shippingAddress` + `items` snapshot in `orders`,
   // while referencing `users` by `userId` and putting unbounded comments in a `comments` collection!
   db.users.insertOne({ _id: "u1", name: "Aarav", email: "aarav@example.com" });
   db.orders.insertOne({
     _id: "ord101",
     userId: "u1",
     shippingAddress: { city: "Pune", pin: "411001" },
     items: [{ productId: "p1", name: "Keyboard", priceAtPurchase: 120, qty: 1 }]
   });

   // Single fast query gets the whole order + address + items with ZERO joins!
   db.orders.findOne({ _id: "ord101" });

   // --- Node.js (`mongodb` driver) equivalent ---
   // const order = await db.collection("orders").findOne({ _id: "ord101" });

7. Expected output:
   `db.orders.findOne({ _id: "ord101" })` returns the complete order with `shippingAddress` and `items`
   in **1 single database round-trip**!

8. How it works internally:
   - Embedded data lives contiguously inside the same BSON record on disk/WiredTiger cache—zero random seeks or `$lookup` joins needed.
   - Referenced data avoids rewriting a massive parent document on every child edit and prevents WiredTiger document reallocation + huge multikey index updates.

9. Edge cases and gotchas:
   - **Data staleness on embedded copies**: If you embed `productName` inside an order, that's GOOD for historical receipts—but if you embed `authorName` inside 10,000 posts, renaming the author requires a bulk `updateMany` across 10,000 posts!
   - **Unbounded arrays**: Even 5,000 small objects in an array degrades `$push` and multikey index performance long before hitting 16 MB.

10. Performance notes:
    - Embedded reads: **1 query, O(log n) on `_id`**.
    - Referenced reads: either **2 queries** (`findOne(order)` + `findOne(user)`), **$lookup**, or **Extended Reference** (cache `authorName` alongside `authorId`!).
    - SQL comparison: SQL normalizes almost everything into separate tables + Foreign Keys; MongoDB denormalizes bounded aggregates into one document.

11. Common follow-up questions:
    - Q: Why should order `items` embed `priceAtPurchase` instead of only referencing `products._id`?
      A: If the product price increases next month, referencing live product price would retroactively alter past order receipts!
    - Q: What happens if a growing embedded array hits 16 MB?
      A: MongoDB rejects the write with `DocumentTooLarge` (`BSONObj size exceeds 16777216 bytes`)!
    - Q: Is it okay to mix embedding and referencing in the same document?
      A: Yes—most real-world MongoDB schemas are hybrid (e.g., `orders` embeds `items` and `shippingAddress` while referencing `userId`).

12. Mistakes to avoid:
    - Blindly embedding unbounded arrays (`comments`, `logs`, `followers`) inside parent documents.
    - Blindly normalizing everything into separate SQL-style tables and using `$lookup` on every single API endpoint.

13. One-line answer:
    "Embed when data is bounded (1:1 or 1:Few), read together, or needs a snapshot/atomic update; reference when arrays can grow unboundedly (1:Many/Millions), data is shared, or updates happen independently."
*/


// ============================================================================
// QUESTION 22: Modeling one-to-one, one-to-many and many-to-many relationships (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests concrete schema modeling across all cardinality types (1:1, 1:Few, 1:Many,
   1:Squillions, Many:Many) without falling into SQL-only habits or 16 MB traps.

3. What problem it solves:
   Gives repeatable blueprints for structuring Users & Profiles, Authors & Books,
   Posts & Comments, and Students & Courses in MongoDB.

4. Explanation in simple English:
   - **1:1 (User <-> Profile)**: **Embed** inside the parent (`user.profile`), UNLESS one half is huge or rarely needed (e.g. `resumePdf` -> separate collection with `userId` unique index).
   - **1:Few (User -> 2–5 Addresses)**: **Embed** array inside `user.addresses`.
   - **1:Many / 1:Millions (Post -> 10,000 Comments, Host -> 10M Logs)**: **Child-referencing**! Store `postId` on each `comment` document (never put 10,000 IDs inside `post.commentIds`!).
   - **Many:Many (Students <-> Courses, Products <-> Categories)**:
     - If one side is small/bounded (e.g., a Movie has <= 20 Genres): store `genreIds: [...]` array on the Movie.
     - If BOTH sides can be large OR the relationship has extra attributes (`enrolledAt`, `grade`): use a **Junction / Bridge collection** (`enrollments: { studentId, courseId, grade }`)!

5. Sample data (`use school_db`):
*/
const sampleRelationships = {
  oneToOne: { _id: "u1", name: "Aarav", profile: { bio: "JS Dev", github: "aarav" } },
  oneToManyChildRef: { _id: "com1", postId: "post1", author: "Priya", text: "Great post!" },
  manyToManyBridge: { _id: "enr1", studentId: "s1", courseId: "c101", grade: "A", enrolledAt: new Date("2026-04-01") },
};

/*
6. Query / code (mongosh + Node.js driver):

   // --- mongosh (fresh database setup) ---
   use school_db;

   // 1:1 Embedded
   db.users.insertOne({ _id: "u1", name: "Aarav", profile: { bio: "JS Dev", github: "aarav" } });

   // 1:Many (Child-Referencing: each comment points UP to `postId`)
   db.posts.insertOne({ _id: "post1", title: "MongoDB Relationships" });
   db.comments.insertMany([
     { _id: "com1", postId: "post1", author: "Priya", text: "Super clear!", createdAt: ISODate("2026-04-01T10:00:00Z") },
     { _id: "com2", postId: "post1", author: "Rohan", text: "Thanks!", createdAt: ISODate("2026-04-01T10:05:00Z") }
   ]);
   db.comments.createIndex({ postId: 1, createdAt: -1 }); // Fast paginated comments!

   // Many:Many with relationship metadata -> Junction collection (`enrollments`)
   db.students.insertOne({ _id: "s1", name: "Neha" });
   db.courses.insertOne({ _id: "c101", title: "Distributed Systems" });
   db.enrollments.insertOne({ _id: "enr1", studentId: "s1", courseId: "c101", grade: "A", enrolledAt: ISODate("2026-04-01T00:00:00Z") });
   // Prevent duplicate enrollment for the same student + course!
   db.enrollments.createIndex({ studentId: 1, courseId: 1 }, { unique: true });

   // Query courses for student s1 via $lookup
   db.enrollments.aggregate([
     { $match: { studentId: "s1" } },
     { $lookup: { from: "courses", localField: "courseId", foreignField: "_id", as: "course" } },
     { $unwind: "$course" },
     { $project: { _id: 0, courseTitle: "$course.title", grade: 1 } }
   ]);

   // --- Node.js (`mongodb` driver) equivalent ---
   // const latestComments = await db.collection("comments")
   //   .find({ postId: "post1" })
   //   .sort({ createdAt: -1 })
   //   .limit(20)
   //   .toArray();

7. Expected output:
   - `db.comments.find({ postId: "post1" }).sort({ createdAt: -1 })` returns `[ com2, com1 ]` using `IXSCAN`.
   - `db.enrollments.aggregate(...)` returns `[ { grade: "A", courseTitle: "Distributed Systems" } ]`.

8. How it works internally:
   - Child-referencing keeps `posts` documents tiny and fixed-size while allowing infinite horizontal pagination of `comments` via `{ postId: 1, createdAt: -1 }`.
   - In `enrollments`, `{ studentId: 1, courseId: 1 }, { unique: true }` both accelerates student-side lookups AND enforces uniqueness; adding `{ courseId: 1, studentId: 1 }` speeds up reverse course-roster queries.

9. Edge cases and gotchas:
   - **Parent-referencing an unbounded array (`post.commentIds: [id1, id2, ...]`)**: STILL bad at huge scale—storing 1,000,000 ObjectIds hits 16 MB (`1M * 12 bytes = 12 MB` just for IDs!) and bloats multikey indexes. Always put `postId` on the child (`comments`)!
   - **Cascade delete**: Deleting `post1` does NOT automatically delete `comments` in MongoDB—delete child comments explicitly (or in a transaction / background cleanup job).

10. Performance notes:
    - Index `{ postId: 1, createdAt: -1 }` for 1:Many child pagination; index `{ studentId: 1, courseId: 1 }` (unique) + `{ courseId: 1 }` for Many:Many bidirectional lookups.
    - SQL comparison: Junction table `enrollments(student_id, course_id, grade, PRIMARY KEY(student_id, course_id))`.

11. Common follow-up questions:
    - Q: Why store `postId` on `comments` instead of `commentIds: [...]` on `posts`?
      A: Because `commentIds` grows without bound (hurting writes, multikey indexes, and eventually hitting 16 MB), whereas `postId` on `comments` scales to billions of comments and paginates natively!
    - Q: What if you want to show the *latest 3 comments* directly when fetching a post without a second query?
      A: Combine Child Referencing with the **Subset Pattern** (store the newest 3 comments embedded in `post.recentComments` and the full history in `comments`)!
    - Q: When is a Many:Many bridge collection overkill?
      A: When one side is strictly small and has no edge attributes (e.g., `article.tags: ["mongo", "nosql"]`—no bridge collection needed!).

12. Mistakes to avoid:
    - Putting unbounded arrays of child ObjectIds on the parent document (`1:Squillions`).
    - Forgetting a compound unique index `{ studentId: 1, courseId: 1 }` on a Many:Many bridge collection.

13. One-line answer:
    "Embed 1:1 and bounded 1:Few relationships; use child-referencing (`parentId` on the child) for unbounded 1:Many; and model Many:Many with a bounded ID array or a junction collection (with a unique compound index) when edge metadata or large scale exists."
*/

if (require.main === module) {
  console.log("11-schema-design-basics loaded:");
  console.log("Embedded order keys:", Object.keys(embeddedOrderExample));
  console.log("Relationship models:", Object.keys(sampleRelationships));
}
