/**
 * ============================================================
 * INTERVIEW PREPARATION — 08: QUERY DEBUGGING QUESTIONS
 * ============================================================
 */

const bugs = [
  {
    id: 1,
    buggyCode: `db.users.updateOne({ _id: "u1" }, { name: "Asha" })`,
    whyBroken: "Missing update operator (`$set`). Modern MongoDB throws: Update document requires atomic operators.",
    fix: `db.users.updateOne({ _id: "u1" }, { $set: { name: "Asha" } })`,
  },
  {
    id: 2,
    buggyCode: `db.products.find({ price: { $gte: 500 }, price: { $lte: 2000 } })`,
    whyBroken: "Duplicate `price` key in JavaScript! The second key silently overwrites the first, returning items < 500 too.",
    fix: `db.products.find({ price: { $gte: 500, $lte: 2000 } })`,
  },
  {
    id: 3,
    buggyCode: `db.users.updateOne({ _id: "u1" }, { $set: { address: { city: "Pune" } } })`,
    whyBroken: "Replaces the entire `address` subdocument, wiping out `address.street` and `address.zip`!",
    fix: `db.users.updateOne({ _id: "u1" }, { $set: { "address.city": "Pune" } })`,
  },
  {
    id: 4,
    buggyCode: `db.orders.find({ "items.sku": "PEN", "items.qty": { $gte: 5 } })`,
    whyBroken: "Matches orders where Item 1 is PEN (qty: 1) and Item 2 is NOTEBOOK (qty: 10)!",
    fix: `db.orders.find({ items: { $elemMatch: { sku: "PEN", qty: { $gte: 5 } } } })`,
  },
  {
    id: 5,
    buggyCode: `const users = await db.collection("users").find({ active: true });`,
    whyBroken: "In the official Node.js driver, `find()` returns a Cursor, NOT an array of documents!",
    fix: `const users = await db.collection("users").find({ active: true }).toArray();`,
  },
  {
    id: 6,
    buggyCode: `await db.collection("users").find({ active: true }, { passwordHash: 0 }).toArray();`,
    whyBroken: "In the Node.js driver (unlike mongosh), the 2nd parameter is an options object—projection is ignored unless nested under `projection`!",
    fix: `await db.collection("users").find({ active: true }, { projection: { passwordHash: 0 } }).toArray();`,
  },
  {
    id: 7,
    buggyCode: `db.posts.updateOne({ _id: "p1" }, { $push: { tags: ["node", "mongo"] } })`,
    whyBroken: 'Pushes ONE nested array `[["node", "mongo"]]` inside `tags` instead of two string items!',
    fix: `db.posts.updateOne({ _id: "p1" }, { $push: { tags: { $each: ["node", "mongo"] } } })`,
  },
  {
    id: 8,
    buggyCode: `db.orders.aggregate([{ $limit: 5 }, { $sort: { total: -1 } }])`,
    whyBroken: "`$limit: 5` cuts off 5 arbitrary documents BEFORE sorting!",
    fix: `db.orders.aggregate([{ $sort: { total: -1 } }, { $limit: 5 }])`,
  },
];

console.log(`Loaded ${bugs.length} Query Debugging Scenarios.`);
bugs.forEach((b) =>
  console.log(`${b.id}. BUG: ${b.buggyCode}\n   WHY: ${b.whyBroken}\n   FIX: ${b.fix}\n`)
);
