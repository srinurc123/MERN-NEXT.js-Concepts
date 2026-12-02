/**
 * ============================================================
 * INTERVIEW PREPARATION — 09: CODING & QUERY PROBLEMS (8 CATEGORIES)
 * ============================================================
 * Covers all 8 essential interview problem patterns with exact MongoDB queries
 * and runnable JavaScript demonstrations.
 */

// Sample dataset for runnable demonstrations
const orders = [
  {
    _id: "o1",
    userId: "u1",
    status: "paid",
    createdAt: "2026-03-01",
    tags: ["express", "gift"],
    items: [
      { sku: "LAPTOP", qty: 1, price: 60000 },
      { sku: "MOUSE", qty: 2, price: 500 },
    ],
  },
  {
    _id: "o2",
    userId: "u2",
    status: "paid",
    createdAt: "2026-03-05",
    tags: ["standard"],
    items: [{ sku: "MOUSE", qty: 1, price: 500 }],
  },
  {
    _id: "o3",
    userId: "u1",
    status: "cancelled",
    createdAt: "2026-03-06",
    tags: ["express"],
    items: [{ sku: "MONITOR", qty: 1, price: 12000 }],
  },
];

// ------------------------------------------------------------
// PROBLEM 1: CRUD Query — Find paid orders for u1 or >= 50k excluding tags
// mongosh: db.orders.find({ status: "paid", $or: [{ userId: "u1" }, { "items.price": { $gte: 50000 } }] }, { tags: 0 })
// ------------------------------------------------------------
const p1 = orders
  .filter((o) => o.status === "paid" && (o.userId === "u1" || o.items.some((i) => i.price >= 50000)))
  .map(({ tags: _drop, ...rest }) => rest);
console.log("Problem 1 (Filter + Projection):", p1.map((o) => o._id));

// ------------------------------------------------------------
// PROBLEM 2: Complex Query Operator — Single item qty >= 2 AND price <= 500 ($elemMatch)
// mongosh: db.orders.find({ items: { $elemMatch: { qty: { $gte: 2 }, price: { $lte: 500 } } } })
// ------------------------------------------------------------
const p2 = orders.filter((o) => o.items.some((i) => i.qty >= 2 && i.price <= 500));
console.log("Problem 2 ($elemMatch match):", p2.map((o) => o._id));

// ------------------------------------------------------------
// PROBLEM 3: Array Update — Add tag uniquely ($addToSet), update item via $, & remove via $pull
// mongosh:
//   db.orders.updateOne({ _id: "o2" }, { $addToSet: { tags: "priority" } });
//   db.orders.updateOne({ _id: "o1", "items.sku": "MOUSE" }, { $inc: { "items.$.qty": 1 } });
//   db.orders.updateOne({ _id: "o1" }, { $pull: { tags: "gift" } });
// ------------------------------------------------------------
const p3Orders = structuredClone(orders);
if (!p3Orders[1].tags.includes("priority")) p3Orders[1].tags.push("priority");
const mouseItem = p3Orders[0].items.find((i) => i.sku === "MOUSE");
if (mouseItem) mouseItem.qty += 1;
p3Orders[0].tags = p3Orders[0].tags.filter((t) => t !== "gift");
console.log("Problem 3 (Array updates): o2.tags =", p3Orders[1].tags, "| o1 MOUSE qty =", mouseItem.qty, "| o1 tags =", p3Orders[0].tags);

// ------------------------------------------------------------
// PROBLEM 4: Pagination (Sort + Skip + Limit) AND Cursor Pagination
// Offset mongosh: db.orders.find({ status: "paid" }).sort({ createdAt: -1, _id: 1 }).skip(0).limit(2)
// Cursor mongosh: db.orders.find({ status: "paid", _id: { $lt: lastId } }).sort({ _id: -1 }).limit(2)
// ------------------------------------------------------------
const p4 = orders
  .filter((o) => o.status === "paid")
  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  .slice(0, 2);
console.log("Problem 4 (Paginated newest paid):", p4.map((o) => o._id));

// ------------------------------------------------------------
// PROBLEM 5: Aggregation Pipeline — Paid revenue per user ($match + $unwind + $group + $sort)
// mongosh:
// db.orders.aggregate([
//   { $match: { status: "paid" } },
//   { $unwind: "$items" },
//   { $group: { _id: "$userId", totalSpent: { $sum: { $multiply: ["$items.qty", "$items.price"] } } } },
//   { $sort: { totalSpent: -1 } }
// ])
// ------------------------------------------------------------
const revByUser = {};
for (const o of orders.filter((d) => d.status === "paid")) {
  for (const item of o.items) {
    revByUser[o.userId] = (revByUser[o.userId] || 0) + item.qty * item.price;
  }
}
const sortedRev = Object.entries(revByUser)
  .map(([_id, totalSpent]) => ({ _id, totalSpent }))
  .sort((a, b) => b.totalSpent - a.totalSpent);
console.log("Problem 5 (Paid revenue per user sorted desc):", sortedRev);

// ------------------------------------------------------------
// PROBLEM 6: $unwind Analytics — Units sold per SKU sorted descending
// mongosh:
// db.orders.aggregate([
//   { $match: { status: "paid" } },
//   { $unwind: "$items" },
//   { $group: { _id: "$items.sku", totalQty: { $sum: "$items.qty" } } },
//   { $sort: { totalQty: -1 } }
// ])
// ------------------------------------------------------------
const skuSales = {};
for (const o of orders.filter((d) => d.status === "paid")) {
  for (const i of o.items) skuSales[i.sku] = (skuSales[i.sku] || 0) + i.qty;
}
const sortedSkus = Object.entries(skuSales)
  .map(([_id, totalQty]) => ({ _id, totalQty }))
  .sort((a, b) => b.totalQty - a.totalQty);
console.log("Problem 6 ($unwind units per SKU sorted desc):", sortedSkus);

// ------------------------------------------------------------
// PROBLEM 7: $lookup Join — Attach user info onto orders
// mongosh:
// db.orders.aggregate([
//   { $lookup: { from: "users", localField: "userId", foreignField: "_id", as: "user" } },
//   { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } }
// ])
// ------------------------------------------------------------
const usersMap = { u1: { _id: "u1", name: "Asha" }, u2: { _id: "u2", name: "Rohan" } };
const p7 = orders.map((o) => ({ _id: o._id, customerName: usersMap[o.userId]?.name ?? null }));
console.log("Problem 7 ($lookup joined view):", p7);

// ------------------------------------------------------------
// PROBLEM 8: Node.js Atomic Stock Deduction Helper (Guarding qty > 0!)
// ------------------------------------------------------------
async function deductStockAtomically(productsCol, productId, qty) {
  if (!Number.isInteger(qty) || qty <= 0) throw new RangeError("qty must be a positive integer");
  // Real Node.js driver call:
  const res = await productsCol.updateOne(
    { _id: productId, stock: { $gte: qty } },
    { $inc: { stock: -qty } }
  );
  return res.modifiedCount === 1;
}

const mockProducts = {
  stock: 3,
  async updateOne(filter, update) {
    if (this.stock >= filter.stock.$gte) {
      this.stock += update.$inc.stock;
      return { matchedCount: 1, modifiedCount: 1 };
    }
    return { matchedCount: 0, modifiedCount: 0 };
  },
};
(async () => {
  console.log("Problem 8a (Buy 2 from 3):", await deductStockAtomically(mockProducts, "p1", 2), "stock:", mockProducts.stock);
  console.log("Problem 8b (Buy 2 from 1):", await deductStockAtomically(mockProducts, "p1", 2), "stock:", mockProducts.stock);
})();
