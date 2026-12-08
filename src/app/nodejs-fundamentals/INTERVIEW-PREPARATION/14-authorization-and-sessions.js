/**
 * File: 14-authorization-and-sessions.js
 * Install: npm install express express-session cookie-parser
 * Topics Covered: Sessions vs JWT vs Cookies (httpOnly, secure, sameSite), RBAC Middleware, OAuth 2.0 Basics
 * Node.js Version: Node.js 18+
 *
 * Questions in this file:
 * (27) Sessions vs JWT vs cookies, including httpOnly, secure and sameSite
 * (28) Role-based access control middleware, and OAuth 2.0 basics
 */

"use strict";

const crypto = require("node:crypto");

// ============================================================================
// QUESTION 27: Sessions vs JWT vs cookies, including httpOnly, secure and sameSite (Medium)
// ============================================================================

/*
1. Question title + difficulty
   Sessions vs JWT vs cookies, including httpOnly, secure and sameSite (Medium)

2. Why interviewers ask this
   Candidates frequently confuse *storage mechanism* (cookies vs `Authorization` header) with *token
   architecture* (stateful session IDs vs stateless signed JWTs), causing XSS/CSRF vulnerabilities.

3. What problem it solves
   Helps you pick the right session strategy and lock down browser cookies against theft (XSS) and
   forged cross-site submissions (CSRF).

4. Explanation in simple English
   - Cookie is a **transport/storage box** automatically sent by browsers to matching domains.
     Both a Session ID OR a JWT can travel inside a cookie!
   - Server-side Sessions (stateful): Server generates a random opaque `sid`, stores `{ userId, role }`
     in Redis/DB, and sets `Set-Cookie: sid=...`. Instant revocation/logout, zero sensitive data in browser.
   - JWT (stateless): Claims live inside the signed token itself; no DB lookup per request, but hard
     to revoke early before `exp`.
   - Critical Cookie Security Flags:
     - `HttpOnly`: Blocks `document.cookie` JS access (protects against XSS stealing tokens!).
     - `Secure`: Sent ONLY over HTTPS (use `NODE_ENV === 'production'`).
     - `SameSite`: `'strict'` (never sent on cross-site requests), `'lax'` (sent on top-level GET
       links, default in modern browsers—blocks cross-site POST CSRF!), `'none'` (third-party cookies;
       MUST also set `Secure`).

5. Code: Secure Cookie Builder + Stateful In-Memory/Redis Session Store Comparison
*/

function formatSetCookieHeader(name, value, isProd = process.env.NODE_ENV === "production") {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    "Path=/",
    "Max-Age=604800", // 7 days in seconds
    "HttpOnly", // Blocks document.cookie access from XSS scripts
    "SameSite=Lax", // Blocks cross-site POST/PUT/DELETE CSRF in modern browsers
  ];
  if (isProd) {
    parts.push("Secure"); // HTTPS only in production
  }
  return parts.join("; ");
}

// WRONG WAY vs RIGHT WAY:
// WRONG WAY: `res.cookie('token', jwt)` with default `httpOnly: false` -> any XSS reads `document.cookie`!
// WRONG WAY (scaling): `express-session` default `MemoryStore` -> leaks memory & breaks across 2+ servers!
// RIGHT WAY: Use RedisStore (`connect-redis`) + secure cookie flags + `app.set('trust proxy', 1)` behind nginx.

class DemoSessionStore {
  #sessions = new Map();

  createSession(user) {
    const sid = crypto.randomBytes(24).toString("base64url");
    this.#sessions.set(sid, { userId: user.id, role: user.role, createdAt: Date.now() });
    return sid;
  }

  getSession(sid) {
    return this.#sessions.get(sid) || null;
  }

  revokeSession(sid) {
    return this.#sessions.delete(sid); // Instant logout/revocation (easy with stateful sessions!)
  }
}

/*
6. How it works internally / flow
   Login -> Server creates `sid` -> stores state in Redis -> responds with `Set-Cookie: sid=...;
   HttpOnly; SameSite=Lax; Secure` -> Browser attaches `Cookie: sid=...` automatically on matching
   same-origin requests -> Session middleware looks up `sid` in Redis and populates `req.session`.

7. Expected output
   Builds production `Set-Cookie` headers with `HttpOnly`, `SameSite=Lax`, and `Secure`, creates a
   session ID, retrieves it, and demonstrates instant server-side revocation on logout.

8. Edge cases and gotchas
   - Behind nginx/Load Balancer (TLS terminates at proxy, Node receives HTTP): `express-session` refuses
     to set `Secure` cookies unless you set `app.set('trust proxy', 1)`!
   - `SameSite=None` is REJECTED by Chrome/Safari unless `Secure` is also true.
   - Prefixing cookie name with `__Host-sid` (`Path=/`, `Secure`, no `Domain`) prevents subdomain cookie
     injection attacks!

9. Performance and security notes
   - Prefer stateful Redis sessions for traditional B2B/admin web apps needing instant "Log out all
     devices"; prefer short-lived JWTs for distributed service-to-service or mobile APIs.

10. Common follow-up questions
    Q1: Why is `express-session` built-in `MemoryStore` banned in production?
    A1: Sessions disappear on restart, never clean up cleanly under high load (memory leak), and aren't
        shared across clustered worker processes.
    Q2: If a cookie is `HttpOnly`, can your frontend React code read the user's name from it?
    A2: No—that's intentional! Return non-secret user profile JSON via `GET /auth/me` cleanly.

11. Mistakes to avoid
    - Saying "JWT replaces cookies" (cookies vs headers is *transport*; JWT vs session is *state model*).
    - Storing auth tokens in `localStorage` when XSS protection is required.

12. One-line answer
    Sessions keep revocable state on the server via an opaque ID cookie while JWTs carry signed
    self-contained claims, and auth cookies should always set `HttpOnly`, `Secure`, and `SameSite`.
*/


// ============================================================================
// QUESTION 28: Role-based access control middleware, and OAuth 2.0 basics (Medium)
// ============================================================================

/*
1. Question title + difficulty
   Role-based access control middleware, and OAuth 2.0 basics (Medium)

2. Why interviewers ask this
   Authentication ("Who are you?") and Authorization ("What are you allowed to do?") are distinct.
   And OAuth 2.0 (Authorization Code Flow + PKCE) powers "Sign in with Google/GitHub" everywhere.

3. What problem it solves
   RBAC restricts sensitive endpoints (`DELETE /users/:id`) to authorized roles (`admin`, `moderator`)
   cleanly using reusable middleware, while OAuth 2.0 delegates login without sharing passwords.

4. Explanation in simple English
   - **RBAC Middleware**: Higher-order middleware factory `authorizeRoles(...allowedRoles)` checks
     `req.user` (set earlier by `authenticate` middleware):
     - If `!req.user` -> `401 Unauthorized` (not logged in).
     - If `!allowedRoles.includes(req.user.role)` -> `403 Forbidden` (logged in, insufficient rights).
     - Otherwise -> `next()`.
   - Also remember **Object-Level Authorization (BOLA/IDOR check)**: verify `resource.ownerId === req.user.id`
     unless `req.user.role === 'admin'`!
   - **OAuth 2.0 Authorization Code Flow (+ PKCE)**:
     1. App redirects browser to Provider (`/authorize?client_id&redirect_uri&scope&state&code_challenge`).
     2. User logs in at Google/GitHub and consents.
     3. Provider redirects back to your `redirect_uri?code=XYZ&state=ABC`.
     4. Your Node backend verifies `state` (CSRF protection!) and exchanges `code` + `client_secret`
        (+ `code_verifier`) server-to-server for Provider Access/ID tokens—password NEVER touches your DB!

5. Code: Reusable RBAC + Resource-Owner Middleware & OAuth 2.0 State/PKCE Helper
*/

function authenticateMock(usersTokenMap) {
  return (req, res, next) => {
    const authHeader = req.headers?.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
    if (!token || !usersTokenMap[token]) {
      return res.status(401).json({ error: "Authentication required" });
    }
    req.user = usersTokenMap[token];
    return next();
  };
}

// Higher-order RBAC middleware
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Forbidden: requires role [${allowedRoles.join(", ")}]`,
      });
    }
    return next();
  };
}

// Ownership / BOLA defense helper
function canAccessResource(user, resourceOwnerId) {
  return user.role === "admin" || String(user.id) === String(resourceOwnerId);
}

// OAuth 2.0 Authorization URL builder with CSRF `state` & PKCE (`S256`)
function buildOAuthAuthorizeUrl({ authEndpoint, clientId, redirectUri, scope = "openid email" }) {
  const state = crypto.randomBytes(16).toString("base64url");
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto.createHash("sha256").update(codeVerifier).digest("base64url");

  const url = new URL(authEndpoint);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("scope", scope);
  url.searchParams.set("state", state);
  url.searchParams.set("code_challenge", codeChallenge);
  url.searchParams.set("code_challenge_method", "S256");

  return { authorizeUrl: url.toString(), state, codeVerifier };
}

/*
6. How it works internally / flow
   Express executes `authenticate` first to attach `req.user`, then `authorizeRoles('admin')` inspects
   `req.user.role` and either short-circuits with HTTP `403` or calls `next()`. OAuth PKCE prevents
   authorization code interception by binding the initial redirect (`code_challenge`) to the backend
   token exchange (`code_verifier`).

7. Expected output
   Demonstrates RBAC granting `admin` access (`next()` called), blocking `viewer` with `403`,
   returning `401` on missing auth, checking resource ownership, and building an OAuth 2.0 PKCE URL.

8. Edge cases and gotchas
   - Returning `401` when `req.user.role` lacks permission (MUST be `403 Forbidden`!).
   - Trusting `role` sent inside `req.body` or client headers instead of verified JWT claims / DB lookup!
   - Missing `state` verification on OAuth callbacks allows Login CSRF (tricking a user into logging
     into an attacker's account).

9. Performance and security notes
   - Check resource ownership (`BOLA / IDOR` #1 API vulnerability in OWASP!) inside endpoints like
     `GET /orders/:id`—checking `role === 'user'` isn't enough if User A requests User B's order ID!

10. Common follow-up questions
    Q1: Difference between OAuth 2.0 and OpenID Connect (OIDC)?
    A1: OAuth 2.0 handles **authorization** (delegated API access tokens); OIDC adds an `id_token`
        JWT and `/userinfo` on top of OAuth 2.0 for **authentication** ("who logged in").
    Q2: When should RBAC check roles from DB instead of JWT claims?
    A2: When immediate role downgrade/ban must take effect before the 15-minute access token expires.

11. Mistakes to avoid
    - Mixing up `401` (unauthenticated) and `403` (unauthorized/forbidden).
    - Checking only role and forgetting object ownership (`order.userId === req.user.id`).
    - Skipping OAuth `state` validation.

12. One-line answer
    RBAC middleware enforces `401`/`403` role & ownership checks after authentication, while OAuth 2.0
    (with PKCE and `state`) lets users log in via external providers without sharing passwords.
*/

// --- Executable Demo ---
function main() {
  console.log("=== Q27: Cookies & Stateful Sessions ===");
  const store = new DemoSessionStore();
  const sid = store.createSession({ id: "u_7", role: "editor" });
  console.log("Set-Cookie header (prod):", formatSetCookieHeader("__Host-sid", sid, true));
  console.log("Active session lookup:", store.getSession(sid));
  store.revokeSession(sid);
  console.log("After logout revoke:", store.getSession(sid));

  console.log("\n=== Q28: RBAC Middleware & OAuth 2.0 PKCE URL ===");
  const tokens = { tok_user: { id: 1, role: "user" }, tok_admin: { id: 2, role: "admin" } };
  const authMw = authenticateMock(tokens);
  const adminOnly = authorizeRoles("admin");

  const runGuard = (token) => {
    const req = { headers: token ? { authorization: `Bearer ${token}` } : {} };
    let out = null;
    const res = {
      status(c) {
        return {
          json: (b) => {
            out = { status: c, body: b };
            return out;
          },
        };
      },
    };
    authMw(req, res, () => {
      adminOnly(req, res, () => {
        out = { status: 200, body: { ok: true, user: req.user } };
      });
    });
    return out;
  };

  console.log("No token (401):", runGuard(null));
  console.log("User role (403):", runGuard("tok_user"));
  console.log("Admin role (200):", runGuard("tok_admin"));
  console.log("BOLA owner check (user 1 vs owner 99):", canAccessResource(tokens.tok_user, 99));
  console.log(
    "OAuth 2.0 PKCE Authorize:",
    buildOAuthAuthorizeUrl({
      authEndpoint: "https://accounts.google.com/o/oauth2/v2/auth",
      clientId: "my-client-id",
      redirectUri: "https://app.example.com/auth/callback",
    })
  );
}

main();
