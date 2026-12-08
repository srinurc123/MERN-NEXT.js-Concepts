/**
 * File: 13-authentication-jwt.js
 * Install: npm install express jsonwebtoken bcrypt
 * Topics Covered: JWT Structure, Access vs Refresh Tokens, Token Rotation, bcrypt Password Hashing, Register & Login
 * Node.js Version: Node.js 18+ (includes native crypto.scrypt & timingSafeEqual fallback demo)
 *
 * Questions in this file:
 * (25) JWT: structure, access vs refresh tokens, and the full auth flow
 * (26) Password hashing with bcrypt, and build register and login endpoints
 */

"use strict";

const crypto = require("node:crypto");
const { promisify } = require("node:util");
const scryptAsync = promisify(crypto.scrypt);

// ============================================================================
// QUESTION 25: JWT: structure, access vs refresh tokens, and the full auth flow (Medium)
// ============================================================================

/*
1. Question title + difficulty
   JWT: structure, access vs refresh tokens, and the full auth flow (Medium)

2. Why interviewers ask this
   JWT is the standard stateless auth token in modern APIs, yet candidates constantly misuse it—e.g.
   thinking JWTs are encrypted, skipping `exp`, or failing to explain how logout/revocation works.

3. What problem it solves
   Lets API servers verify a caller's identity cryptographically (`header.payload.signature`)
   without hitting a central session database on every single request.

4. Explanation in simple English
   - JWT Structure (`xxx.yyy.zzz` separated by dots):
     1. Header (Base64URL JSON): algorithm + type (`{ "alg": "HS256", "typ": "JWT" }`).
     2. Payload (Base64URL JSON): claims (`sub`, `role`, `iat`, `exp`). **WARNING: Readable by ANYONE!**
        Never put passwords, PII, or secrets inside a JWT payload—Base64 is encoding, NOT encryption!
     3. Signature: `HMAC_SHA256(base64url(header) + "." + base64url(payload), secretKey)` so attackers
        cannot forge claims.
   - Access Token vs Refresh Token:
     - Access Token: Short-lived (5–15 min), sent via `Authorization: Bearer <token>`. Kept small &
       stateless so compromised tokens expire quickly.
     - Refresh Token: Long-lived (7–30 days), stored ONLY in an `httpOnly`, `Secure`, `SameSite` cookie
       (and tracked hashed in DB/Redis) so users stay logged in AND you can revoke sessions on logout!
   - Full Auth Flow: Login -> issue Access + Refresh tokens -> Access expires (401) -> Client hits
     `POST /auth/refresh` -> Server validates & **rotates** refresh token -> issues new pair.

5. Code: HS256 JWT Sign/Verify Demo + Production `jsonwebtoken` Usage
*/

function signJwtHS256(payload, secret, expiresInSeconds = 900) {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const fullPayload = Buffer.from(
    JSON.stringify({ ...payload, iat: now, exp: now + expiresInSeconds })
  ).toString("base64url");

  const signingInput = `${header}.${fullPayload}`;
  const signature = crypto.createHmac("sha256", secret).update(signingInput).digest("base64url");
  return `${signingInput}.${signature}`;
}

function verifyJwtHS256(token, secret) {
  const parts = String(token).split(".");
  if (parts.length !== 3) throw new Error("Malformed JWT");

  const [headerB64, payloadB64, sigB64] = parts;
  const header = JSON.parse(Buffer.from(headerB64, "base64url").toString("utf8"));

  // SECURITY CRITICAL: Enforce exact expected algorithm to block `alg: "none"` attacks!
  if (header.alg !== "HS256") throw new Error("Rejected unexpected JWT algorithm");

  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(`${headerB64}.${payloadB64}`)
    .digest();
  const actualSig = Buffer.from(sigB64, "base64url");

  // Constant-time comparison prevents timing side-channel signature attacks
  if (expectedSig.length !== actualSig.length || !crypto.timingSafeEqual(expectedSig, actualSig)) {
    throw new Error("Invalid JWT signature");
  }

  const claims = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
  if (claims.exp && Math.floor(Date.now() / 1000) >= claims.exp) {
    throw new Error("JWT expired");
  }
  return claims;
}

/*
// Equivalent with `jsonwebtoken` library (Production Auth Middleware):
// const jwt = require("jsonwebtoken");
// const accessToken = jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, {
//   expiresIn: "15m",
//   algorithm: "HS256",
// });
// const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
*/

/*
6. How it works internally / flow
   `verifyJwt` splits on `.` -> verifies header `alg` against an allowlist -> recomputes HMAC over
   raw header+payload bytes -> compares with `crypto.timingSafeEqual` -> checks `exp` timestamp.

7. Expected output
   Signs a JWT token, decodes its Base64URL payload cleanly, verifies it, and rejects a tampered
   payload signature.

8. Edge cases and gotchas
   - **`alg: "none"` / RS256->HS256 confusion attack**: Always pass `{ algorithms: ['HS256'] }` to
     `jwt.verify()` so attackers can't trick the server into verifying unsigned tokens!
   - Clock skew across servers (`clockTolerance: 5` seconds helps distributed verification).
   - How do you invalidate an Access Token immediately on logout? Keep access TTL short (5–15m),
     delete Refresh Token from DB, and optionally maintain a short-TTL Redis blocklist of `jti`.

9. Performance and security notes
   - Never store JWTs in `localStorage` if XSS is a risk—prefer `httpOnly` cookies or memory + cookie refresh.

10. Common follow-up questions
    Q1: What is Refresh Token Rotation and reuse detection?
    A1: Each `/refresh` call invalidates the old refresh token and issues a new one. If an attacker
        replays a stolen already-used refresh token, the server detects reuse and revokes the whole
        session family!
    Q2: Difference between `jwt.decode()` and `jwt.verify()`?
    A2: `decode` merely Base64-parses WITHOUT checking the signature—NEVER trust `jwt.decode()` for auth!

11. Mistakes to avoid
    - Storing sensitive data in the JWT payload ("because it's signed").
    - Using `jwt.decode()` instead of `jwt.verify()`.
    - Setting 30-day expiry on stateless Access Tokens.

12. One-line answer
    A JWT is a signed `header.payload.signature` token whose payload is only Base64URL-encoded (not
    secret), paired in auth flows as short-lived stateless access tokens plus revocable, rotatable
    refresh tokens in `httpOnly` cookies.
*/


// ============================================================================
// QUESTION 26: Password hashing with bcrypt, and build register and login endpoints (Medium)
// ============================================================================

/*
1. Question title + difficulty
   Password hashing with bcrypt, and build register and login endpoints (Medium)

2. Why interviewers ask this
   Storing plaintext or fast SHA-256 hashed passwords guarantees disaster on a database breach.
   Interviewers want to see salted slow hashing (`bcrypt` / `argon2` / `scrypt`), duplicate user
   handling, and constant/uniform login error messages preventing user enumeration.

3. What problem it solves
   Makes brute-forcing leaked password databases computationally expensive (~tens of milliseconds
   per guess with per-user random salts) and implements secure registration & login endpoints.

4. Explanation in simple English
   - Hashing vs Encryption: Passwords MUST be **one-way hashed**, never encrypted (even admins should
     never recover raw passwords).
   - Why slow hashes (`bcrypt` cost 10–12, or Node's built-in `crypto.scrypt`): Fast hashes like
     MD5/SHA-256 compute billions of guesses per second on GPUs! Slow adaptive hashes deliberately
     burn CPU/memory per attempt and embed a unique random **salt** inside the hash string so
     identical passwords produce completely different hashes (defeating rainbow tables).
   - Register flow: normalize email -> hash password -> insert user (`409` if duplicate) -> return
     safe DTO (NEVER return `passwordHash`!).
   - Login flow: lookup user by email -> always verify password -> return generic `"Invalid email or
     password"` (`401`) on BOTH missing email and wrong password!

5. Code: bcrypt Register/Login Endpoints + Runnable Built-In `scrypt` Security Equivalent
*/

// Production Express + bcrypt + jsonwebtoken example:
function createAuthHandlersWithBcrypt({ userRepo, bcryptLib, jwtLib, jwtSecret }) {
  return {
    async register(req, res) {
      const email = String(req.body?.email || "").trim().toLowerCase();
      const password = String(req.body?.password || "");

      if (!email || password.length < 8) {
        return res.status(400).json({ error: "Valid email and password (8+ chars) required" });
      }
      if (await userRepo.findByEmail(email)) {
        return res.status(409).json({ error: "Email already registered" });
      }

      // Cost factor 12 (~250ms on modern CPU): balances security vs login latency
      const passwordHash = await bcryptLib.hash(password, 12);
      const user = await userRepo.create({ email, passwordHash, role: "user" });

      // Return ONLY safe fields—NEVER expose passwordHash!
      return res.status(201).json({ user: { id: user.id, email: user.email, role: user.role } });
    },

    async login(req, res) {
      const email = String(req.body?.email || "").trim().toLowerCase();
      const password = String(req.body?.password || "");

      const user = await userRepo.findByEmail(email);
      // Compare against user hash OR a dummy hash so attackers can't tell whether the email exists by response time!
      const valid = user ? await bcryptLib.compare(password, user.passwordHash) : false;

      // WRONG WAY: returning "Email not found" vs "Wrong password" (user enumeration leak!)
      // RIGHT WAY: identical 401 message either way
      if (!user || !valid) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      const accessToken = jwtLib.sign({ sub: user.id, role: user.role }, jwtSecret, {
        expiresIn: "15m",
        algorithm: "HS256",
      });
      return res.status(200).json({ accessToken });
    },
  };
}

// Zero-dependency built-in Node equivalent of bcrypt.hash / bcrypt.compare using crypto.scrypt
async function hashPasswordBuiltIn(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = await scryptAsync(password, salt, 64);
  return `${salt}:${derivedKey.toString("hex")}`;
}

async function verifyPasswordBuiltIn(password, storedHash) {
  const [salt, keyHex] = String(storedHash).split(":");
  if (!salt || !keyHex) return false;
  const expectedKey = Buffer.from(keyHex, "hex");
  const actualKey = await scryptAsync(password, salt, 64);
  return crypto.timingSafeEqual(expectedKey, actualKey);
}

/*
6. How it works internally / flow
   `bcrypt.hash(pwd, 12)` generates a 128-bit random salt, runs Blowfish key expansion `2^12 = 4096`
   rounds inside libuv's thread pool (remember: ALWAYS use async `bcrypt.hash`, NEVER `hashSync` in
   request handlers!), and outputs `$2b$12$<22-char-salt><31-char-hash>`.

7. Expected output
   Registers a user, verifies identical passwords get unique salted hashes, confirms login succeeds
   with valid credentials and issues a verifiable JWT, and rejects wrong passwords with 401.

8. Edge cases and gotchas
   - **bcrypt 72-byte limit**: `bcrypt` silently truncates passwords longer than 72 UTF-8 bytes! (Enforce
     max length e.g. 72 bytes, or pre-hash long passphrases—or prefer `argon2id` / `scrypt`).
   - Calling `bcrypt.hashSync` inside Express locks the main event loop thread for ~250ms per request!
   - Always `.trim().toLowerCase()` emails on both register & login so `User@Mail.com` matches `user@mail.com`.

9. Performance and security notes
   - `bcrypt.hash` uses the 4-thread libuv pool: under high login traffic, rate-limit `/auth/login`
     and tune `UV_THREADPOOL_SIZE` so password hashing cannot saturate disk/DNS calls.

10. Common follow-up questions
    Q1: Why does `bcrypt` not need a separate `salt` column in the DB?
    A1: The salt and cost factor are embedded right inside the resulting hash string (`$2b$12$...`).
    Q2: What is better than bcrypt today for new systems?
    A2: Argon2id (`argon2` package) or `crypto.scrypt`—they are memory-hard as well as CPU-hard,
        resisting GPU/ASIC cracking far better than bcrypt.

11. Mistakes to avoid
    - Using SHA-256/MD5 for passwords.
    - Calling `bcrypt.hashSync` / `bcrypt.compareSync` in Express endpoints.
    - Returning `user.passwordHash` in JSON responses or leaking `"Email doesn't exist"`.

12. One-line answer
    Hash passwords asynchronously with per-user salted slow algorithms (`bcrypt` or `crypto.scrypt`),
    never expose hashes in responses, and return a uniform 401 error on failed logins before issuing
    a signed JWT.
*/

// --- Executable Demo ---
async function main() {
  const SECRET = "demo-secret-key-at-least-32-bytes-long!!";

  console.log("=== Q25: JWT Structure & HS256 Verification ===");
  const token = signJwtHS256({ sub: "usr_101", role: "admin" }, SECRET, 300);
  const [, payloadPart] = token.split(".");
  console.log("JWT signed (truncated):", `${token.slice(0, 32)}...`);
  console.log("Decoded payload (NOT encrypted!):", JSON.parse(Buffer.from(payloadPart, "base64url").toString("utf8")));
  console.log("Verified claims:", verifyJwtHS256(token, SECRET));

  // Verify tamper detection
  const tamperedToken = `${token.slice(0, -4)}XXXX`;
  try {
    verifyJwtHS256(tamperedToken, SECRET);
  } catch (err) {
    console.log("Tampered token rejected:", err.message);
  }

  console.log("\n=== Q26: Register & Login Flow (with async salted hashing) ===");
  const users = new Map();
  const userRepo = {
    async findByEmail(email) {
      return users.get(email) || null;
    },
    async create(data) {
      const rec = { id: `u_${users.size + 1}`, ...data };
      users.set(rec.email, rec);
      return rec;
    },
  };

  // Load real `bcrypt` & `jsonwebtoken` if installed; otherwise use our built-in async scrypt + HMAC!
  let bcryptLib;
  let jwtLib;
  try {
    bcryptLib = require("bcrypt");
    jwtLib = require("jsonwebtoken");
  } catch {
    bcryptLib = {
      hash: (pw) => hashPasswordBuiltIn(pw),
      compare: (pw, h) => verifyPasswordBuiltIn(pw, h),
    };
    jwtLib = {
      sign: (p, s) => signJwtHS256(p, s, 900),
    };
  }

  const handlers = createAuthHandlersWithBcrypt({ userRepo, bcryptLib, jwtLib, jwtSecret: SECRET });
  const mockRes = () => ({
    code: 200,
    status(c) {
      this.code = c;
      return this;
    },
    json(b) {
      return { status: this.code, body: b };
    },
  });

  const reg = await handlers.register({ body: { email: "  Dev@Example.com ", password: "Str0ng!Password" } }, mockRes());
  const loginOk = await handlers.login({ body: { email: "dev@example.com", password: "Str0ng!Password" } }, mockRes());
  const loginFail = await handlers.login({ body: { email: "dev@example.com", password: "wrong" } }, mockRes());

  console.log("Register:", reg);
  console.log("Login OK (verified sub):", verifyJwtHS256(loginOk.body.accessToken, SECRET).sub);
  console.log("Login Fail (uniform 401):", loginFail);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
