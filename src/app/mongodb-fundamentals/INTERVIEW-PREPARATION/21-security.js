/*
===============================================================================
  FILE: 21-security.js
  TOPICS: Authentication, Authorization & RBAC, NoSQL Injection Prevention, Network Isolation & Encryption
  QUESTIONS:
   41. Authentication, authorization and role-based access control
   42. Securing MongoDB: NoSQL injection, network access and encryption
===============================================================================
*/

// ============================================================================
// QUESTION 41: Authentication, authorization and role-based access control (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests production database security fundamentals: distinguishing Authentication
   (who you are) from Authorization (what you can do), Principle of Least Privilege,
   and avoiding running apps with root/atlasAdmin credentials.

3. What problem it solves:
   Limits blast radius if an app server or developer credential is leaked—an app user
   only has `readWrite` on its single `app_db` database, never `root` or `userAdminAnyDatabase`.

4. Explanation in simple English:
   - **Authentication** (*Who are you?*): Verifying identity using SCRAM-SHA-256 username/password,
     X.509 certificates, AWS IAM, or LDAP. Always enable `--auth` (`security.authorization: enabled`)!
   - **Authorization & RBAC (Role-Based Access Control)** (*What can you do?*):
     MongoDB grants permissions through **Roles** (either built-in or custom) assigned to users on specific databases:
     - `read` (read-only on one DB)
     - `readWrite` (CRUD on one DB—ideal for application runtime!)
     - `dbAdmin` (create/drop indexes, schema validation—for migrations/CI)
     - `userAdminAnyDatabase` / `root` (admin-only—NEVER use in your Express/Next.js `.env`!)
   - **Custom Roles**: Fine-grained control down to exact collection + actions (e.g., `find` + `insert` on `app_db.auditLogs` with NO `remove`!).

5. Sample data (`admin` & `app_db` user privilege representation):
*/
const sampleRbacUsers = [
  { user: "app_backend", db: "app_db", roles: [{ role: "readWrite", db: "app_db" }] },
  { user: "bi_analyst", db: "app_db", roles: [{ role: "read", db: "app_db" }] },
  { user: "audit_writer", db: "app_db", roles: [{ role: "appendOnlyAudit", db: "app_db" }] },
];

/*
6. Query / code (mongosh RBAC user creation + Wrong vs Right least-privilege setup):

   // --- mongosh (run as userAdmin on `app_db` / `admin`) ---
   // WRONG WAY: Giving your Node.js app the `root` or `dbOwner` on `admin` database!
   // If SQL/NoSQL injection or `.env` leak occurs, attacker can drop ALL databases or create backdoor users!

   // RIGHT WAY 1: Create a least-privilege application user scoped ONLY to `app_db`
   use app_db;
   db.createUser({
     user: "app_backend",
     pwd: passwordPrompt(), // Avoid leaving plaintext passwords in shell history!
     roles: [{ role: "readWrite", db: "app_db" }]
   });

   // RIGHT WAY 2: Custom Role allowing ONLY insert & find on `audit_logs` (immutable audit trail!)
   db.createRole({
     role: "appendOnlyAudit",
     privileges: [
       { resource: { db: "app_db", collection: "audit_logs" }, actions: ["find", "insert"] }
     ],
     roles: []
   });

   // Inspect roles & users
   db.getUsers();
   db.getRoles({ showPrivileges: true });

   // --- Node.js (`mongodb` driver) authenticated URI ---
   // Always specify `?authSource=app_db` (or `admin` if user was created on `admin`)!
   // const uri = `mongodb://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@db-host:27017/app_db?authSource=app_db&tls=true`;

7. Expected output:
   - `app_backend` can read/write collections in `app_db`, CANNOT read `admin`, CANNOT drop other databases, and CANNOT create new users.
   - `audit_writer` calling `db.audit_logs.deleteMany({})` is rejected with `not authorized on app_db to execute command { delete: "audit_logs" }`.

8. How it works internally:
   - MongoDB uses **SCRAM-SHA-256** (salted challenge-response over TLS) so raw passwords aren't sent across the wire during authentication.
   - Every command checks the authenticated session's cached role privileges against `{ resource, action }` before touching WiredTiger.

9. Edge cases and gotchas:
   - **Wrong `authSource`**: Creating a user in `admin` and connecting with `mongodb://.../app_db` without `?authSource=admin` causes `Authentication failed`!
   - **URL-encoding special characters in passwords**: Passwords containing `@`, `:`, `/`, `#`, `%` break connection URIs unless wrapped in `encodeURIComponent()`!
   - **Localhost Exception**: On an unconfigured fresh MongoDB instance, localhost bypasses auth ONLY until the first admin user is created—never expose port `27017` before creating users!

10. Performance notes:
    - Auth happens once per pooled connection handshake (reused across thousands of queries via `MongoClient` pooling); role privilege checks are cached in memory per connection.

11. Common follow-up questions:
    - Q: What is the difference between `readWrite` and `dbOwner`?
      A: `readWrite` lets an app read/write documents and manage indexes, while `dbOwner` also lets it create/modify users and roles in that database (`userAdmin` + `dbAdmin` + `readWrite`). Apps rarely need `dbOwner` at runtime!
    - Q: Why does `passwordPrompt()` matter in `mongosh`?
      A: Passing plaintext passwords directly into `db.createUser({ pwd: "..." })` saves the password into `~/.mongodb/mongosh/` command history!
    - Q: How do microservices securely authenticate without static passwords in `.env`?
      A: Use X.509 client certificates or Cloud IAM (AWS IAM / Workload Identity on MongoDB Atlas) with short-lived credentials.

12. Mistakes to avoid:
    - Connecting Node.js apps with `atlasAdmin` / `root` credentials instead of least-privilege `readWrite`.
    - Forgetting `?authSource=admin` when authenticating an `admin`-database user against `app_db`.

13. One-line answer:
    "Enable SCRAM-SHA-256 / IAM authentication, apply RBAC least privilege by giving application backends only `readWrite` on their target database (never `root`), and use custom roles when collection-level action limits are needed."
*/


// ============================================================================
// QUESTION 42: Securing MongoDB: NoSQL injection, network access and encryption (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests practical app-sec awareness! Many developers wrongly assume "NoSQL has no SQL,
   so it can't be injected"—when in fact passing raw `req.body` into MongoDB queries
   allows `{ "$ne": null }` / `{ "$gt": "" }` authentication bypasses!

3. What problem it solves:
   Stops attackers from bypassing login checks, dumping databases via `$where`/`$regex`,
   scraping open port `27017` instances on the internet, or reading unencrypted backups/wire traffic.

4. Explanation in simple English:
   - **1. NoSQL Injection**:
     If an API passes `{ email: req.body.email, password: req.body.password }` straight to `findOne()`,
     an attacker sends JSON `{ "email": "admin@app.com", "password": { "$ne": null } }` -> **logged in as admin without knowing the password**!
     *Defenses*:
     - Strictly validate/coerce input types (`typeof email === "string"`, Zod/Joi schema validation).
     - Strip/reject `$` and `.` keys from untrusted `req.body` objects!
     - Never use `$where` with user strings (it executes arbitrary JavaScript on `mongod`—disable JS execution via `--noscripting`!).
   - **2. Network Security**:
     - Bind to `127.0.0.1` / private VPC (`bindIp`), NEVER expose `0.0.0.0:27017` to the public internet!
     - Use firewall/IP allowlists + VPC peering / PrivateLink.
   - **3. Encryption**:
     - **In transit**: TLS/SSL (`tls=true`).
     - **At rest**: Encrypted Storage Engine (AES-256) + encrypted backups.
     - **In use**: Client-Side Field Level Encryption (CSFLE) / Queryable Encryption for ultra-sensitive PII (SSN, credit cards) so even DBAs cannot read plaintext!

5. Sample data (`users` login attack simulation):
*/
const sampleLoginPayloadAttack = {
  email: "admin@app.com",
  password: { $ne: null }, // Malicious JSON object instead of a string!
};

/*
6. Query / code (Wrong vs Right Login & Search sanitization in Node.js + mongosh hardening):

   // --- WRONG WAY (VULNERABLE TO NOSQL INJECTION!) ---
   // app.post("/login", async (req, res) => {
   //   // If attacker sends `{ "email": { "$gt": "" }, "password": { "$ne": "" } }`, findOne returns the FIRST user!
   //   const user = await db.collection("users").findOne({
   //     email: req.body.email,
   //     password: req.body.password
   //   });
   // });

   // --- RIGHT WAY (Type validation + Password hashing + Regex escaping) ---
   function escapeRegex(str) {
     return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
   }

   function validateLoginInput(body) {
     if (!body || typeof body.email !== "string" || typeof body.password !== "string") {
       throw new Error("Invalid input types: email and password must be strings");
     }
     return {
       email: body.email.trim().toLowerCase(),
       password: body.password,
     };
   }

   // Safe query usage:
   // const { email, password } = validateLoginInput(req.body);
   // const user = await db.collection("users").findOne({ email }); // Guaranteed string!
   // // Compare hashed password via bcrypt.compare(password, user.passwordHash) — NEVER query password in DB!
   //
   // // Safe search regex (prevents ReDoS attacks):
   // const safePattern = escapeRegex(String(req.query.q || "").slice(0, 50));
   // const hits = await db.collection("products").find({ name: { $regex: safePattern, $options: "i" } }).toArray();

   // --- mongosh / mongod.conf hardening checklist ---
   // security:
   //   authorization: enabled
   //   javascriptEnabled: false   # Disables $where / mapReduce JS execution completely!
   // net:
   //   bindIp: 127.0.0.1,10.0.1.5 # Private IP only, never 0.0.0.0 on public web
   //   tls:
   //     mode: requireTLS

7. Expected output:
   - Passing `sampleLoginPayloadAttack` (`password: { $ne: null }`) into `validateLoginInput` immediately throws `"Invalid input types: email and password must be strings"`, blocking the injection before any DB call runs!
   - `escapeRegex("c++ [v1]")` outputs `"c\\+\\+ \\[v1\\]"` safely without regex crashes or ReDoS!

8. How it works internally:
   - Because MongoDB query filters are JSON/BSON objects, Express's `express.json()` parses `{ "$ne": null }` directly into a nested JS object—unless validated as a primitive `string`, the MongoDB driver treats `$ne` as a query operator!
   - Mongoose's `sanitizeFilter: true` (or strict schema type casting when field is `type: String`) casts or rejects unexpected query objects—though explicit Zod/Joi validation at the API boundary is still essential!

9. Edge cases and gotchas:
   - **`req.query` operator injection**: Express's default query parser turns `?role[$ne]=admin` into `{ role: { $ne: "admin" } }`! Always coerce query params with `String(...)` or validate with Zod/Joi!
   - **ReDoS via `$regex`**: Passing `"((((a+)+)+)+)$"` into `$regex` can pin `mongod` CPU at 100%—always escape special chars and cap query length!
   - **CSFLE vs Encryption at Rest**: Encryption at rest protects stolen physical disks; CSFLE encrypts fields *in the app before sending to MongoDB*, protecting against compromised DB admins/snapshots too.

10. Performance notes:
    - Input type validation + regex escaping take microseconds in Node.js and protect against catastrophic ReDoS / full-scan injection payloads.

11. Common follow-up questions:
    - Q: How can an attacker inject MongoDB operators through URL query parameters like `GET /users?status=...`?
      A: With Express's extended query parser (`qs`), `?status[$ne]=banned` parses as `{ status: { $ne: "banned" } }`! Validate every query param as `typeof x === "string"`!
    - Q: Why is `$where` dangerous?
      A: `$where` evaluates JavaScript on every document in `mongod` (slow full scan + JS injection risk if user input is concatenated). Disable server-side JS with `security.javascriptEnabled: false`!
    - Q: What does `express-mongo-sanitize` do?
      A: Strips or replaces keys starting with `$` or containing `.` from `req.body`, `req.query`, and `req.params`—best combined with schema validation (Zod/Joi).

12. Mistakes to avoid:
    - Believing "MongoDB isn't SQL, so injection is impossible."
    - Passing `req.body` or `req.query` directly into `.find()` or `.findOne()` without strict type checks.

13. One-line answer:
    "Prevent NoSQL injection by strictly validating primitive types (`typeof x === 'string'`) and escaping `$regex` input (never using `$where`), restrict `bindIp` to private VPCs/allowlists, and enable TLS in transit plus encryption at rest."
*/

if (require.main === module) {
  console.log("21-security loaded:");
  console.log("RBAC roles:", sampleRbacUsers.map((u) => `${u.user}:${u.roles[0].role}`));
  try {
    // Demonstrate blocking { $ne: null } injection
    if (typeof sampleLoginPayloadAttack.password !== "string") {
      throw new Error("Blocked NoSQL injection payload (password is object, not string)");
    }
  } catch (err) {
    console.log("Security check:", err.message);
  }
}
