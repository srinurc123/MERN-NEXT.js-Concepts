/*
===============================================================================
  FILE: 01-mongodb-basics.js
  TOPICS: Documents, Collections, BSON vs JSON, SQL vs NoSQL Trade-offs
  QUESTIONS:
    1. What is MongoDB: documents, collections, BSON, and SQL vs NoSQL
    2. MongoDB vs relational databases: when to choose which
===============================================================================
*/

// ============================================================================
// QUESTION 1: What is MongoDB: documents, collections, BSON, and SQL vs NoSQL (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests foundational understanding of MongoDB's document model, why BSON is used
   under the hood instead of plain JSON text, and how SQL concepts map to MongoDB.

3. What problem it solves:
   Eliminates rigid table migrations and expensive multi-table JOINs when storing
   hierarchical, nested application objects (like user profiles, orders, or product catalogs).

4. Explanation in simple English:
   - **Database**: top-level container holding collections (created lazily on first insert).
   - **Collection**: group of documents (roughly like a SQL table, except documents inside
     one collection do NOT have to share identical fields).
   - **Document**: a single JSON-like record (key-value pairs, nested objects, arrays) stored
     on disk in **BSON** (Binary JSON). Max size per document = **16 MB**.
   - **BSON vs JSON**: JSON is text (slow to scan, lacks `Date`, `ObjectId`, `Int64`, `Decimal128`,
     `Binary`). BSON adds binary length prefixes (O(1) field skipping!) and rich data types.
   - **SQL vs NoSQL mapping**:
     Table -> Collection | Row -> Document | Column -> Field | Primary Key -> `_id` | JOIN -> Embedding or `$lookup`.

5. Sample data (`use shop_db`):
   Run in mongosh on a fresh database:
*/
const sampleUsers = [
  { _id: "u1", name: "Aarav", role: "admin", joinedAt: new Date("2026-01-10T10:00:00Z"), skills: ["JS", "MongoDB"] },
  { _id: "u2", name: "Priya", role: "editor", joinedAt: new Date("2026-02-15T12:30:00Z"), address: { city: "Pune", pin: 411001 } },
  { _id: "u3", name: "Rohan", role: "viewer", joinedAt: new Date("2026-03-01T08:00:00Z"), skills: ["React"] },
];

/*
6. Query / code (mongosh + Node.js MongoDB driver + Wrong vs Right example):

   // --- mongosh (fresh database setup & BSON inspection) ---
   use shop_db;

   // WRONG WAY: Expecting `use empty_db` alone to persist a database on disk
   // `show dbs` will NOT list `empty_db` until at least one document is inserted!

   // RIGHT WAY: Insert documents (lazily creates `shop_db` and `users` collection)
   db.users.insertMany([
     { _id: "u1", name: "Aarav", role: "admin", joinedAt: ISODate("2026-01-10T10:00:00Z"), skills: ["JS", "MongoDB"] },
     { _id: "u2", name: "Priya", role: "editor", joinedAt: ISODate("2026-02-15T12:30:00Z"), address: { city: "Pune", pin: 411001 } },
     { _id: "u3", name: "Rohan", role: "viewer", joinedAt: ISODate("2026-03-01T08:00:00Z"), skills: ["React"] }
   ]);

   // Verify BSON types stored in MongoDB (`joinedAt` is BSON Date, not plain string)
   db.users.find({ joinedAt: { $type: "date" } });

   // --- Node.js (`mongodb` driver) equivalent ---
   // const { MongoClient } = require("mongodb");
   // async function run(uri) {
   //   const client = new MongoClient(uri);
   //   await client.connect();
   //   const users = client.db("shop_db").collection("users");
   //   await users.insertMany([
   //     { _id: "u1", name: "Aarav", role: "admin", joinedAt: new Date("2026-01-10T10:00:00Z"), skills: ["JS", "MongoDB"] },
   //     { _id: "u2", name: "Priya", role: "editor", joinedAt: new Date("2026-02-15T12:30:00Z"), address: { city: "Pune", pin: 411001 } },
   //     { _id: "u3", name: "Rohan", role: "viewer", joinedAt: new Date("2026-03-01T08:00:00Z"), skills: ["React"] },
   //   ]);
   //   const dateDocs = await users.find({ joinedAt: { $type: "date" } }).toArray();
   //   await client.close();
   //   return dateDocs;
   // }

7. Expected output:
   `db.users.find({ joinedAt: { $type: "date" } })` returns all 3 documents (`u1`, `u2`, `u3`)
   because `ISODate(...)` / JS `new Date(...)` is stored as BSON type `date` (not `string`).

8. How it works internally:
   - WiredTiger (MongoDB's default storage engine) stores BSON documents inside collection B-trees/data pages
     with document-level concurrency control and Snappy/Zstd compression on disk.
   - BSON prefixes every nested subdocument and field with its byte length, allowing MongoDB
     to jump directly to a target field without parsing every character like JSON text.

9. Edge cases and gotchas:
   - **16 MB Document Limit**: A single BSON document cannot exceed 16 MB (use referencing or GridFS for larger data).
   - **Storing dates as strings** (`"2026-01-10"`) instead of `Date`/`ISODate` prevents TTL indexes and breaks date arithmetic!
   - **Floating-point money**: JSON `Number` becomes BSON `double` (64-bit float)—use `NumberDecimal("19.99")` (`Decimal128`) or integer cents for money.

10. Performance notes:
    - Index `_id` is automatically created as a unique B-tree index on every collection.
    - SQL comparison: `SELECT * FROM users WHERE joined_at IS NOT NULL;` (requires fixed `ALTER TABLE` to add `skills` or `address` columns in SQL).

11. Common follow-up questions:
    - Q: Does MongoDB mean "schema-less" in production?
      A: No—MongoDB has a **flexible schema** at the database level, and production apps enforce structure using Mongoose schemas or MongoDB `$jsonSchema` validation.
    - Q: Why is a BSON document capped at 16 MB?
      A: Prevents a single huge document from exhausting RAM or saturating network bandwidth during reads/replication.
    - Q: What storage engine does modern MongoDB use?
      A: **WiredTiger** (provides document-level locking, compression, and MVCC snapshots).

12. Mistakes to avoid:
    - Saying "MongoDB stores raw JSON strings" (it stores **BSON**, binary JSON with extra types).
    - Expecting `use my_db` alone to create a database before inserting a document or explicitly creating a collection.

13. One-line answer:
    "MongoDB is a document NoSQL database that stores flexible JSON-like records inside collections using binary BSON format—giving faster parsing, rich types like `ObjectId` and `Date`, and direct mapping to JS objects."
*/


// ============================================================================
// QUESTION 2: MongoDB vs relational databases: when to choose which (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests architectural judgment—knowing that MongoDB is NOT a silver bullet and
   understanding the trade-offs against PostgreSQL/MySQL (joins, normalization, scaling).

3. What problem it solves:
   Helps choose the right database per workload so you avoid painful migrations later.

4. Explanation in simple English:
   - **Choose MongoDB (Document NoSQL) when**:
     1) Your data is naturally hierarchical/nested (e.g., product catalog with varying specs per category: laptops have RAM, shirts have size/color).
     2) You read/write whole aggregates together in a single query without complex multi-table JOINs.
     3) Schema evolves rapidly during product iteration.
     4) You need built-in horizontal scaling across shards for massive write/data volume.
   - **Choose a Relational DB (PostgreSQL / MySQL) when**:
     1) Data is highly normalized with many complex many-to-many JOINs and ad-hoc reporting queries.
     2) Strict foreign-key constraints (`ON DELETE CASCADE`) and multi-table financial ledgers are the core workload.
     3) Schema is fixed, predictable, and tabular.

5. Sample data (`products` with polymorphic attributes):
*/
const sampleProducts = [
  { _id: "p1", name: "MacBook Pro", category: "laptop", specs: { ramGb: 16, cpu: "M3" }, price: 1999 },
  { _id: "p2", name: "Cotton T-Shirt", category: "apparel", specs: { size: "L", color: "navy" }, price: 29 },
  { _id: "p3", name: "USB-C Cable", category: "accessory", specs: { lengthMeters: 2 }, price: 15 },
];

/*
6. Query / code (mongosh polymorphic query + Wrong vs Right modeling mindset):

   // --- mongosh (fresh database setup) ---
   use catalog_db;
   db.products.insertMany([
     { _id: "p1", name: "MacBook Pro", category: "laptop", specs: { ramGb: 16, cpu: "M3" }, price: 1999 },
     { _id: "p2", name: "Cotton T-Shirt", category: "apparel", specs: { size: "L", color: "navy" }, price: 29 },
     { _id: "p3", name: "USB-C Cable", category: "accessory", specs: { lengthMeters: 2 }, price: 15 }
   ]);

   // RIGHT WAY (MongoDB polymorphism): Query varying nested specs cleanly in one collection
   db.products.find({ category: "laptop", "specs.ramGb": { $gte: 16 } });

   // WRONG WAY (Anti-pattern): Splitting `products`, `product_specs`, `spec_keys`, `spec_values`
   // into 4 SQL-style normalized tables in MongoDB and forcing 3 `$lookup` joins on every read!

   // --- Node.js (`mongodb` driver) equivalent ---
   // const laptops = await db.collection("products")
   //   .find({ category: "laptop", "specs.ramGb": { $gte: 16 } })
   //   .toArray();

7. Expected output:
   Returns: `[ { _id: "p1", name: "MacBook Pro", category: "laptop", specs: { ramGb: 16, cpu: "M3" }, price: 1999 } ]`

8. How it works internally:
   - In MongoDB, `p1` holds its `specs` subdocument right next to `name` and `price` on disk (data locality),
     so reading a product page takes **1 disk seek** instead of joining multiple normalized tables.
   - In SQL, storing polymorphic specs requires either sparse NULL columns, EAV (Entity-Attribute-Value) joins, or JSONB columns.

9. Edge cases and gotchas:
   - MongoDB DOES support multi-document ACID transactions (since v4.0 replica sets / v4.2 sharded),
     so "MongoDB doesn't have ACID" is outdated—though frequent cross-collection transactions add latency.
   - MongoDB has **no built-in foreign key constraints** (`ON DELETE CASCADE` doesn't exist natively; your app/middleware handles cleanup).

10. Performance notes:
    - Create a compound index `{ category: 1, "specs.ramGb": 1 }` to make polymorphic spec filtering O(log n).
    - SQL comparison: `SELECT * FROM products p JOIN laptop_specs s ON p.id = s.product_id WHERE s.ram_gb >= 16;`

11. Common follow-up questions:
    - Q: Can you use MongoDB for an e-commerce app with orders and payments?
      A: Yes—embed order line items in the `orders` document (snapshot of price at purchase time!) and use transactions only where cross-document atomicity (like inventory decrement + order insert) is needed.
    - Q: What is "data that is accessed together should be stored together"?
      A: MongoDB's core modeling principle: keeping related data in one document eliminates runtime JOINs and maximizes read throughput.
    - Q: Can Postgres also store JSON?
      A: Yes (`JSONB`), which blurs the line—Postgres excels at relational integrity + occasional JSON, while MongoDB excels at document-first aggregates + native sharding.

12. Mistakes to avoid:
    - Claiming "MongoDB does not support ACID transactions" (it has supported multi-document ACID transactions since 4.0!).
    - Modeling MongoDB collections identically to 3NF SQL tables and doing `$lookup` everywhere.

13. One-line answer:
    "Choose MongoDB when data is hierarchical, polymorphic, read together as whole documents, or needs horizontal sharding; choose a relational database when strict foreign-key integrity and heavy multi-table JOINs dominate."
*/

// Runnable verification preview using Node.js (offline simulation of sample data)
if (require.main === module) {
  console.log("01-mongodb-basics loaded:");
  console.log("Sample users count:", sampleUsers.length);
  console.log(
    "Laptops >= 16GB:",
    sampleProducts.filter((p) => p.category === "laptop" && p.specs.ramGb >= 16)
  );
}
