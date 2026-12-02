// ============================================================
// 1. CONCEPT NAME: Creating & Switching Databases (`use`, `show dbs`)
// ============================================================

/*
2. WHAT IS IT?
In MongoDB (`mongosh`), there is NO `CREATE DATABASE` command!
You simply type `use shop_db` to switch to `shop_db`—and MongoDB creates it
**lazily** only when you insert the FIRST document into a collection inside it!

3. WHY DO WE NEED IT?
Lets you isolate projects or environments (`app_dev`, `app_test`) cleanly.

4. WHAT PROBLEM DOES IT SOLVE?
Avoids empty clutter databases before any data actually exists.

5. SIMPLE REAL-LIFE ANALOGY
Reserving a folder name (`use shop_db`): the cabinet drawer isn't physically
labeled and listed (`show dbs`) until you put at least one document inside it!

6. SYNTAX (MongoDB Shell `mongosh`)
// show dbs                          -> lists non-empty databases
// db                                -> prints current database name
// use ecommerce_db                  -> switches to `ecommerce_db`
// db.products.insertOne({ name: "Pen" }) -> now `show dbs` displays `ecommerce_db`!
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1: Simulated `mongosh` Session Demonstrating Lazy Database Creation
const simulatedCluster = new Map([["admin", []], ["local", []]]);
let currentDb = "test";

function useDb(name) {
  currentDb = name;
  console.log(`switched to db ${name}`);
}

function showDbs() {
  // Only databases that contain at least 1 collection/document appear!
  return [...simulatedCluster.keys()];
}

useDb("shop_db");
console.log("show dbs BEFORE insert:", showDbs()); // `shop_db` NOT listed yet!

simulatedCluster.set(currentDb, [{ collection: "products", docs: [{ name: "Pen" }] }]);
console.log("show dbs AFTER insert :", showDbs()); // Now `shop_db` appears!

// Example 2: Node.js Driver Equivalent (`client.db("shop_db")`)
/*
const db = client.db("shop_db"); // Also lazy—created on first insert/createCollection!
*/

/*
8. STEP-BY-STEP CODE EXPLANATION
- `use shop_db` sets `db` to point to `shop_db`, but doesn't write to disk yet.
- Once `insertOne` adds a document, `shop_db` is persisted and appears in `show dbs`.

9. EXPECTED OUTPUT
switched to db shop_db
show dbs BEFORE insert: [ 'admin', 'local' ]
show dbs AFTER insert : [ 'admin', 'local', 'shop_db' ]

10. REAL-WORLD USAGE
Use lowercase snake_case or kebab-case names (`my_app_dev`) and keep separate
DB names for dev vs test vs prod.

11. COMMON MISTAKES
- Mistake: Typing `use my_new_db`, immediately typing `show dbs`, and panicking
  that `my_new_db` isn't listed yet! Insert 1 document first!

12. INTERVIEW POINTS
1. When does MongoDB actually create a new database after running `use my_db`?
   Only after you create a collection or insert the first document into it!

13. QUICK REVISION
- `use <dbName>` switches (or prepares to create) a database.
- `show dbs` only lists databases that actually store data.
- `db` prints the currently active database name in `mongosh`.

14. PRACTICE EXERCISES
1. Write the exact `mongosh` commands to create `blog_db` and make it show up in `show dbs`.
2. In Node.js driver, how do you select a specific database? (`client.db("blog_db")`)
*/
