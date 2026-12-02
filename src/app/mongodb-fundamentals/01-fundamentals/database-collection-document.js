// ============================================================
// 1. CONCEPT NAME: Database, Collection, Document & Architecture Basics
// ============================================================

/*
2. WHAT IS IT?
MongoDB's 3-level hierarchy:
1. **Database**: Top-level logical container for a project (e.g., `ecommerce_db`).
   One MongoDB server/cluster can hold multiple independent databases.
2. **Collection**: Group of related documents inside a database (like a SQL table,
   e.g., `users`, `products`, `orders`).
3. **Document**: An individual record stored as key-value pairs (BSON), ALWAYS
   containing a unique `_id` field!

Architecture basics (1-year level):
Client/App (`mongosh` or Node `MongoClient`) -> talks over TCP (default port `27017`)
to the `mongod` database server -> WiredTiger storage engine persists data + indexes on disk.

3. WHY DO WE NEED IT?
Gives clear organization across apps (`databases`) and entity types (`collections`).

4. WHAT PROBLEM DOES IT SOLVE?
Separates unrelated data (`users` vs `orders`) cleanly while keeping records flexible.

5. SIMPLE REAL-LIFE ANALOGY
- Database = Filing Room (`shop_db`)
- Collection = Filing Drawer (`orders`)
- Document = Individual Paper Folder inside that drawer (`{ _id, total, items }`)

6. SYNTAX
// In mongosh:
// use shop_db                          -> select/create database
// db.orders.insertOne({ total: 500 })  -> creates `orders` collection & inserts 1 document
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1 & 2: Visual Hierarchy & Document Rules
const mongoHierarchy = {
  server: "localhost:27017 (or MongoDB Atlas Cluster)",
  database: "shop_db",
  collections: {
    users: [{ _id: "u1", name: "Asha" }],
    products: [{ _id: "p1", title: "Desk Lamp", price: 1200 }],
    orders: [{ _id: "o1", userId: "u1", total: 1200 }],
  },
};

console.log("MongoDB hierarchy:", JSON.stringify(mongoHierarchy, null, 2));

/*
8. STEP-BY-STEP CODE EXPLANATION
- One server hosts `shop_db`, which contains `users`, `products`, and `orders` collections.
- Every document has a unique `_id` primary key (auto-generated as `ObjectId` if omitted).

9. EXPECTED OUTPUT
Prints the structured server -> database -> collections -> documents hierarchy.

10. REAL-WORLD USAGE
Use lowercase plural names for collections (`users`, `products`, `orders`) and
separate databases per environment (`myapp_dev`, `myapp_prod`).

11. COMMON MISTAKES
- Mistake: Trying to create two documents with the exact same `_id` in one
  collection -> MongoDB throws duplicate key error `E11000`!

12. INTERVIEW POINTS
1. Database vs Collection vs Document: Database holds collections; Collection groups
   documents; Document is an individual BSON record with a unique `_id`.
2. What is MongoDB's default port and default storage engine? Port **`27017`**,
   storage engine **WiredTiger**.

13. QUICK REVISION
- Hierarchy: Server -> Database -> Collection -> Document.
- Every document MUST have a unique `_id` field (auto-created if omitted).
- Default MongoDB server port is `27017`.

14. PRACTICE EXERCISES
1. Name 3 collections for a library management app and write 1 sample document for each.
2. What happens if you insert `{ _id: 1, name: "A" }` and then `{ _id: 1, name: "B" }`? (`E11000`)
*/
