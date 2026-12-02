// ============================================================
// A. CONCEPT NAME: Browser Storage (localStorage, sessionStorage, Cookies)
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
Three main browser key-value storage mechanisms (all store **strings** only!):
1. `localStorage`: ~5–10 MB per origin, **persists forever** (across tabs & browser restarts)
   until cleared.
2. `sessionStorage`: ~5 MB per origin, scoped to **ONE browser tab** — wiped when the
   tab closes (survives page refresh!).
3. `Cookies`: ~4 KB max, **sent automatically** with every HTTP request to the server!
   Can be secured with `HttpOnly`, `Secure`, `SameSite`, and `Expires`/`Max-Age`.
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- `localStorage`: Persist theme (`"dark"`), language, or non-sensitive UI preferences.
- `sessionStorage`: Multi-step form drafts or temporary per-tab wizard state.
- `HttpOnly` Cookies: Store auth session tokens/JWTs safely in Next.js/Node.js because
  JavaScript (`document.cookie`) CANNOT read `HttpOnly` cookies (protects against XSS!).
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
- `localStorage` = A locker at your gym (stays there even if you go home and come back next week).
- `sessionStorage` = A shopping basket inside one store visit (gone as soon as you leave that tab).
- `Cookie` = A wristband checked automatically at every ride (sent on every HTTP request!).
*/

/*
// ============================================================
// E. SYNTAX (Browser APIs)
// ============================================================
// localStorage / sessionStorage (same API):
localStorage.setItem("prefs", JSON.stringify({ theme: "dark" }));
const prefs = JSON.parse(localStorage.getItem("prefs") || "{}");
localStorage.removeItem("prefs");
localStorage.clear();

// Server-set Cookie header (Node/Next.js):
// Set-Cookie: session=xyz; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=86400
*/

// ============================================================
// F. EXAMPLES (Runnable Safe Storage Wrapper Simulation in Node!)
// ============================================================

// Example 1 (Simple): Safe JSON storage wrapper (handles SSR + corrupt JSON!)
function createSafeStorage(backingStore) {
  return {
    set(key, value) {
      backingStore.setItem(key, JSON.stringify(value));
    },
    get(key, fallback = null) {
      try {
        const raw = backingStore.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch {
        return fallback; // never crash if storage has invalid JSON!
      }
    },
  };
}

// Lightweight mock mimicking browser `localStorage` for Node execution
const memoryMap = new Map();
const mockStorage = {
  getItem: (k) => (memoryMap.has(k) ? memoryMap.get(k) : null),
  setItem: (k, v) => memoryMap.set(k, String(v)),
};

console.log("--- Example 1 ---");
const storage = createSafeStorage(mockStorage);
storage.set("cart", [{ id: 1, qty: 2 }]);
console.log("Loaded cart:", storage.get("cart", []));
console.log("Missing key:", storage.get("theme", "light"));

// Example 2 (Practical): Next.js SSR guard (`typeof window !== "undefined"`)
console.log("\n--- Example 2: SSR Safety ---");
function readClientToken() {
  if (typeof window === "undefined") {
    return "SSR: window/localStorage unavailable on server";
  }
  return window.localStorage.getItem("prefs");
}
console.log(readClientToken());

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Example 1)
// ============================================================
1. `storage.set("cart", [{ id: 1, qty: 2 }])` serializes the array with `JSON.stringify`
   (since Web Storage converts everything to strings!).
2. `storage.get("cart", [])` reads the raw string and parses it back into a JS array.
3. `storage.get("theme", "light")` receives `null` -> returns fallback `"light"`.

Expected Output:
--- Example 1 ---
Loaded cart: [ { id: 1, qty: 2 } ]
Missing key: light

--- Example 2: SSR Safety ---
SSR: window/localStorage unavailable on server
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Storing objects directly without `JSON.stringify()` -> saves `"[object Object]"`!
mockStorage.setItem("bad", { a: 1 });
console.log("Mistake 1 (no JSON.stringify):", mockStorage.getItem("bad")); // "[object Object]"

// 2. Storing JWT auth tokens in `localStorage`:
//    ANY XSS script on the page can read `localStorage`! Prefer `HttpOnly` cookies for auth.

// 3. Using `localStorage` directly in Next.js Server Components -> crashes with `ReferenceError: localStorage is not defined`!

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- `localStorage`: Non-sensitive preferences (theme, sidebar collapsed, recent searches).
- `sessionStorage`: Single-tab temporary state (checkout step, scroll position).
- `HttpOnly` Cookies: Authentication sessions & CSRF-protected server reads.
- `IndexedDB`: Large offline client data (>10MB, structured blobs/files).
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. Comparison:
   - `localStorage`: ~5–10MB, shared across tabs of same origin, never expires, client-only.
   - `sessionStorage`: ~5MB, per-tab only, cleared on tab close, client-only.
   - `Cookies`: ~4KB, sent on every HTTP request, can have `Max-Age` + `HttpOnly`.
2. Why `HttpOnly` cookies for auth? Prevents JavaScript (`document.cookie`) from reading tokens during XSS attacks! (Pair with `SameSite=Lax/Strict` to guard against CSRF.)
3. Storage event: `window.addEventListener("storage", ...)` fires in **other tabs** of the same origin when `localStorage` changes (great for cross-tab logout sync!).
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- Web Storage only stores **strings** -> use `JSON.stringify` / `JSON.parse` + `try/catch`.
- `localStorage` persists across restarts; `sessionStorage` dies when the tab closes.
- Keep auth tokens out of `localStorage` — use `HttpOnly; Secure; SameSite` cookies.
- Guard with `typeof window !== "undefined"` in Next.js SSR.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Why does `localStorage.setItem("flag", false)` return `"false"` (truthy!) when read back?
    Hint: Storage coerces all values to strings (`"false"` is a non-empty truthy string!). Always parse with `JSON.parse`.

Q2. If a user opens 2 tabs on the same site, do they share `localStorage`? What about `sessionStorage`?
    Hint: `localStorage` is shared across same-origin tabs; `sessionStorage` is isolated per tab.
*/
