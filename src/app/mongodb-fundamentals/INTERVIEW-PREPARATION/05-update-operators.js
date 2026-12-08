/*
===============================================================================
  FILE: 05-update-operators.js
  TOPICS: Field Update Operators ($set, $unset, $inc, $rename, $min, $max), Array Update Operators ($push, $pull, $addToSet, $pop, $)
  QUESTIONS:
    9. $set, $unset, $inc, $rename, $min and $max
   10. Array update operators ($push, $pull, $addToSet, $pop and the positional $ operator)
===============================================================================
*/

// ============================================================================
// QUESTION 9: $set, $unset, $inc, $rename, $min and $max (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests atomic server-side field updates—especially avoiding race conditions on
   counters (`$inc`) and conditional high/low watermarks (`$min` / `$max`), plus
   safely updating nested fields with dot notation.

3. What problem it solves:
   Incrementing page views/inventory atomically, migrating field names (`$rename`),
   removing deprecated fields (`$unset`), and recording lowest/highest prices or scores
   without reading the document first!

4. Explanation in simple English:
   - **`$set`**: adds or updates specific fields without touching anything else.
   - **`$unset`**: completely deletes a field from the document (`{ $unset: { legacyFlag: "" } }`).
   - **`$inc`**: atomically adds (or subtracts with negative) a number—creates the field if missing!
   - **`$rename`**: renames a field key (`{ $rename: { fullName: "name" } }`).
   - **`$min`**: updates the field ONLY IF the new value is **less than** the existing value (great for `lowestPrice`, `firstSeenAt`).
   - **`$max`**: updates the field ONLY IF the new value is **greater than** the existing value (great for `highScore`, `lastSeenAt`).

5. Sample data (`use metrics_db`):
*/
const samplePlayers = [
  { _id: "pl1", userName: "Aarav", highScore: 120, bestTimeMs: 4500, coins: 50, tempFlag: true },
  { _id: "pl2", userName: "Priya", highScore: 200, bestTimeMs: 3900, coins: 80, profile: { level: 3, rank: "gold" } },
];

/*
6. Query / code (mongosh + Node.js driver + Wrong vs Right nested update):

   // --- mongosh (fresh database setup) ---
   use metrics_db;
   db.players.insertMany([
     { _id: "pl1", userName: "Aarav", highScore: 120, bestTimeMs: 4500, coins: 50, tempFlag: true },
     { _id: "pl2", userName: "Priya", highScore: 200, bestTimeMs: 3900, coins: 80, profile: { level: 3, rank: "gold" } }
   ]);

   // WRONG WAY (Nested Object Overwrite Trap!):
   // db.players.updateOne({ _id: "pl2" }, { $set: { profile: { level: 4 } } }); // WIPES OUT `profile.rank`!

   // RIGHT WAY 1: Use dot notation for nested updates, plus $inc, $unset, $min, $max
   db.players.updateOne(
     { _id: "pl1" },
     {
       $set: { "profile.level": 2 },
       $inc: { coins: -10 },       // Subtract 10 coins atomically (50 -> 40)
       $unset: { tempFlag: "" },   // Remove deprecated field
       $max: { highScore: 150 },   // 150 > 120 -> updates highScore to 150!
       $min: { bestTimeMs: 5000 }  // 5000 < 4500 is false -> keeps 4500!
     }
   );

   // RIGHT WAY 2: Safely update nested field without wiping `rank`, and rename `userName` -> `username`
   db.players.updateMany({}, { $rename: { userName: "username" } });
   db.players.updateOne({ _id: "pl2" }, { $set: { "profile.level": 4 } });

   // --- Node.js (`mongodb` driver) equivalent ---
   // await db.collection("players").updateOne(
   //   { _id: "pl1" },
   //   { $inc: { coins: 25 }, $max: { highScore: 180 }, $min: { bestTimeMs: 4100 } }
   // );

7. Expected output:
   After running the RIGHT WAY updates:
   - `pl1`: `{ _id: "pl1", username: "Aarav", highScore: 150, bestTimeMs: 4500, coins: 40, profile: { level: 2 } }` (`tempFlag` removed!)
   - `pl2`: `{ _id: "pl2", username: "Priya", highScore: 200, bestTimeMs: 3900, coins: 80, profile: { level: 4, rank: "gold" } }` (`rank` preserved!)

8. How it works internally:
   - All operators in a single `updateOne` execute **atomically together** on that document in WiredTiger—no other writer can interleave between `$inc` and `$max`.
   - `$rename` internally performs an `$unset` on the old key and a `$set` on the new key.

9. Edge cases and gotchas:
   - **`$min` / `$max` when the field does NOT exist**: they automatically **set** the field to the passed value!
   - **BSON type comparison in `$min`/`$max`**: if a field is `null` and you run `$max: { score: 10 }`, `10 > null` is true (sets `10`), whereas `$min: { score: 10 }` keeps `null` because BSON `Null < Number`!
   - **`$inc` on missing field**: initializes it to `0 + amount`; **`$inc` on a string** throws an error!
   - **`$rename` on missing field**: does nothing (no-op).

10. Performance notes:
    - Updating values in place (like `$inc: { coins: 1 }`) without changing document size avoids reallocating storage space in WiredTiger.
    - SQL comparison: `UPDATE players SET coins = coins - 10, high_score = GREATEST(high_score, 150), best_time_ms = LEAST(best_time_ms, 5000) WHERE id = 'pl1';`

11. Common follow-up questions:
    - Q: Why is `$inc` safer than reading `coins` in Node.js, adding 10, and writing `$set: { coins: newVal }`?
      A: Two concurrent requests reading `50` would both write `60` (lost update!), whereas two `$inc: { coins: 10 }` calls produce `70` atomically!
    - Q: What happens if you update `{ $set: { profile: { level: 4 } } }` instead of `{ $set: { "profile.level": 4 } }`?
      A: It replaces the entire `profile` object, deleting `profile.rank` and any other sibling subfields!
    - Q: Does `{ $unset: { tempFlag: 0 } }` vs `{ $unset: { tempFlag: "" } }` behave differently?
      A: No—any value passed to `$unset` (`""`, `1`, `0`, `true`) deletes the field.

12. Mistakes to avoid:
    - Overwriting an entire subdocument with `$set: { address: { city: "NYC" } }` instead of `"address.city": "NYC"`.
    - Trying to use two operators on the same field in one update (e.g., `$set` and `$inc` on `coins` -> throws `Updating the path 'coins' would create a conflict`).

13. One-line answer:
    "`$set` updates fields, `$unset` removes them, `$inc` atomically adds/subtracts, `$rename` renames keys, and `$min`/`$max` atomically update only if the new value is smaller or larger than the current value."
*/


// ============================================================================
// QUESTION 10: Array update operators ($push, $pull, $addToSet, $pop and the positional $ operator) (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests mutating array elements inside MongoDB documents without fetching, modifying
   in JavaScript, and writing the whole array back—plus `$push` vs `$addToSet` and
   matching the exact array element with the positional `$` operator.

3. What problem it solves:
   Managing tags, likes, shopping cart items, comments, and capped recent-activity feeds
   atomically on a single document.

4. Explanation in simple English:
   - **`$push`**: appends item(s) to an array (allows duplicates!). Combine with `$each` to push multiple items, and `$slice: -5` to keep only the last 5!
   - **`$addToSet`**: appends ONLY IF the value is NOT already in the array (behaves like a Set; combine with `$each` for multiple unique values).
   - **`$pull`**: removes ALL array elements matching a value or condition (e.g., `{ $pull: { items: { sku: "MOUSE" } } }`).
   - **`$pop`**: removes the **last** element (`1`) or the **first** element (`-1`).
   - **Positional `$` operator**: updates the **FIRST** array element that matched the query filter (`"items.$.qty"`), requiring the array field to appear in the `filter`!
     *(Need to update ALL matching elements? Use `$[<identifier>]` with `arrayFilters`, or `$[]` for every element!)*

5. Sample data (`use cart_db`):
*/
const sampleCarts = [
  {
    _id: "c1",
    tags: ["express", "gift"],
    items: [
      { sku: "LAPTOP", qty: 1, price: 1000 },
      { sku: "MOUSE", qty: 2, price: 25 },
    ],
  },
  {
    _id: "c2",
    tags: ["standard"],
    items: [{ sku: "CABLE", qty: 1, price: 10 }],
  },
];

/*
6. Query / code (mongosh + Node.js driver + Wrong vs Right):

   // --- mongosh (fresh database setup) ---
   use cart_db;
   db.carts.insertMany([
     {
       _id: "c1",
       tags: ["express", "gift"],
       items: [
         { sku: "LAPTOP", qty: 1, price: 1000 },
         { sku: "MOUSE", qty: 2, price: 25 }
       ]
     },
     { _id: "c2", tags: ["standard"], items: [{ sku: "CABLE", qty: 1, price: 10 }] }
   ]);

   // 1. $addToSet with $each (adds "priority" once, skips "express" because it already exists!)
   db.carts.updateOne({ _id: "c1" }, { $addToSet: { tags: { $each: ["express", "priority"] } } });

   // 2. $push with $each + $slice (append and keep only the latest 3 tags)
   db.carts.updateOne({ _id: "c2" }, { $push: { tags: { $each: ["promo", "vip", "weekend"], $slice: -3 } } });

   // 3. WRONG WAY: Using positional `$` without including the array condition in the filter!
   // db.carts.updateOne({ _id: "c1" }, { $inc: { "items.$.qty": 1 } }); // ERROR: positional operator couldn't find match!

   // RIGHT WAY: Filter MUST match `"items.sku"` so `$` knows WHICH element index to update
   db.carts.updateOne(
     { _id: "c1", "items.sku": "MOUSE" },
     { $inc: { "items.$.qty": 1 } }
   );

   // 4. $pull (remove object from array by condition) & $pop (-1 removes first, 1 removes last)
   db.carts.updateOne({ _id: "c1" }, { $pull: { items: { sku: "LAPTOP" } } });
   db.carts.updateOne({ _id: "c2" }, { $pop: { tags: -1 } });

   // --- Node.js (`mongodb` driver) equivalent ---
   // await db.collection("carts").updateOne(
   //   { _id: "c1", "items.sku": "MOUSE" },
   //   { $inc: { "items.$.qty": 1 } }
   // );

7. Expected output:
   - `c1` after `$addToSet`, positional `$inc`, and `$pull`:
     `{ _id: "c1", tags: ["express", "gift", "priority"], items: [{ sku: "MOUSE", qty: 3, price: 25 }] }`
   - `c2` after `$push` (`$slice: -3` -> `["promo", "vip", "weekend"]`) and `$pop: -1` (drops `"promo"`):
     `{ _id: "c2", tags: ["vip", "weekend"], items: [{ sku: "CABLE", qty: 1, price: 10 }] }`

8. How it works internally:
   - During the filter scan for `{ _id: "c1", "items.sku": "MOUSE" }`, MongoDB records the matching index (`1`) of `items` and substitutes it into `"items.$.qty"` -> `"items.1.qty"` atomically!
   - All array modifications rewrite/update indexes on any **multikey index** covering that array.

9. Edge cases and gotchas:
   - **Positional `$` updates ONLY the FIRST matched element**: if two elements match `"items.sku"`, `$` only modifies the first one—use `arrayFilters` (`"items.$[elem].qty"` with `{ arrayFilters: [{ "elem.price": { $lt: 50 } }] }`) to update ALL matches!
   - **Nested arrays**: Positional `$` cannot reliably target an array inside another array—use named `arrayFilters` (`$[<id>]`) for nested arrays.
   - **`$addToSet` with objects**: `{ a: 1, b: 2 }` and `{ b: 2, a: 1 }` have different field order in BSON, so `$addToSet` treats them as DIFFERENT objects! Always keep consistent key order or store scalar IDs.
   - **Unbounded arrays**: Never `$push` indefinitely onto a document (e.g., thousands of comments)—it hits the 16 MB limit and degrades multikey index writes; use `$slice` or reference a separate collection!

10. Performance notes:
    - Indexing `items.sku` creates a multikey index so `{ _id: "c1", "items.sku": "MOUSE" }` finds the doc fast; keep arrays bounded (< 100–500 items).
    - SQL comparison: Deleting from a child table (`DELETE FROM cart_items WHERE cart_id = 'c1' AND sku = 'LAPTOP';`).

11. Common follow-up questions:
    - Q: How do you update ALL elements in an array that match a condition (e.g. give 10% discount to every item with `price > 50`)?
      A: Use filtered positional operator `$[el]`: `updateMany({}, { $mul: { "items.$[el].price": 0.9 } }, { arrayFilters: [{ "el.price": { $gt: 50 } }] })`.
    - Q: What is the difference between `$push: { tags: ["a", "b"] }` and `$push: { tags: { $each: ["a", "b"] } }`?
      A: Without `$each`, `$push` inserts a nested sub-array `[["a", "b"]]`; `$each` appends `"a"` and `"b"` as top-level elements!
    - Q: How do you maintain a capped "last 10 notifications" array on a user document?
      A: `{ $push: { notifications: { $each: [newNotif], $position: 0, $slice: 10 } } }`.

12. Mistakes to avoid:
    - Using `$` without querying the array field in the filter object.
    - Calling `$push: { tags: ["a", "b"] }` or `$addToSet: { tags: ["a", "b"] }` without `$each` (inserts a nested array!).

13. One-line answer:
    "`$push` appends to arrays (optionally capped with `$slice`), `$addToSet` inserts uniquely, `$pull` removes matching items, `$pop` removes first/last (`-1`/`1`), and positional `$` updates the first element matched by the query filter."
*/

if (require.main === module) {
  console.log("05-update-operators loaded:");
  console.log("Sample players:", samplePlayers.map((p) => p.userName));
  console.log("Sample carts:", sampleCarts.map((c) => c._id));
}
