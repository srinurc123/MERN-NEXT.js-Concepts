"use client";

/*
===============================================================================
  FILE: 13-custom-hooks-intro.jsx
  TOPICS: Custom Hooks, Rules of Hooks, Reusable Data Fetching (`useFetch`)
  QUESTIONS:
   25. What are custom hooks, and the rules of hooks
   26. Build a useFetch custom hook
===============================================================================
*/

import React, { useCallback, useEffect, useState } from "react";

// ============================================================================
// QUESTION 25: What are custom hooks, and the rules of hooks (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests how React achieves clean logic reuse without HOC/Render-Prop wrapper hell,
   AND whether you understand *why* the two Rules of Hooks exist at the Fiber level.

3. What problem it solves:
   Sharing stateful behavior (timers, window size, auth, data fetching, debouncing)
   across unrelated components while keeping each component's state completely isolated.

4. Explanation in simple English:
   - A **Custom Hook** is just a JavaScript function whose name starts with `use`
     (e.g., `useToggle`, `useFetch`) and that calls built-in React Hooks (`useState`, `useEffect`).
   - Calling a custom hook in two components does **NOT** share state—each component gets its own
     independent copy of the state!
   - **The 2 Rules of Hooks**:
     1) **Only call hooks at the top level** — NEVER inside `if`, `for`, nested callbacks, or after an early `return`.
        *Why?* React identifies each hook by its **exact call index** in a linked list on the Fiber node;
        conditional calls shift indices and mismatch state!
     2) **Only call hooks from React function components or custom hooks** — NEVER in plain JS utility functions or class methods.
*/

// 5. Code: Custom `useToggle` hook + Wrong vs Right Rules of Hooks

function useToggle(initialValue = false) {
  const [value, setValue] = useState(Boolean(initialValue));
  const toggle = useCallback(() => setValue((v) => !v), []);
  const setTrue = useCallback(() => setValue(true), []);
  const setFalse = useCallback(() => setValue(false), []);
  return { value, toggle, setTrue, setFalse };
}

// WRONG WAY (commented because ESLint & React forbid conditional hooks):
// function BrokenComponent({ showDetails }) {
//   if (!showDetails) return null; // Early return BEFORE hook!
//   const [note, setNote] = useState(""); // Breaks hook call order when `showDetails` flips!
//   return <p>{note}</p>;
// }

// RIGHT WAY: Always call hooks unconditionally at the top, THEN return early
function ToggleCard({ label }) {
  const { value: isOpen, toggle } = useToggle(false);

  return (
    <div style={{ padding: 8, border: "1px solid #cbd5e1", marginBottom: 8 }}>
      <button type="button" onClick={toggle}>
        {label}: {isOpen ? "Expanded ▲" : "Collapsed ▼"}
      </button>
      {isOpen && <p style={{ margin: "6px 0 0" }}>Independent state inside {label}!</p>}
    </div>
  );
}

function CustomHooksRulesDemo() {
  return (
    <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 16 }}>
      <h3>Q25 Demo: Custom Hooks &amp; Isolated State</h3>
      <ToggleCard label="Card A" />
      <ToggleCard label="Card B" />
    </section>
  );
}

/*
6. How it works / flow:
   - `Card A` and `Card B` both call `useToggle(false)`.
   - Each component instance receives its own Fiber hook slot; toggling Card A never affects Card B.

7. Edge cases and gotchas:
   - Naming a function `fetchData` instead of `useFetchData` while calling `useState` inside it:
     ESLint's `react-hooks/rules-of-hooks` won't recognize it as a hook! Always prefix with `use`.
   - Returning an array `[val, toggle]` (easy renaming, like `useState`) vs an object `{ val, toggle }` (order-independent destructuring).

8. Performance notes:
   - Custom hooks add zero DOM wrapper nodes (unlike HOCs/Render Props) and wrap helpers in `useCallback` so callers can safely pass them to `memo` children.

9. Sample usage:
   - Render `<CustomHooksRulesDemo />`. Toggle Card A and Card B independently.

10. Common follow-up questions:
    - Q: Does calling the same custom hook in two components share state between them?
      A: No! Custom hooks share **stateful logic**, not **state**. To share state, combine with Context or an external store.
    - Q: Why does React rely on hook call order instead of hook names?
      A: Hook call order requires zero string keys or extra syntax and stays fast per Fiber node.
    - Q: What is the React 19 exception `use(promiseOrContext)`?
      A: Unlike `useContext`/`useState`, the new `use()` API CAN be called conditionally inside `if` blocks or loops!

11. Mistakes to avoid:
    - Calling `useState`/`useEffect` inside an `if` branch, loop, or after an early `return`.
    - Assuming a custom hook shares state globally across components without Context.

12. One-line answer:
    "A custom hook is a `use`-prefixed function that extracts reusable stateful logic using built-in hooks, and it must follow the Rules of Hooks—always called unconditionally at the top level of React functions or other custom hooks."
*/


// ============================================================================
// QUESTION 26: Build a useFetch custom hook (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests turning async fetching boilerplate into a clean reusable hook with
   loading/error/data states, `AbortController` race-condition protection, and manual refetch.

3. What problem it solves:
   Eliminates copy-pasting `useState` + `useEffect` + `AbortController` + `res.ok` checks
   across every page or widget that loads API data.

4. Explanation in simple English:
   - **Basic version**: `useBasicFetch(url)` fetches on `url` change and returns `{ data, loading, error }`.
   - **Improved version**: `useFetch(url)` handles `url = null` (skipping fetch), uses `AbortController`
     to cancel stale requests on URL change/unmount, checks `res.ok`, exposes a `refetch()` function,
     and uses a reducer-like state bundle so loading/data/error stay consistent.
*/

// 5a. Basic `useBasicFetch`
function useBasicFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(url));
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (!cancelled) {
          setData(json);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [url]);

  return { data, loading, error };
}

// 5b. Improved `useFetch` (AbortController, skips null url, refetch, no synchronous setState in effect)
function useFetch(url) {
  const [reloadCount, setReloadCount] = useState(0);
  // Track the active url alongside state so url changes immediately show loading cleanly
  const [state, setState] = useState(() => ({
    activeUrl: url,
    data: null,
    loading: Boolean(url),
    error: null,
  }));

  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();

    async function runFetch() {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Request failed (${response.status} ${response.statusText})`);
        }
        const json = await response.json();
        setState({ activeUrl: url, data: json, loading: false, error: null });
      } catch (err) {
        if (err.name === "AbortError") return;
        setState({
          activeUrl: url,
          data: null,
          loading: false,
          error: err.message || "Network error",
        });
      }
    }

    runFetch();

    return () => {
      controller.abort();
    };
  }, [url, reloadCount]);

  const refetch = useCallback(() => {
    if (!url) return;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    setReloadCount((c) => c + 1);
  }, [url]);

  // If `url` became null/empty, derive idle state cleanly without synchronous setState in effect
  if (!url) {
    return { data: null, loading: false, error: null, refetch };
  }

  // If URL changed since last resolved state, treat as loading until effect finishes
  const isStaleUrl = state.activeUrl !== url;
  return {
    data: isStaleUrl ? null : state.data,
    loading: isStaleUrl ? true : state.loading,
    error: isStaleUrl ? null : state.error,
    refetch,
  };
}

function UseFetchDemo() {
  const [postId, setPostId] = useState(1);
  const url = postId ? `https://jsonplaceholder.typicode.com/posts/${postId}` : null;
  const { data, loading, error, refetch } = useFetch(url);
  const basic = useBasicFetch("https://jsonplaceholder.typicode.com/todos/1");

  return (
    <section style={{ border: "1px solid #ddd", padding: 12 }}>
      <h3>Q26 Demo: useFetch Custom Hook</h3>
      <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
        {[1, 2, 3].map((id) => (
          <button key={id} type="button" onClick={() => setPostId(id)}>
            Post #{id}
          </button>
        ))}
        <button type="button" onClick={() => setPostId(null)}>
          Clear URL (null)
        </button>
        <button type="button" onClick={refetch} disabled={!url}>
          Refetch
        </button>
      </div>

      {!url && <p>No URL selected (fetch skipped cleanly).</p>}
      {loading && <p aria-busy="true">Fetching post #{postId}...</p>}
      {error && <p role="alert" style={{ color: "crimson" }}>Error: {error}</p>}
      {data && (
        <div style={{ padding: 8, background: "#f8fafc" }}>
          <strong>{data.title}</strong>
          <p style={{ margin: "4px 0 0", fontSize: 13 }}>{data.body}</p>
        </div>
      )}

      <p style={{ marginTop: 10, fontSize: 12, color: "#64748b" }}>
        Basic hook todo #1: {basic.loading ? "Loading..." : basic.error || basic.data?.title}
      </p>
    </section>
  );
}

/*
6. How it works / flow:
   - Mount (`postId = 1`): `useFetch` returns `loading: true`, `useEffect` fires `fetch` with `AbortController`.
   - Switch to `Post #2` quickly: cleanup aborts Post #1; `isStaleUrl` immediately shows `loading: true` while Post #2 loads.
   - Click `Clear URL`: `url === null`, returns `{ data: null, loading: false, error: null }` with no network request.

7. Edge cases and gotchas:
   - `url = null` / `""` -> must NOT call `fetch(null)`!
   - Non-2xx status (404/500) -> `response.ok` throws manually so errors show properly.
   - `AbortError` on cancel -> must be ignored so aborted transitions don't flash red errors.
   - Passing an inline `options` object (`useFetch(url, { headers: ... })`) into `deps` causes an infinite fetch loop unless serialized or memoized!

8. Performance notes:
   - Deriving `isStaleUrl` avoids calling `setState` synchronously inside `useEffect`, satisfying React 19 Compiler & avoiding cascading double renders!

9. Sample usage:
   - Render `<UseFetchDemo />`, switch between `Post #1`, `Post #2`, `Clear URL`, and `Refetch`.

10. Common follow-up questions:
    - Q: How would you add in-memory response caching to `useFetch`?
      A: Keep a module-level `Map<url, data>` (or Context cache); check `cache.has(url)` before fetching and return cached data immediately (stale-while-revalidate).
    - Q: What if `options` (`{ method, headers }`) is passed as a second parameter?
      A: Stringify or memoize `options` before adding to `useEffect` deps, or pass a `ref` for non-reactive config.
    - Q: When would you replace a custom `useFetch` with TanStack Query / SWR?
      A: As soon as you need request deduplication across sibling components, background refetch on window focus, pagination caching, or optimistic mutations.

11. Mistakes to avoid:
    - Calling `setLoading(true)` synchronously inside `useEffect` when ESLint `react-hooks/set-state-in-effect` warns against cascading renders, or forgetting to handle `url = null`.
    - Putting an un-memoized `options` object in `useEffect` dependencies (infinite API loop!).

12. One-line answer:
    "`useFetch(url)` encapsulates `loading`, `data`, `error`, and `refetch` using `useEffect` + `AbortController`, checks `res.ok`, ignores `AbortError`, and skips fetching when `url` is falsy."
*/

export default function CustomHooksIntroApp() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto" }}>
      <h2>13 - Custom Hooks Intro &amp; useFetch</h2>
      <CustomHooksRulesDemo />
      <UseFetchDemo />
    </main>
  );
}
