/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * $lookup Stage (Left Outer Joins in MongoDB)
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * `$lookup` performs a left outer join between the current collection and another
 * collection in the same database, placing matched documents into a new array field!
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * When data is referenced across collections (e.g., `orders` holds `userId` while
 * `users` holds `name` and `email`), `$lookup` combines them in ONE database call.
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Avoids writing manual multi-query stitching in Node.js for reports or API responses
 * that need fields from a related collection.
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Going down a list of Order slips (`localField: "userId"`) and stapling the matching
 * Customer Card (`foreignField: "_id"`) from the Users cabinet (`from: "users"`) onto each order.
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * db.orders.aggregate([
 *   { $match: { status: "paid" } },
 *   {
 *     $lookup: {
 *       from: "users",          // target collection to join
 *       localField: "userId",   // field in `orders`
 *       foreignField: "_id",    // field in `users`
 *       as: "customer"          // output array field name!
 *     }
 *   },
 *   { $unwind: { path: "$customer", preserveNullAndEmptyArrays: true } } // flatten 1-item array
 * ]);
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Simulation)
// ============================================================
const orders = [
  { _id: "ord_1", userId: "u1", total: 1200 },
  { _id: "ord_2", userId: "u999", total: 500 }, // missing user -> still kept (LEFT join!)
];

const users = [
  { _id: "u1", name: "Asha", email: "asha@ex.com" },
  { _id: "u2", name: "Rohan", email: "rohan@ex.com" },
];

// Simulate $lookup
const withCustomerArray = orders.map((order) => ({
  ...order,
  customer: users.filter((u) => u._id === order.userId), // always an ARRAY!
}));
console.log("Example 1 (Raw $lookup returns an ARRAY):", withCustomerArray);

// Simulate $unwind with preserveNullAndEmptyArrays: true to turn `customer` into a single object
const flattened = withCustomerArray.map((o) => ({
  _id: o._id,
  total: o.total,
  customer: o.customer[0] || null,
}));
console.log("Example 2 (After $unwind preserveNullAndEmptyArrays):", flattened);

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. `$lookup` checks every order's `localField` (`userId`) against `users._id` (`foreignField`).
 * 2. Even for a 1-to-1 match (`u1`), `$lookup` ALWAYS creates an array `as: "customer": [{...}]`.
 * 3. Because it's a LEFT outer join, `ord_2` (`u999`) stays in the output with `customer: []`.
 * 4. Chaining `$unwind` with `preserveNullAndEmptyArrays: true` converts `[obj]` -> `obj`
 *    without accidentally dropping `ord_2`!
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Example 1 (Raw $lookup returns an ARRAY): [
 *   { _id: 'ord_1', userId: 'u1', total: 1200, customer: [ { _id: 'u1', name: 'Asha', email: 'asha@ex.com' } ] },
 *   { _id: 'ord_2', userId: 'u999', total: 500, customer: [] }
 * ]
 * Example 2 (After $unwind preserveNullAndEmptyArrays): [
 *   { _id: 'ord_1', total: 1200, customer: { _id: 'u1', name: 'Asha', email: 'asha@ex.com' } },
 *   { _id: 'ord_2', total: 500, customer: null }
 * ]
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Populating author details on posts or customer info on order tables.
 * - Pipeline `$lookup` (`let` + `pipeline`) to filter/project inside the join so `passwordHash` isn't fetched:
 *   {
 *     $lookup: {
 *       from: "users",
 *       let: { uid: "$userId" },
 *       pipeline: [
 *         { $match: { $expr: { $eq: ["$_id", "$$uid"] } } },
 *         { $project: { name: 1, email: 1 } }
 *       ],
 *       as: "customer"
 *     }
 *   }
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Expecting `customer` to be an object instead of an array right after `$lookup`!
 * - Forgetting to index `foreignField` in the `from` collection -> makes `$lookup` very slow!
 * - Overusing `$lookup` on every request because of SQL habits (consider embedding or Extended Reference).
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: What kind of SQL JOIN does `$lookup` behave like?
 *   A: A LEFT OUTER JOIN—documents from the left collection are preserved even if no match exists
 *      in the `from` collection (producing an empty `[]` array).
 * - Q: What data type is the `as` field created by `$lookup`?
 *   A: Always an Array (even when matching a unique `_id`).
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - `from`, `localField`, `foreignField`, `as`.
 * - Acts like a LEFT OUTER JOIN; output is always an array.
 * - Index `foreignField` (and `localField` if matching early).
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Write a `$lookup` pipeline on `comments` joining `users` by `authorId` -> `_id`,
 *    then `$project` away sensitive fields.
 */
