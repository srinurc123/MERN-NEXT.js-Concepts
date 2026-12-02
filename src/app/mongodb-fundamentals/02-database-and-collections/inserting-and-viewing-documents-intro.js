// ============================================================
// 1. CONCEPT NAME: Inserting & Viewing Documents Basics (`mongosh` Intro)
// ============================================================

/*
2. WHAT IS IT?
Your very first two operations in MongoDB: putting a document into a collection
(`insertOne`) and viewing documents back (`find()`).

3. WHY DO WE NEED IT?
Quickly verifying that your database connection works and seeing how MongoDB
auto-generates `_id` on every inserted document.

4. WHAT PROBLEM DOES IT SOLVE?
Gives immediate feedback when testing MongoDB in `mongosh` or Compass.

5. SIMPLE REAL-LIFE ANALOGY
Dropping a visitor card into a folder (`insertOne`) and fanning through the
cards inside (`find`).

6. SYNTAX (mongosh)
// db.students.insertOne({ name: "Riya", track: "MERN" })
// db.students.find()
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1 & 2: Simulating Insert -> Auto `_id` -> View Documents
const studentsCollection = [];

function insertSampleDoc(doc) {
  const saved = { _id: `oid_${studentsCollection.length + 1}`, ...doc };
  studentsCollection.push(saved);
  return { acknowledged: true, insertedId: saved._id };
}

console.log("1. Insert result:", insertSampleDoc({ name: "Riya", track: "MERN", year: 2026 }));
console.log("2. Insert result:", insertSampleDoc({ name: "Kiran", track: "Next.js", year: 2026 }));
console.log("3. View all (db.students.find()):", studentsCollection);

/*
8. STEP-BY-STEP CODE EXPLANATION
- Inserting `{ name: "Riya", ... }` without `_id` causes MongoDB to generate `_id`
  automatically and return `{ acknowledged: true, insertedId: ... }`.
- `find()` returns all matching documents in the collection.

9. EXPECTED OUTPUT
1. Insert result: { acknowledged: true, insertedId: 'oid_1' }
2. Insert result: { acknowledged: true, insertedId: 'oid_2' }
3. View all (db.students.find()): [ { _id: 'oid_1', ... }, { _id: 'oid_2', ... } ]

10. REAL-WORLD USAGE
First smoke test after setting up MongoDB locally or on MongoDB Atlas.

11. COMMON MISTAKES
- Mistake: Writing `db.students.insert(...)` (deprecated old shell method!)—always
  use `insertOne()` or `insertMany()`!

12. INTERVIEW POINTS
1. What does MongoDB automatically add if you omit `_id` during insertion?
   A unique 12-byte `ObjectId` as `_id`.

13. QUICK REVISION
- Use `insertOne()` / `insertMany()` (never legacy `insert()`).
- Use `find()` to view documents (covered in depth in `03-crud-operations/`).

14. PRACTICE EXERCISES
1. Insert a `{ title, author }` document into a `books` collection in `mongosh` and view it with `db.books.find()`.
2. Check what `insertOne` returns when successful.
*/
