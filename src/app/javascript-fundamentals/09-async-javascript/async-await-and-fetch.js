// ============================================================
// A. CONCEPT NAME: async / await (Sequential vs Parallel)
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
`async` and `await` (ES2017) are cleaner syntax on top of Promises so asynchronous
code reads like normal synchronous code:
1. `async function`: ALWAYS returns a `Promise` (even if you `return 42`, it wraps
   it in `Promise.resolve(42)`).
2. `await promise`: Pauses ONLY that `async` function until the Promise settles,
   then unwraps its resolved value (or throws the rejection error so `try/catch` catches it).
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Makes API calls (`const res = await fetch(url); const data = await res.json();`)
  easy to read and debug with standard `try / catch / finally`.
- Eliminates messy `.then()` pyramids when step 2 depends on step 1's result.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
Cooking dinner:
- **Sequential `await`**: Boil pasta (wait 10m), THEN chop salad (wait 5m) = 15m!
- **Parallel `Promise.all` + `await`**: Start boiling pasta AND chop salad at the
  same time, then `await Promise.all([pasta, salad])` = 10m!
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
async function loadDashboard(userId) {
  try {
    const user = await fetchUser(userId); // sequential when needed
    const [posts, alerts] = await Promise.all([
      fetchPosts(user.id),
      fetchAlerts(user.id),               // parallel when independent!
    ]);
    return { user, posts, alerts };
  } catch (err) {
    console.error("Failed:", err.message);
  }
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Simulated async API helper (works offline in Node without network)
const fakeFetchJson = (label, ms, data) =>
  new Promise((resolve) => setTimeout(() => resolve({ label, data }), ms));

// Example 1 (Simple): `async/await` with `try / catch / finally`
async function getUserSafe(shouldFail) {
  try {
    if (shouldFail) {
      await Promise.reject(new Error("401 Unauthorized"));
    }
    const res = await fakeFetchJson("user", 15, { id: 1, name: "Asha" });
    return res.data;
  } catch (err) {
    return { error: err.message };
  }
}

// Example 2 (Practical): Sequential `await` vs Parallel `Promise.all`
async function loadProfileParallel() {
  const start = Date.now();
  // Fire both requests simultaneously instead of waiting one-by-one!
  const [profile, orders] = await Promise.all([
    fakeFetchJson("profile", 30, { name: "Ravi" }),
    fakeFetchJson("orders", 30, ["Order#1", "Order#2"]),
  ]);
  return {
    profile: profile.data,
    orders: orders.data,
    elapsedApproxMs: `~${Math.max(30, Date.now() - start)}ms (parallel, not 60ms!)`,
  };
}

(async () => {
  console.log("--- Example 1 ---");
  console.log("Success:", await getUserSafe(false));
  console.log("Handled error:", await getUserSafe(true));

  console.log("\n--- Example 2 ---");
  console.log("Parallel dashboard:", await loadProfileParallel());
})();

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Example 2: loadProfileParallel)
// ============================================================
1. Both `fakeFetchJson("profile", 30)` and `fakeFetchJson("orders", 30)` start immediately.
2. `Promise.all([...])` returns a single Promise that waits for BOTH.
3. `await` pauses `loadProfileParallel` (non-blocking — rest of Node/UI keeps running!).
4. After ~30ms (not 30+30=60ms), both resolve and destructure into `[profile, orders]`.

Expected Output:
--- Example 1 ---
Success: { id: 1, name: 'Asha' }
Handled error: { error: '401 Unauthorized' }

--- Example 2 ---
Parallel dashboard: {
  profile: { name: 'Ravi' },
  orders: [ 'Order#1', 'Order#2' ],
  elapsedApproxMs: '~30ms (parallel, not 60ms!)'
}
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// 1. Sequential `await` waterfall when requests are independent:
//    `const a = await getA(); const b = await getB();` takes 2x longer than `Promise.all([getA(), getB()])`!
// 2. Using `await` inside `.forEach(async (id) => await fetch(id))` -> `.forEach` does NOT wait!
//    Use `for (const id of ids) { await fetch(id); }` (sequential) or `Promise.all(ids.map(fetch))` (parallel).
// 3. Forgetting `if (!res.ok) throw new Error(...)` with real `fetch()`:
//    `fetch()` does NOT reject on HTTP 404 or 500 — it only rejects on network failure!

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Default choice for almost all async code in modern React, Next.js, and Node.js.
- Combine `await` with `Promise.all()` whenever multiple async tasks don't depend on each other.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. What does `async` return? Always a `Promise` (even `async () => 5` returns `Promise<5>`).
2. Does `await` block the JS thread? **NO!** It only suspends the current `async` function
   and schedules its continuation as a **microtask** once the Promise settles.
3. `fetch()` gotcha: HTTP 404/500 resolves with `res.ok === false`, so always check `if (!res.ok) throw ...`.
4. `for...of` with `await` runs sequentially; `Promise.all(arr.map(...))` runs concurrently; `.forEach(async ...)` fires-and-forgets!
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- `async` functions always return a `Promise`; `await` unwraps a Promise.
- Wrap `await` calls in `try / catch` to handle rejections cleanly.
- Run independent awaits in parallel with `await Promise.all([...])`.
- Never use `await` inside `.forEach()`; use `for...of` or `Promise.all(arr.map(...))`.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Rewrite `fetchData().then(d => d.items).catch(() => [])` using `async/await` + `try/catch`.
    Hint: `try { const d = await fetchData(); return d.items; } catch { return []; }`.

Q2. Predict output order:
    async function f() { console.log(1); await Promise.resolve(); console.log(2); }
    f(); console.log(3);
    Hint: Code before `await` runs synchronously (`1`), then `3`, then microtask resumes (`2`)!
*/
