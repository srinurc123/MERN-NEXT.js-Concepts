// ============================================================
// A. CONCEPT NAME: Fetch API and AbortController Basics
// ============================================================

/*
B. WHAT IS IT?
- `fetch(url, options)`: Built-in modern API to make HTTP requests (GET, POST, etc.)
  returning a Promise that resolves to a `Response` object.
- `AbortController`: Built-in controller (`controller.abort()`) that lets you cancel
  an in-flight `fetch` request (e.g., when a user navigates away or types quickly).

C. WHY DO WE NEED IT?
Almost every frontend (React/Next.js) and backend app talks to REST APIs. Knowing
the `response.ok` trap and how to cancel stale requests with `AbortController`
prevents subtle UI bugs.

D. REAL-LIFE EXAMPLE
`fetch` is ordering a package online; `AbortController` is clicking "Cancel Order"
if you change your mind before delivery arrives!

E. SYNTAX
const controller = new AbortController();
const res = await fetch("/api/users", { signal: controller.signal });
if (!res.ok) throw new Error(`HTTP ${res.status}`);
const data = await res.json();
// To cancel: controller.abort();
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Offline-safe mock of `fetch` so this file runs cleanly without internet
function mockFetch(url, { signal } = {}) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      return reject(Object.assign(new Error("The operation was aborted"), { name: "AbortError" }));
    }
    const timer = setTimeout(() => {
      if (url.includes("missing")) {
        resolve({ ok: false, status: 404, json: async () => ({ error: "Not Found" }) });
      } else {
        resolve({ ok: true, status: 200, json: async () => ({ id: 1, name: "Asha" }) });
      }
    }, 15);

    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(Object.assign(new Error("The operation was aborted"), { name: "AbortError" }));
    });
  });
}

// Example 1 (Beginner): Handling HTTP 404 Properly (`response.ok`)
async function getUser(url) {
  try {
    const response = await mockFetch(url);
    // CRITICAL: fetch() does NOT reject on HTTP 404 or 500! Always check response.ok!
    if (!response.ok) {
      throw new Error(`HTTP Error ${response.status}`);
    }
    const data = await response.json();
    console.log("User loaded:", data);
  } catch (err) {
    console.log("Fetch failed:", err.message);
  }
}

// Example 2 (Real-World): Cancelling a Stale Request with AbortController
async function searchWithCancel() {
  const controller = new AbortController();

  // Cancel after 5ms (simulates user typing new query or React useEffect cleanup)
  setTimeout(() => controller.abort(), 5);

  try {
    const res = await mockFetch("/api/search?q=react", { signal: controller.signal });
    console.log("Search result:", await res.json());
  } catch (err) {
    if (err.name === "AbortError") {
      console.log("Request safely aborted (ignore stale response)");
    } else {
      console.log("Unexpected error:", err.message);
    }
  }
}

getUser("/api/user/1");
getUser("/api/missing");
searchWithCancel();

/*
G. STEP-BY-STEP EXECUTION
1. `getUser("/api/user/1")` gets `ok: true`, parses `.json()`, logs `{ id: 1, name: "Asha" }`.
2. `getUser("/api/missing")` gets `ok: false, status: 404` -> manually throws `"HTTP Error 404"`.
3. `searchWithCancel()` aborts at 5ms before the 15ms mock response arrives -> throws `AbortError`.

Expected Output:
Request safely aborted (ignore stale response)
User loaded: { id: 1, name: 'Asha' }
Fetch failed: HTTP Error 404
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Assuming `fetch()` enters `catch` on 404/500! It ONLY rejects on
//   network failure or abort—always check `if (!res.ok) throw ...`.
// Mistake 2: Forgetting `await` before `res.json()` (`.json()` also returns a Promise!).
// Mistake 3: Forgetting `headers: { "Content-Type": "application/json" }` on POST requests.

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Use `fetch` + `if (!res.ok)` for all HTTP calls.
// - Use `AbortController` in React `useEffect` cleanup or `AbortSignal.timeout(5000)` for timeouts.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Why doesn't `fetch` reject on HTTP 404 or 500? Because the server successfully
//    responded—you must inspect `response.ok` or `response.status`.
// 2. Why do you need `AbortController` in React search components? To prevent race
//    conditions where an older slower request overwrites a newer request's UI!

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Always check `if (!response.ok)` when using `fetch`.
// - `await response.json()` is asynchronous too.
// - Use `AbortController` to cancel stale requests or enforce timeouts.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. Write a POST `fetch` call sending `{ email: "a@b.com" }` with JSON headers.
// 2. In `useEffect`, where should `controller.abort()` be called? (In the cleanup return!)
