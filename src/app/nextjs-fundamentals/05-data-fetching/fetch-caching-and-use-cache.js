// ============================================================
// 1. CONCEPT NAME: Fetch Caching & `"use cache"` in Next.js 16
// ============================================================

/*
2. WHAT IS IT?
Understanding Next.js caching behavior (version-aware for interviews!):
- **Next.js 15 & 16 Default**: `fetch()` uses **`auto no cache`** (uncached at request time on dynamic routes & dev, cached once at build time on static routes—use `cache: "no-store"` if a route must opt into dynamic request-time fetches).
  *(In older Next.js 13/14, `fetch()` cached aggressively as `force-cache` by default!)*
- **Next.js 16 Cache Components (`cacheComponents: true` + `partialPrefetching: true` in `next.config.ts`)**:
  Use `"use cache"` inside async data functions or components, paired with
  `cacheLife("hours")` from `"next/cache"`!
- **Without `cacheComponents`**: Use `fetch(url, { cache: "force-cache" })` or
  `fetch(url, { next: { revalidate: 60 } })`.

3. WHY DO WE NEED IT?
Caching fast, shared data (product catalog, blog posts) slashes database/API load
and serves pages in milliseconds—while opting out keeps private/live data fresh!

4. WHAT PROBLEM DOES IT SOLVE?
Stops Next.js from hitting your database 1,000 times/second for data that only
changes once an hour.

5. SIMPLE REAL-LIFE ANALOGY
Storing today's cafe menu in a laminated sheet (`"use cache"` + `cacheLife("hours")`)
instead of re-typing and printing it from scratch for every single customer!

6. SYNTAX
// Next.js 16 (with cacheComponents: true):
import { cacheLife } from "next/cache";
export async function getCatalog() {
  "use cache";
  cacheLife("hours");
  return await fetch("https://api.example.com/catalog").then((r) => r.json());
}
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1: Next.js 16 Data-Level Caching with `"use cache"` & `cacheLife`
/*
import { cacheLife } from "next/cache";

export async function getCachedCategories() {
  "use cache";
  cacheLife("days"); // Built-in profiles: "seconds", "minutes", "hours", "days", "weeks", "max"
  const res = await fetch("https://api.example.com/categories");
  return res.json();
}
*/

// Example 2: Classic Fetch Caching Options (When `cacheComponents` is NOT enabled)
export async function classicFetchModesReference() {
  // 1. Always fresh (default in Next.js 15/16):
  const freshOpts = { cache: "no-store" };
  // 2. Cache permanently until redeployed or manually revalidated:
  const staticOpts = { cache: "force-cache" };
  // 3. Time-based ISR revalidation (refresh every 60 seconds):
  const isrOpts = { next: { revalidate: 60 } };

  return { freshOpts, staticOpts, isrOpts };
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- Adding `"use cache"` at the top of `getCachedCategories` caches its return value
  across requests (arguments automatically become part of the cache key!).
- `cacheLife("days")` sets how long the cache stays stale/fresh.
- Without `cacheComponents`, `fetch` accepts `{ cache: "force-cache" | "no-store" }`
  or `{ next: { revalidate: 60 } }`.

9. EXPECTED OUTPUT
Repeated requests within the `cacheLife` window return cached results instantly
without re-running the database/API query.

10. REAL-WORLD USAGE
Product catalogs, public blog posts, navigation menus, exchange-rate tables.

11. COMMON MISTAKES
- Mistake 1: Assuming `fetch()` is cached automatically in Next.js 15/16 (that
  was Next.js 14! In 15/16, `fetch()` is uncached by default!).
- Mistake 2: Calling `cookies()` or `headers()` INSIDE a `"use cache"` function—
  not allowed! Read `cookies()` outside and pass only needed public arguments in!

12. INTERVIEW POINTS
1. How did `fetch()` caching change between Next.js 14 and Next.js 15/16?
   Next 14 cached `fetch()` by default (`force-cache`); Next 15/16 defaults to
   uncached (`no-store`), and Next 16 introduces `"use cache"` + `cacheLife()`.
2. Can you use `cookies()` inside a `"use cache"` function? No—runtime per-user
   APIs must stay outside `"use cache"`.

13. QUICK REVISION
- In Next.js 15/16, `fetch()` is uncached by default.
- Next.js 16 Cache Components uses `"use cache"` + `cacheLife(...)`.
- Never cache user-specific private `cookies()` data globally!

14. PRACTICE EXERCISES
1. Write a `"use cache"` function `getBlogPost(slug)` with `cacheLife("hours")`.
2. Explain the difference between `cache: "no-store"` and `next: { revalidate: 60 }`.
*/
