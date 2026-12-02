"use client";

// ============================================================
// A. CONCEPT NAME: Fetching Data in useEffect (Loading, Error, Success)
// ============================================================

/*
B. WHAT IS IT?
Fetching API data inside a client component using `useEffect` while managing
three UI states: `isLoading`, `error`, and `data`.
Important rule: You CANNOT make the `useEffect` callback `async` directly
(`useEffect(async () => ...)` is invalid!). Instead, define an `async` helper
function inside `useEffect` and call it.

C. WHY DO WE NEED IT?
Network requests take time and can fail. Users need a loading spinner while
waiting, a clear error message if the server fails, and clean data when ready.

D. REAL-LIFE EXAMPLE
Ordering food online: the app shows "Preparing..." (`isLoading`), then either
shows your meal (`data`) or "Kitchen closed" (`error`).

E. SYNTAX
useEffect(() => {
  async function load() { ... }
  load();
}, []);
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useEffect, useState } from "react";

export function UserProfileLoader({ userId }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false; // Prevents setting state if component unmounted or userId changed

    async function fetchUser() {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/users/${userId}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (!ignore) setUser(json);
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    fetchUser();
    return () => { ignore = true; };
  }, [userId]);

  if (isLoading) return <p>Loading user...</p>;
  if (error) return <p>Error: {error}</p>;
  if (!user) return <p>No user found</p>;

  return <h3>{user.name} ({user.email})</h3>;
}

/*
G. STEP-BY-STEP EXECUTION
1. Component mounts with `isLoading = true` -> renders `"Loading user..."`.
2. `useEffect` runs `fetchUser()`, checks `res.ok`, parses JSON, and sets `user`.
3. `finally` sets `isLoading = false` -> React re-renders with the user's name.

H. COMMON MISTAKES
- Mistake 1: `useEffect(async () => { await fetch(...); }, [])` -> `async` returns a
  Promise instead of a cleanup function! Always define `async function` inside.
- Mistake 2: Forgetting `if (!res.ok) throw ...` (`fetch` won't catch 404/500!).
- Mistake 3: Calling `fetch` directly inside component body (fires on EVERY render!).

I. WHEN SHOULD I USE IT?
For simple client-side data fetching in small apps (for larger apps, prefer TanStack
Query / SWR or Next.js Server Components).

J. IMPORTANT INTERVIEW POINTS
1. Why can't `useEffect`'s callback be `async`? Because `useEffect` expects either
   `undefined` or a synchronous cleanup function—an `async` function returns a `Promise`!
2. What 4 UI states should every fetched view handle? Loading, Error, Empty, Success.

K. QUICK REVISION
- Define an `async` function INSIDE `useEffect` and invoke it.
- Track `isLoading`, `error`, and `data`; reset `isLoading` in `finally`.
- Guard stale updates with a cleanup flag (`ignore`) or `AbortController`.

L. PRACTICE QUESTIONS
1. Why is `useEffect(async () => { ... }, [])` flagged by React/ESLint?
2. What happens if `/api/users/99` returns HTTP 404 and you omit `if (!res.ok)`?
*/
