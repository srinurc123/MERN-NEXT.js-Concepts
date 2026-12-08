/*
===============================================================================
  FILE: 15-mongoose-advanced.js
  TOPICS: populate, Virtuals, Instance Methods, Statics, Middleware (Hooks), lean(), timestamps
  QUESTIONS:
   29. populate, virtuals, instance methods and statics
   30. Middleware (pre/post hooks), lean() and timestamps
===============================================================================
*/

// ============================================================================
// QUESTION 29: populate, virtuals, instance methods and statics (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests idiomatic Mongoose architecture: replacing ID references (`populate`),
   computed unstored properties (`virtuals`), and attaching behavior to documents
   (`methods`) vs models (`statics`).

3. What problem it solves:
   Keeps business logic cleanly attached to models/documents (`user.comparePassword()`,
   `User.findByEmail()`), avoids storing derived strings (`fullName`), and hydrates
   referenced documents cleanly.

4. Explanation in simple English:
   - **`populate("author", "name email")`**: automatically fetches the referenced document(s) from another
     collection (`ref: "User"`) using a second query (`$in`), replacing IDs with objects!
   - **Virtuals**: properties computed on the fly (`userSchema.virtual("fullName").get(...)`) that are
     **NOT saved** in MongoDB! (Set `{ toJSON: { virtuals: true }, toObject: { virtuals: true } }` to include them in `res.json()`!)
   - **Instance Methods (`schema.methods.foo`)**: called on a **single document instance** (`user.comparePassword(pw)`).
   - **Static Methods (`schema.statics.bar`)**: called on the **Model class itself** (`User.findActiveAdmins()`).

5. Sample data (`use blog_db`):
*/
const samplePopulateAuthor = { _id: "u1", firstName: "Aarav", lastName: "Mehta", email: "aarav@blog.dev" };
const samplePopulatePost = { _id: "p1", title: "Mongoose Guide", author: "u1" };

/*
6. Query / code (Mongoose complete example):

   // --- Node.js + Mongoose (`npm install mongoose`) ---
   // const mongoose = require("mongoose");
   //
   // const authorSchema = new mongoose.Schema(
   //   {
   //     firstName: String,
   //     lastName: String,
   //     email: { type: String, unique: true, lowercase: true },
   //   },
   //   {
   //     // Include virtuals when converting documents to JSON/Objects
   //     toJSON: { virtuals: true },
   //     toObject: { virtuals: true },
   //   }
   // );
   //
   // // 1. Virtual (computed, NOT stored in MongoDB!)
   // authorSchema.virtual("fullName").get(function () {
   //   return `${this.firstName} ${this.lastName}`;
   // });
   //
   // // 2. Instance method (runs on one fetched `author` document)
   // authorSchema.methods.getPublicProfile = function () {
   //   return { id: this._id, fullName: this.fullName };
   // };
   //
   // // 3. Static method (runs on the `Author` Model itself)
   // authorSchema.statics.findByEmail = function (email) {
   //   return this.findOne({ email: email.toLowerCase().trim() });
   // };
   //
   // const Author = mongoose.model("Author", authorSchema);
   //
   // const postSchema = new mongoose.Schema({
   //   title: String,
   //   author: { type: mongoose.Schema.Types.ObjectId, ref: "Author", required: true },
   // });
   // const Post = mongoose.model("Post", postSchema);
   //
   // // 4. Populate (select ONLY needed fields from Author; never leak passwordHash!)
   // // const posts = await Post.find().populate("author", "firstName lastName email");

7. Expected output:
   - `author.fullName` -> `"Aarav Mehta"` (even though MongoDB only stored `firstName` and `lastName`!).
   - `Author.findByEmail("AARAV@BLOG.DEV")` -> resolves to `Aarav` document.
   - `Post.find().populate("author", "firstName lastName")` -> `{ _id: "p1", title: "Mongoose Guide", author: { _id: "u1", firstName: "Aarav", lastName: "Mehta", fullName: "Aarav Mehta" } }`.

8. How it works internally:
   - **`populate()` is NOT a MongoDB `$lookup` join!** Mongoose first executes `Post.find()`, collects all unique `author` IDs into an array, runs a **second query** `Author.find({ _id: { $in: ids } })`, and stitches them together in Node.js memory!
   - Virtuals are JS property getters defined via `Object.defineProperty` on Mongoose Document prototypes.

9. Edge cases and gotchas:
   - **Cannot filter/sort directly by a Virtual or Populated field in MongoDB**! Because virtuals aren't in the DB, `Author.find({ fullName: "Aarav Mehta" })` returns nothing! Similarly, `Post.find().populate({ path: "author", match: { active: true } })` still returns the `Post` with `author: null`! (Use `$lookup` aggregation if you need to filter/sort by joined fields.)
   - **Virtuals missing in `res.json(doc)`**: By default, `toJSON.virtuals` is `false`—enable `{ toJSON: { virtuals: true } }`!
   - **Arrow functions on `methods`/`statics`/`virtuals`**: NEVER use arrow functions `() => {}` when you need `this`!

10. Performance notes:
    - Always pass a projection string to `populate("author", "name avatar")` to avoid fetching entire heavy/sensitive user documents!
    - If `Post.find().lean()` is used, virtuals and instance methods are skipped (plain JS objects only!).

11. Common follow-up questions:
    - Q: How does Mongoose `populate()` differ from MongoDB `$lookup`?
      A: `populate()` executes 2+ separate queries and joins in Node.js memory (easy, works across databases); `$lookup` executes one server-side aggregation pipeline (can filter/sort on joined fields inside the DB).
    - Q: What is a **Virtual Populate**?
      A: Lets a parent `Author` declare a virtual `posts` field (`ref: "Post", localField: "_id", foreignField: "author"`) without storing a `postIds` array on `Author`!
    - Q: Why did `this` inside `schema.methods.fn = () => ...` return `undefined`?
      A: Arrow functions lexically bind `this` instead of letting Mongoose bind `this` to the document/model!

12. Mistakes to avoid:
    - Using arrow functions `() => {}` for `methods`, `statics`, or `virtual().get()`.
    - Trying to `.sort({ "author.name": 1 })` after `.populate("author")` (MongoDB sorts BEFORE `populate()` runs!).

13. One-line answer:
    "`populate` resolves `ref` IDs with a batched `$in` query, virtuals define unstored computed getters, `methods` add behavior to document instances, and `statics` add query helpers to the Model class."
*/


// ============================================================================
// QUESTION 30: Middleware (pre/post hooks), lean() and timestamps (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests Mongoose lifecycle hooks (`pre("save")` for password hashing, query vs document hooks),
   massive read speedup via `.lean()`, and automatic `createdAt` / `updatedAt` via `timestamps: true`.

3. What problem it solves:
   Centralizes cross-cutting logic (hashing passwords, cascading deletes, audit logging)
   and eliminates Mongoose hydration overhead on read-only API endpoints.

4. Explanation in simple English:
   - **Middleware (Hooks)**: functions that run automatically before (`pre`) or after (`post`)
     an action (`save`, `validate`, `findOneAndUpdate`, `deleteOne`).
     - Classic use: `pre("save")` hashes `this.password` ONLY `if (this.isModified("password"))`!
   - **`.lean()`**: tells Mongoose *"Skip wrapping results in heavy Mongoose Document classes (getters, setters, change-tracking, `.save()`)—just return plain fast JS objects!"*
   - **`timestamps: true`**: schema option that automatically manages `createdAt` and `updatedAt` `Date` fields on `create`, `save`, and `updateOne`/`findOneAndUpdate`!

5. Sample data (`use hooks_db`):
*/
const sampleHookDoc = {
  _id: "u1",
  email: "aarav@test.com",
  passwordHash: "$2b$10$examplehash...",
  createdAt: new Date("2026-04-01T10:00:00Z"),
  updatedAt: new Date("2026-04-01T10:00:00Z"),
};

/*
6. Query / code (Mongoose pre/post hooks, lean(), timestamps + Wrong vs Right):

   // --- Node.js + Mongoose (`npm install mongoose`) ---
   // const mongoose = require("mongoose");
   //
   // const userSchema = new mongoose.Schema(
   //   {
   //     email: { type: String, required: true, unique: true },
   //     password: { type: String, required: true },
   //     isDeleted: { type: Boolean, default: false },
   //   },
   //   { timestamps: true } // Auto-adds & updates `createdAt` and `updatedAt`!
   // );
   //
   // // 1. Document Middleware: Hash password before saving
   // userSchema.pre("save", async function () {
   //   // WRONG WAY: Hashing unconditionally re-hashes an ALREADY hashed password when updating email!
   //   // RIGHT WAY: Only hash when `password` was newly set or changed!
   //   if (!this.isModified("password")) return;
   //   this.password = `hashed(${this.password})`; // e.g., await bcrypt.hash(this.password, 12)
   // });
   //
   // // 2. Query Middleware: Auto-exclude soft-deleted docs on find/findOne/findOneAndUpdate
   // userSchema.pre(/^find/, function () {
   //   this.where({ isDeleted: { $ne: true } });
   // });
   //
   // // 3. Post Middleware: Log or clean up after document deletion
   // userSchema.post("findOneAndDelete", async function (deletedDoc) {
   //   if (deletedDoc) {
   //     console.log("Cleaned up user:", deletedDoc._id);
   //   }
   // });
   //
   // const User = mongoose.model("User", userSchema);
   //
   // // 4. `.lean()` for fast read-only API responses (returns plain JS object, no `.save()` or virtuals)
   // // const users = await User.find().select("email createdAt").lean();

7. Expected output:
   - `User.create({ email: "a@b.com", password: "secret" })`:
     `pre("save")` sets `password: "hashed(secret)"`, and `timestamps: true` auto-populates `createdAt` and `updatedAt`.
   - Updating only `email` and calling `user.save()`:
     `isModified("password")` is `false`, so password isn't double-hashed, and `updatedAt` updates automatically!
   - `User.find().lean()`: returns plain JS objects (`user instanceof mongoose.Document === false`).

8. How it works internally:
   - Mongoose distinguishes **Document Middleware** (`save`, `validate` -> `this` is the Document) from **Query Middleware** (`find`, `updateOne`, `findOneAndUpdate` -> `this` is the Query!).
   - Without `.lean()`, Mongoose allocates a full Document wrapper (`$__`, getters, dirty-tracking) for every returned row; `.lean()` hands back raw driver BSON-decoded objects directly.

9. Edge cases and gotchas:
   - **`pre("save")` does NOT run on `updateOne`, `findByIdAndUpdate`, or `insertMany`!** (Huge interview gotcha—resetting a password via `findByIdAndUpdate` bypasses `pre("save")` hashing unless you also handle `findOneAndUpdate` or fetch + `.save()`!)
   - **Calling `next()` in `async` hooks**: In modern Mongoose, an `async function()` hook returns a Promise—do NOT mix `async` + `next()` callback together (just `return` or `throw`).
   - **`.lean()` drops virtuals, getters, and `.save()`**: Don't use `.lean()` if the caller needs `doc.save()` or schema virtuals (unless using `mongoose-lean-virtuals`).

10. Performance notes:
    - `.lean()` reduces CPU + memory allocation by ~2x–5x on large list endpoints (`GET /api/products`).
    - SQL comparison: SQL `BEFORE INSERT / UPDATE` triggers and `DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`.

11. Common follow-up questions:
    - Q: Why didn't `pre("save")` run when I called `User.findByIdAndUpdate(id, { password: "new" })`?
      A: `findByIdAndUpdate` is a **Query** operation, NOT a `.save()` document operation—either fetch the user + modify + `await user.save()`, or add `pre("findOneAndUpdate")` middleware!
    - Q: What does `lean()` actually skip?
      A: Skips instantiating `MongooseDocument`, change tracking (`$__`), setters/getters, virtuals, and instance methods—returning plain POJOs.
    - Q: Does `updateMany` update `updatedAt` when `timestamps: true` is enabled?
      A: Yes! Mongoose automatically injects `$set: { updatedAt: new Date() }` into `updateOne`, `updateMany`, and `findOneAndUpdate` queries (unless `{ timestamps: false }` is passed).

12. Mistakes to avoid:
    - Forgetting `if (!this.isModified("password")) return;` in `pre("save")` (double-hashes password on profile edits, locking the user out!).
    - Assuming `pre("save")` fires on `findByIdAndUpdate` or `insertMany`.

13. One-line answer:
    "Mongoose `pre`/`post` middleware hooks run lifecycle logic around `save` or query operations, `timestamps: true` auto-manages `createdAt`/`updatedAt`, and `.lean()` skips Document hydration to return fast plain JS objects."
*/

if (require.main === module) {
  console.log("15-mongoose-advanced loaded:");
  console.log("Virtual fullName demo:", `${samplePopulateAuthor.firstName} ${samplePopulateAuthor.lastName}`);
  console.log("Sample post:", samplePopulatePost.title, "| Hook doc timestamps:", sampleHookDoc.createdAt.toISOString());
}
