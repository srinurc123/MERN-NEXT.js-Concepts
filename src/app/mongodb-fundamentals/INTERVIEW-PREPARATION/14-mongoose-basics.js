/*
===============================================================================
  FILE: 14-mongoose-basics.js
  TOPICS: Mongoose Schemas, Models, Connecting/Pooling, Async/Await CRUD, Error Handling
  QUESTIONS:
   27. Mongoose schemas, models and connecting to the database
   28. Mongoose CRUD with async/await and error handling
===============================================================================
*/

// ============================================================================
// QUESTION 27: Mongoose schemas, models and connecting to the database (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests ODM fundamentals (Schema vs Model vs Document), safe singleton connection
   reuse (preventing duplicate pools in Next.js/serverless), and `process.env.MONGODB_URI`.

3. What problem it solves:
   Gives Node.js applications structured typing, validation, middleware, and clean
   connection lifecycle management on top of MongoDB.

4. Explanation in simple English:
   - **Schema (`new mongoose.Schema({...})`)**: blueprint defining field types, defaults, validation, and indexes.
   - **Model (`mongoose.model("User", userSchema)`)**: compiled constructor/class tied to a MongoDB collection
     (Mongoose automatically pluralizes & lowercases `"User"` -> `"users"` collection!).
   - **Document**: an instance of a Model representing one record (`const u = new User({...})`).
   - **Connecting**: call `await mongoose.connect(process.env.MONGODB_URI)` ONCE at app startup
     (in Next.js/serverless, cache on `globalThis` and check `mongoose.connection.readyState`!).

5. Sample data (`use app_db`):
*/
const sampleUserBlueprint = {
  _id: "65f0a1b2c3d4e5f607182930",
  name: "Aarav Sharma",
  email: "aarav@example.com",
  role: "member",
  isActive: true,
};

/*
6. Query / code (Mongoose connect + Schema + Model + Wrong vs Right connection):

   // --- Node.js + Mongoose (`npm install mongoose`) ---
   // const mongoose = require("mongoose");
   //
   // // WRONG WAY: Calling `mongoose.connect(...)` inside every Express route handler!
   // // Exhausts connection pool & adds ~100ms TLS handshake latency per request.
   //
   // // RIGHT WAY: Connect once and reuse (with serverless/HMR guard + pool options)
   // let cached = globalThis._mongooseCache || (globalThis._mongooseCache = { conn: null, promise: null });
   //
   // async function connectDB() {
   //   if (cached.conn) return cached.conn;
   //   const uri = process.env.MONGODB_URI;
   //   if (!uri) throw new Error("MONGODB_URI is missing");
   //
   //   if (!cached.promise) {
   //     cached.promise = mongoose.connect(uri, {
   //       maxPoolSize: 20,              // Connection pool size
   //       serverSelectionTimeoutMS: 5000, // Fail fast if DB unreachable
   //     });
   //   }
   //   cached.conn = await cached.promise;
   //   return cached.conn;
   // }
   //
   // // Define Schema & Model (guard against OverwriteModelError in Next.js HMR!)
   // const userSchema = new mongoose.Schema(
   //   {
   //     name: { type: String, required: true, trim: true },
   //     email: { type: String, required: true, unique: true, lowercase: true },
   //     role: { type: String, enum: ["member", "admin"], default: "member" },
   //     isActive: { type: Boolean, default: true },
   //   },
   //   { timestamps: true }
   // );
   //
   // const User = mongoose.models.User || mongoose.model("User", userSchema);

7. Expected output:
   - `connectDB()` logs/resolves once (`mongoose.connection.readyState === 1` -> connected),
     and every subsequent call returns the cached connection immediately!
   - `User` targets the `users` collection in MongoDB.

8. How it works internally:
   - `mongoose.connect()` opens a `MongoClient` connection pool behind the scenes (`maxPoolSize: 100` default in newer drivers, tunable via options) and buffers model queries until connected (`bufferCommands: true` by default).
   - `mongoose.models.User || mongoose.model(...)` avoids `OverwriteModelError: Cannot overwrite 'User' model once compiled` during Next.js hot module reloading.

9. Edge cases and gotchas:
   - **Hardcoding credentials in source code** (`mongodb+srv://user:pass@...`): ALWAYS use `process.env.MONGODB_URI`!
   - **Serverless cold starts / HMR**: Caching the pending `promise` (NOT waiting to cache after `await`) ensures concurrent startup calls share 1 connection attempt!
   - **`strict` mode in Mongoose**: By default (`strict: true`), any field NOT defined in `userSchema` is silently stripped before saving to MongoDB!

10. Performance notes:
    - Reusing a pooled connection eliminates ~50–200ms handshake overhead per request.
    - Set `autoIndex: false` in production so large collections don't scan/build indexes unexpectedly at server boot.

11. Common follow-up questions:
    - Q: What does `mongoose.connection.readyState` mean?
      A: `0` = disconnected, `1` = connected, `2` = connecting, `3` = disconnecting.
    - Q: How do you stop Mongoose from silently dropping fields not in the schema, or force an error on extra fields?
      A: Set `{ strict: false }` (allows arbitrary extra fields) or `{ strict: "throw" }` (throws `StrictModeError`).
    - Q: Why does `mongoose.model("User", userSchema)` throw `OverwriteModelError` in Next.js?
      A: Hot reload re-executes the file while `mongoose.models.User` already exists—guard with `mongoose.models.User || mongoose.model("User", userSchema)`.

12. Mistakes to avoid:
    - Connecting inside every route handler instead of once at startup / cached singleton.
    - Committing `.env` or MongoDB Atlas passwords into Git.

13. One-line answer:
    "A Mongoose `Schema` defines document structure and rules, a `Model` provides the query/CRUD interface to a collection, and you should call `mongoose.connect(process.env.MONGODB_URI)` once using a cached connection pool."
*/


// ============================================================================
// QUESTION 28: Mongoose CRUD with async/await and error handling (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests clean `async/await` CRUD patterns in Mongoose, validating invalid `ObjectId`s
   (`mongoose.isValidObjectId`), handling `CastError` / `ValidationError` / `E11000`,
   and returning proper 400/404/409 semantics.

3. What problem it solves:
   Prevents unhandled promise rejections and cryptic 500 Internal Server Errors when
   clients send malformed IDs (`"abc"`), duplicate emails, or invalid fields.

4. Explanation in simple English:
   - **Create**: `await User.create(payload)` (validates + runs `pre("save")` hooks).
   - **Read**: `await User.find({ isActive: true }).select("-passwordHash").sort({ createdAt: -1 }).lean()` and `await User.findById(id)`.
   - **Update**: `await User.findByIdAndUpdate(id, updates, { new: true, runValidators: true })` (remember: `new: true` returns updated doc, `runValidators: true` runs schema validation!).
   - **Delete**: `await User.findByIdAndDelete(id)` (returns deleted doc or `null` if not found).
   - **Error handling**:
     1) Invalid ID format -> check `mongoose.isValidObjectId(id)` upfront (or catch `err.name === "CastError"` -> 400).
     2) Missing doc -> check `if (!doc) return 404`!
     3) Schema invalid -> `err.name === "ValidationError"` -> 400.
     4) Duplicate unique field -> `err.code === 11000` -> 409 Conflict.

5. Sample data (`use app_db`):
*/
const sampleCrudDocs = [
  { _id: "65f0a1b2c3d4e5f607182931", name: "Aarav", email: "aarav@test.com", role: "member" },
  { _id: "65f0a1b2c3d4e5f607182932", name: "Priya", email: "priya@test.com", role: "admin" },
];

/*
6. Query / code (Complete async/await Mongoose CRUD service + error mapper):

   // --- mongosh equivalent operations ---
   // db.users.insertOne({ name: "Aarav", email: "aarav@test.com", role: "member" });
   // db.users.find({ role: "member" }, { name: 1, email: 1 }).sort({ _id: -1 }).limit(10);
   // db.users.findOneAndUpdate({ _id: ObjectId("65f0a1b2c3d4e5f607182931") }, { $set: { role: "admin" } }, { returnDocument: "after" });
   // db.users.deleteOne({ _id: ObjectId("65f0a1b2c3d4e5f607182931") });

   // --- Node.js + Mongoose (`async/await` CRUD with proper error handling) ---
   // const mongoose = require("mongoose");
   //
   // function mapMongooseError(err) {
   //   if (err.name === "ValidationError") {
   //     const details = Object.values(err.errors).map((e) => e.message);
   //     return { status: 400, message: "Validation failed", details };
   //   }
   //   if (err.name === "CastError") {
   //     return { status: 400, message: `Invalid value for ${err.path}: ${err.value}` };
   //   }
   //   if (err.code === 11000) {
   //     const field = Object.keys(err.keyPattern || {})[0] || "field";
   //     return { status: 409, message: `Duplicate value for ${field}` };
   //   }
   //   return { status: 500, message: "Internal database error" };
   // }
   //
   // async function crudExample(User) {
   //   try {
   //     // CREATE
   //     const created = await User.create({ name: "Neha", email: "neha@test.com" });
   //
   //     // READ (validate ID before querying!)
   //     if (!mongoose.isValidObjectId(created._id)) throw new Error("Invalid ID");
   //     const found = await User.findById(created._id).lean();
   //     if (!found) return { status: 404, message: "User not found" };
   //
   //     // UPDATE (whitelist allowed fields — NEVER pass raw `req.body` directly!)
   //     const updated = await User.findByIdAndUpdate(
   //       created._id,
   //       { $set: { name: "Neha Verma" } },
   //       { new: true, runValidators: true }
   //     );
   //
   //     // DELETE
   //     const deleted = await User.findByIdAndDelete(created._id);
   //     return { status: 200, deleted };
   //   } catch (err) {
   //     return mapMongooseError(err);
   //   }
   // }

7. Expected output:
   - Valid CRUD sequence returns `{ status: 200, deleted: { _id: ..., name: "Neha Verma", email: "neha@test.com", ... } }`.
   - Calling `User.findById("not-an-objectid")` without `isValidObjectId` throws `CastError` -> mapped cleanly to `{ status: 400, message: "Invalid value for _id: not-an-objectid" }`.
   - Creating duplicate email throws `11000` -> mapped to `{ status: 409, message: "Duplicate value for email" }`.

8. How it works internally:
   - Mongoose wraps every Model query as a **Thenable Query object**; chaining `.select().sort().limit()` builds the query descriptor and executes over the pooled connection only when `await`ed (or `.exec()` is called).

9. Edge cases and gotchas:
   - **Mass Assignment Vulnerability**: Passing `User.findByIdAndUpdate(id, req.body)` directly lets attackers send `{ role: "admin" }` or `{ isVerified: true }`! Always whitelist allowed fields!
   - **Querying with `"abc"`**: `findById("abc")` throws `CastError` (`500` if uncaught!), whereas `mongoose.isValidObjectId("abc")` returns `false` upfront for a clean `400`.
   - **`findByIdAndDelete` returns `null`** if the ID doesn't exist—don't return `200 OK` when `deleted === null`!

10. Performance notes:
    - Append `.lean()` on read-only queries (`User.find().lean()`) to skip hydrating heavy Mongoose Document instances (2x–5x faster reads and lower memory!).
    - Always call `.exec()` or `await` once—never pass BOTH a callback and `await` (callback support was removed in Mongoose 7+!).

11. Common follow-up questions:
    - Q: Why shouldn't you pass `req.body` straight into `User.create(req.body)` or `findByIdAndUpdate(id, req.body)`?
      A: Mass assignment vulnerability—even with `strict: true`, schema fields like `role`, `balance`, or `isAdmin` would be overwritten by a malicious client!
    - Q: What is the difference between `User.findOneAndDelete` and `User.deleteOne`?
      A: `findOneAndDelete` returns the deleted document (and triggers `findOneAndDelete` middleware), whereas `deleteOne` returns `{ acknowledged, deletedCount }`.
    - Q: Why did `findById("123")` throw `CastError`?
      A: Because `"123"` isn't a valid 24-hex-character `ObjectId` string—check `mongoose.isValidObjectId(id)` first!

12. Mistakes to avoid:
    - Ignoring `CastError` (returning 500 on bad IDs) or ignoring `E11000` (leaking raw DB details).
    - Forgetting `{ new: true, runValidators: true }` on `findByIdAndUpdate`.

13. One-line answer:
    "Use `async/await` with `try/catch` for Mongoose CRUD—validating ObjectIds via `isValidObjectId`, whitelisting update fields, passing `{ new: true, runValidators: true }`, and mapping `ValidationError`/`CastError`/`E11000` to 400/409 responses."
*/

if (require.main === module) {
  console.log("14-mongoose-basics loaded:");
  console.log("Sample blueprint:", sampleUserBlueprint.name);
  console.log("Sample CRUD docs:", sampleCrudDocs.length);
}
