/**
 * ============================================================
 * INTERVIEW PREPARATION — 10: REAL-WORLD SCENARIOS
 * ============================================================
 */

const scenarios = [
  {
    id: 1,
    scenario: "Designing an E-Commerce Database (Users, Products, Carts, Orders)",
    solution:
      "Separate collections for `users`, `products`, `carts`, and `orders`. Inside `orders`, EMBED `shippingAddress` and `items` (freezing `title` and `priceAtPurchase` as a snapshot so future product price changes don't corrupt past invoices!). Deduct `products.stock` atomically (`stock: { $gte: qty }`) or inside a transaction.",
  },
  {
    id: 2,
    scenario: "A Blog Post with 200,000 Comments Gets Slow on Page Load",
    solution:
      "Move `comments` out of the `posts` document into its own `comments` collection `{ _id, postId, authorId, text, createdAt }`. Create a compound index `{ postId: 1, createdAt: -1 }` to paginate comments cleanly, and store `commentCount` on `posts` updated via `$inc`.",
  },
  {
    id: 3,
    scenario: "Signup Endpoint Allows Two Duplicate Accounts with Same Email Under High Load",
    solution:
      "Checking `findOne()` before `insertOne()` fails under concurrent race conditions. Normalize email (`trim().toLowerCase()`), add a unique index `{ email: 1 }, { unique: true }`, and catch `err.code === 11000` to return HTTP `409 Conflict`.",
  },
  {
    id: 4,
    scenario: "Orders Page Takes 3 Seconds When Filtering by `userId` + `status` and Sorting by `createdAt`",
    solution:
      "Run `.explain('executionStats')` to confirm `COLLSCAN` or in-memory `SORT`. Apply the ESR rule to create `{ userId: 1, status: 1, createdAt: -1 }` so MongoDB uses `IXSCAN` without sorting in memory (or `{ userId: 1, createdAt: -1 }` if `status` isn't in the filter).",
  },
  {
    id: 5,
    scenario: "Storing OTP Codes or Sessions That Should Auto-Expire After 10 Minutes",
    solution:
      "Store `createdAt: new Date()` on each OTP/session document and create a TTL index: `db.otps.createIndex({ createdAt: 1 }, { expireAfterSeconds: 600 })`. MongoDB deletes expired documents automatically in the background.",
  },
  {
    id: 6,
    scenario: "Next.js App Exhausts MongoDB Atlas Connection Limit During Local Development",
    solution:
      "In dev mode, HMR reloads API route modules repeatedly and creates new `MongoClient` pools. Cache `globalThis._mongoClientPromise` in `lib/mongodb.js` so only ONE pool is created across reloads.",
  },
];

console.log(`Loaded ${scenarios.length} Real-World MongoDB Scenarios.`);
scenarios.forEach((s) => console.log(`${s.id}. ${s.scenario}\n   -> ${s.solution}\n`));
