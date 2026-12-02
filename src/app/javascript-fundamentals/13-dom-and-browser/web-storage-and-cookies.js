// ============================================================
// A. CONCEPT NAME: localStorage, sessionStorage, and Cookies Basics
// ============================================================

/*
B. WHAT IS IT?
Browsers give 3 main ways to store small client-side data:
1. `localStorage`: Key-value string storage (~5–10MB). Persists EVEN AFTER closing
   the browser tab/window (cleared only by code or user).
2. `sessionStorage`: Same API (~5MB), but lasts ONLY for that single browser tab
   session (wiped when the tab closes).
3. Cookies (`document.cookie`): Tiny (~4KB) key-value data automatically sent to
   the server on every HTTP request. Supports `HttpOnly`, `Secure`, `SameSite`.

C. WHY DO WE NEED IT?
- `localStorage`: Saving UI preferences (theme = `"dark"`, language, draft cart).
- `sessionStorage`: Multi-step form wizard state for the current tab only.
- Cookies: Authentication sessions (`HttpOnly` cookie set by backend—safe from JS XSS!).

D. REAL-LIFE EXAMPLE
- `localStorage`: Your house bookshelf (stays even when you leave and come back).
- `sessionStorage`: A restaurant whiteboard for your table today (erased when you leave).
- `HttpOnly` Cookie: A stamped wristband checked automatically at every ride by staff.

E. SYNTAX
localStorage.setItem("theme", "dark");
const theme = localStorage.getItem("theme");
localStorage.removeItem("theme");

// Storing objects/arrays -> MUST use JSON!
localStorage.setItem("cart", JSON.stringify([{ id: 1 }]));
const cart = JSON.parse(localStorage.getItem("cart") || "[]");
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Safe JSON storage wrapper (works with localStorage/sessionStorage or Node mock)
function createMockStorage() {
  const store = new Map();
  return {
    setItem: (k, v) => store.set(k, String(v)),
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    removeItem: (k) => store.delete(k),
  };
}

const storage = typeof localStorage !== "undefined" ? localStorage : createMockStorage();

function savePreferences(prefs) {
  storage.setItem("user_prefs", JSON.stringify(prefs));
}

function loadPreferences() {
  try {
    const raw = storage.getItem("user_prefs");
    return raw ? JSON.parse(raw) : { theme: "light" };
  } catch {
    return { theme: "light" }; // Safe fallback if stored JSON is corrupted
  }
}

savePreferences({ theme: "dark", sidebarOpen: true });
console.log("Loaded prefs:", loadPreferences());
storage.removeItem("user_prefs");
console.log("After clear:", loadPreferences());

/*
G. STEP-BY-STEP EXECUTION
1. `localStorage` ONLY stores strings—so `JSON.stringify(prefs)` converts the object.
2. `loadPreferences()` reads the string, parses it back with `JSON.parse()`, and
   handles corrupted/missing values safely with `try/catch` + default fallback.

Expected Output:
Loaded prefs: { theme: 'dark', sidebarOpen: true }
After clear: { theme: 'light' }
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Doing `localStorage.setItem("user", { name: "A" })` without `JSON.stringify`
//   -> stores `"[object Object]"`!
// Mistake 2: Storing sensitive JWTs/passwords in `localStorage` if XSS is a risk—
//   `HttpOnly` cookies cannot be read by `document.cookie` or malicious JS!
// Mistake 3: Accessing `localStorage` directly in Next.js Server Components (`window`
//   doesn't exist on the server -> `ReferenceError`! Access it inside `useEffect`).

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - `localStorage`: Theme, sidebar state, non-sensitive preferences.
// - `sessionStorage`: Per-tab temporary state (checkout step).
// - `HttpOnly` Cookies: Auth session tokens (set by backend `Set-Cookie`).

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Compare `localStorage` vs `sessionStorage` vs Cookies (lifespan, size, sent with HTTP?).
// 2. Why is `localStorage` synchronous? Reading huge data blocks the main thread.
// 3. Why can't JS read an `HttpOnly` cookie? By design, to protect auth tokens from XSS!

// ============================================================
// K. QUICK REVISION
// ============================================================
// - `localStorage` persists across restarts; `sessionStorage` clears when tab closes.
// - Both store STRINGS only -> always `JSON.stringify` / `JSON.parse` inside `try/catch`.
// - Cookies (~4KB) travel with HTTP requests and support `HttpOnly` for auth security.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. What does `localStorage.getItem("nonExistentKey")` return? (`null`)
// 2. Why does accessing `localStorage` in a Next.js SSR file crash without `useEffect`?
