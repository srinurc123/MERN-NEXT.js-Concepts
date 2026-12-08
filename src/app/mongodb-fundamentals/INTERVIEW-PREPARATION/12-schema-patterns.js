/*
===============================================================================
  FILE: 12-schema-patterns.js
  TOPICS: Bucket Pattern, Subset Pattern, Computed Pattern, Extended Reference Pattern, Real-World Schemas (E-Commerce, Blog, Chat)
  QUESTIONS:
   23. Common patterns: bucket, subset, computed and extended reference
   24. Design a schema for an e-commerce app, a blog and a chat app
===============================================================================
*/

// ============================================================================
// QUESTION 23: Common patterns: bucket, subset, computed and extended reference (Medium / Hard)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests senior-level MongoDB schema design patterns that solve real scaling bottlenecks
   (RAM pressure, 16 MB limits, expensive aggregations, and repeated `$lookup` joins).

3. What problem it solves:
   Eliminates runtime `$lookup`s, keeps hot RAM working-set tiny, reduces time-series
   document/index count by 60x+, and avoids re-running `SUM`/`COUNT` on every page view.

4. Explanation in simple English:
   - **1. Bucket Pattern**: Group many small time-series/log/chat events into fixed-size chunks
     (e.g., 1 document = 1 hour of sensor readings or 50 chat messages, tracking `count` + `measurements: [...]`).
     Cuts index size and document count dramatically while staying well under 16 MB!
   - **2. Subset Pattern**: Keep ONLY the most frequently viewed portion embedded (e.g., top 5 reviews
     on a `product`, or last 20 messages) while storing the full archive in a separate collection.
     Keeps hot documents small so more products fit in WiredTiger RAM!
   - **3. Computed Pattern**: Pre-calculate expensive totals/averages (`totalReviews`, `avgRating`, `dailyRevenue`)
     on write (or via background job) instead of running `$group` on every single read!
   - **4. Extended Reference Pattern**: Duplicate a couple of frequently displayed fields from a referenced
     document (e.g., store `{ author: { _id: "u1", name: "Aarav", avatar: "..." } }` on a blog post)
     so rendering a feed needs ZERO `$lookup` joins!

5. Sample data (`use patterns_db`):
*/
const samplePatterns = {
  bucketDoc: {
    _id: "sensor7_2026-04-01T10",
    sensorId: "sensor7",
    hour: new Date("2026-04-01T10:00:00Z"),
    count: 2,
    sumTemp: 47.5,
    readings: [
      { ts: new Date("2026-04-01T10:01:00Z"), temp: 23.5 },
      { ts: new Date("2026-04-01T10:02:00Z"), temp: 24.0 },
    ],
  },
  subsetAndComputedProduct: {
    _id: "prod1",
    name: "Noise-Cancelling Headphones",
    // Computed pattern: updated incrementally on each new review
    ratingStats: { count: 240, sum: 1080, avg: 4.5 },
    // Subset pattern: latest 3 reviews embedded; full 240 live in `reviews` collection
    recentReviews: [
      { _id: "r240", authorName: "Priya", rating: 5, text: "Crystal clear!" },
    ],
  },
  extendedRefOrder: {
    _id: "ord1",
    // Extended Reference: avoids $lookup to `users` just to show customer name on orders list!
    customer: { _id: "u1", name: "Aarav", email: "aarav@example.com" },
    total: 299,
  },
};

/*
6. Query / code (mongosh demonstrating Bucket + Subset/Computed atomic updates):

   // --- mongosh (fresh database setup) ---
   use patterns_db;

   // 1. Bucket Pattern: upsert into an hourly bucket & update running `count` + `sumTemp` atomically!
   db.sensorBuckets.updateOne(
     { sensorId: "sensor7", hour: ISODate("2026-04-01T10:00:00Z"), count: { $lt: 60 } },
     {
       $push: { readings: { ts: ISODate("2026-04-01T10:03:00Z"), temp: 24.5 } },
       $inc: { count: 1, sumTemp: 24.5 }
     },
     { upsert: true }
   );

   // 2. Subset + Computed Pattern: Insert review in `reviews`, then update `products` recentReviews ($slice: 3) + stats!
   db.products.insertOne({
     _id: "prod1",
     name: "Headphones",
     ratingStats: { count: 1, sum: 5, avg: 5 },
     recentReviews: [{ _id: "r1", authorName: "Aarav", rating: 5, text: "Great!" }]
   });
   db.products.updateOne(
     { _id: "prod1" },
     [
       {
         $set: {
           "ratingStats.count": { $add: ["$ratingStats.count", 1] },
           "ratingStats.sum": { $add: ["$ratingStats.sum", 4] },
           "ratingStats.avg": {
             $round: [{ $divide: [{ $add: ["$ratingStats.sum", 4] }, { $add: ["$ratingStats.count", 1] }] }, 2]
           },
           recentReviews: {
             $slice: [{ $concatArrays: [[{ _id: "r2", authorName: "Priya", rating: 4, text: "Nice!" }], "$recentReviews"] }, 3]
           }
         }
       }
     ]
   );

   // --- Node.js (`mongodb` driver) equivalent for Bucket ---
   // await db.collection("sensorBuckets").updateOne(
   //   { sensorId: "sensor7", hour: hourStart, count: { $lt: 60 } },
   //   { $push: { readings: { ts: new Date(), temp: 24.5 } }, $inc: { count: 1, sumTemp: 24.5 } },
   //   { upsert: true }
   // );

7. Expected output:
   - `db.sensorBuckets.findOne()` has `count: 1, sumTemp: 24.5, readings: [{ ts: ..., temp: 24.5 }]` (and packs up to 60 readings per single document!).
   - `db.products.findOne({ _id: "prod1" })` now has `ratingStats: { count: 2, sum: 9, avg: 4.5 }` and `recentReviews` capped at 3 newest reviews!

8. How it works internally:
   - Notice the Bucket filter `{ sensorId: "sensor7", hour: ..., count: { $lt: 60 } }`: once a bucket reaches 60 readings, `count < 60` no longer matches, so `upsert: true` seamlessly opens a new bucket document (add a bucket index or seq if multiple buckets per hour)!
   - Aggregation-style update (`[{ $set: ... }]`) computes `avg` server-side atomically from `sum` and `count`.

9. Edge cases and gotchas:
   - **Bucket upsert race without a unique index or sequence**: If two sensors hit `count: 60` simultaneously, check unique constraints or use MongoDB's built-in **Time Series Collections** (`timeseries: { timeField: "ts", metaField: "sensorId" }`) which automate bucketing internally!
   - **Extended Reference staleness**: Only duplicate fields that rarely change (`name`, `avatar`)—and run an async job/Change Stream updating `orders` if `user.name` changes!

10. Performance notes:
    - Bucket pattern can cut RAM working-set and index footprint by 10x–100x on IoT/chat workloads.
    - Computed pattern turns O(N) read-time aggregations into O(1) indexed point reads.

11. Common follow-up questions:
    - Q: When should you use MongoDB's built-in **Time Series Collections** instead of a manual Bucket Pattern?
      A: For IoT, metrics, and financial ticks (MongoDB 5.0+), native Time Series collections handle columnar compression and automatic bucketing for you! Manual bucketing is still great for chat/pagination chunks.
    - Q: What if `user.name` changes when using the Extended Reference Pattern?
      A: Emit an event (or watch a Change Stream on `users`) to run a background `updateMany({ "customer._id": id }, { $set: { "customer.name": newName } })`.
    - Q: Why store BOTH `count` and `sum` in Computed Pattern instead of just `avg`?
      A: You cannot compute a new exact average from `(oldAvg + newVal) / 2`—you need `sum` and `count`!

12. Mistakes to avoid:
    - Trying to update an average with only `avg` stored instead of storing `sum` and `count`.
    - Duplicating rapidly changing fields (like `user.onlineStatus` or `product.stock`) in Extended Reference.

13. One-line answer:
    "Bucket groups many small events into bounded chunks, Subset embeds only hot recent items, Computed pre-aggregates metrics on write, and Extended Reference duplicates key display fields to eliminate read-time `$lookup`s."
*/


// ============================================================================
// QUESTION 24: Design a schema for an e-commerce app, a blog and a chat app (Hard)
// ============================================================================

/*
2. Why interviewers ask this:
   The classic system-design schema round: evaluates how you apply embedding, referencing,
   subset/extended-reference/bucket patterns, and indexes to 3 canonical applications.

3. What problem it solves:
   Designs scalable, query-driven collections that serve the app's hottest reads in 1 query
   while preventing 16 MB overflow and race conditions.

4. Explanation in simple English:
   - **1) E-Commerce App**:
     - `users`: `{ _id, name, email, addresses: [...] }` (1:Few embedded addresses).
     - `products`: `{ _id, sku, title, category, priceCents, stock, specs: {...}, ratingStats: { count, sum, avg } }` (polymorphic `specs` + Computed ratings).
     - `orders`: `{ _id, userId, status, createdAt, shippingAddress: {...}, items: [{ productId, title, unitPriceCents, qty }], totalCents }` (embedded line-item & address **snapshots** so future price/address edits don't alter past orders!).
   - **2) Blog Platform**:
     - `users`: `{ _id, username, bio, avatar }`.
     - `posts`: `{ _id, slug, title, body, tags: [...], author: { _id, username, avatar }, stats: { views, commentsCount }, recentComments: [...] }` (Extended Reference for author + Computed stats + Subset of top 5 comments).
     - `comments`: `{ _id, postId, author: { _id, username }, body, createdAt }` (Child-referenced so posts can have millions of comments!).
   - **3) Chat App (1-on-1 & Group)**:
     - `conversations`: `{ _id, type: "direct" | "group", participantIds: [...], lastMessage: { senderId, text, sentAt }, updatedAt }` (Extended Reference `lastMessage` renders the Inbox list in 1 query!).
     - `messages`: `{ _id, conversationId, senderId, text, createdAt, readBy: [...] }` (indexed `{ conversationId: 1, createdAt: -1 }` for fast reverse-chronological cursor pagination; or Bucketed in groups of 50 for ultra-high scale!).

5. Sample data (`use system_design_db`):
*/
const sampleEcommerceOrder = {
  _id: "ord_901",
  userId: "u1",
  status: "paid",
  shippingAddress: { city: "Bengaluru", pin: "560001" },
  items: [{ productId: "p1", title: "Keyboard", unitPriceCents: 12000, qty: 1 }],
  totalCents: 12000,
  createdAt: new Date("2026-04-01T10:00:00Z"),
};
const sampleBlogPost = {
  _id: "post_1",
  slug: "mongodb-schema-design",
  title: "MongoDB Schema Design",
  author: { _id: "u1", username: "aarav" }, // Extended Reference
  stats: { views: 1500, commentsCount: 42 }, // Computed Pattern
  tags: ["mongodb", "nosql"],
};
const sampleChatConvo = {
  _id: "conv_1",
  participantIds: ["u1", "u2"],
  lastMessage: { senderId: "u2", text: "See you at 5!", sentAt: new Date("2026-04-01T11:00:00Z") },
  updatedAt: new Date("2026-04-01T11:00:00Z"),
};

/*
6. Query / code (mongosh setup + critical indexes & hot queries for all 3 apps):

   // --- mongosh (fresh database setup) ---
   use system_design_db;

   // E-Commerce: setup & atomic stock decrement + order query index
   db.products.insertOne({ _id: "p1", title: "Keyboard", priceCents: 12000, stock: 10 });
   db.orders.insertOne({
     _id: "ord_901", userId: "u1", status: "paid",
     shippingAddress: { city: "Bengaluru", pin: "560001" },
     items: [{ productId: "p1", title: "Keyboard", unitPriceCents: 12000, qty: 1 }],
     totalCents: 12000, createdAt: ISODate("2026-04-01T10:00:00Z")
   });
   db.orders.createIndex({ userId: 1, createdAt: -1 }); // "My Orders" page (ESR!)
   db.orders.find({ userId: "u1" }).sort({ createdAt: -1 }).limit(10);

   // Blog: unique slug + fast paginated comments per post
   db.posts.insertOne({ _id: "post_1", slug: "mongodb-schema-design", title: "MongoDB Schema Design", author: { _id: "u1", username: "aarav" }, stats: { views: 1500, commentsCount: 42 }, tags: ["mongodb", "nosql"] });
   db.posts.createIndex({ slug: 1 }, { unique: true });
   db.comments.insertOne({ _id: "c1", postId: "post_1", author: { _id: "u2", username: "priya" }, body: "Helpful!", createdAt: ISODate("2026-04-01T10:30:00Z") });
   db.comments.createIndex({ postId: 1, createdAt: -1 });
   db.comments.find({ postId: "post_1" }).sort({ createdAt: -1 }).limit(20);

   // Chat: User's Inbox sorted by most recent message + Message history per conversation
   db.conversations.insertOne({ _id: "conv_1", participantIds: ["u1", "u2"], lastMessage: { senderId: "u2", text: "See you at 5!", sentAt: ISODate("2026-04-01T11:00:00Z") }, updatedAt: ISODate("2026-04-01T11:00:00Z") });
   db.conversations.createIndex({ participantIds: 1, updatedAt: -1 }); // Multikey + Sort!
   db.messages.insertOne({ _id: "m1", conversationId: "conv_1", senderId: "u2", text: "See you at 5!", createdAt: ISODate("2026-04-01T11:00:00Z") });
   db.messages.createIndex({ conversationId: 1, createdAt: -1 });

   // Load u1's chat inbox in ONE indexed query (no $lookup needed thanks to `lastMessage`!)
   db.conversations.find({ participantIds: "u1" }).sort({ updatedAt: -1 }).limit(20);

   // --- Node.js (`mongodb` driver) chat send message flow ---
   // async function sendMessage(db, conversationId, senderId, text) {
   //   const now = new Date();
   //   await db.collection("messages").insertOne({ conversationId, senderId, text, createdAt: now });
   //   await db.collection("conversations").updateOne(
   //     { _id: conversationId },
   //     { $set: { lastMessage: { senderId, text, sentAt: now }, updatedAt: now } }
   //   );
   // }

7. Expected output:
   - `db.orders.find({ userId: "u1" }).sort({ createdAt: -1 })` returns `[ ord_901 ]`.
   - `db.comments.find({ postId: "post_1" }).sort({ createdAt: -1 })` returns `[ c1 ]`.
   - `db.conversations.find({ participantIds: "u1" }).sort({ updatedAt: -1 })` returns `[ conv_1 ]` with `lastMessage` preview ready to render!

8. How it works internally:
   - Every hot UI screen (My Orders, Blog Feed, Chat Inbox, Chat Thread) maps to **one single indexed query** (`IXSCAN` with pre-sorted `createdAt`/`updatedAt: -1`), avoiding cross-collection joins and unbounded arrays!

9. Edge cases and gotchas:
   - **E-Commerce Inventory Overselling**: Placing an order MUST decrement `products.stock` atomically (`{ _id, stock: { $gte: qty } }`) inside a multi-document transaction alongside creating the `orders` doc!
   - **Chat Unread Counts**: For group chats with 500 members, don't put `readBy: [500 userIds]` on every message—store a separate `conversationMembers: { conversationId, userId, lastReadAt }` document!
   - **Blog Comments**: Don't embed ALL comments on `posts`; keep only `recentComments` subset if desired and paginate the rest from `comments`.

10. Performance notes:
    - All three designs keep index working sets lean via ESR-ordered compound indexes (`{ userId: 1, createdAt: -1 }`, `{ postId: 1, createdAt: -1 }`, `{ conversationId: 1, createdAt: -1 }`, `{ participantIds: 1, updatedAt: -1 }`).

11. Common follow-up questions:
    - Q: In the Chat App, how do you efficiently track unread message counts for each participant?
      A: Store `{ conversationId, userId, unreadCount, lastReadMessageId }` in a `conversationParticipants` collection (or `unreadCounts` map for small 1:1 chats) and `$inc` on send / reset to `0` on read!
    - Q: In E-Commerce, why store `unitPriceCents` as an integer instead of `120.00` float?
      A: Integer cents (or BSON `Decimal128`) prevent floating-point rounding bugs (`0.1 + 0.2 !== 0.3`).
    - Q: What if a celebrity blog post gets 100,000 likes—should `likedBy` be an array on `posts`?
      A: **No!** Use a separate `likes: { postId, userId }` collection (unique index `{ postId: 1, userId: 1 }`) + a Computed `stats.likesCount` counter on `posts`!

12. Mistakes to avoid:
    - Embedding all chat messages inside `conversations` (hits 16 MB in active chats!) or embedding all reviews/comments inside `products`/`posts`.
    - Forgetting to snapshot `unitPriceCents` and `shippingAddress` inside `orders`.

13. One-line answer:
    "Design MongoDB schemas around access patterns: embed bounded snapshots (order items/addresses), child-reference unbounded streams (comments, messages) with `{ parentId: 1, createdAt: -1 }` indexes, and use Extended Reference + Computed fields (`lastMessage`, `author`, `ratingStats`) so hot screens load in one query."
*/

if (require.main === module) {
  console.log("12-schema-patterns loaded:");
  console.log("Bucket count:", samplePatterns.bucketDoc.count);
  console.log("E-commerce order totalCents:", sampleEcommerceOrder.totalCents);
  console.log("Blog post slug:", sampleBlogPost.slug);
  console.log("Chat lastMessage:", sampleChatConvo.lastMessage.text);
}
