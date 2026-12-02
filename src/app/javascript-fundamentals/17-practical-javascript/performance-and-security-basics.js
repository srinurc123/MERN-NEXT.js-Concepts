// ============================================================
// A. CONCEPT NAME: Basic Performance and Security Practices
// ============================================================

/*
B. WHAT IS IT?
Essential habits that keep JavaScript apps fast and safe in production:
- Performance:
  1. Avoid accidental `O(n^2)` nested loops (use `Set`/`Map` for `O(1)` lookups).
  2. Use `debounce`/`throttle` for frequent UI events.
  3. Clean up timers/listeners/AbortControllers to avoid memory leaks.
- Security:
  1. Prevent XSS (Cross-Site Scripting): never put untrusted input in `innerHTML` or `eval()`.
  2. Never trust client-side validation or store private API secrets in frontend JS.
  3. Avoid prototype pollution (`__proto__` keys from untrusted JSON).

C. WHY DO WE NEED IT?
Slow loops freeze user screens, memory leaks crash tabs, and one XSS or leaked
API key can compromise user accounts.

D. REAL-LIFE EXAMPLE
Locking your front door (sanitizing input / `textContent`) and taking the highway
(`Set` `O(n)` lookup) instead of walking door-to-door twice (`O(n^2)` nested loop).

E. SYNTAX
// Fast O(n) lookup instead of O(n^2):
const allowed = new Set(allowedIds);
const valid = items.filter(item => allowed.has(item.id));
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Performance): Replacing `O(n^2)` Nested Lookup with `Set` (`O(n)`)
const allUsers = Array.from({ length: 1000 }, (_, i) => ({ id: i, active: i % 2 === 0 }));
const vipIds = [2, 500, 998];

// SLOW on big lists: allUsers.filter(u => vipIds.includes(u.id)) -> O(n * m)
// FAST: Convert vipIds to a Set once -> O(n + m)
const vipSet = new Set(vipIds);
const vipUsers = allUsers.filter((u) => vipSet.has(u.id));
console.log("VIP count:", vipUsers.length);

// Example 2 (Security): Preventing XSS & Prototype Pollution on Untrusted Input
function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const maliciousName = '<script>stealCookies()</script>';
console.log("Escaped safe HTML:", escapeHtml(maliciousName));

// Safe key assignment ignoring `__proto__` / `constructor` / `prototype`
const BLOCKED_KEYS = new Set(["__proto__", "constructor", "prototype"]);
function safePick(source, allowedKeys) {
  const result = {};
  for (const key of allowedKeys) {
    if (!BLOCKED_KEYS.has(key) && Object.hasOwn(source, key)) {
      result[key] = source[key];
    }
  }
  return result;
}

// JSON.parse creates a real own `"__proto__"` property (unlike `{ __proto__: {} }` object literal!)
const untrustedPayload = JSON.parse('{"name":"Asha","isAdmin":true,"__proto__":{"polluted":true}}');
console.log("Safe user payload:", safePick(untrustedPayload, ["name"]));

/*
G. STEP-BY-STEP EXECUTION
1. `new Set(vipIds)` turns linear `.includes()` checks into instant hash lookups.
2. `escapeHtml()` neutralizes `<` and `>` so malicious scripts render as plain text.
3. `safePick()` whitelists only allowed keys (`["name"]`), ignoring `isAdmin` or `__proto__`.

Expected Output:
VIP count: 3
Escaped safe HTML: &lt;script&gt;stealCookies()&lt;/script&gt;
Safe user payload: { name: 'Asha' }
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Passing raw `req.body` straight into DB update (`User.update(req.body)`)
//   -> attacker sends `{ isAdmin: true }`! Always pick allowed fields explicitly.
// Mistake 2: Using `eval(userInput)` or `dangerouslySetInnerHTML` without sanitization.

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// In every production feature—especially list matching, API handlers, and user forms.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. What is XSS and how do you prevent it in JS/React? Injecting malicious scripts;
//    prevent via `textContent`, React's automatic JSX escaping, `HttpOnly` cookies, and CSP.
// 2. How can you speed up matching two 10,000-item arrays? Index one into a `Set` or `Map`.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Use `Set` / `Map` to turn `O(n^2)` nested checks into `O(n)`.
// - Prefer `textContent` over `innerHTML`; never use `eval()`.
// - Whitelist allowed input fields (`safePick`) and validate on the server.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. Why is `arr1.filter(x => arr2.includes(x))` slow when both have 50,000 items?
// 2. Why does React's `{userInput}` protect against XSS while `dangerouslySetInnerHTML` does not?
