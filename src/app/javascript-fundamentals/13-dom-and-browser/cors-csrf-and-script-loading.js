/**
 * ============================================================================
 * A. CONCEPT NAME
 * ============================================================================
 * Browser Script Loading (`defer` vs `async`) & Web Security (`CORS` & `CSRF`)
 *
 * ============================================================================
 * B. WHAT IS IT?
 * ============================================================================
 * Key browser fundamentals tested in 1-year frontend/full-stack interviews:
 * 1. `<script>`, `<script async>`, `<script defer>`, and `DOMContentLoaded` vs `load`.
 * 2. **CORS** (Cross-Origin Resource Sharing) browser security rules.
 * 3. **CSRF** (Cross-Site Request Forgery) protection.
 *
 * ============================================================================
 * C. SCRIPT LOADING DIFFERENCES
 * ============================================================================
 * - Normal `<script>`: Blocks HTML parsing -> downloads -> runs immediately.
 * - `<script async>`: Downloads in parallel; PAUSES HTML parsing as soon as ready
 *   (execution order NOT guaranteed -> good for independent analytics).
 * - `<script defer>`: Downloads in parallel; runs AFTER HTML parsing completes, IN ORDER,
 *   right before `DOMContentLoaded` (best for app scripts / `<script type="module">`).
 * - `DOMContentLoaded` vs `load`: `DOMContentLoaded` fires when HTML DOM is ready;
 *   `load` waits for ALL images, stylesheets, and frames too.
 *
 * ============================================================================
 * D. CORS & CSRF BASICS
 * ============================================================================
 * - **CORS**: Browser security mechanism enforcing Same-Origin Policy (`protocol + host + port`).
 *   Server must opt in using response headers (`Access-Control-Allow-Origin`).
 *   "Non-simple" requests (`application/json` POST, `PUT`, `DELETE`, custom `Authorization` header)
 *   trigger an automatic **`OPTIONS` preflight** request first!
 *   Sending cookies cross-origin requires `fetch(url, { credentials: "include" })` AND exact origin
 *   (wildcard `*` is forbidden with credentials!).
 * - **CSRF**: Malicious site tricks the user's logged-in browser into sending an authenticated
 *   cookie automatically to `yourbank.com`. Prevented via `SameSite=Lax/Strict` cookies + CSRF tokens.
 */

// ============================================================================
// E. PRACTICAL SIMULATION (CORS Origin & Credentials Check)
// ============================================================================
function simulateCorsCheck(requestOrigin, allowedOrigins, withCredentials) {
  const allowed = allowedOrigins.includes(requestOrigin);
  if (!allowed) {
    return { blockedByBrowser: true, reason: `CORS: Origin ${requestOrigin} not allowed` };
  }
  return {
    blockedByBrowser: false,
    headers: {
      "Access-Control-Allow-Origin": withCredentials ? requestOrigin : allowedOrigins[0],
      ...(withCredentials ? { "Access-Control-Allow-Credentials": "true" } : {}),
    },
  };
}

console.log("Allowed CORS:", simulateCorsCheck("https://app.example.com", ["https://app.example.com"], true));
console.log("Blocked CORS:", simulateCorsCheck("https://evil.example.com", ["https://app.example.com"], false));

/*
 * ============================================================================
 * F. INTERVIEW POINTS
 * ============================================================================
 * - Q: Is CORS enforced by the browser or by curl/Postman?
 *   A: By the BROWSER! Servers set CORS headers; Postman/Node don't enforce Same-Origin Policy.
 * - Q: When is a preflight `OPTIONS` request sent?
 *   A: On `PUT`/`DELETE`, custom headers (`Authorization`), or `Content-Type: application/json`.
 * - Q: `defer` vs `async`?
 *   A: Both download without blocking HTML; `defer` preserves order and waits until HTML is parsed,
 *      while `async` executes immediately once downloaded (unordered).
 */
