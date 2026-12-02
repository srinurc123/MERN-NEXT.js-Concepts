"use client";

// ============================================================
// A. CONCEPT NAME: Debounced Search in React
// ============================================================

/*
B. WHAT IS IT?
Debouncing in React means waiting until the user pauses typing (e.g., 300ms)
before updating a `debouncedQuery` or firing an API request—using `useEffect` +
`setTimeout` + `clearTimeout` cleanup.

C. WHY DO WE NEED IT?
Typing `"headphones"` is 10 keystrokes. Firing 10 API calls wastes bandwidth,
overloads your backend, and causes flickering results.

D. REAL-LIFE EXAMPLE
Waiting 1 second after someone finishes dictating an address before looking it up
on the map, instead of searching after every single letter.

E. SYNTAX
useEffect(() => {
  const timer = setTimeout(() => setDebounced(query), 300);
  return () => clearTimeout(timer);
}, [query]);
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useEffect, useState } from "react";

export function DebouncedProductSearch() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [results, setResults] = useState([]);

  // Step 1: Debounce the input value by 300ms
  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 300);

    // Every new keystroke cancels the previous 300ms timer!
    return () => clearTimeout(timerId);
  }, [query]);

  // Step 2: Fetch ONLY when `debouncedQuery` updates
  useEffect(() => {
    if (!debouncedQuery) {
      setResults([]);
      return;
    }

    const controller = new AbortController();
    fetch(`/api/products?q=${encodeURIComponent(debouncedQuery)}`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => setResults(data.items ?? []))
      .catch((err) => {
        if (err.name !== "AbortError") console.error(err);
      });

    return () => controller.abort();
  }, [debouncedQuery]);

  return (
    <div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search products..."
      />
      <p>Searching for: {debouncedQuery || "(idle)"}</p>
      <ul>{results.map((r) => <li key={r.id}>{r.name}</li>)}</ul>
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. Typing `"r"` -> `query` updates immediately so input feels instant; 300ms timer starts.
2. Typing `"e"` 80ms later -> cleanup runs `clearTimeout`, cancelling `"r"`'s timer,
   and starts a fresh 300ms timer.
3. User pauses 300ms -> `debouncedQuery` updates -> Step 2 `useEffect` fires ONE `fetch`!

H. COMMON MISTAKES
- Mistake: Putting `debounce(fetchFn, 300)` directly inside the component body without
  `useMemo` or `useEffect` -> creates a brand-new timer on every render and fires ALL calls!

I. WHEN SHOULD I USE IT?
Live search bars, username availability checks, filter inputs connected to an API.

J. IMPORTANT INTERVIEW POINTS
1. Why do we keep TWO states (`query` for input, `debouncedQuery` for API)?
   Because the `<input>` MUST update immediately on every keystroke, while the API
   call waits for the 300ms pause!
2. Notice how combining `useEffect` debounce + `AbortController` prevents BOTH
   excessive API calls AND out-of-order race conditions.

K. QUICK REVISION
- Keep `query` instant for `<input>`, debounce `debouncedQuery` via `setTimeout` + cleanup.
- Fetch inside a separate `useEffect` watching `debouncedQuery` with `AbortController`.

L. PRACTICE QUESTIONS
1. Extract the debounce logic above into a reusable `useDebounce(value, delay)` hook.
2. What happens if `encodeURIComponent` is omitted when searching `"c++ & js"`? (`&` breaks the query string!)
*/
