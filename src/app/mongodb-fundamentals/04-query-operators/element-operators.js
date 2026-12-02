/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Element Query Operators ($exists and $type)
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * - `$exists: true | false`: Checks whether a field is present in a document (even if its value is `null`).
 * - `$type: "string" | "number" | ...`: Matches documents where the field stores a specific BSON data type.
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Because MongoDB has a flexible schema, older documents might not have a newly
 * added field like `phoneVerified`, or bad imports might have stored `"price"` as
 * a string `"100"` instead of a number `100`.
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Helps find incomplete/legacy records during data migrations and detects
 * inconsistent types cleanly without crashing app parsing logic.
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Checking a stack of job applications for "Did they even fill out the Phone Number box?"
 * (`$exists`) and "Did they write digits or words in the Age box?" (`$type`).
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // mongosh:
 * db.users.find({ deletedAt: { $exists: false } });
 * db.users.find({ phone: { $exists: true, $ne: null } });
 * db.products.find({ price: { $type: "string" } }); // find dirty string prices!
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Simulation)
// ============================================================
const users = [
  { _id: 1, name: "Asha", phone: "9876543210", age: 25 },
  { _id: 2, name: "Rohan", phone: null, age: "28" }, // dirty string age + null phone!
  { _id: 3, name: "Meera", age: 30 }, // phone field completely missing
];

// Example 1: Subtle difference between `{ phone: null }` vs `{ phone: { $exists: false } }`
const missingPhoneOnly = users.filter((u) => !Object.prototype.hasOwnProperty.call(u, "phone"));
const nullOrMissing = users.filter((u) => u.phone === null || u.phone === undefined);

console.log("Example 1a ($exists: false):", missingPhoneOnly.map((u) => u.name));
console.log("Example 1b ({ phone: null } matches BOTH null & missing!):", nullOrMissing.map((u) => u.name));

// Example 2: Find documents where phone exists AND is not null
const hasRealPhone = users.filter(
  (u) => Object.prototype.hasOwnProperty.call(u, "phone") && u.phone !== null
);
console.log("Example 2 (Has valid phone):", hasRealPhone.map((u) => u.name));

// Example 3: Data audit with $type — find age stored as string instead of number
const badAgeType = users.filter((u) => typeof u.age === "string");
console.log("Example 3 ($type: 'string' on age):", badAgeType);

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. `Meera` lacks the `phone` key, so `{ phone: { $exists: false } }` matches ONLY `Meera`.
 * 2. IMPORTANT: In MongoDB, `{ phone: null }` matches BOTH `phone: null` (`Rohan`) AND missing `phone` (`Meera`)!
 * 3. Combining `{ $exists: true, $ne: null }` finds only `Asha`.
 * 4. Checking `{ age: { $type: "string" } }` spots `Rohan` so we can clean `"28"` -> `28`.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Example 1a ($exists: false): [ 'Meera' ]
 * Example 1b ({ phone: null } matches BOTH null & missing!): [ 'Rohan', 'Meera' ]
 * Example 2 (Has valid phone): [ 'Asha' ]
 * Example 3 ($type: 'string' on age): [ { _id: 2, name: 'Rohan', phone: null, age: '28' } ]
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Soft-delete queries (`{ deletedAt: { $exists: false } }` or `{ deletedAt: null }`).
 * - Migration scripts backfilling missing fields (`{ role: { $exists: false } }`).
 * - Cleaning corrupt CSV imports using `$type`.
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Assuming `{ field: null }` ONLY matches explicit `null`—it ALSO matches missing fields!
 * - Using `{ field: { $type: "null" } }` is how you match ONLY explicit `null` values.
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: Difference between `{ x: null }`, `{ x: { $exists: false } }`, and `{ x: { $type: "null" } }`?
 *   A: `{ x: null }` matches both `null` and missing fields; `{ $exists: false }` matches only missing;
 *      `{ $type: "null" }` matches only documents that have key `x` literally set to `null`.
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - `$exists: true/false` checks key presence (even if value is `null`).
 * - `$type` checks BSON value type (`"string"`, `"int"`, `"double"`, `"number"`, `"array"`, `"null"`).
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. How do you query users whose `bio` field exists and is a non-null string?
 */
