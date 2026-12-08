"use client";

/*
===============================================================================
  FILE: 04-useeffect-basics.jsx
  TOPICS: useEffect Lifecycle, Dependency Array, Cleanup Functions, Data Fetching
  QUESTIONS:
    7. useEffect, the dependency array, and cleanup functions
    8. Fetch data from an API with loading and error states
===============================================================================
*/

import React, { useEffect, useState } from "react";

// ============================================================================
// QUESTION 7: useEffect, the dependency array, and cleanup functions (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests whether you understand how React synchronizes with external systems
   (timers, DOM listeners, subscriptions, network) AFTER paint, and why cleanup
   prevents memory leaks and stale listeners.

3. What problem it solves:
   Safely running side effects (subscriptions, `window` listeners, WebSockets, document title)
   without blocking rendering or leaking resources when a component updates or unmounts.

4. Explanation in simple English:
   - `useEffect(setupFn, deps)` runs **after** React commits the UI to the screen.
   - The **dependency array (`deps`)** controls WHEN the effect re-runs:
     - **No array**: runs after EVERY render (rarely what you want).
     - **Empty array `[]`**: runs ONCE after initial mount (and cleans up on unmount).
     - **`[a, b]`**: runs on mount AND whenever `a` or `b` changes (via `Object.is`).
   - **Cleanup function** (the function returned from `useEffect`): runs BEFORE the next
     re-run of the effect AND when the component unmounts—used to `clearInterval`,
     `removeEventListener`, or `abort()` in-flight fetches.
*/

// 5. Code: Window resize listener with cleanup + Wrong vs Right comparison

// WRONG WAY (commented leak pattern):
// useEffect(() => {
//   window.addEventListener("resize", handleResize);
//   // Missing cleanup! Every re-mount or dependency change stacks duplicate listeners!
// }, []);

// RIGHT WAY: Register listener and return a cleanup function removing the exact same reference
function WindowWidthTracker() {
  const [width, setWidth] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth : 1024
  );

  useEffect(() => {
    function handleResize() {
      setWidth(window.innerWidth);
    }

    window.addEventListener("resize", handleResize);

    // Cleanup runs before the effect re-runs and on unmount
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []); // Empty deps: subscribe once on mount, unsubscribe on unmount

  return (
    <p>
      Current Window Width (Resize window to test): <strong>{width}px</strong>
    </p>
  );
}

function EffectLifecycleDemo() {
  const [showTracker, setShowTracker] = useState(true);
  const [titleSuffix, setTitleSuffix] = useState("Home");

  useEffect(() => {
    // Synchronize document.title whenever `titleSuffix` changes
    const prevTitle = document.title;
    document.title = `React Prep - ${titleSuffix}`;

    return () => {
      // Restore previous title on dependency change or unmount
      document.title = prevTitle;
    };
  }, [titleSuffix]);

  return (
    <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 16 }}>
      <h3>Q7 Demo: useEffect, Dependencies &amp; Cleanup</h3>
      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
        <button type="button" onClick={() => setShowTracker((s) => !s)}>
          {showTracker ? "Unmount Tracker" : "Mount Tracker"}
        </button>
        <input
          value={titleSuffix}
          onChange={(e) => setTitleSuffix(e.target.value)}
          placeholder="Document title suffix"
        />
      </div>
      {showTracker ? <WindowWidthTracker /> : <p>Tracker unmounted (listener cleaned up!).</p>}
    </section>
  );
}

/*
6. How it works / flow:
   - Mount: Component renders -> DOM updates -> `useEffect` attaches `resize` listener.
   - Update (`titleSuffix` changes): React renders -> runs previous title cleanup -> runs new title effect.
   - Unmount (click "Unmount Tracker"): React removes DOM -> runs `window.removeEventListener("resize", handleResize)`.

7. Edge cases and gotchas:
   - In React 18/19 **StrictMode** (development only), React mounts -> runs cleanup -> remounts effects once
     to help you catch missing cleanups early!
   - `useEffect` cannot be `async` directly (`useEffect(async () => ...)` returns a Promise instead of a cleanup function!).
     Define an `async` function INSIDE `useEffect` and call it.

8. Performance notes:
   - Always pass the tightest dependency array so effects don't teardown/re-subscribe needlessly on unrelated renders.

9. Sample usage:
   - Render `<EffectLifecycleDemo />`. Toggle "Unmount Tracker" to trigger cleanup cleanly, and edit the input to see `document.title` update.

10. Common follow-up questions:
    - Q: Why does React 18+ StrictMode run `useEffect` twice in development?
      A: To stress-test that your cleanup properly undoes your setup (e.g. closing sockets, aborting fetches); it only happens in dev, never in production.
    - Q: When should you NOT use `useEffect`?
      A: Don't use `useEffect` to transform props/state for rendering (compute during render) or to handle user click events (run logic directly in the event handler).
    - Q: Does `useEffect` run during Server-Side Rendering (SSR)?
      A: No! Effects only run on the client after hydration, which is why `typeof window !== "undefined"` guards initial state during SSR.

11. Mistakes to avoid:
    - Writing `useEffect(async () => { ... })` directly (breaks cleanup because async functions return a Promise).
    - Passing `removeEventListener("resize", () => ...)` with a brand-new inline arrow function (doesn't remove the original listener!).

12. One-line answer:
    "`useEffect` synchronizes a component with external systems after render, re-running whenever its dependency array values change and executing its returned cleanup function before the next run or unmount."
*/


// ============================================================================
// QUESTION 8: Fetch data from an API with loading and error states (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests async data fetching in React, checking `res.ok` (since `fetch` doesn't reject on 404/500),
   handling loading/error/empty states, and canceling stale requests with `AbortController`.

3. What problem it solves:
   Prevents race conditions (slow Request A overwriting fast Request B when user switches tabs/IDs)
   and gives users clear loading spinners and retryable error states.

4. Explanation in simple English:
   - **Basic version**: uses `data`, `loading`, `error` states and `fetch` inside `useEffect`.
   - **Improved version**: adds `AbortController` to cancel old in-flight requests if `userId` changes
     or the component unmounts, checks `res.ok`, ignores `AbortError`, and provides a Retry button.
*/

// Mock-friendly helper using JSONPlaceholder (with clean fallback if offline)
const USERS_API = "https://jsonplaceholder.typicode.com/users";

// 5a. Basic Fetch Component
function BasicUserFetch() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    fetch(USERS_API)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP error ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (!ignore) {
          setUsers(json.slice(0, 3));
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.message);
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  if (loading) return <p>Loading basic users...</p>;
  if (error) return <p style={{ color: "crimson" }}>Error: {error}</p>;

  return (
    <ul>
      {users.map((u) => (
        <li key={u.id}>{u.name}</li>
      ))}
    </ul>
  );
}

// 5b. Improved Fetch Component (AbortController + Switchable ID + Retry + Empty/Error UI)
function ImprovedUserProfileFetcher() {
  const [userId, setUserId] = useState(1);
  const [retryTick, setRetryTick] = useState(0);
  // Bundle status with fetched data so we avoid synchronous setState at top of useEffect
  const [requestState, setRequestState] = useState({
    status: "loading", // "loading" | "success" | "error"
    user: null,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    async function loadUser() {
      try {
        const response = await fetch(`${USERS_API}/${userId}`, {
          signal: controller.signal,
        });
        // `fetch` only rejects on network failure; HTTP 404/500 must be checked manually!
        if (!response.ok) {
          throw new Error(`Failed to fetch user #${userId} (HTTP ${response.status})`);
        }
        const data = await response.json();
        setRequestState({ status: "success", user: data, error: null });
      } catch (err) {
        // Do NOT treat intentional abort as an error state
        if (err.name === "AbortError") return;
        setRequestState({
          status: "error",
          user: null,
          error: err.message || "Unexpected network error",
        });
      }
    }

    loadUser();

    // Cancel stale request if userId changes quickly or component unmounts
    return () => {
      controller.abort();
    };
  }, [userId, retryTick]);

  function selectUser(nextId) {
    setRequestState({ status: "loading", user: null, error: null });
    setUserId(nextId);
  }

  function handleRetry() {
    setRequestState({ status: "loading", user: null, error: null });
    setRetryTick((t) => t + 1);
  }

  return (
    <section style={{ border: "1px solid #ddd", padding: 12 }}>
      <h3>Q8 Demo: API Fetch with Loading, Error &amp; AbortController</h3>
      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
        {[1, 2, 3, 999].map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => selectUser(id)}
            disabled={userId === id && requestState.status === "loading"}
          >
            {id === 999 ? "Load Missing (404)" : `User #${id}`}
          </button>
        ))}
      </div>

      {requestState.status === "loading" && <p aria-busy="true">Loading user #{userId}...</p>}

      {requestState.status === "error" && (
        <div role="alert" style={{ color: "crimson" }}>
          <p>{requestState.error}</p>
          <button type="button" onClick={handleRetry}>
            Retry
          </button>
        </div>
      )}

      {requestState.status === "success" && requestState.user && (
        <div style={{ padding: 8, background: "#f8fafc" }}>
          <strong>{requestState.user.name}</strong> ({requestState.user.email})
        </div>
      )}

      <details style={{ marginTop: 12 }}>
        <summary>Basic Fetch Version</summary>
        <BasicUserFetch />
      </details>
    </section>
  );
}

/*
6. How it works / flow:
   - First render: starts with `status: "loading"`; `useEffect` creates an `AbortController` and calls `fetch`.
   - Rapid user click (User #1 -> User #2): event sets loading state; cleanup aborts User #1's request;
     new effect fetches User #2 cleanly without race conditions.
   - Unmount: `controller.abort()` cancels any pending fetch so `setRequestState` never fires for an unmounted request.

7. Edge cases and gotchas:
   - Forgetting `if (!response.ok) throw ...` -> HTTP 404/500 silently passes into `.json()` as an error payload!
   - Not ignoring `err.name === "AbortError"` -> briefly flashes an error message when aborting intentionally.
   - Offline / blocked network -> caught by `catch (err)` and shows Retry button.

8. Performance notes:
   - Canceling superseded requests saves bandwidth and avoids redundant re-renders.
   - In production apps, libraries like TanStack Query (React Query) or SWR add caching, deduplication, and retries out of the box.

9. Sample usage:
   - Render `<ImprovedUserProfileFetcher />`. Click `User #1`, `User #2`, or `Load Missing (404)` to see loading, success, and retryable error UI.

10. Common follow-up questions:
    - Q: What is a race condition in `useEffect` fetching and how do you solve it?
      A: Switching from ID 1 (slow) to ID 2 (fast) can let ID 1 resolve later and overwrite ID 2. Solve with `AbortController` (preferred) or a boolean `let ignore = false` cleanup flag.
    - Q: Why not use `axios`?
      A: `fetch` is built into browsers/Node with zero bundle size, though `axios` auto-throws on 4xx/5xx and supports interceptors.
    - Q: How do you fetch multiple endpoints in parallel inside `useEffect`?
      A: `const [a, b] = await Promise.all([fetch(urlA), fetch(urlB)])` passing the same `controller.signal` to both.

11. Mistakes to avoid:
    - Making `useEffect(async () => ...)` async directly.
    - Missing `res.ok` check on `fetch()`.
    - Leaving `loading = true` forever when an error occurs (forgetting `setLoading(false)` in `catch`/`finally`).

12. One-line answer:
    "Fetch inside an async helper inside `useEffect`, check `response.ok`, track loading/error/data states, and return `() => controller.abort()` in cleanup to prevent race conditions."
*/

export default function UseEffectBasicsApp() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto" }}>
      <h2>04 - useEffect Basics</h2>
      <EffectLifecycleDemo />
      <ImprovedUserProfileFetcher />
    </main>
  );
}
