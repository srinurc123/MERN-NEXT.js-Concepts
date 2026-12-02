"use client";

// ============================================================
// A. CONCEPT NAME: Building a Reusable `useFetch` Custom Hook
// ============================================================

/*
B. WHAT IS IT?
`useFetch(url)` is one of the most popular practical custom hooks in interviews:
it wraps `useState` + `useEffect` + `AbortController` so any component can fetch
data in a single clean line.

C. WHY DO WE NEED IT?
Instead of repeating `loading`, `error`, `data`, `try/catch/finally`, and
`AbortController` in every page component, you write it once and reuse it everywhere.

D. REAL-LIFE EXAMPLE
A reusable coffee machine: press one button (`useFetch("/api/users")`), and it
handles grinding, brewing, error warnings, and cleanup automatically.

E. SYNTAX
const { data, isLoading, error, refetch } = useFetch("/api/products");
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useCallback, useEffect, useState } from "react";

export function useFetch(url) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(url));
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const refetch = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    if (!url) {
      setIsLoading(false);
      return;
    }
    const controller = new AbortController();

    async function runFetch() {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP Error ${res.status}`);
        const json = await res.json();
        setData(json);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    runFetch();
    return () => controller.abort();
  }, [url, reloadTick]);

  return { data, isLoading, error, refetch };
}

// Using `useFetch` cleanly in a component:
export function UsersListPage() {
  const { data: users, isLoading, error, refetch } = useFetch("/api/users");

  if (isLoading) return <p>Loading users...</p>;
  if (error) return <button onClick={refetch}>Failed ({error}) — Retry</button>;

  return (
    <ul>
      {(users ?? []).map((u) => (
        <li key={u.id}>{u.name}</li>
      ))}
    </ul>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. `useFetch("/api/users")` starts with `isLoading: true`, `data: null`, `error: null`.
2. Effect runs `fetch` with `AbortController`; on success sets `data` and `isLoading: false`.
3. Calling `refetch()` increments `reloadTick`, re-triggering the effect cleanly!

H. COMMON MISTAKES
- Mistake: Setting `isLoading(false)` in `finally` even when aborted right before
  the new request runs -> checking `if (!controller.signal.aborted)` keeps loading true
  until the newer request finishes!

I. WHEN SHOULD I USE IT?
Great for small-to-medium apps without React Query, and VERY commonly asked in
1-year React machine coding interviews!

J. IMPORTANT INTERVIEW POINTS
1. Always include `AbortController` cleanup + `AbortError` guard + `if (!res.ok)` check.
2. Adding a `refetch` callback makes the hook much more practical for retry buttons.

K. QUICK REVISION
- Return `{ data, isLoading, error, refetch }`.
- Check `res.ok`, ignore `AbortError`, and clean up with `controller.abort()`.
- Trigger manual retries cleanly with a `reloadTick` counter.

L. PRACTICE QUESTIONS
1. Add an `enabled = true` option to `useFetch(url, { enabled })` so fetching waits
   until `enabled` is true (useful when `userId` isn't ready yet!).
2. Why does `if (!controller.signal.aborted)` in `finally` avoid loading flicker?
*/
