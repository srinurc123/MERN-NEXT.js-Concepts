// ============================================================
// A. CONCEPT NAME: Promise.all
// ============================================================

/*
B. WHAT IS IT?
`Promise.all(iterable)` takes an array of Promises, runs them IN PARALLEL, and
returns a single Promise:
- Fulfilled: Resolves with an array of ALL results in the SAME ORDER as input.
- Rejected: FAILS FAST—rejects immediately if ANY single Promise rejects.

C. WHY DO WE NEED IT?
If a dashboard needs User Profile (1s) + Notifications (1s) + Stats (1s), running
them one after another takes 3s. Running them together with `Promise.all` takes 1s!

D. REAL-LIFE EXAMPLE
Sending 3 teammates to pick up 3 different items at the grocery store at the
same time instead of one person walking 3 separate trips.

E. SYNTAX
const [user, posts] = await Promise.all([fetchUser(), fetchPosts()]);
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Parallel Tasks & Preserved Output Order
const fast = new Promise((res) => setTimeout(() => res("Fast (10ms)"), 10));
const slow = new Promise((res) => setTimeout(() => res("Slow (25ms)"), 25));

Promise.all([slow, fast]).then((results) => {
  // Even though `fast` finished first, order matches the input array [slow, fast]!
  console.log("All resolved (order preserved):", results);
});

// Example 2 (Real-World): Fail-Fast Behavior When One API Call Fails
function fakeRequest(name, delay, shouldFail = false) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) reject(new Error(`${name} failed!`));
      else resolve(`${name} OK`);
    }, delay);
  });
}

async function loadDashboard() {
  try {
    const data = await Promise.all([
      fakeRequest("Profile", 15),
      fakeRequest("Billing", 10, true), // Fails first!
      fakeRequest("Settings", 20),
    ]);
    console.log(data);
  } catch (err) {
    console.log("Dashboard aborted early:", err.message);
  }
}

loadDashboard();

/*
G. STEP-BY-STEP EXECUTION
1. `Promise.all([slow, fast])` waits for both, then returns `["Slow (25ms)", "Fast (10ms)"]`.
2. In `loadDashboard()`, all 3 requests start at the same time.
3. At 10ms, `Billing` rejects -> `Promise.all` immediately rejects with `"Billing failed!"`
   without waiting for `Profile` or `Settings`.

Expected Output:
Dashboard aborted early: Billing failed!
All resolved (order preserved): [ 'Slow (25ms)', 'Fast (10ms)' ]
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake: Using `Promise.all` when partial results are okay (e.g., 1 optional widget
// failing shouldn't crash the whole page). Use `Promise.allSettled` for that!

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// Use `Promise.all` when multiple independent async calls ALL MUST succeed together
// (e.g., loading page data in Next.js `Promise.all([getUser(), getConfig()])`).

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Does `Promise.all` preserve input order or completion order? Input order!
// 2. What happens if one Promise rejects? `Promise.all` rejects immediately (fail-fast).
// 3. What does `Promise.all([])` return? Immediately resolves to `[]`.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Runs independent promises concurrently (faster than sequential `await`).
// - Returns results in exact input array order.
// - Fails fast if any single promise rejects.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. If 3 promises take 100ms, 300ms, and 200ms, how long does `Promise.all` take? (~300ms)
// 2. What happens if an element inside `Promise.all([1, Promise.resolve(2)])` is a
//    plain value? (Treated as `Promise.resolve(1)` -> resolves to `[1, 2]`!)
