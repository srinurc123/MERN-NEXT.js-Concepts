"use client";

/*
===============================================================================
  FILE: 15-search-and-pagination.jsx
  TOPICS: Debounced Search Filter, Client-Side Pagination, Derived State, Accessibility
  QUESTIONS:
   29. Debounced search filter on a list
   30. Pagination component
===============================================================================
*/

import React, { useEffect, useMemo, useState } from "react";

// ============================================================================
// QUESTION 29: Debounced search filter on a list (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Combines controlled inputs, debouncing, case-insensitive filtering, derived state,
   and empty-results UX—a super common 20-minute machine-coding round.

3. What problem it solves:
   Searching large product catalogs, employee directories, or command palettes
   smoothly without lag or firing excessive filter/API work on every keystroke.

4. Explanation in simple English:
   - **Basic version**: filters a list immediately on every keystroke.
   - **Improved version**: uses a `debouncedQuery` (300ms timer in `useEffect`),
     derives `filteredItems` with `useMemo`, includes a Clear button + Escape key clear,
     highlights or announces match count (`aria-live="polite"`), and shows a friendly empty state.
*/

const FRAMEWORKS = [
  { id: 1, name: "React", category: "UI Library" },
  { id: 2, name: "Next.js", category: "Full-Stack Framework" },
  { id: 3, name: "TypeScript", category: "Language" },
  { id: 4, name: "Redux Toolkit", category: "State Management" },
  { id: 5, name: "React Router", category: "Routing" },
  { id: 6, name: "Zustand", category: "State Management" },
  { id: 7, name: "Vitest", category: "Testing" },
  { id: 8, name: "Tailwind CSS", category: "Styling" },
];

// 5a. Basic Search Filter
function BasicSearchFilter() {
  const [query, setQuery] = useState("");
  const matches = FRAMEWORKS.filter((item) =>
    item.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div style={{ padding: 8, border: "1px solid #cbd5e1", marginBottom: 12 }}>
      <h4>Basic Instant Search</h4>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Filter technologies..."
      />
      <ul>
        {matches.map((item) => (
          <li key={item.id}>{item.name}</li>
        ))}
      </ul>
    </div>
  );
}

// 5b. Improved Debounced Search Filter (300ms debounce, Clear/Escape, live status, empty state)
function ImprovedDebouncedSearch({ items = FRAMEWORKS, delay = 300 }) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  useEffect(() => {
    const id = setTimeout(() => {
      setDebouncedQuery(query);
    }, delay);
    return () => clearTimeout(id);
  }, [query, delay]);

  const filteredItems = useMemo(() => {
    const normalized = debouncedQuery.trim().toLowerCase();
    if (!normalized) return items;
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(normalized) ||
        item.category.toLowerCase().includes(normalized)
    );
  }, [items, debouncedQuery]);

  const isTyping = query !== debouncedQuery;

  return (
    <div style={{ padding: 12, border: "1px solid #cbd5e1" }}>
      <h4>Improved Debounced Search (300ms)</h4>
      <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
        <input
          type="search"
          aria-label="Search technologies by name or category"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setQuery("");
          }}
          placeholder="Search name or category (Esc to clear)..."
          style={{ flex: 1 }}
        />
        {query && (
          <button type="button" onClick={() => setQuery("")}>
            Clear
          </button>
        )}
      </div>

      <p aria-live="polite" style={{ fontSize: 13, color: "#475569", margin: "0 0 8px" }}>
        {isTyping
          ? "Updating results..."
          : `Showing ${filteredItems.length} of ${items.length} results`}
      </p>

      {filteredItems.length === 0 ? (
        <p style={{ color: "#64748b", margin: 0 }}>
          No matches found for &quot;{debouncedQuery}&quot;.
        </p>
      ) : (
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          {filteredItems.map((item) => (
            <li key={item.id}>
              <strong>{item.name}</strong> — <span>{item.category}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/*
6. How it works / flow:
   - User types `"react"`: `query` updates immediately so typing feels zero-latency.
   - `useEffect` resets a 300ms timer on every keystroke; after pausing 300ms, `debouncedQuery` becomes `"react"`.
   - `useMemo` recomputes `filteredItems` once -> shows matching rows + announces count via `aria-live="polite"`.

7. Edge cases and gotchas:
   - Leading/trailing spaces `"  react "` -> `.trim()` prevents false empty matches.
   - Special characters `"c++"` -> `.includes()` is safe (unlike unescaped `new RegExp(query)` which crashes on `+` or `[`!).
   - Empty `items` list -> gracefully renders `"Showing 0 of 0 results"`.

8. Performance notes:
   - Never store `filteredItems` in `useState` + `useEffect` (that causes an extra render cycle); compute via `useMemo` directly!
   - When paired with server search, pass `debouncedQuery` into `useFetch` with `AbortController`.

9. Sample usage:
   - Render `<ImprovedDebouncedSearch />`. Type `"state"` to match Redux Toolkit and Zustand, or `"xyz"` for empty state.

10. Common follow-up questions:
    - Q: Why not debounce `onChange` directly on the `<input>` (`onChange={debounce(setQuery)}`)?
      A: Debouncing `setQuery` makes the `<input>` value lag behind user typing and feel broken! Always keep input `query` immediate and debounce the **derived search value**.
    - Q: How would you highlight the matched substring inside each result?
      A: Escape regex characters in `debouncedQuery`, split `item.name` with a capturing group `new RegExp(`(${escaped})`, "gi")`, and wrap matching segments in `<mark>`.
    - Q: What if search is combined with pagination?
      A: Reset `currentPage` back to `1` whenever the search query changes so you don't land on an empty Page 5!

11. Mistakes to avoid:
    - Debouncing the controlled `<input>` state itself (causes dropped keystrokes).
    - Using `new RegExp(query)` without escaping regex characters (`*`, `?`, `(`, `[` throw `SyntaxError`!).

12. One-line answer:
    "Keep the `<input>` `query` state immediate for smooth typing, derive a `debouncedQuery` via a `useEffect` timer with `clearTimeout` cleanup, and compute filtered results with `useMemo`."
*/


// ============================================================================
// QUESTION 30: Pagination component (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests boundary math (`totalPages = Math.ceil(total / pageSize)`), slicing (`start = (page - 1) * pageSize`),
   resetting page when `pageSize` changes, ellipsis truncation for many pages, and ARIA navigation.

3. What problem it solves:
   Breaking large tables, search results, or product grids into fast, scannable pages.

4. Explanation in simple English:
   - **Basic version**: Prev / Next buttons + numbered page buttons slicing `items.slice(start, end)`.
   - **Improved version**: adds configurable `pageSize` selector (auto-resets to page 1 or clamps safely),
     compact ellipsis page numbers (`1 ... 4 5 6 ... 12`) when `totalPages` is large,
     Previous/Next disabled states, and `<nav aria-label="Pagination">` with `aria-current="page"`.
*/

const ALL_RECORDS = Array.from({ length: 47 }, (_, i) => ({
  id: i + 1,
  title: `Interview Topic #${i + 1}`,
}));

// 5a. Basic Pagination
function BasicPagination({ items = ALL_RECORDS, pageSize = 5 }) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const start = (page - 1) * pageSize;
  const pageItems = items.slice(start, start + pageSize);

  return (
    <div style={{ padding: 8, border: "1px solid #cbd5e1", marginBottom: 12 }}>
      <h4>Basic Pagination (Page {page} / {totalPages})</h4>
      <ul>
        {pageItems.map((row) => (
          <li key={row.id}>{row.title}</li>
        ))}
      </ul>
      <div style={{ display: "flex", gap: 6 }}>
        <button type="button" onClick={() => setPage((p) => p - 1)} disabled={page <= 1}>
          Prev
        </button>
        <button type="button" onClick={() => setPage((p) => p + 1)} disabled={page >= totalPages}>
          Next
        </button>
      </div>
    </div>
  );
}

// Helper to build compact page numbers with "..." ellipsis for large page counts
function getVisiblePageTokens(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const tokens = [1];
  const left = Math.max(2, currentPage - 1);
  const right = Math.min(totalPages - 1, currentPage + 1);

  if (left > 2) tokens.push("left-ellipsis");
  for (let p = left; p <= right; p++) tokens.push(p);
  if (right < totalPages - 1) tokens.push("right-ellipsis");
  tokens.push(totalPages);
  return tokens;
}

// 5b. Improved Pagination (Page size selector, ellipsis tokens, ARIA navigation, safe clamping)
function ImprovedPagination({ items = ALL_RECORDS }) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  // Clamp safely so changing items/pageSize never renders an empty out-of-range page
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const visibleItems = items.slice(startIndex, startIndex + pageSize);
  const pageTokens = getVisiblePageTokens(safePage, totalPages);

  function handlePageSizeChange(e) {
    setPageSize(Number(e.target.value));
    setCurrentPage(1); // Reset to page 1 when page size changes
  }

  return (
    <div style={{ padding: 12, border: "1px solid #cbd5e1" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h4 style={{ margin: 0 }}>Improved Pagination ({items.length} items)</h4>
        <label style={{ fontSize: 13 }}>
          Per page:{" "}
          <select value={pageSize} onChange={handlePageSizeChange}>
            {[5, 10, 20].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      </div>

      {items.length === 0 ? (
        <p style={{ color: "#64748b" }}>No records to paginate.</p>
      ) : (
        <>
          <p style={{ fontSize: 13, color: "#475569" }}>
            Showing {startIndex + 1}–{Math.min(startIndex + pageSize, items.length)} of{" "}
            {items.length}
          </p>
          <ul style={{ margin: "0 0 12px", paddingLeft: 20 }}>
            {visibleItems.map((row) => (
              <li key={row.id}>{row.title}</li>
            ))}
          </ul>

          <nav aria-label="Pagination" style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              aria-label="Previous page"
            >
              Prev
            </button>

            {pageTokens.map((token) =>
              typeof token === "string" ? (
                <span key={token} aria-hidden="true" style={{ padding: "0 6px" }}>
                  ...
                </span>
              ) : (
                <button
                  key={token}
                  type="button"
                  onClick={() => setCurrentPage(token)}
                  aria-current={token === safePage ? "page" : undefined}
                  style={{
                    fontWeight: token === safePage ? "bold" : "normal",
                    background: token === safePage ? "#0f172a" : "#ffffff",
                    color: token === safePage ? "#ffffff" : "#0f172a",
                  }}
                >
                  {token}
                </button>
              )
            )}

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              aria-label="Next page"
            >
              Next
            </button>
          </nav>
        </>
      )}
    </div>
  );
}

/*
6. How it works / flow:
   - Mount (`47` items, `pageSize = 5`): `totalPages = 10`, `safePage = 1`, `visibleItems` slices `0..5`.
   - Page buttons show `1, 2, ..., 10` (when on page 5: `1, ..., 4, 5, 6, ..., 10`).
   - Change "Per page" to `20`: `totalPages = 3`, `currentPage` resets to `1`.

7. Edge cases and gotchas:
   - Empty dataset (`items = []`) -> `Math.max(1, Math.ceil(0 / 5))` avoids `0` total pages and `"Showing 1-0"`.
   - Items shrink (e.g., user filters or deletes items on Page 5 leaving only 2 pages) -> `safePage = Math.min(currentPage, totalPages)` prevents blank page!
   - Non-unique ellipsis keys -> `"left-ellipsis"` and `"right-ellipsis"` prevent duplicate React key `"..."` warnings!

8. Performance notes:
   - Client-side pagination only renders `pageSize` DOM nodes instead of all 10,000 rows; for huge datasets, move pagination to the server (`?page=2&limit=10`).

9. Sample usage:
   - Render `<ImprovedPagination />`. Click pages `1..10`, test Prev/Next boundaries, and change "Per page".

10. Common follow-up questions:
    - Q: What is the difference between **Offset Pagination** (`?page=3&limit=10`) and **Cursor Pagination** (`?after=id_42`)?
      A: Offset is simple and supports jumping to page 7, but skips/duplicates rows if new items are inserted in real time and slows down at high offsets (`OFFSET 100000`). Cursor pagination stays fast O(1) and consistent for infinite feeds!
    - Q: Why not use `key="..."` for both ellipsis elements?
      A: Two siblings with `key="..."` collide; distinct keys `"left-ellipsis"` / `"right-ellipsis"` keep reconciliation valid.
    - Q: How do you make pagination shareable via URL?
      A: Store `page` in URL search params (`useSearchParams`) instead of local `useState` so refreshing or sharing the link stays on the same page.

11. Mistakes to avoid:
    - 0-indexed vs 1-indexed off-by-one errors (`items.slice(page * size)` skips Page 1!).
    - Rendering all 500 page buttons instead of truncating with ellipsis.

12. One-line answer:
    "Compute `totalPages = Math.max(1, Math.ceil(total / pageSize))`, clamp `safePage`, slice `(safePage - 1) * pageSize`, truncate large page ranges with ellipsis tokens, and mark the active button with `aria-current=\"page\"`."
*/

export default function SearchAndPaginationApp() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto" }}>
      <h2>15 - Search &amp; Pagination</h2>
      <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 16 }}>
        <h3>Q29 Demo: Debounced Search</h3>
        <BasicSearchFilter />
        <ImprovedDebouncedSearch />
      </section>
      <section style={{ border: "1px solid #ddd", padding: 12 }}>
        <h3>Q30 Demo: Pagination</h3>
        <BasicPagination />
        <ImprovedPagination />
      </section>
    </main>
  );
}
