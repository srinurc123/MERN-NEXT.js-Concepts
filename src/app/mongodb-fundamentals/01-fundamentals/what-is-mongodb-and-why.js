// ============================================================
// 1. CONCEPT NAME: What is MongoDB & Why Do We Use It?
// ============================================================

/*
2. WHAT IS IT?
MongoDB is a popular **NoSQL, document-oriented database**. Instead of storing
data in rigid tables with fixed rows and columns (like MySQL/PostgreSQL), MongoDB
stores data as flexible JSON-like **documents** (stored internally as BSON).

3. WHY DO WE NEED IT?
Modern JavaScript/Node.js apps naturally work with JSON objects and nested arrays
(like a user with an array of addresses or an order with an array of items).
MongoDB stores that exact shape directly without splitting every nested object
across 4 separate SQL tables!

4. WHAT PROBLEM DOES IT SOLVE?
Speeds up development when schemas evolve quickly and avoids complex multi-table
`JOIN`s for hierarchical/nested application data.

5. SIMPLE REAL-LIFE ANALOGY
- SQL database: A strict Excel spreadsheet where every row MUST follow the exact
  same fixed columns.
- MongoDB: A filing cabinet of folders (`collections`), where each document inside
  can have nested sub-lists and add new fields anytime without breaking older documents!

6. SYNTAX
// MongoDB Shell (`mongosh`) example:
// db.users.insertOne({ name: "Asha", skills: ["JS", "React", "Node"] });
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1 (Simple): How a MongoDB Document Looks in JavaScript
const userDocument = {
  _id: "65f1a2b3c4d5e6f708091011", // Auto-generated unique ObjectId in real DB
  name: "Asha",
  email: "asha@example.com",
  skills: ["JavaScript", "React", "Node.js"],
  address: { city: "Hyderabad", country: "India" },
};
console.log("User document shape:", userDocument);

// Example 2 (Real Node.js Usage): Flexible Schema Evolution Across Documents
// Notice doc2 has `phone`, while doc1 doesn't—no `ALTER TABLE` migration needed!
const productsCollectionSample = [
  { name: "Keyboard", price: 2499, tags: ["usb", "mechanical"] },
  { name: "Laptop Stand", price: 1299, warrantyMonths: 12 },
];
console.log("Flexible product docs:", productsCollectionSample);

/*
8. STEP-BY-STEP CODE EXPLANATION
- Each record in MongoDB is a JavaScript-like object containing nested objects
  (`address`) and arrays (`skills`, `tags`).
- Documents in the same collection can hold different optional fields cleanly.

9. EXPECTED OUTPUT
Prints two flexible JSON/BSON-style documents showing nested objects and arrays.

10. REAL-WORLD USAGE
User profiles, product catalogs, content/CMS systems, logs, e-commerce orders,
and MERN / Next.js + Node.js backends.

11. COMMON MISTAKES
- Mistake: Thinking "flexible schema" means "zero structure"—in real apps, you
  still design consistent document shapes and add validation rules!

12. INTERVIEW POINTS
1. What type of database is MongoDB? A **NoSQL document-oriented database**
   storing data in BSON format.
2. Why do JS/Node developers like MongoDB? Documents map naturally to JS objects/JSON
   without heavy ORM translation.

13. QUICK REVISION
- MongoDB stores flexible JSON-like documents (as binary BSON).
- Nested objects and arrays live cleanly inside one document.
- Flexible schema avoids rigid `ALTER TABLE` migrations during rapid iteration.

14. PRACTICE EXERCISES
1. Design a MongoDB document for a `blogPost` containing `title`, `author`, `tags`, and `comments`.
2. Explain one situation where MongoDB's nested documents are simpler than SQL tables.
*/
