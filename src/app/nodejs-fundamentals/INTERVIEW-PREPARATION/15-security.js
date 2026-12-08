/**
 * File: 15-security.js
 * Install: npm install express helmet cors express-rate-limit
 * Topics Covered: XSS, CSRF, SQL/NoSQL Injection, Helmet, CORS, Rate Limiting, Sanitization, Secrets
 * Node.js Version: Node.js 18+ (built-in `npm audit` tooling)
 *
 * Questions in this file:
 * (29) Common vulnerabilities (XSS, CSRF, SQL/NoSQL injection), Helmet and CORS
 * (30) Rate limiting, input sanitization, dependency auditing and keeping secrets safe
 */

"use strict";

// ============================================================================
// QUESTION 29: Common vulnerabilities (XSS, CSRF, SQL/NoSQL injection), Helmet and CORS (Medium)
// ============================================================================

/*
1. Question title + difficulty
   Common vulnerabilities (XSS, CSRF, SQL/NoSQL injection), Helmet and CORS (Medium)

2. Why interviewers ask this
   One SQL/NoSQL injection or misconfigured `CORS + credentials` header compromises an entire user
   database. Interviewers test practical backend defenses, not buzzwords.

3. What problem it solves
   Stops attackers from injecting executable queries/scripts, hijacking cross-origin browser requests,
   or exploiting missing browser security headers.

4. Explanation in simple English
   - **XSS (Cross-Site Scripting)**: Attacker injects malicious `<script>` stored in DB and executed in
     victims' browsers. Defense: escape HTML output, set CSP (`Content-Security-Policy` via Helmet),
     and store auth tokens in `HttpOnly` cookies.
   - **CSRF (Cross-Site Request Forgery)**: Evil website triggers browser `POST /transfer` using the
     victim's ambient cookies. Defense: `SameSite=Lax/Strict` cookies + CSRF tokens or custom headers.
   - **SQL Injection**: String-concatenating user input (`"SELECT * FROM u WHERE id=" + id`). Defense:
     ALWAYS use parameterized queries (`pool.query("SELECT * FROM u WHERE id=$1", [id])`).
   - **NoSQL Injection**: Attacker passes `{ "email": { "$ne": "" }, "password": { "$gt": "" } }` in
     JSON `req.body` to Mongoose `User.findOne(req.body)`! Defense: validate field types strictly
     (`typeof email === 'string'` or Zod) and strip `$`/`.` keys.
   - **Helmet**: Express middleware setting ~15 security headers (`X-Content-Type-Options: nosniff`,
     `Strict-Transport-Security`, `Content-Security-Policy`, hides `X-Powered-By`).
   - **CORS**: Browser-enforced policy allowing ONLY allowlisted origins (`origin: ['https://app.com']`).
     NEVER combine `origin: '*'` with `credentials: true` (browsers reject it; dynamically echoing
     `req.headers.origin` without an allowlist lets ANY evil site read user data!).

5. Code: Injection Defense (Wrong vs Right) + Helmet/CORS Config Reference
*/

// WRONG WAY vs RIGHT WAY: NoSQL Injection in MongoDB/Mongoose login
function findUserNoSqlWrong(reqBody) {
  // If reqBody is `{ email: { "$ne": null }, password: { "$ne": null } }`, MongoDB returns the FIRST admin!
  return { vulnerableQueryFilter: { email: reqBody.email, password: reqBody.password } };
}

function findUserNoSqlSafe(reqBody) {
  // RIGHT WAY: Enforce strict primitive string types BEFORE passing to query!
  if (typeof reqBody?.email !== "string" || typeof reqBody?.password !== "string") {
    throw new TypeError("Rejected non-string query input (NoSQL injection blocked!)");
  }
  return { safeQueryFilter: { email: reqBody.email.trim().toLowerCase() } };
}

// SQL Injection Defense: Wrong vs Right
function buildSqlQueryDemo(userInput) {
  // WRONG WAY: String interpolation allows `' OR '1'='1`
  const vulnerableSql = `SELECT id, email FROM users WHERE email = '${userInput}'`;
  // RIGHT WAY: Parameterized placeholder binds input safely as literal data, never SQL code
  const safeParameterized = {
    text: "SELECT id, email FROM users WHERE email = $1",
    values: [String(userInput)],
  };
  return { vulnerableSql, safeParameterized };
}

// Production Express Helmet + Strict CORS Setup Reference
function configureSecurityMiddleware(app, helmet, cors) {
  app.disable("x-powered-by"); // Hide Express fingerprint even without Helmet
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
        },
      },
    })
  );

  const allowedOrigins = new Set(["https://app.example.com", "http://localhost:3000"]);
  app.use(
    cors({
      origin(origin, callback) {
        // Allow server-to-server / curl calls (no Origin header) OR explicitly allowlisted browser origins
        if (!origin || allowedOrigins.has(origin)) {
          return callback(null, true);
        }
        return callback(new Error("Blocked by CORS policy"));
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    })
  );
}

/*
6. How it works internally / flow
   Browser makes cross-origin API call with cookies -> sends `OPTIONS` preflight -> Express `cors()`
   checks `Origin` header against `allowedOrigins` -> replies with exact `Access-Control-Allow-Origin`
   only if matched -> `helmet()` injects security headers on every response -> input checks ensure
   DB drivers treat user input strictly as scalar strings/parameters, never operators.

7. Expected output
   Shows NoSQL `$ne` operator payload blocked by strict string validation and demonstrates safe
   parameterized SQL binding vs unsafe string concatenation.

8. Edge cases and gotchas
   - CORS does NOT protect APIs against `curl`, Postman, or malicious servers—CORS is solely a
     **browser** protection! Always enforce auth tokens on every protected endpoint.
   - `cors({ origin: true, credentials: true })` blindly reflects ANY attacking origin—huge security
     bug! Always check against an allowlist `Set`.

9. Performance and security notes
   - Check `mongoose.set('sanitizeFilter', true)` in Mongoose 6+ as defense-in-depth alongside Zod.

10. Common follow-up questions
    Q1: Why does `curl` succeed even when CORS blocks my React frontend?
    A1: CORS headers are checked exclusively by web browsers, not server/CLI HTTP clients.
    Q2: Does Helmet stop SQL injection?
    A2: No! Helmet secures HTTP *response headers*; parameterized queries and input validation stop injection.

11. Mistakes to avoid
    - Passing `req.body` straight into `Model.findOne(req.body)`.
    - Writing `cors({ origin: true, credentials: true })` in production.

12. One-line answer
    Prevent injections via parameterized queries and strict type validation, stop XSS/header attacks
    with `helmet` and `HttpOnly` cookies, defeat CSRF with `SameSite`, and restrict CORS via explicit
    origin allowlists.
*/


// ============================================================================
// QUESTION 30: Rate limiting, input sanitization, dependency auditing and keeping secrets safe (Medium)
// ============================================================================

/*
1. Question title + difficulty
   Rate limiting, input sanitization, dependency auditing and keeping secrets safe (Medium)

2. Why interviewers ask this
   Security in Node isn't just auth—unprotected `/login` endpoints get brute-forced, unpinned
   dependencies bring supply-chain CVEs, and leaked `.env` keys compromise cloud accounts in seconds.

3. What problem it solves
   Protects APIs from brute-force/DDoS spikes, strips dangerous fields/HTML before saving/rendering,
   catches vulnerable npm packages in CI, and keeps API keys out of git history.

4. Explanation in simple English
   - **Rate Limiting**: Caps requests per IP/user per time window (e.g., 5 logins/15 min on `/auth`,
     100 req/min general API), returning HTTP `429 Too Many Requests` + `Retry-After` header. Use
     Redis-backed stores across multiple server instances!
   - **Input Sanitization**: Reject or strip unsafe fields (`$gt`, `__proto__`, `<script>`), normalize
     emails, enforce max lengths and schema validation.
   - **Dependency Auditing**: Run `npm audit` (and `npm audit --omit=dev`), commit `package-lock.json`
     for deterministic installs (`npm ci`), and automate updates with Dependabot/Renovate.
   - **Secrets Management**: NEVER commit `.env` or hardcode keys (`const KEY = "sk_live..."`)! Keep
     `.env` in `.gitignore`, commit `.env.example` with empty keys, load from secret managers (AWS
     Secrets Manager, Vault, Doppler) in production, and rotate leaked keys immediately!

5. Code: Sliding-Window IP Rate Limiter + Prototype-Pollution/Key Sanitizer
*/

function createSlidingWindowRateLimiter({ maxRequests = 5, windowMs = 60_000 } = {}) {
  const buckets = new Map(); // For multi-instance prod servers, use Redis INCR/ZSET instead!

  return function allowRequest(clientKey, now = Date.now()) {
    const timestamps = (buckets.get(clientKey) || []).filter((ts) => now - ts < windowMs);
    if (timestamps.length >= maxRequests) {
      const oldest = timestamps[0];
      const retryAfterSec = Math.ceil((oldest + windowMs - now) / 1000);
      buckets.set(clientKey, timestamps);
      return { allowed: false, remaining: 0, retryAfterSec };
    }
    timestamps.push(now);
    buckets.set(clientKey, timestamps);
    return { allowed: true, remaining: maxRequests - timestamps.length, retryAfterSec: 0 };
  };
}

// Strip NoSQL `$` keys and Prototype Pollution vectors (`__proto__`, `constructor`, `prototype`)
function sanitizeObjectDeep(input) {
  if (Array.isArray(input)) {
    return input.map(sanitizeObjectDeep);
  }
  if (input && typeof input === "object") {
    const clean = Object.create(null);
    for (const [k, v] of Object.entries(input)) {
      if (k.startsWith("$") || k === "__proto__" || k === "constructor" || k === "prototype") {
        continue; // Drop dangerous keys silently
      }
      clean[k] = sanitizeObjectDeep(v);
    }
    return clean;
  }
  return typeof input === "string" ? input.replace(/[<>]/g, "") : input;
}

/*
6. How it works internally / flow
   Rate limiter middleware checks key (`req.ip` or `req.user.id`) BEFORE heavy DB/bcrypt work ->
   drops excess traffic with `429` + `Retry-After` -> sanitizer removes `$`/proto keys -> app runs.

7. Expected output
   Shows sliding-window rate limiter allowing 3 requests and rejecting the 4th with `429`/`retryAfterSec`,
   plus deep sanitization stripping `$ne`, `__proto__`, and `<script>` tags.

8. Edge cases and gotchas
   - Behind nginx/Cloudflare, `req.ip` is the proxy IP `127.0.0.1` unless `app.set('trust proxy', 1)`
     is set—otherwise ONE rate-limited user blocks EVERY user on your site!
   - Simply running `.env` deletion via a later commit does NOT remove leaked secrets from git history—
     you MUST revoke & rotate the secret immediately!

9. Performance and security notes
   - Clean stale Map entries periodically (or use Redis `EXPIRE` TTLs) so an attacker spamming millions
     of spoofed keys cannot leak memory in-process.

10. Common follow-up questions
    Q1: `npm audit fix` vs `npm ci`?
    A1: `npm ci` installs exact versions from `package-lock.json` reproducibly in CI/CD; `npm audit`
        checks dependencies against advisory databases for known CVEs.
    Q2: What is prototype pollution in Node.js?
    A2: Unsafe recursive object merge allowing JSON key `"__proto__"` to mutate `Object.prototype`,
        impacting all objects across the Node process.

11. Mistakes to avoid
    - Committing `.env` or hardcoding fallback secrets like `process.env.JWT_SECRET || "secret123"`
      in production!
    - Rate-limiting with in-memory maps across multiple clustered Node containers without Redis.

12. One-line answer
    Enforce Redis-backed rate limits behind `trust proxy`, sanitize `$`/prototype-pollution keys,
    run `npm audit` with lockfiles, and inject secrets purely via environment or secret managers.
*/

// --- Executable Demo ---
function main() {
  void configureSecurityMiddleware;

  console.log("=== Q29: Injection Prevention ===");
  console.log("Unsafe vs Safe SQL:", buildSqlQueryDemo("a' OR '1'='1"));
  console.log("Vulnerable NoSQL example:", findUserNoSqlWrong({ email: { $ne: "" }, password: { $ne: "" } }));
  try {
    findUserNoSqlSafe({ email: { $ne: "" }, password: "123" });
  } catch (err) {
    console.log("Safe NoSQL handler blocked payload:", err.message);
  }

  console.log("\n=== Q30: Rate Limiter & Deep Sanitizer ===");
  const checkLimit = createSlidingWindowRateLimiter({ maxRequests: 3, windowMs: 10_000 });
  const t = 1_000_000;
  console.log("Req 1:", checkLimit("203.0.113.5", t));
  console.log("Req 2:", checkLimit("203.0.113.5", t + 100));
  console.log("Req 3:", checkLimit("203.0.113.5", t + 200));
  console.log("Req 4 (blocked):", checkLimit("203.0.113.5", t + 300));

  const dirtyJson = JSON.parse('{"name":"<script>alert(1)</script>Sam","$gt":"","__proto__":{"admin":true}}');
  console.log("Sanitized JSON:", { ...sanitizeObjectDeep(dirtyJson) });
}

main();
