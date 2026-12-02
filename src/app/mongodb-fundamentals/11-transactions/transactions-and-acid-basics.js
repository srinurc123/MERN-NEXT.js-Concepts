/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Multi-Document ACID Transactions in MongoDB
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * A multi-document transaction groups multiple reads and writes (even across different
 * collections) into a single ALL-OR-NOTHING operation: either ALL writes commit together,
 * or if anything fails, ALL changes roll back!
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * MongoDB guarantees atomicity for a SINGLE document automatically. However, some flows
 * touch multiple documents—like transferring money between two bank accounts, or placing
 * an order while deducting stock from `products`!
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Prevents half-finished corrupt states (e.g., money debited from Alice's account,
 * server crashes before Bob's account is credited).
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * A wire transfer: the bank puts Alice's debit and Bob's credit in one sealed envelope.
 * If Bob's account is invalid, the whole envelope is torn up and Alice keeps her money!
 *
 * ============================================================
 * 6. SYNTAX (Node.js Driver with `session.withTransaction`)
 * ============================================================
 * const session = client.startSession();
 * try {
 *   await session.withTransaction(async () => {
 *     const res = await accounts.updateOne(
 *       { _id: fromId, balance: { $gte: amount } },
 *       { $inc: { balance: -amount } },
 *       { session } // CRITICAL: pass { session } to EVERY operation inside!
 *     );
 *     if (res.modifiedCount === 0) throw new Error("Insufficient balance");
 *
 *     await accounts.updateOne(
 *       { _id: toId },
 *       { $inc: { balance: amount } },
 *       { session }
 *     );
 *   });
 * } finally {
 *   await session.endSession();
 * }
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Rollback Simulation)
// ============================================================
let accounts = [
  { _id: "alice", balance: 1000 },
  { _id: "bob", balance: 200 },
];

function runWithTransaction(fn) {
  const snapshot = structuredClone(accounts); // isolation/rollback snapshot
  try {
    fn();
    console.log("Transaction COMMITTED");
  } catch (err) {
    accounts = snapshot; // automatic rollback!
    console.log("Transaction ROLLED BACK:", err.message);
  }
}

// Example 1: Successful transfer ($300 Alice -> Bob)
runWithTransaction(() => {
  accounts[0].balance -= 300;
  accounts[1].balance += 300;
});
console.log("After Tx 1:", accounts);

// Example 2: Crash halfway after debiting Alice -> rolls back completely!
runWithTransaction(() => {
  accounts[0].balance -= 500;
  throw new Error("Simulated credit failure!");
});
console.log("After Tx 2 (Alice's $500 restored):", accounts);

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. `session.withTransaction` starts a transaction, runs your async callback, and commits
 *    automatically (even retrying transient errors).
 * 2. EVERY query/write inside must receive `{ session }`—forgetting it runs that query OUTSIDE the transaction!
 * 3. In Example 2, throwing after debiting Alice rolls back `accounts` cleanly to `[700, 500]`.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Transaction COMMITTED
 * After Tx 1: [ { _id: 'alice', balance: 700 }, { _id: 'bob', balance: 500 } ]
 * Transaction ROLLED BACK: Simulated credit failure!
 * After Tx 2 (Alice's $500 restored): [ { _id: 'alice', balance: 700 }, { _id: 'bob', balance: 500 } ]
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Wallet/ledger transfers, order creation + stock deduction across collections.
 * - Remember: if you can embed related data in ONE document, you often don't need a transaction at all!
 * - Note: MongoDB multi-document transactions require a **Replica Set** (MongoDB Atlas provides this by default;
 *   a standalone local `mongod` must be initialized as a single-node replica set).
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Forgetting `{ session }` on one of the DB calls inside `withTransaction`!
 * - Using transactions everywhere out of SQL habit (transactions add lock/performance overhead;
 *   prefer single-document atomicity via good schema design first).
 * - Keeping long network calls (e.g., Stripe HTTP calls) INSIDE a database transaction.
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: Does MongoDB support ACID transactions?
 *   A: Yes! Single-document operations have always been ACID; since MongoDB 4.0+, multi-document
 *      ACID transactions are supported across collections on replica sets (and sharded clusters in 4.2+).
 * - Q: What are the 4 ACID properties?
 *   A: Atomicity (all or nothing), Consistency (valid state), Isolation (no dirty reads), Durability (persisted).
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - Single-document writes = already atomic (no transaction needed).
 * - Multi-document ACID = `session.withTransaction(...)` + pass `{ session }` to every query.
 * - Requires a Replica Set (Atlas uses replica sets out of the box).
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Why shouldn't you call an external payment gateway API *inside* an open MongoDB transaction?
 */
