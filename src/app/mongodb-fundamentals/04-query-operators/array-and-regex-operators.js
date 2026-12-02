/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Array and Regex Query Operators ($all, $elemMatch, $size, $regex)
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * - Array operators inspect elements inside array fields:
 *   - `$all`: Array contains EVERY specified value (order doesn't matter).
 *   - `$size`: Array has exact length N.
 *   - `$elemMatch`: A SINGLE array element satisfies multiple conditions together.
 * - `$regex`: Pattern matching on string fields (like SQL `LIKE`).
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * MongoDB documents frequently store arrays (tags, line items, scores) and need
 * search inputs (autocomplete by name prefix) without full-text engines for simple cases.
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Without `$elemMatch`, querying an array of objects like `{ "items.qty": { $gt: 2 }, "items.price": { $lt: 100 } }`
 * can falsely match ONE item with `qty: 5` and a DIFFERENT item with `price: 50`!
 * `$elemMatch` forces both rules onto the SAME element.
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * `$elemMatch` is like looking for a person in a family who IS both "a doctor AND under 30"
 * rather than a family where Dad is a doctor and Baby is under 30!
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // mongosh:
 * db.posts.find({ tags: { $all: ["mongodb", "nodejs"] } });
 * db.posts.find({ tags: { $size: 3 } });
 * db.orders.find({
 *   items: { $elemMatch: { sku: "PEN", qty: { $gte: 2 } } }
 * });
 * db.users.find({ name: { $regex: /^ash/i } }); // case-insensitive starts-with
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Simulation)
// ============================================================
const students = [
  {
    _id: 1,
    name: "Asha Sharma",
    tags: ["js", "node", "mongodb"],
    exams: [
      { subject: "Math", score: 55 },
      { subject: "Science", score: 95 },
    ],
  },
  {
    _id: 2,
    name: "ashok Kumar",
    tags: ["js", "react"],
    exams: [
      { subject: "Math", score: 92 },
      { subject: "Science", score: 60 },
    ],
  },
];

// Example 1 ($all & $size): Must have BOTH "js" and "mongodb"
const hasBothTags = students.filter((s) =>
  ["js", "mongodb"].every((t) => s.tags.includes(t))
);
console.log("Example 1 ($all ['js', 'mongodb']):", hasBothTags.map((s) => s.name));
console.log(
  "Example 1b ($size 2):",
  students.filter((s) => s.tags.length === 2).map((s) => s.name)
);

// Example 2 ($elemMatch trap vs solution): Find student who scored >= 90 IN MATH!
// Wrong without $elemMatch: Asha has subject="Math" (55) and score=95 (Science), so she'd match!
const wrongWay = students.filter(
  (s) => s.exams.some((e) => e.subject === "Math") && s.exams.some((e) => e.score >= 90)
);
const rightWayElemMatch = students.filter((s) =>
  s.exams.some((e) => e.subject === "Math" && e.score >= 90)
);
console.log("Example 2a (WITHOUT $elemMatch - WRONG):", wrongWay.map((s) => s.name));
console.log("Example 2b (WITH $elemMatch - RIGHT):", rightWayElemMatch.map((s) => s.name));

// Example 3 ($regex): Case-insensitive prefix search `^ash`
const prefixRegex = /^ash/i;
console.log(
  "Example 3 ($regex /^ash/i):",
  students.filter((s) => prefixRegex.test(s.name)).map((s) => s.name)
);

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. `$all` checks that every tag in `["js", "mongodb"]` exists in `student.tags` (only Asha matches).
 * 2. Without `$elemMatch`, MongoDB checks across ALL elements independently, falsely matching Asha.
 * 3. With `$elemMatch`, ONE single `exam` subdocument must satisfy both `subject === "Math"` AND `score >= 90` (Ashok).
 * 4. `$regex: /^ash/i` anchors at the start (`^`), which CAN use a standard B-tree index if case-sensitive (`/^ash/`).
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Example 1 ($all ['js', 'mongodb']): [ 'Asha Sharma' ]
 * Example 1b ($size 2): [ 'ashok Kumar' ]
 * Example 2a (WITHOUT $elemMatch - WRONG): [ 'Asha Sharma', 'ashok Kumar' ]
 * Example 2b (WITH $elemMatch - RIGHT): [ 'ashok Kumar' ]
 * Example 3 ($regex /^ash/i): [ 'Asha Sharma', 'ashok Kumar' ]
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Searching tags/skills (`skills: { $all: ["React", "Node"] }`).
 * - Matching specific line items in an order (`items: { $elemMatch: ... }`).
 * - Prefix autocomplete (`/^query/`).
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Writing `{ tags: ["js", "node"] }` expecting `$all`—that matches an EXACT array in exact order!
 * - Using unanchored case-insensitive regex like `/phone/i` on 1M rows (forces full collection scan).
 * - Passing raw unescaped user input into `$regex` (ReDoS risk! Always escape regex metacharacters).
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: Why is `$elemMatch` essential for arrays of objects?
 *   A: It ensures multiple conditions apply to the SAME array element rather than being split across different elements.
 * - Q: Does `$size` support ranges like `$size: { $gt: 2 }`?
 *   A: No, `$size` only accepts an exact integer. For ranges, store a `tagsCount` field or check `tags.2` (`{ "tags.2": { $exists: true } }`).
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - `$all`: contains all values regardless of order.
 * - `$elemMatch`: single element matches multiple conditions.
 * - `$size`: exact array length.
 * - `$regex`: anchor with `^` when possible for index performance, and escape user strings!
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. How can you query documents where `tags` has AT LEAST 3 elements without `$size`?
 *    Hint: `{ "tags.2": { $exists: true } }`.
 */
