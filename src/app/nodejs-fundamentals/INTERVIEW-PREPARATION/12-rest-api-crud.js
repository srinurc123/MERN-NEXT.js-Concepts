/**
 * File: 12-rest-api-crud.js
 * Install: npm install express mongoose
 * Topics Covered: REST Principles, Status Codes, Idempotency, PUT vs PATCH, Complete CRUD (In-Memory + Database)
 * Node.js Version: Node.js 18+
 *
 * Manual curl commands (with Express app running):
 *   curl http://localhost:3000/api/v1/books
 *   curl -X POST http://localhost:3000/api/v1/books -H "Content-Type: application/json" -d '{"title":"Clean Code","author":"Robert Martin"}'
 *   curl -X PATCH http://localhost:3000/api/v1/books/1 -H "Content-Type: application/json" -d '{"title":"Clean Code 2nd Ed"}'
 *   curl -X DELETE http://localhost:3000/api/v1/books/1
 *
 * Questions in this file:
 * (23) REST principles, HTTP methods, status codes, idempotency, PUT vs PATCH
 * (24) Build a complete CRUD API (in-memory first, then with a database)
 */

"use strict";

// ============================================================================
// QUESTION 23: REST principles, HTTP methods, status codes, idempotency, PUT vs PATCH (Easy)
// ============================================================================

/*
1. Question title + difficulty
   REST principles, HTTP methods, status codes, idempotency, PUT vs PATCH (Easy)

2. Why interviewers ask this
   Clean REST API design prevents confusing endpoints like `POST /deleteUserById` and guarantees
   retries on flaky mobile networks won't accidentally charge a customer twice.

3. What problem it solves
   Standardizes how clients create, read, update, and delete resources over stateless HTTP using
   predictable nouns, methods, and status codes.

4. Explanation in simple English
   - Core REST constraints: Client-Server separation, **Statelessness** (server doesn't store client
     session state in RAM per request; every request carries auth tokens), Cacheability, Uniform
     Interface (noun-based URLs like `/api/v1/books/:id`, NOT `/getBooks`).
   - Idempotency: Repeating the exact same request N times produces the SAME server state as running
     it once:
     - Safe & Idempotent: `GET`, `HEAD`, `OPTIONS` (read-only).
     - Idempotent (not safe): `PUT` (full replace), `DELETE` (resource stays deleted).
     - NOT Idempotent: `POST` (creating two orders if retried without an `Idempotency-Key`!).
   - `PUT` vs `PATCH`:
     - `PUT /books/1`: **Replaces the entire resource** (omitted fields reset to null/default).
     - `PATCH /books/1`: **Partially updates** ONLY the fields provided in the request body!
   - Essential Status Codes:
     `200` OK, `201` Created (+ `Location` header), `204` No Content (DELETE),
     `400` Bad Request, `401` Unauthorized (not logged in), `403` Forbidden (no permission),
     `404` Not Found, `409` Conflict (duplicate email/version), `422` Validation failed, `500` Server error.

5. Code: Status Code & Method Reference + Safe PUT vs PATCH Behavior Demo
*/

function demonstratePutVsPatchSemantics() {
  const originalUser = { id: 1, name: "Neha", role: "editor", active: true };

  // WRONG WAY: Treating PUT like PATCH or letting PATCH overwrite with missing fields
  // RIGHT WAY:
  // PUT replaces full editable representation; missing optional fields clear/default
  const putPayload = { name: "Neha Sharma" }; // omitted `role` & `active`!
  const afterPut = {
    id: originalUser.id,
    name: putPayload.name ?? null,
    role: putPayload.role ?? "viewer", // default value on full replace
    active: putPayload.active ?? false,
  };

  // PATCH updates ONLY explicitly supplied allowlisted keys
  const patchPayload = { role: "admin" };
  const afterPatch = { ...originalUser };
  for (const key of ["name", "role", "active"]) {
    if (patchPayload[key] !== undefined) {
      afterPatch[key] = patchPayload[key];
    }
  }

  return { originalUser, afterPut, afterPatch };
}

/*
6. How it works internally / flow
   Client sends HTTP verb + URI + headers -> API validates payload & checks resource -> updates state
   according to method semantics -> responds with proper 2xx/4xx status code and `Location` header on 201.

7. Expected output
   Shows `PUT` resetting omitted `active` to `false` / default `role`, whereas `PATCH` preserves
   `name` and `active` while updating only `role`.

8. Edge cases and gotchas
   - `401` vs `403`: `401 Unauthorized` actually means **unauthenticated** (missing/bad token);
     `403 Forbidden` means authenticated, but lacks role/permission!
   - `DELETE` twice: should the second `DELETE /books/1` return `204` or `404`? Either is valid in REST,
     and importantly the resulting server state (book gone) remains idempotent!
   - `PATCH` isn't guaranteed idempotent if implemented as `{ $inc: { balance: 10 } }`, whereas field
     assignment `{ role: "admin" }` IS idempotent.

9. Performance and security notes
   - Allowlist updatable fields (`['title', 'author']`) on `POST`/`PUT`/`PATCH` instead of blindly
     spreading `...req.body` into DB queries (prevents mass-assignment attacks like `{ isAdmin: true }`).

10. Common follow-up questions
    Q1: How do you make a `POST /payments` endpoint safe against double-click retries?
    A1: Accept an `Idempotency-Key: <uuid>` header, store the key + response in Redis/DB, and return
        the cached outcome if the same key arrives again.
    Q2: What should `204 No Content` return as a body?
    A2: Completely empty body (`res.status(204).end()`).

11. Mistakes to avoid
    - Using verbs in URLs (`/api/createBook`, `/api/getAllUsers`).
    - Confusing `401` and `403`.
    - Using `res.status(200).json({ error: "Not found" })` (always use real HTTP status codes!).

12. One-line answer
    REST models resources as stateless nouns operated on by HTTP verbs with exact status codes; `PUT`
    replaces an entire resource idempotently while `PATCH` applies partial field updates.
*/


// ============================================================================
// QUESTION 24: Build a complete CRUD API (in-memory first, then with a database) (Medium)
// ============================================================================

/*
1. Question title + difficulty
   Build a complete CRUD API (in-memory first, then with a database) (Medium)

2. Why interviewers ask this
   Live-coding backend rounds almost always ask you to build a clean CRUD API cleanly structured so
   an in-memory prototype swaps seamlessly to MongoDB/SQL without rewriting controllers.

3. What problem it solves
   Demonstrates full Create, Read (list + single), Update (`PATCH`/`PUT`), Delete lifecycle with proper
   validation, 404 handling, and clean repository abstraction.

4. Explanation in simple English
   Step 1 (Basic In-Memory Repository): Store records in a `Map` with auto-increment IDs for rapid
           prototyping and zero-DB unit tests.
   Step 2 (Improved Database Repository): Implement the exact same async repository methods
           (`findAll`, `findById`, `create`, `update`, `remove`) backed by Mongoose/MongoDB or SQL,
           using parameterized queries / schema validation so controllers stay untouched!

5. Code: Version 1 (In-Memory CRUD) + Version 2 (Database Mongoose Repository & Express Router)
*/

// --- VERSION 1: In-Memory Repository (Run cleanly anywhere, great for tests) ---
class InMemoryBookRepository {
  #books = new Map();
  #nextId = 1;

  async findAll() {
    return [...this.#books.values()];
  }
  async findById(id) {
    return this.#books.get(String(id)) || null;
  }
  async create({ title, author }) {
    const book = { id: String(this.#nextId++), title, author, createdAt: new Date().toISOString() };
    this.#books.set(book.id, book);
    return book;
  }
  async update(id, updates) {
    const existing = this.#books.get(String(id));
    if (!existing) return null;
    const updated = { ...existing, ...updates, id: existing.id, updatedAt: new Date().toISOString() };
    this.#books.set(existing.id, updated);
    return updated;
  }
  async remove(id) {
    return this.#books.delete(String(id));
  }
}

// --- VERSION 2: Production Mongoose / MongoDB Repository (Same Interface!) ---
function createMongooseBookRepository(mongoose) {
  const bookSchema = new mongoose.Schema(
    {
      title: { type: String, required: true, trim: true, maxlength: 140 },
      author: { type: String, required: true, trim: true, maxlength: 100 },
    },
    { timestamps: true }
  );
  const BookModel = mongoose.models.Book || mongoose.model("Book", bookSchema);

  return {
    async findAll() {
      return BookModel.find().lean();
    },
    async findById(id) {
      if (!mongoose.isValidObjectId(id)) return null;
      return BookModel.findById(id).lean();
    },
    async create({ title, author }) {
      const doc = await BookModel.create({ title, author });
      return doc.toObject();
    },
    async update(id, updates) {
      if (!mongoose.isValidObjectId(id)) return null;
      return BookModel.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).lean();
    },
    async remove(id) {
      if (!mongoose.isValidObjectId(id)) return false;
      const deleted = await BookModel.findByIdAndDelete(id);
      return Boolean(deleted);
    },
  };
}

// Framework-agnostic CRUD Handlers (works identically with Express or our built-in HTTP test!)
function createBookCrudHandlers(repo) {
  return {
    list: async () => ({ status: 200, body: { data: await repo.findAll() } }),
    getOne: async (id) => {
      const book = await repo.findById(id);
      return book ? { status: 200, body: { data: book } } : { status: 404, body: { error: "Book not found" } };
    },
    create: async (payload) => {
      const title = typeof payload?.title === "string" ? payload.title.trim() : "";
      const author = typeof payload?.author === "string" ? payload.author.trim() : "";
      if (!title || !author) {
        return { status: 400, body: { error: "Both 'title' and 'author' are required" } };
      }
      const created = await repo.create({ title, author });
      return { status: 201, body: { data: created }, headers: { Location: `/api/v1/books/${created.id}` } };
    },
    patch: async (id, payload) => {
      const allowed = {};
      if (typeof payload?.title === "string" && payload.title.trim()) allowed.title = payload.title.trim();
      if (typeof payload?.author === "string" && payload.author.trim()) allowed.author = payload.author.trim();
      if (Object.keys(allowed).length === 0) {
        return { status: 400, body: { error: "Provide at least 'title' or 'author' to update" } };
      }
      const updated = await repo.update(id, allowed);
      return updated ? { status: 200, body: { data: updated } } : { status: 404, body: { error: "Book not found" } };
    },
    remove: async (id) => {
      const ok = await repo.remove(id);
      return ok ? { status: 204, body: null } : { status: 404, body: { error: "Book not found" } };
    },
  };
}

/*
6. How it works internally / flow
   Both repositories expose identical `async` contracts (`findAll`, `findById`, `create`, `update`,
   `remove`). Swapping in-memory -> Mongoose requires changing ONLY dependency wiring at startup, zero
   controller edits! Note Mongoose checks `isValidObjectId(id)` BEFORE querying to return 404 instead
   of crashing with a 500 CastError.

7. Expected output
   Runs a full end-to-end CRUD sequence (Create -> List -> Get -> Patch -> Delete -> Confirm 404)
   against `InMemoryBookRepository` via real local `node:http` calls and shuts down cleanly.

8. Edge cases and gotchas
   - Invalid DB ObjectIds (`GET /books/abc`) throw Mongoose `CastError` -> validate ID format up front!
   - `findByIdAndUpdate` in Mongoose skips schema validators by default unless `{ runValidators: true }`
     is passed, and returns the OLD document unless `{ new: true }` (or `returnDocument: 'after'`) is set!
   - Mass assignment: explicitly pick allowlisted keys (`title`, `author`), never `repo.update(id, req.body)`.

9. Performance and security notes
   - Use `.lean()` on Mongoose read queries to return plain JS objects instead of heavy Mongoose
     Documents (faster and lower memory).
   - Add pagination (`limit` & `skip` or cursor) on `list` before production growth!

10. Common follow-up questions
    Q1: How would you swap this to PostgreSQL?
    A1: Implement a `PgBookRepository` using parameterized queries (`pool.query('SELECT ... WHERE id = $1', [id])`).
    Q2: Why return `201` with `Location` header on POST?
    A2: Tells REST clients both that creation succeeded and the canonical URL of the new resource.

11. Mistakes to avoid
    - Forgetting `{ new: true, runValidators: true }` in Mongoose `findByIdAndUpdate`.
    - Spreading unvalidated `req.body` directly into DB updates.

12. One-line answer
    Build CRUD endpoints behind an async repository interface so an in-memory `Map` swaps cleanly to
    MongoDB/SQL with allowlisted updates, ID validation, and standard 200/201/204/404 status codes.
*/

// --- Executable Demo (Full HTTP CRUD Lifecycle Verification) ---
async function main() {
  console.log("=== Q23: PUT vs PATCH Semantics ===");
  console.log(demonstratePutVsPatchSemantics());

  console.log("\n=== Q24: Complete CRUD API Lifecycle Test ===");
  const http = require("node:http");
  const handlers = createBookCrudHandlers(new InMemoryBookRepository());
  void createMongooseBookRepository; // Documented production DB adapter

  const server = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString("utf8")) : {};
    const urlPath = req.url.split("?")[0];
    const match = urlPath.match(/^\/api\/v1\/books(?:\/([^/]+))?$/);
    if (!match) {
      res.writeHead(404).end();
      return;
    }
    const id = match[1];
    let result;
    if (req.method === "GET" && !id) result = await handlers.list();
    else if (req.method === "POST" && !id) result = await handlers.create(body);
    else if (req.method === "GET" && id) result = await handlers.getOne(id);
    else if (req.method === "PATCH" && id) result = await handlers.patch(id, body);
    else if (req.method === "DELETE" && id) result = await handlers.remove(id);
    else result = { status: 405, body: { error: "Method Not Allowed" } };

    res.writeHead(result.status, { "Content-Type": "application/json", ...(result.headers || {}) });
    res.end(result.body === null ? "" : JSON.stringify(result.body));
  });

  const port = await new Promise((r) => server.listen(0, "127.0.0.1", () => r(server.address().port)));
  const base = `http://127.0.0.1:${port}/api/v1/books`;
  try {
    const rCreate = await fetch(base, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Designing Data-Intensive Apps", author: "Martin Kleppmann" }),
    });
    const created = await rCreate.json();
    const rPatch = await fetch(`${base}/${created.data.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "DDIA (2nd Edition)" }),
    });
    const rDelete = await fetch(`${base}/${created.data.id}`, { method: "DELETE" });
    const rAfterDelete = await fetch(`${base}/${created.data.id}`);

    console.log("POST (201):", rCreate.status, created.data);
    console.log("PATCH (200):", rPatch.status, (await rPatch.json()).data.title);
    console.log("DELETE (204):", rDelete.status);
    console.log("GET after DELETE (404):", rAfterDelete.status);
  } finally {
    await new Promise((r) => server.close(r));
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
