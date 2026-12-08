/*
===============================================================================
  FILE: 13-data-validation.js
  TOPICS: MongoDB $jsonSchema Validation, validationLevel, validationAction, Mongoose Validators
  QUESTIONS:
   25. JSON Schema validation in MongoDB
   26. Mongoose validation: required, unique, enum and custom validators
===============================================================================
*/

// ============================================================================
// QUESTION 25: JSON Schema validation in MongoDB (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests server-side database integrity in MongoDB (proving MongoDB isn't lawless!)
   and knowing `validationLevel` ("strict" vs "moderate") and `validationAction` ("error" vs "warn").

3. What problem it solves:
   Protects the database even when multiple microservices, manual `mongosh` scripts,
   or third-party importers write directly to MongoDB bypassing Mongoose!

4. Explanation in simple English:
   - MongoDB lets you attach a **`$jsonSchema`** validator to any collection via
     `db.createCollection("users", { validator: { $jsonSchema: ... } })` or `collMod`.
   - You can enforce `required` fields, `bsonType` (`"string"`, `"int"`, `"double"`, `"objectId"`, `"date"`),
     `minimum`/`maximum`, `enum`, `pattern` (regex), and `additionalProperties: false`.
   - **Two critical options**:
     1) `validationLevel`: `"strict"` (default: validates ALL inserts & updates) vs `"moderate"` (validates inserts & updates ONLY on already-valid docs—great when rolling out rules to messy legacy data!).
     2) `validationAction`: `"error"` (default: rejects invalid write with error code `121`) vs `"warn"` (allows write and logs warning to `mongod` log!).

5. Sample data (`use validation_db`):
*/
const sampleValidatedUsers = [
  { _id: "u1", email: "aarav@test.com", age: 25, role: "user" },
  { _id: "u2", email: "priya@test.com", age: 30, role: "admin" },
];

/*
6. Query / code (mongosh + Node.js driver + Wrong vs Right):

   // --- mongosh (fresh database setup) ---
   use validation_db;

   db.createCollection("users", {
     validator: {
       $jsonSchema: {
         bsonType: "object",
         required: ["email", "age", "role"],
         additionalProperties: false, // Reject unexpected extra fields! (MUST include `_id` in `properties` if true!)
         properties: {
           _id: {},
           email: { bsonType: "string", pattern: "^.+@.+\\..+$", description: "Valid email required" },
           age: { bsonType: "int", minimum: 18, maximum: 120 },
           role: { enum: ["user", "admin"] }
         }
       }
     },
     validationLevel: "strict",
     validationAction: "error"
   });

   // RIGHT WAY: Valid document succeeds (note `NumberInt(25)` or `25` in mongosh; in JS `25` may serialize as double unless using `Int32` or `bsonType: ["int", "double"]`!)
   db.users.insertOne({ _id: "u1", email: "aarav@test.com", age: NumberInt(25), role: "user" });

   // WRONG WAY: Underage (`age: 15`) or invalid role (`"guest"`) -> fails with Document failed validation (Error 121)!
   // db.users.insertOne({ _id: "u2", email: "bad", age: NumberInt(15), role: "guest" });

   // --- Node.js (`mongodb` driver) error handling for Error 121 ---
   // try {
   //   await db.collection("users").insertOne({ email: "bad", age: 15, role: "guest" });
   // } catch (err) {
   //   if (err.code === 121) {
   //     console.error("Schema validation failed (121):", JSON.stringify(err.errInfo?.details));
   //   }
   // }

7. Expected output:
   - Valid `u1` insert: `{ acknowledged: true, insertedId: "u1" }`.
   - Invalid `u2` insert: throws `MongoServerError: Document failed validation` (error code **`121`**), with `errInfo.details` pinpointing which rule failed!

8. How it works internally:
   - MongoDB evaluates the `$jsonSchema` rule inside `mongod` BEFORE committing a write to WiredTiger.
   - Because `validationAction: "error"` rejects invalid writes at the storage engine boundary, no client—even direct shell access—can insert malformed records.

9. Edge cases and gotchas:
   - **`additionalProperties: false` + `_id` trap**: If you set `additionalProperties: false` and forget `_id: {}` inside `properties`, **EVERY insert fails** because MongoDB always adds `_id`!
   - **`bsonType: "int"` vs `"number"` in Node.js**: Plain JS numbers like `25` serialize as `double` (`bsonType: "double"`), NOT `"int"`! Use `bsonType: "number"` (accepts int, long, double, decimal) unless strictly sending `Int32`!
   - **Updating existing invalid docs**: Use `validationLevel: "moderate"` + `validationAction: "warn"` first during migrations, fix old docs, then tighten to `"strict"` + `"error"`.

10. Performance notes:
    - Schema checks run in memory per write with negligible CPU overhead compared to disk I/O and index updates.
    - SQL comparison: `CREATE TABLE users (email TEXT NOT NULL CHECK (...), age INT CHECK (age >= 18), role TEXT CHECK (role IN ('user', 'admin')));`

11. Common follow-up questions:
    - Q: What error code does MongoDB throw on `$jsonSchema` validation failure?
      A: Error code **`121`** (`DocumentValidationFailure`), with rich per-field failure reasons in `errInfo.details` (MongoDB 5.0+).
    - Q: If you add a `$jsonSchema` validator to an existing collection with 1M invalid documents, does `collMod` fail?
      A: No—existing documents are NOT retroactively rejected; use `validationLevel: "moderate"` so updates to already-invalid docs aren't blocked while fixing them.
    - Q: Can `$jsonSchema` enforce uniqueness?
      A: **No!** Uniqueness can ONLY be enforced by a **Unique Index** (`{ unique: true }`), never by `$jsonSchema`.

12. Mistakes to avoid:
    - Setting `additionalProperties: false` without listing `_id` in `properties`.
    - Using `bsonType: "int"` when Node.js/JS sends regular JS `Number`s (which serialize as `"double"` unless `Int32` is used—use `"number"`!).

13. One-line answer:
    "MongoDB enforces server-side schema rules via `$jsonSchema` validators (`required`, `bsonType`, `enum`, `pattern`), configurable with `validationLevel` (`strict`/`moderate`) and `validationAction` (`error` code `121` or `warn`)."
*/


// ============================================================================
// QUESTION 26: Mongoose validation: required, unique, enum and custom validators (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests practical Mongoose validation—especially knowing that **`unique: true` is NOT
   a validator** (it creates a MongoDB index!), why `findOneAndUpdate` skips validators
   by default, and how custom validators work.

3. What problem it solves:
   Gives clean, declarative JS-level schema rules and user-friendly validation errors
   before dirty data ever hits MongoDB.

4. Explanation in simple English:
   - **Built-in Mongoose validators**:
     - `required: [true, "Custom message"]` (can also be a function `function() { return this.role === "seller"; }`).
     - `enum: { values: ["user", "admin"], message: "{VALUE} is invalid" }`.
     - `min` / `max` (numbers/Dates), `minLength` / `maxLength` / `match` (strings).
   - **Important Trap — `unique: true` is NOT a validator!**
     It tells Mongoose to run `createIndex({ email: 1 }, { unique: true })` in MongoDB.
     Duplicate values throw MongoDB driver error `E11000` (NOT Mongoose `ValidationError`!).
   - **Custom validator**: `validate: { validator: (val) => boolean, message: "..." }` (supports sync or async!).
   - **`runValidators: true`**: `save()` and `create()` run validators automatically, whereas `findByIdAndUpdate` / `updateOne` **SKIP validators** unless you pass `{ runValidators: true }`!

5. Sample data (`use mongoose_val_db`):
*/
const sampleAccounts = [
  { _id: "a1", username: "aarav_01", email: "aarav@test.com", role: "user", passwordHash: "hashed_123" },
  { _id: "a2", username: "priya_99", email: "priya@test.com", role: "admin", passwordHash: "hashed_456" },
];

/*
6. Query / code (Mongoose Schema + Wrong vs Right update validation):

   // --- Mongoose (`npm install mongoose`) ---
   // const mongoose = require("mongoose");
   //
   // const accountSchema = new mongoose.Schema({
   //   username: {
   //     type: String,
   //     required: [true, "Username is required"],
   //     trim: true,
   //     minlength: [3, "Username must be at least 3 chars"],
   //     maxlength: 20,
   //   },
   //   email: {
   //     type: String,
   //     required: true,
   //     lowercase: true,
   //     trim: true,
   //     unique: true, // Creates a MongoDB unique index (throws E11000, NOT ValidationError!)
   //     validate: {
   //       validator: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
   //       message: (props) => `${props.value} is not a valid email!`,
   //     },
   //   },
   //   role: {
   //     type: String,
   //     enum: { values: ["user", "admin"], message: "{VALUE} is not a valid role" },
   //     default: "user",
   //   },
   //   companyName: {
   //     type: String,
   //     // Conditional required validator (`this` refers to the document on `.save()`)
   //     required: function () { return this.role === "admin"; },
   //   },
   // });
   //
   // const Account = mongoose.model("Account", accountSchema);
   //
   // // WRONG WAY: `updateOne` / `findByIdAndUpdate` SKIPS validators by default -> allows role: "hacker"!
   // // await Account.findByIdAndUpdate(id, { role: "hacker" });
   //
   // // RIGHT WAY: Pass `runValidators: true` (and `context: 'query'` if custom validator uses `this`)
   // // await Account.findByIdAndUpdate(id, { role: "admin" }, { new: true, runValidators: true });

7. Expected output:
   - `await Account.create({ username: "ab", email: "bad", role: "guest" })`:
     Throws Mongoose `ValidationError` containing `.errors.username`, `.errors.email`, `.errors.role`.
   - Inserting duplicate `email`:
     Throws `MongoServerError` with `err.code === 11000` (handled separately from `ValidationError`).

8. How it works internally:
   - Mongoose hooks validation onto `pre("save")` automatically before sending `insertOne` / `save` to MongoDB.
   - For `unique: true`, Mongoose calls `collection.createIndex` asynchronously at startup (`autoIndex: true` in dev; disable `autoIndex: false` in prod and build indexes intentionally!).

9. Edge cases and gotchas:
   - **`this` inside update validators**: In `findByIdAndUpdate(..., { runValidators: true })`, `this` inside a custom validator is the **Query** (not the Document!), so `this.role` is `undefined`—use `this.getUpdate()` or validate via `doc.save()`!
   - **Auto-indexing in production**: `unique: true` builds indexes at app boot (`autoIndex`); on huge production collections, disable `autoIndex: false` and create indexes via migration scripts.
   - **Empty string `""` on `required: true`**: Mongoose treats `""` as failing `required: true` for Strings!

10. Performance notes:
    - Mongoose validation runs in Node.js CPU before hitting the DB, saving a doomed network round-trip—though async custom validators (like querying DB inside `validate`) add an extra DB round-trip and still aren't race-condition safe for uniqueness!

11. Common follow-up questions:
    - Q: Why shouldn't you implement email uniqueness using an async Mongoose `validate` function that runs `Account.exists({ email })`?
      A: Two concurrent signups can both pass `exists()` before either inserts! Only a MongoDB **unique index** guarantees atomic uniqueness.
    - Q: Why did `{ role: "invalid" }` succeed in `Account.findByIdAndUpdate(...)`?
      A: Update methods in Mongoose do NOT run schema validators unless `{ runValidators: true }` is passed!
    - Q: How do you convert Mongoose `ValidationError` + `11000` into clean HTTP 400/409 responses?
      A: Check `err.name === "ValidationError"` -> 400 (map `Object.values(err.errors)`), and `err.code === 11000` -> 409 Conflict!

12. Mistakes to avoid:
    - Thinking `unique: true` is a Mongoose validator (it's an index option producing `E11000`).
    - Calling `findByIdAndUpdate` without `{ runValidators: true }`.

13. One-line answer:
    "Mongoose provides built-in (`required`, `enum`, `min`/`max`) and custom `validate` hooks on `save()`/`create()`, requires `{ runValidators: true }` on updates, and handles `unique: true` via a MongoDB unique index (`E11000`) rather than a validator."
*/

if (require.main === module) {
  console.log("13-data-validation loaded:");
  console.log("Sample validated users:", sampleValidatedUsers.length);
  console.log("Sample accounts:", sampleAccounts.map((a) => a.username));
}
