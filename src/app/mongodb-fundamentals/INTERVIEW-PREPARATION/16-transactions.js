/*
===============================================================================
  FILE: 16-transactions.js
  TOPICS: ACID Properties, Single-Doc Atomicity, Multi-Document Transactions, Money Transfer Pattern
  QUESTIONS:
   31. ACID properties and multi-document transactions
   32. Build a money transfer between two accounts using a transaction in Node.js
===============================================================================
*/

// ============================================================================
// QUESTION 31: ACID properties and multi-document transactions (Medium / Hard)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests clearing up the outdated myth ("NoSQL isn't ACID"), understanding when
   single-document atomicity suffices vs when multi-document transactions are needed,
   and knowing the replica-set requirement + performance cost.

3. What problem it solves:
   Guarantees all-or-nothing consistency across multiple documents/collections
   (e.g., debiting Account A AND crediting Account B, or creating Order AND decrementing Inventory).

4. Explanation in simple English:
   - **ACID**:
     - **A (Atomicity)**: All operations in the transaction succeed together or ALL roll back (`abortTransaction`).
     - **C (Consistency)**: Database moves from one valid state to another (constraints/validators respected).
     - **I (Isolation)**: Concurrent readers don't see uncommitted half-finished writes (snapshot isolation).
     - **D (Durability)**: Committed data survives crashes when written with `writeConcern: { w: "majority" }` + journal (`j: true`).
   - **Single-Doc Atomicity**: Every single-document write in MongoDB is ALREADY atomic without needing a transaction!
   - **Multi-Doc Transactions**: Supported since **v4.0 (Replica Sets)** and **v4.2 (Sharded Clusters)**.
     Requires a **Replica Set** (cannot run on a standalone `mongod` node because transactions rely on the replica set **oplog**!).

5. Sample data (`use bank_db`):
*/
const sampleLedger = [
  { _id: "acc1", owner: "Aarav", balance: 1000 },
  { _id: "acc2", owner: "Priya", balance: 500 },
];

/*
6. Query / code (mongosh session transaction + Wrong vs Right):

   // --- mongosh (requires Replica Set or Atlas cluster!) ---
   use bank_db;
   db.accounts.insertMany([
     { _id: "acc1", owner: "Aarav", balance: 1000 },
     { _id: "acc2", owner: "Priya", balance: 500 }
   ]);

   // WRONG WAY: Two separate updates WITHOUT a session/transaction!
   // If the server crashes after debiting acc1, $200 vanishes into thin air!
   // db.accounts.updateOne({ _id: "acc1" }, { $inc: { balance: -200 } });
   // db.accounts.updateOne({ _id: "acc2" }, { $inc: { balance: 200 } });

   // RIGHT WAY: Multi-document transaction via `session`
   const session = db.getMongo().startSession();
   session.startTransaction({ readConcern: { level: "snapshot" }, writeConcern: { w: "majority" } });
   try {
     const accounts = session.getDatabase("bank_db").accounts;
     const res = accounts.updateOne({ _id: "acc1", balance: { $gte: 200 } }, { $inc: { balance: -200 } });
     if (res.matchedCount === 0) throw new Error("Insufficient funds");
     accounts.updateOne({ _id: "acc2" }, { $inc: { balance: 200 } });
     session.commitTransaction();
   } catch (err) {
     session.abortTransaction();
     throw err;
   } finally {
     session.endSession();
   }

7. Expected output:
   - After commit: `acc1.balance = 800`, `acc2.balance = 700`.
   - If `acc1` only had `100` when transferring `200`: `abortTransaction()` rolls everything back cleanly (`acc1` and `acc2` unchanged).

8. How it works internally:
   - WiredTiger uses **MVCC (Multi-Version Concurrency Control)** snapshots so readers see consistent pre-commit state.
   - Upon `commitTransaction()`, MongoDB writes all transaction operations as a single/chained oplog record replicated to majority nodes (`w: "majority"`).
   - If two concurrent transactions modify the **same** document, WiredTiger immediately aborts one with **`WriteConflict` (`TransientTransactionError`)** so the client retries!

9. Edge cases and gotchas:
   - **Standalone server error**: Running `startTransaction()` on a standalone local `mongod` fails with `Transaction numbers are only allowed on a replica set member or mongos`!
   - **60-second lifetime limit**: Transactions default to a **60-second** max execution time (`transactionLifetimeLimitSeconds`) and hold WiredTiger cache pinned—NEVER run slow external HTTP calls (like Stripe API) inside an open DB transaction!
   - **Collection creation inside transactions**: Since MongoDB 4.4 you can create collections inside transactions implicitly, though pre-creating collections/indexes beforehand is best practice.

10. Performance notes:
    - If you can model data inside **1 document** (e.g., embedding order items in `orders`), single-document atomicity is much faster than multi-document transactions!
    - SQL comparison: `BEGIN; UPDATE accounts ...; UPDATE accounts ...; COMMIT;`

11. Common follow-up questions:
    - Q: Why do MongoDB transactions require a Replica Set even for a single node in dev?
      A: Because transactions rely on the replica set **oplog** and logical clock sessions (`rs.initiate()` converts even a 1-node dev instance into a single-node replica set!).
    - Q: What does `TransientTransactionError` mean?
      A: A temporary lock/write conflict or failover occurred—the entire transaction callback can be safely retried (`session.withTransaction()` handles retries automatically!).
    - Q: Should you put an external payment API call inside `session.withTransaction()`?
      A: **No!** Never hold DB locks/snapshots across external network I/O—complete or record pending intent first, call external API, then update state idempotently!

12. Mistakes to avoid:
    - Forgetting `session` on one of the operations inside the transaction (leaving that query outside the transaction!).
    - Writing manual `startTransaction`/`commitTransaction` without retrying `TransientTransactionError`, instead of using `session.withTransaction()`.

13. One-line answer:
    "Single-document writes in MongoDB are already atomic, while multi-document ACID transactions (on replica sets/sharded clusters) use client `session`s with `withTransaction()` to commit or roll back operations across multiple documents all-or-nothing."
*/


// ============================================================================
// QUESTION 32: Build a money transfer between two accounts using a transaction in Node.js (Medium / Hard)
// ============================================================================

/*
2. Why interviewers ask this:
   The canonical coding test for MongoDB transactions in Node.js: tests passing
   `{ session }` to EVERY query, guarding `balance >= amount` atomically, recording
   an audit ledger entry, and using `session.withTransaction()` for automatic retries.

3. What problem it solves:
   Prevents lost money, negative balances, and partial transfers during concurrent
   requests or server crashes in fintech/wallet/reward-point systems.

4. Explanation in simple English:
   - Validate inputs upfront (`fromId !== toId`, `amount > 0`).
   - Start a client session: `const session = client.startSession();`.
   - Call `await session.withTransaction(async () => { ... })`:
     `withTransaction` automatically starts, commits, aborts on thrown errors, AND retries
     automatically on `TransientTransactionError` / `UnknownTransactionCommitResult`!
   - Inside the callback:
     1) Debit sender atomically with `{ _id: fromId, balance: { $gte: amount } }` (pass `{ session }`!).
        If `matchedCount === 0`, throw `"Insufficient balance or sender missing"` to abort!
     2) Credit receiver `{ _id: toId }` with `{ $inc: { balance: amount } }` (pass `{ session }`!).
        If `matchedCount === 0`, throw `"Receiver account not found"` to abort!
     3) Insert an immutable `transfers` audit log document (pass `{ session }`!).
   - In `finally`, always call `await session.endSession()`.

5. Sample data (`use bank_db`):
*/
const sampleTransferAccounts = [
  { _id: "acc1", owner: "Aarav", balance: 1000 },
  { _id: "acc2", owner: "Priya", balance: 500 },
];

/*
6. Query / code (Complete Node.js `mongodb` driver + Mongoose equivalents):

   // --- Node.js (`mongodb` driver) production-ready Money Transfer ---
   // async function transferFunds(client, { fromId, toId, amount }) {
   //   if (!fromId || !toId || fromId === toId) {
   //     throw new Error("Sender and receiver must be distinct valid accounts");
   //   }
   //   if (typeof amount !== "number" || amount <= 0) {
   //     throw new Error("Transfer amount must be positive");
   //   }
   //
   //   const session = client.startSession();
   //   try {
   //     let transferReceipt = null;
   //
   //     await session.withTransaction(
   //       async () => {
   //         const db = client.db("bank_db");
   //         const accounts = db.collection("accounts");
   //         const transfers = db.collection("transfers");
   //
   //         // 1. Debit sender ONLY if balance >= amount (must pass { session }!)
   //         const debitRes = await accounts.findOneAndUpdate(
   //           { _id: fromId, balance: { $gte: amount } },
   //           { $inc: { balance: -amount } },
   //           { returnDocument: "after", session }
   //         );
   //         if (!debitRes) {
   //           throw new Error("Insufficient funds or sender account not found");
   //         }
   //
   //         // 2. Credit receiver (must pass { session }!)
   //         const creditRes = await accounts.findOneAndUpdate(
   //           { _id: toId },
   //           { $inc: { balance: amount } },
   //           { returnDocument: "after", session }
   //         );
   //         if (!creditRes) {
   //           throw new Error("Receiver account not found");
   //         }
   //
   //         // 3. Record immutable audit entry inside the SAME transaction
   //         const receiptDoc = { fromId, toId, amount, createdAt: new Date() };
   //         const logRes = await transfers.insertOne(receiptDoc, { session });
   //
   //         transferReceipt = {
   //           transferId: logRes.insertedId,
   //           senderBalance: debitRes.balance,
   //           receiverBalance: creditRes.balance,
   //         };
   //       },
   //       {
   //         readConcern: { level: "snapshot" },
   //         writeConcern: { w: "majority" },
   //       }
   //     );
   //
   //     return transferReceipt;
   //   } finally {
   //     await session.endSession();
   //   }
   // }

   // --- Mongoose equivalent ---
   // const session = await mongoose.startSession();
   // try {
   //   await session.withTransaction(async () => {
   //     const debit = await Account.findOneAndUpdate(
   //       { _id: fromId, balance: { $gte: amount } },
   //       { $inc: { balance: -amount } },
   //       { new: true, session }
   //     );
   //     if (!debit) throw new Error("Insufficient funds");
   //     const credit = await Account.findByIdAndUpdate(
   //       toId,
   //       { $inc: { balance: amount } },
   //       { new: true, session }
   //     );
   //     if (!credit) throw new Error("Receiver missing");
   //     await Transfer.create([{ fromId, toId, amount }], { session }); // Note array syntax `[doc]` required when passing `{ session }` to `Model.create`!
   //   });
   // } finally {
   //   await session.endSession();
   // }

7. Expected output:
   - `transferFunds(client, { fromId: "acc1", toId: "acc2", amount: 250 })`:
     Returns `{ transferId: ObjectId(...), senderBalance: 750, receiverBalance: 750 }`.
   - `transferFunds(client, { fromId: "acc1", toId: "missing", amount: 250 })`:
     Throws `"Receiver account not found"` -> `withTransaction` aborts -> `acc1` remains at `750` (not `500`!).

8. How it works internally:
   - Every query carrying `{ session }` attaches `lsid` (logical session ID) and `txnNumber` so `mongod` executes them within the same WiredTiger snapshot.
   - Notice `Account.create([{ ... }], { session })` in Mongoose: Mongoose requires passing an **array** `[doc]` as the first argument whenever passing an options object `{ session }`!

9. Edge cases and gotchas:
   - **Self-transfer (`fromId === toId`)**: Without validation, debiting & crediting the same doc inside one transaction still ends balanced or throws confusion—reject `fromId === toId` upfront!
   - **Negative or zero `amount`**: `$inc: { balance: -(-100) }` would ADD money to the sender and STEAL from the receiver! Always validate `amount > 0`!
   - **Forgetting `{ session }` on `Transfer.create`**: In Mongoose, `Model.create(doc, { session })` without wrapping `[doc]` in an array treats `{ session }` as a second document to insert!

10. Performance notes:
    - Keep the transaction body short (no `console` prompts, no HTTP calls) to avoid `WriteConflict` retries and 60s timeouts.
    - Add an idempotency key (`{ idempotencyKey: 1 }, { unique: true }`) on `transfers` so client network retries never transfer money twice!

11. Common follow-up questions:
    - Q: Why did `Account.create(doc, { session })` fail or ignore `{ session }` in Mongoose?
      A: `Model.create(doc1, doc2)` accepts variadic documents! To pass options `{ session }`, you MUST pass an array: `Model.create([doc], { session })`.
    - Q: What if two users transfer money between `acc1` and `acc2` at the exact same millisecond?
      A: WiredTiger detects the write conflict on `acc1` or `acc2`, aborts one transaction with `TransientTransactionError`, and `session.withTransaction()` automatically retries it cleanly!
    - Q: How do you prevent a client from double-charging if they click "Send" twice or retry a timed-out HTTP request?
      A: Require a client-generated `idempotencyKey` stored with a unique index inside the `transfers` collection inside the same transaction!

12. Mistakes to avoid:
    - Omitting `{ session }` on one of the DB calls inside the transaction callback.
    - Not validating `amount > 0` and `fromId !== toId`.
    - Reading `sender.balance` before `startTransaction` and trusting it without `{ balance: { $gte: amount } }` inside the transaction.

13. One-line answer:
    "Use `client.startSession()` with `session.withTransaction()`, pass `{ session }` to every debit, credit, and audit-log write, check `balance >= amount` atomically, and close with `session.endSession()` in `finally`."
*/

if (require.main === module) {
  console.log("16-transactions loaded:");
  console.log("Sample bank accounts:", sampleTransferAccounts);
}
