/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Projection in MongoDB (Include `1` and Exclude `0`)
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * Projection controls which fields MongoDB returns in query results—either by
 * including only needed fields (`1`) or excluding sensitive/heavy fields (`0`).
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Never send sensitive fields like `passwordHash` or huge arrays over the network
 * when the frontend only needs `{ name, email }` for a user list!
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Reduces network payload size, speeds up serialization, protects secret fields,
 * and allows "covered queries" (answering queries purely from an index!).
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Asking a receptionist for just a guest's "Name and Room Number" instead of
 * photocopying their entire passport and credit card folder.
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // mongosh (2nd argument to find / findOne):
 * db.users.find({}, { name: 1, email: 1 });          // include name, email (+ _id automatically)
 * db.users.find({}, { name: 1, _id: 0 });            // include ONLY name (no _id)
 * db.users.find({}, { passwordHash: 0, tokens: 0 }); // exclude sensitive fields
 *
 * // Node.js driver (must use `projection` option!):
 * await db.collection("users").find({}, { projection: { passwordHash: 0 } }).toArray();
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Simulation)
// ============================================================
const users = [
  { _id: "u1", name: "Asha", email: "asha@ex.com", passwordHash: "$2b$10$secret", role: "user" },
  { _id: "u2", name: "Rohan", email: "rohan@ex.com", passwordHash: "$2b$10$hash2", role: "admin" },
];

function applyProjection(docs, projection) {
  const keys = Object.keys(projection);
  const nonIdValues = keys.filter((k) => k !== "_id").map((k) => projection[k]);
  const onlyIdIncluded = keys.length === 1 && projection._id === 1;
  const hasInclude = nonIdValues.includes(1) || onlyIdIncluded;
  const hasExclude = nonIdValues.includes(0);

  if (hasInclude && hasExclude) {
    throw new Error("Cannot mix inclusion (1) and exclusion (0) except for _id: 0!");
  }

  return docs.map((doc) => {
    const out = {};
    if (onlyIdIncluded) {
      out._id = doc._id;
      return out;
    }
    if (hasInclude) {
      if (projection._id !== 0) out._id = doc._id;
      for (const k of keys) {
        if (k !== "_id" && projection[k] === 1 && doc[k] !== undefined) out[k] = doc[k];
      }
    } else {
      for (const [k, v] of Object.entries(doc)) {
        if (projection[k] !== 0) out[k] = v;
      }
    }
    return out;
  });
}

// Example 1: Public directory — include only name & email, drop _id
console.log("Example 1 (Include name/email, hide _id):", applyProjection(users, { name: 1, email: 1, _id: 0 }));

// Example 2: Safe API response — exclude passwordHash
console.log("Example 2 (Exclude passwordHash):", applyProjection(users, { passwordHash: 0 }));

// Example 3: Mixing 1 and 0 throws error
try {
  applyProjection(users, { name: 1, passwordHash: 0 });
} catch (err) {
  console.log("Example 3 Error:", err.message);
}

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. Inclusion mode (`1`) returns ONLY those fields, plus `_id` unless `_id: 0` is explicit.
 * 2. Exclusion mode (`0`) returns every field EXCEPT the excluded ones.
 * 3. MongoDB forbids mixing `1` and `0` in the same projection, with ONE exception: `_id: 0`.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Example 1 (Include name/email, hide _id): [ { name: 'Asha', email: 'asha@ex.com' }, { name: 'Rohan', email: 'rohan@ex.com' } ]
 * Example 2 (Exclude passwordHash): [ { _id: 'u1', name: 'Asha', email: 'asha@ex.com', role: 'user' }, ... ]
 * Example 3 Error: Cannot mix inclusion (1) and exclusion (0) except for _id: 0!
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Always projecting `{ passwordHash: 0 }` on user queries (or using whitelist `{ name: 1, avatar: 1 }`).
 * - Excluding large `body` or `comments` fields on blog summary cards.
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - In Node.js driver: passing projection as 2nd argument to `find(filter, proj)` instead of
 *   `find(filter, { projection: proj })`! (In Node driver, the 2nd arg is an options object.)
 * - Mixing `{ name: 1, password: 0 }` -> MongoDB rejects with "Cannot do exclusion on field password in inclusion projection".
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: What is the one exception to the rule against mixing `1` and `0` in projection?
 *   A: `_id: 0` can be combined with inclusion fields (`{ name: 1, _id: 0 }`).
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - `1` = include, `0` = exclude.
 * - `_id` is included by default unless `_id: 0`.
 * - Node driver syntax: `find(filter, { projection: { name: 1 } })`.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Write a Node.js `findOne` call to fetch ONLY `title` and `price` (without `_id`) for product `"p1"`.
 */
