// ============================================================
// 1. CONCEPT NAME: SQL vs NoSQL (MongoDB vs Relational Databases)
// ============================================================

/*
2. WHAT IS IT?
Comparing traditional **SQL / Relational Databases** (MySQL, PostgreSQL) with
**NoSQL Document Databases** (MongoDB):
- SQL: Tables -> Rows -> Columns (fixed schema, normalized, ACID joins).
- MongoDB: Collections -> Documents -> Fields (flexible schema, embedded data, horizontal scaling).

3. WHY DO WE NEED IT?
Every backend interview asks: "Why did you pick MongoDB vs PostgreSQL for this project?"

4. WHAT PROBLEM DOES IT SOLVE?
Helps you pick the right database for the job instead of blindly choosing one everywhere.

5. SIMPLE REAL-LIFE ANALOGY
- SQL: A neatly structured train schedule grid where every row has identical columns.
- MongoDB: Customized JSON dossiers where each record holds its own nested details.

6. SYNTAX
// SQL:     SELECT * FROM users WHERE age >= 18;
// MongoDB: db.users.find({ age: { $gte: 18 } });
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1: Terminology Mapping (Run with `node` to inspect table)
const sqlVsNosqlMap = [
  { sql: "Database", mongodb: "Database" },
  { sql: "Table", mongodb: "Collection" },
  { sql: "Row / Record", mongodb: "Document (BSON)" },
  { sql: "Column", mongodb: "Field" },
  { sql: "Primary Key (id)", mongodb: "_id (ObjectId by default)" },
  { sql: "JOIN", mongodb: "Embedded docs or $lookup" },
];
console.table(sqlVsNosqlMap);

// Example 2: Comparing How an Order Is Stored
const orderInMongo = {
  _id: "ord_101",
  customerName: "Vikram",
  items: [
    { name: "Mouse", qty: 1, price: 799 },
    { name: "Pad", qty: 2, price: 299 },
  ],
};
console.log("Single MongoDB order doc (no SQL JOIN needed!):", orderInMongo);

/*
8. STEP-BY-STEP CODE EXPLANATION
- Prints the direct SQL-to-MongoDB vocabulary mapping.
- Shows how an order + its line items sit together in ONE MongoDB document instead
  of splitting across `orders` and `order_items` tables.

9. EXPECTED OUTPUT
Displays the comparison table and single embedded order document.

10. REAL-WORLD USAGE
- Choose **MongoDB** for: variable product attributes, catalogs, logs, content, rapid prototypes.
- Choose **SQL (PostgreSQL)** for: strict financial ledgers with heavy multi-table joins and complex relational constraints.

11. COMMON MISTAKES
- Mistake: Saying "MongoDB has NO relationships or NO transactions"—MongoDB DOES
  support references (`ObjectId`), `$lookup` joins, and multi-document ACID transactions!

12. INTERVIEW POINTS
1. SQL vs NoSQL: Structured tables + fixed schema + strong relational joins vs
   flexible JSON/BSON documents + horizontal scalability + natural object mapping.
2. Map SQL terms to MongoDB terms: Table -> Collection, Row -> Document, Column -> Field.

13. QUICK REVISION
- Table = Collection; Row = Document; Column = Field; Primary Key = `_id`.
- MongoDB excels at nested/evolving data; SQL excels at strict multi-table relations.
- Both support indexes and ACID transactions!

14. PRACTICE EXERCISES
1. Convert `SELECT name, email FROM users WHERE role = 'admin'` into MongoDB `find()` syntax.
   (Answer: `db.users.find({ role: "admin" }, { name: 1, email: 1, _id: 0 })`)
2. Give 1 project suited for MongoDB and 1 suited for PostgreSQL.
*/
