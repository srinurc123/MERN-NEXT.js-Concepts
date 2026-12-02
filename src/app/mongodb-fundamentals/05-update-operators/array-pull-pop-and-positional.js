/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Array Removal & Positional Operators: $pull, $pullAll, $pop, and $
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * - `$pull`: Removes ALL array elements matching a value or condition.
 * - `$pullAll`: Removes multiple exact values from an array.
 * - `$pop`: Removes either the FIRST (`-1`) or LAST (`1`) element of an array.
 * - `$` (positional operator): Updates the FIRST array element matched in the query filter.
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Removing an item from a shopping cart, un-liking a post (`$pull`), removing old
 * queue items (`$pop`), or changing the `qty` of ONE specific item inside a cart (`$`)
 * without overwriting other cart items.
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Allows surgical removal or in-place editing of specific array items inside MongoDB
 * without sending the whole array over the network.
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Crossing out "Milk" wherever it appears on your shopping list (`$pull`), tearing off
 * the bottom item (`$pop: 1`), or pointing your finger (`$`) at "2x Bread" and changing 2 to 3.
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // mongosh:
 * db.posts.updateOne({ _id: "p1" }, { $pull: { likedBy: "user_9" } });
 * db.carts.updateOne(
 *   { userId: "u1" },
 *   { $pull: { items: { sku: "PEN" } } } // remove object element by field!
 * );
 * db.logs.updateOne({ _id: "l1" }, { $pop: { entries: -1 } }); // remove first
 *
 * // Positional `$` updates the element matched by filter:
 * db.carts.updateOne(
 *   { userId: "u1", "items.sku": "BOOK" },
 *   { $set: { "items.$.qty": 5 } }
 * );
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Simulation)
// ============================================================
const cart = {
  _id: "c1",
  userId: "u1",
  tags: ["promo", "vip", "legacy", "temp"],
  items: [
    { sku: "BOOK", qty: 1, price: 400 },
    { sku: "PEN", qty: 3, price: 20 },
  ],
};

// Example 1: Positional `$` simulation — update qty of "BOOK" ONLY
const bookIdx = cart.items.findIndex((i) => i.sku === "BOOK");
if (bookIdx !== -1) cart.items[bookIdx].qty = 5; // "items.$.qty": 5
console.log("Example 1 (After positional $ update):", cart.items);

// Example 2: $pull removes object matching { sku: "PEN" }
cart.items = cart.items.filter((i) => i.sku !== "PEN");
console.log("Example 2 (After $pull PEN):", cart.items);

// Example 3: $pullAll removes ["legacy", "temp"], $pop: 1 removes last tag
cart.tags = cart.tags.filter((t) => !["legacy", "temp"].includes(t));
cart.tags.pop(); // simulates $pop: 1 (or shift() for $pop: -1)
console.log("Example 3 (Remaining tags):", cart.tags);

// Example 4: `$[]` (all elements) vs `$[elem]` with `arrayFilters`
// mongosh: db.carts.updateOne({ userId: "u1" }, { $inc: { "items.$[].price": 10 } }); // ALL elements
// mongosh: db.carts.updateOne(
//   { userId: "u1" },
//   { $set: { "items.$[elem].discounted": true } },
//   { arrayFilters: [{ "elem.qty": { $gte: 2 } }] } // ONLY matching elements!
// );
cart.items.forEach((item) => {
  if (item.qty >= 2) item.discounted = true;
});
console.log("Example 4 (arrayFilters $[elem] simulation):", cart.items);

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. Positional `$` requires matching the array field in the query filter (`"items.sku": "BOOK"`).
 *    MongoDB remembers the matched index and sets `"items.$.qty": 5`.
 * 2. `$pull: { items: { sku: "PEN" } }` deletes any subdocument inside `items` where `sku === "PEN"`.
 * 3. `$pullAll` accepts a flat list of exact values to strip out.
 * 4. `$pop: 1` removes the tail element; `$pop: -1` removes the head element.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Example 1 (After positional $ update): [ { sku: 'BOOK', qty: 5, price: 400 }, { sku: 'PEN', qty: 3, price: 20 } ]
 * Example 2 (After $pull PEN): [ { sku: 'BOOK', qty: 5, price: 400 } ]
 * Example 3 (Remaining tags): [ 'promo' ]
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Cart item quantity update (`$` operator) and item removal (`$pull`).
 * - Unfollowing a user (`$pull: { followers: myId }`).
 * - Updating a specific comment inside a post (`"comments._id": cid` -> `$set: { "comments.$.text": ... }`).
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Using positional `$` WITHOUT putting the array condition in the `filter`!
 *   MongoDB throws an error if the array field wasn't matched in the query filter.
 * - Thinking `$` updates ALL matching array elements—`$` only updates the FIRST match!
 *   Use `$[]` (all elements) or `$[elem]` with `arrayFilters` to update multiple matches.
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: Difference between `$` and `$[]`?
 *   A: `$` updates only the FIRST array element matching the query filter; `$[]` updates ALL elements
 *      in the array (or combine `$[elem]` with `arrayFilters` for multiple conditional matches).
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - `$pull`: remove items matching a value or condition.
 * - `$pullAll`: remove exact values from a list.
 * - `$pop`: `1` (last) or `-1` (first).
 * - `$`: update first matched array item (must appear in query filter!).
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Write a `mongosh` query to increment `votes` by 1 on answer `_id: "a2"` inside `question.answers`.
 */
