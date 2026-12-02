// ============================================================
// 1. CONCEPT NAME: BSON, JSON vs BSON, and `ObjectId`
// ============================================================

/*
2. WHAT IS IT?
- **BSON (Binary JSON)**: The binary format MongoDB uses internally to store
  documents on disk and send over the network.
  Why BSON instead of plain JSON?
  1. Faster to parse and traverse (stores field lengths & types directly).
  2. Supports extra data types JSON does NOT have (`ObjectId`, `Date`, `Binary`,
     `Decimal128`, `Int32`/`Int64`)!
- **`ObjectId`**: MongoDB's default 12-byte unique primary key (`_id`) consisting of:
  - 4 bytes: Unix timestamp (seconds when created!)
  - 5 bytes: Per-process random value
  - 3 bytes: Incrementing counter

3. WHY DO WE NEED IT?
In distributed/Node.js apps, `ObjectId` lets drivers generate globally unique IDs
WITHOUT waiting for an auto-increment database lock, AND stores creation time inside `_id`!

4. WHAT PROBLEM DOES IT SOLVE?
Solves JSON's missing `Date`/binary types and avoids auto-increment ID bottlenecks.

5. SIMPLE REAL-LIFE ANALOGY
- JSON: Plain text letter easy for humans to read.
- BSON: Compact barcode package with built-in type tags (`Date`, `ObjectId`) for
  super-fast machine scanning!

6. SYNTAX
// In mongosh:
// const id = new ObjectId();
// id.getTimestamp(); // Exact creation Date!
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1 (Simple): Decoding the Timestamp Inside Any 24-Char Hex ObjectId!
function getTimestampFromObjectIdHex(hexId) {
  // First 8 hex chars (4 bytes) = seconds since Unix epoch!
  const seconds = parseInt(hexId.slice(0, 8), 16);
  return new Date(seconds * 1000);
}

const sampleObjectId = "65f1a2b3c4d5e6f708091011";
console.log("ObjectId hex:", sampleObjectId, "| length:", sampleObjectId.length);
console.log("Embedded creation time:", getTimestampFromObjectIdHex(sampleObjectId).toISOString());

// Example 2 (Real Usage): JSON vs BSON Types Comparison
const jsonVsBson = [
  { feature: "Format", json: "Text (UTF-8)", bson: "Binary" },
  { feature: "Dates", json: "Stored as strings", bson: "Native Date type" },
  { feature: "IDs", json: "Strings/numbers", bson: "Native 12-byte ObjectId" },
  { feature: "Binary / Decimals", json: "Not native", bson: "BinData, Decimal128" },
];
console.table(jsonVsBson);

// Example 3: Comparing ObjectIds (use .equals() or String(), NEVER `===` on two instances!)
class SimpleObjectId {
  constructor(hex) { this.hex = hex; }
  equals(other) { return this.hex === String(other); }
  toString() { return this.hex; }
  toJSON() { return this.hex; }
}
const oidA = new SimpleObjectId(sampleObjectId);
const oidB = new SimpleObjectId(sampleObjectId);
console.log("oidA === oidB (TRAP - different instances!):", oidA === oidB);
console.log("oidA.equals(oidB):", oidA.equals(oidB), "| Serialized:", JSON.stringify({ _id: oidA }));

/*
8. STEP-BY-STEP CODE EXPLANATION
- An `ObjectId` is 12 bytes = 24 hexadecimal characters.
- Taking the first 8 hex chars (`4 bytes`) and parsing base-16 gives the Unix
  creation timestamp in seconds (`objectId.getTimestamp()` in MongoDB!).

9. EXPECTED OUTPUT
ObjectId hex: 65f1a2b3c4d5e6f708091011 | length: 24
Embedded creation time: 2024-03-13T12:58:27.000Z
(plus JSON vs BSON comparison table)

10. REAL-WORLD USAGE
Querying newest documents sorted by `_id: -1` (works chronologically without even
needing an extra `createdAt` index in simple cases!), converting string IDs from
HTTP URLs (`new ObjectId(reqId)`).

11. COMMON MISTAKES
- Mistake: Querying `{ _id: "65f1..." }` with a plain STRING when `_id` was stored
  as an `ObjectId` -> returns `null`! Always convert in Node.js: `new ObjectId(id)`
  (and validate with `ObjectId.isValid(id)` first so invalid strings don't throw!).

12. INTERVIEW POINTS
1. JSON vs BSON: BSON is binary JSON supporting fast traversal plus extra types
   like `Date`, `ObjectId`, `Decimal128`, and `BinData`.
2. What is inside a 12-byte `ObjectId`? 4-byte timestamp + 5-byte random value + 3-byte counter.

13. QUICK REVISION
- MongoDB stores documents in **BSON** (binary JSON with `Date` & `ObjectId`).
- `ObjectId` is 12 bytes (24 hex chars) and embeds creation timestamp.
- Always convert URL string IDs with `new ObjectId(id)` after `ObjectId.isValid(id)`.

14. PRACTICE EXERCISES
1. Decode the creation date of `ObjectId("670000000000000000000001")` using the helper above.
2. Explain why `db.users.findOne({ _id: "65f1a2b3c4d5e6f708091011" })` fails if `_id` is an ObjectId.
*/
