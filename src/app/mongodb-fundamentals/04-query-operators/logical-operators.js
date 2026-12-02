/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Logical Query Operators ($and, $or, $not, $nor)
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * Logical operators combine multiple query conditions using boolean logic:
 * - `$and`: ALL conditions in the array must match (also implicit when fields are comma-separated).
 * - `$or`: AT LEAST ONE condition in the array must match.
 * - `$not`: Inverts a single operator condition (`!condition`).
 * - `$nor`: NONE of the conditions in the array match.
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Search queries often have "either/or" rules ("email matches OR phone matches",
 * "status is urgent OR overdue") or multiple constraints on the same field.
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Expresses complex branching rules cleanly inside one database query rather than
 * running two separate queries and merging duplicates in Node.js.
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Airport boarding lane rules: Business Class OR Frequent Flyer (`$or`),
 * vs security rule: Has Ticket AND Valid ID (`$and`).
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // mongosh:
 * db.users.find({ $or: [{ email: input }, { username: input }] });
 * db.products.find({
 *   $and: [
 *     { $or: [{ category: "Books" }, { onSale: true }] },
 *     { price: { $lt: 1000 } }
 *   ]
 * });
 * db.products.find({ price: { $not: { $gt: 500 } } }); // price <= 500 or missing!
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Simulation)
// ============================================================
const jobs = [
  { _id: 1, title: "Junior Node Dev", remote: true, salary: 60000, status: "open" },
  { _id: 2, title: "Backend Intern", remote: false, salary: 25000, status: "open" },
  { _id: 3, title: "Senior Architect", remote: true, salary: 180000, status: "closed" },
  { _id: 4, title: "QA Engineer", remote: true, salary: 55000, status: "open" },
];

function matchesSimple(doc, cond) {
  return Object.entries(cond).every(([k, v]) => {
    if (typeof v === "object" && v !== null) {
      if (v.$gte !== undefined && !(doc[k] >= v.$gte)) return false;
      if (v.$gt !== undefined && !(doc[k] > v.$gt)) return false;
      if (v.$lt !== undefined && !(doc[k] < v.$lt)) return false;
      return true;
    }
    return doc[k] === v;
  });
}

// Example 1 ($or): Open jobs that are EITHER remote OR pay >= 50k
const ex1 = jobs.filter(
  (j) =>
    j.status === "open" &&
    [
      { remote: true },
      { salary: { $gte: 50000 } },
    ].some((clause) => matchesSimple(j, clause))
);
console.log("Example 1 (Open & (remote OR salary>=50k)):", ex1.map((j) => j.title));

// Example 2 ($and with multiple $or clauses):
// (remote OR salary >= 50k) AND (status === "open" OR title === "Senior Architect")
const ex2 = jobs.filter(
  (j) =>
    (j.remote === true || j.salary >= 50000) &&
    (j.status === "open" || j.title === "Senior Architect")
);
console.log("Example 2 ($and of two $or blocks):", ex2.map((j) => j.title));

// Example 3 ($nor): Neither closed NOR salary < 50000
const ex3 = jobs.filter(
  (j) => !((j.status === "closed") || (j.salary < 50000))
);
console.log("Example 3 ($nor closed or <50k):", ex3.map((j) => j.title));

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. Top-level fields `{ status: "open", $or: [...] }` combine implicitly with AND.
 * 2. When you need TWO `$or` conditions in one query, JS objects can't have two `$or` keys,
 *    so explicit `$and: [ { $or: [...] }, { $or: [...] } ]` is required!
 * 3. `$nor` rejects documents matching any clause in its array.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Example 1 (Open & (remote OR salary>=50k)): [ 'Junior Node Dev', 'QA Engineer' ]
 * Example 2 ($and of two $or blocks): [ 'Junior Node Dev', 'Senior Architect', 'QA Engineer' ]
 * Example 3 ($nor closed or <50k): [ 'Junior Node Dev', 'QA Engineer' ]
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Login by email OR username (`$or: [{ email }, { username }]`).
 * - Advanced search combining multiple OR groups with `$and`.
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Putting two `$or` keys in the same object (`{ $or: A, $or: B }`)—the second `$or` overwrites the first!
 *   Wrap both inside `$and: [{ $or: A }, { $or: B }]`.
 * - Remembering `$not` matches documents where the field DOES NOT EXIST too!
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: When do you actually need explicit `$and` instead of comma-separated fields?
 *   A: When applying multiple constraints/expressions on the SAME key (such as two `$or` groups).
 * - Q: How does `$or` work with indexes?
 *   A: MongoDB can only use indexes efficiently for `$or` if EVERY branch of the `$or` has an index.
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - Implicit AND: `{ a: 1, b: 2 }`.
 * - Explicit `$and`: needed for two `$or` clauses.
 * - `$or` takes an array of filter objects; `$not` wraps an operator on one field.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Write a `mongosh` query finding tasks where `(priority === "high" OR dueToday === true)`
 *    AND `(assignedTo === "u1" OR assignedTo === null)`.
 */
