/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Updating Nested Documents with Dot Notation
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * Dot notation (`"profile.address.city"`) reaches inside embedded subdocuments
 * (and specific array indexes like `"scores.0"`) so you can update ONE nested
 * property without overwriting the entire parent object!
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * If you write `$set: { address: { city: "Pune" } }`, MongoDB REPLACES the whole
 * `address` object—deleting `street`, `zip`, and `country`! Dot notation updates
 * ONLY `address.city`.
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Prevents accidental deletion of sibling properties inside embedded objects
 * during partial updates.
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Writing `"Section B -> Question 3 -> New Answer"` on an update slip instead of
 * erasing all of Section B just to change Question 3.
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // mongosh (RIGHT - quotes required around dotted keys!):
 * db.users.updateOne(
 *   { _id: "u1" },
 *   { $set: { "address.city": "Pune", "preferences.theme": "dark" } }
 * );
 *
 * // WRONG (deletes address.street and address.zip!):
 * db.users.updateOne({ _id: "u1" }, { $set: { address: { city: "Pune" } } });
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Simulation)
// ============================================================
const user = {
  _id: "u1",
  name: "Asha",
  address: { street: "12 MG Road", city: "Mumbai", zip: "400001" },
  stats: { posts: 4, badges: ["starter", "helper"] },
};

function setByDotPath(obj, dotPath, value) {
  const keys = dotPath.split(".");
  let curr = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    if (curr[key] === undefined || typeof curr[key] !== "object") {
      curr[key] = {};
    }
    curr = curr[key];
  }
  curr[keys[keys.length - 1]] = value;
}

// Example 1: Safe dot-notation update preserves street and zip
const safeUser = structuredClone(user);
setByDotPath(safeUser, "address.city", "Pune");
setByDotPath(safeUser, "stats.badges.1", "mentor"); // update index 1 specifically
console.log("Example 1 (Safe dot notation):", safeUser);

// Example 2: Dangerous nested-object overwrite loses street and zip
const brokenUser = structuredClone(user);
brokenUser.address = { city: "Pune" }; // simulates $set: { address: { city: "Pune" } }
console.log("Example 2 (DANGEROUS object overwrite):", brokenUser.address);

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. `"address.city": "Pune"` drills into `safeUser.address` and edits ONLY `city`,
 *    leaving `street` and `zip` untouched.
 * 2. `"stats.badges.1": "mentor"` targets array index `1` (`"helper"` -> `"mentor"`).
 * 3. In contrast, `$set: { address: { city: "Pune" } }` destroys `street` and `zip` completely.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Example 1 (Safe dot notation): {
 *   _id: 'u1',
 *   name: 'Asha',
 *   address: { street: '12 MG Road', city: 'Pune', zip: '400001' },
 *   stats: { posts: 4, badges: [ 'starter', 'mentor' ] }
 * }
 * Example 2 (DANGEROUS object overwrite): { city: 'Pune' }
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Updating shipping city/zip without clearing the rest of the address.
 * - Toggling one notification setting (`"settings.emailAlerts": false`).
 * - Querying nested fields (`db.users.find({ "address.city": "Pune" })`).
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Passing nested JSON objects directly from `req.body` into `$set` without flattening to dot paths!
 * - Forgetting quotes around dot paths (`address.city: "Pune"` is a JS syntax error; use `"address.city"`).
 * - If `"address"` didn't exist yet, MongoDB automatically creates `{ address: { city: "Pune" } }`.
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: What happens if you run `$set: { profile: { bio: "Hi" } }` when `profile` already has `avatar`?
 *   A: `avatar` gets wiped out! Always use `$set: { "profile.bio": "Hi" }` for partial nested updates.
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - Always quote dot paths: `"parent.child": value`.
 * - Works in queries (`find`), updates (`$set`, `$inc`, `$unset`), and indexes!
 * - Prevents wiping sibling fields inside embedded objects.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Write a `mongosh` query to increment `user.stats.points` by `10` AND delete `user.address.fax`.
 */
