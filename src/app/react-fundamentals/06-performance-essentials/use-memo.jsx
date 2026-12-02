"use client";

// ============================================================
// A. CONCEPT NAME: useMemo Hook
// ============================================================

/*
B. WHAT IS IT?
`useMemo(() => computeValue(), [deps])` caches (memoizes) the RETURN VALUE of a
calculation across re-renders, and only recalculates when one of `[deps]` changes.

C. WHY DO WE NEED IT?
1. Skipping expensive work on unrelated re-renders (e.g. filtering/sorting 5,000 rows).
2. Preserving a stable object/array reference so a `React.memo` child or `useEffect`
   dependency doesn't treat it as "brand new" on every render.

D. REAL-LIFE EXAMPLE
Saving the total of a 50-page expense spreadsheet on a sticky note: if only your
profile photo changes (not the expenses), you read the sticky note instead of
re-adding 50 pages again.

E. SYNTAX
const visibleItems = useMemo(() => {
  return items.filter((item) => item.name.includes(query));
}, [items, query]);
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useMemo, useState } from "react";

// Example 1 & 2: Avoiding Heavy Re-Filtering When Unrelated State (`darkMode`) Changes
export function ProductAnalytics({ products }) {
  const [query, setQuery] = useState("");
  const [darkMode, setDarkMode] = useState(false);

  // Only re-runs when `products` or `query` changes — toggling `darkMode` skips it!
  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => p.name.toLowerCase().includes(q))
      .toSorted((a, b) => a.price - b.price);
  }, [products, query]);

  return (
    <div className={darkMode ? "bg-black text-white" : "bg-white text-black"}>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter..." />
      <button onClick={() => setDarkMode((d) => !d)}>Toggle Theme</button>
      <p>Matching items: {filteredProducts.length}</p>
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. On initial render, `useMemo` runs the filter + sort and caches `filteredProducts`.
2. User clicks "Toggle Theme" -> `darkMode` flips -> component re-renders.
3. React checks `[products, query]` -> neither changed -> returns the cached
   `filteredProducts` array instantly!

H. COMMON MISTAKES
- Mistake 1: Wrapping trivial math in `useMemo`:
    const sum = useMemo(() => a + b, [a, b]); // Pointless! `useMemo` itself costs more than `a + b`!
- Mistake 2: Missing a dependency used inside `useMemo` -> returns stale cached data!

I. WHEN SHOULD I USE IT?
- Filtering, sorting, or transforming large lists (hundreds/thousands of items).
- Stabilizing an object/array prop passed to a `React.memo` child or `useEffect([options])`.

J. IMPORTANT INTERVIEW POINTS
1. Difference between `useMemo` and `useCallback`:
   - `useMemo(fn, deps)` caches the **RESULT** of calling `fn()`.
   - `useCallback(fn, deps)` caches the **FUNCTION ITSELF** (`useCallback(fn, deps)`
     is equivalent to `useMemo(() => fn, deps)`).
2. Does `useMemo` guarantee the cache is never thrown away? Treat it as a performance
   optimization, not semantic state (use `useState`/`useRef` for guaranteed state).

K. QUICK REVISION
- `useMemo` caches a computed value until its dependencies change.
- Great for heavy list filtering/sorting and keeping object/array references stable.
- Never wrap simple operations like `a + b` or string concatenation in `useMemo`.

L. PRACTICE QUESTIONS
1. If you pass `options = useMemo(() => ({ sort }), [sort])` to `useEffect(..., [options])`,
   why does this prevent infinite re-fetching?
2. Which hook caches a value vs caches a function? (`useMemo` = value, `useCallback` = function)
*/
