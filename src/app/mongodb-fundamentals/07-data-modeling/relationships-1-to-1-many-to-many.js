/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Modeling Relationships: 1:1, 1:Few, 1:Many, and Many:Many
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * How you represent relationships between entities in MongoDB depends on cardinality
 * (how many related items exist) and how your application reads/writes them.
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Picking the wrong pattern causes either slow queries (`$lookup` everywhere) or
 * bloated 16MB documents with painful updates.
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Gives a clear playbook for mapping every real-world relationship (User-Profile,
 * User-Addresses, Blog-Comments, Student-Courses) into clean MongoDB collections.
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * - 1:1 -> Passport attached to one citizen.
 * - 1:Few -> 2–3 shipping addresses in a user's wallet.
 * - 1:Many -> Thousands of followers/tweets pointing back to one celebrity.
 * - Many:Many -> Actors <-> Movies (via a Cast/Enrollment link).
 *
 * ============================================================
 * 6. SYNTAX (Summary of the 4 Patterns)
 * ============================================================
 * // 1:1 -> Embed object: { _id: "u1", profile: { bio: "...", avatar: "..." } }
 * // 1:Few -> Embed array: { _id: "u1", addresses: [{ city: "Mumbai" }] }
 * // 1:Many -> Child references Parent: comments -> { _id: "c1", postId: "p1", text: "..." }
 * // Many:Many -> Array of IDs (small) OR Join Collection (scalable, with metadata!):
 * //   enrollments: { _id: "e1", studentId: "s1", courseId: "c1", enrolledAt: Date, grade: "A" }
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Models)
// ============================================================
// 1. 1:1 & 1:Few -> Embedded cleanly inside User
const userDoc = {
  _id: "u1",
  name: "Asha",
  profile: { github: "asha-dev", bio: "Node.js engineer" }, // 1:1
  addresses: [
    { label: "Home", city: "Pune" },
    { label: "Work", city: "Mumbai" },
  ], // 1:Few
};

// 2. 1:Many (Unbounded) -> Parent ID stored on Child (`postId` on each comment)
const post = { _id: "p1", title: "MongoDB Modeling" };
const comments = [
  { _id: "c1", postId: "p1", text: "First!" },
  { _id: "c2", postId: "p1", text: "Very clear!" },
];

// 3. Many:Many -> Join/Bridge collection `enrollments` (best when storing extra fields like grade!)
const students = [{ _id: "s1", name: "Rohan" }];
const courses = [
  { _id: "course_js", title: "JavaScript" },
  { _id: "course_db", title: "MongoDB" },
];
const enrollments = [
  { _id: "e1", studentId: "s1", courseId: "course_js", grade: "A" },
  { _id: "e2", studentId: "s1", courseId: "course_db", grade: "A+" },
];

// Query courses for student s1
const s1Courses = enrollments
  .filter((e) => e.studentId === "s1")
  .map((e) => ({
    course: courses.find((c) => c._id === e.courseId)?.title,
    grade: e.grade,
  }));

console.log("1:1 + 1:Few User:", userDoc.name, "| addresses:", userDoc.addresses.length);
console.log("1:Many Post comments:", comments.filter((c) => c.postId === post._id).length);
console.log("Many:Many Enrollments for Rohan:", s1Courses);

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. `profile` (1:1) and `addresses` (1:Few) stay inside `userDoc` -> 1 read loads all.
 * 2. `comments` sits in its own collection pointing back via `postId` -> scales to millions of comments.
 * 3. `enrollments` acts as a Many:Many bridge collection holding `studentId`, `courseId`, plus `grade`.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * 1:1 + 1:Few User: Asha | addresses: 2
 * 1:Many Post comments: 2
 * Many:Many Enrollments for Rohan: [ { course: 'JavaScript', grade: 'A' }, { course: 'MongoDB', grade: 'A+' } ]
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Join collection for Many:Many: `enrollments` (Students-Courses), `teamMembers` (Users-Teams + role),
 *   `followers` (`followerId`, `followingId`, `createdAt`).
 * - Always create a compound unique index on `{ studentId: 1, courseId: 1 }` to block duplicates!
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Storing arrays of IDs on BOTH sides of a Many:Many (`student.courseIds` AND `course.studentIds`)
 *   when one side can grow large (e.g. a popular course having 50,000 students).
 * - Keeping dual arrays out of sync on partial failures.
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: How do you model a Many:Many relationship like Users <-> Organizations with roles?
 *   A: Use a `memberships` bridge collection `{ userId, orgId, role, joinedAt }` with a unique
 *      compound index `{ userId: 1, orgId: 1 }`.
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - 1:1 / 1:Few -> Embed.
 * - 1:Many (large/unbounded) -> Child holds Parent ID.
 * - Many:Many -> Join collection (scalable & supports relationship metadata) or single-side ID array if small.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Model an Instagram "Follow" system (users following users, where celebrities can have 10M followers).
 *    Why MUST `followers` be a separate collection instead of an array on `users`?
 */
