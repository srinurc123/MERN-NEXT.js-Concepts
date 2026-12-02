/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * `findOneAndUpdate`, `findOneAndDelete`, and `bulkWrite` Basics
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * - `findOneAndUpdate(filter, update, { returnDocument: "after" | "before" })`:
 *   Atomically finds, updates, AND returns the document in one round-trip!
 * - `findOneAndDelete(filter)`: Atomically removes one match and returns the deleted document.
 * - `bulkWrite([op1, op2, ...])`: Sends mixed `insertOne`, `updateOne`, and `deleteOne`
 *   writes in ONE batch request.
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * REST `PATCH`/`DELETE` endpoints often need the updated/deleted record back without
 * running a second `findOne()`, and batch sync jobs shouldn't fire 500 sequential awaits!
 *
 * ============================================================
 * 4. SYNTAX (Official Node.js Driver v6+)
 * ============================================================
 * // Atomic counter / status claim returning updated doc:
 * const updated = await db.collection("jobs").findOneAndUpdate(
 *   { status: "queued" },
 *   { $set: { status: "running" }, $inc: { attempts: 1 } },
 *   { sort: { priority: -1 }, returnDocument: "after" }
 * );
 *
 * // Batch heterogeneous operations in one network call:
 * await db.collection("inventory").bulkWrite([
 *   { updateOne: { filter: { sku: "PEN" }, update: { $inc: { qty: -2 } } } },
 *   { insertOne: { document: { sku: "MARKER", qty: 50 } } },
 * ], { ordered: false });
 */

// ============================================================
// 5. PRACTICAL EXAMPLES (Runnable Simulation)
// ============================================================
const jobs = [
  { _id: "j1", status: "queued", priority: 1, attempts: 0 },
  { _id: "j2", status: "queued", priority: 5, attempts: 0 },
];

function findOneAndUpdateSim(col, filter, update, options = {}) {
  const candidates = col.filter((d) =>
    Object.entries(filter).every(([k, v]) => d[k] === v)
  );
  if (candidates.length === 0) return null;
  if (options.sort?.priority === -1) {
    candidates.sort((a, b) => b.priority - a.priority);
  }
  const target = candidates[0];
  const before = { ...target };
  if (update.$set) Object.assign(target, update.$set);
  if (update.$inc) {
    for (const [k, v] of Object.entries(update.$inc)) target[k] = (target[k] || 0) + v;
  }
  return options.returnDocument === "after" ? { ...target } : before;
}

const claimed = findOneAndUpdateSim(
  jobs,
  { status: "queued" },
  { $set: { status: "running" }, $inc: { attempts: 1 } },
  { sort: { priority: -1 }, returnDocument: "after" }
);
console.log("Claimed highest-priority job:", claimed);
console.log("Jobs remaining:", jobs);

/*
 * ============================================================
 * 6. EXPECTED OUTPUT & INTERVIEW POINTS
 * ============================================================
 * Claimed highest-priority job: { _id: 'j2', status: 'running', priority: 5, attempts: 1 }
 * - `mongodb` v6 driver `findOneAndUpdate` returns the document (or `null`) directly—unlike
 *   v4/v5 which returned `{ value: doc }`, and Mongoose which uses `{ new: true }`.
 * - `bulkWrite(..., { ordered: false })` improves throughput and continues valid writes on partial error.
 */
