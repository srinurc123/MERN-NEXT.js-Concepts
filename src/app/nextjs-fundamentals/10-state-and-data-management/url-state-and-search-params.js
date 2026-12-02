// ============================================================
// 1. CONCEPT NAME: URL State & Search Parameters in Next.js
// ============================================================

/*
2. WHAT IS IT?
Storing UI filter, search, sort, and pagination state directly inside the URL
query string (`?q=laptop&category=tech&page=2`) instead of `useState` alone!
- Server Component reads `await searchParams`.
- Client Component updates the URL with `useSearchParams()` + `usePathname()` + `useRouter().replace(...)`.

3. WHY DO WE NEED IT?
1. **Shareable & Bookmarkable**: Sending `/products?q=keyboard&page=2` to a friend
   shows the exact same filtered results!
2. **Survives Refresh**: Reloading the page doesn't wipe out filters or page number.
3. **Works with SSR**: Server Components can read `await searchParams` and query
   the database directly on the server!

4. WHAT PROBLEM DOES IT SOLVE?
Eliminates syncing `useState` <-> URL manually and makes filters work with Server Components.

5. SIMPLE REAL-LIFE ANALOGY
Writing your search filters directly on the library slip (`?q=react&page=2`) so
anyone holding that slip—or refreshing the page—gets the exact same shelf!

6. SYNTAX
// Server Component page.js (Next.js 15/16):
export default async function Page({ searchParams }) {
  const { q = "", page = "1" } = await searchParams;
  ...
}
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
"use client";
import React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

// Example 1: Client Filter Control Updating URL Search Params Cleanly
export function UrlSearchBox() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  function handleSearchChange(term) {
    const params = new URLSearchParams(searchParams.toString());
    if (term.trim()) params.set("q", term.trim());
    else params.delete("q");
    params.set("page", "1"); // Always reset to page 1 when search changes!

    router.replace(`${pathname}?${params.toString()}`);
  }

  const currentQuery = searchParams.get("q") ?? "";

  return (
    <input
      key={currentQuery}
      defaultValue={currentQuery}
      onChange={(e) => handleSearchChange(e.target.value)}
      placeholder="Search via URL..."
    />
  );
}

// Example 2: Server Component Reading `await searchParams` (`app/products/page.js`)
/*
export default async function ProductsPage({ searchParams }) {
  const { q = "", page = "1" } = await searchParams;
  const products = await searchDbProducts({ q, page: Number(page) });
  return <ProductGrid products={products} />;
}
*/

/*
8. STEP-BY-STEP CODE EXPLANATION
- `new URLSearchParams(searchParams.toString())` clones existing query params so
  other filters (like `?sort=price`) aren't accidentally erased.
- `router.replace(...)` updates the URL without flooding browser Back-button history
  on every keystroke, triggering the Server Component to re-render with fresh `searchParams`!

9. EXPECTED OUTPUT
Typing `"mouse"` updates URL to `/products?q=mouse&page=1` and Server Component
renders matching products.

10. REAL-WORLD USAGE
Search bars, category tabs, table sorting, pagination, shareable filter dashboards.

11. COMMON MISTAKES
- Mistake 1: Using `useSearchParams()` in a Client Component WITHOUT wrapping it
  in `<Suspense>` in the parent Server page -> `next build` fails on static pages!
- Mistake 2: Calling `router.push` on every keystroke instead of debouncing + `router.replace`.

12. INTERVIEW POINTS
1. Why store search/filter/pagination state in URL `searchParams` instead of `useState`?
   Shareable URLs, survives browser refresh, Back/Forward navigation works naturally,
   and Server Components can fetch filtered data directly on the server!
2. Why does `useSearchParams()` need `<Suspense>` in Next.js? It suspends static
   prerendering for that client subtree until query params are known in the browser.

13. QUICK REVISION
- Keep shareable/filter/pagination state in URL `searchParams`.
- Server Components read `await searchParams`; Client Components use `useSearchParams()` inside `<Suspense>`.
- Reset `page=1` whenever search/filter changes; use `router.replace`.

14. PRACTICE EXERCISES
1. Add a `<select>` category filter to `UrlSearchBox` that preserves existing `?q=`.
2. Explain why `useSearchParams()` cannot be used inside a Server Component (`page.js` receives `searchParams` prop instead!).
*/
