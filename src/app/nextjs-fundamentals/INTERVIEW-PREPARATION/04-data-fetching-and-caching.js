// ============================================================
// NEXT.JS INTERVIEW PREP: 04 - Data Fetching & Caching (Next 16 Aware)
// ============================================================

/*
Q1. How did `fetch()` caching change in Next.js 15/16 compared to Next.js 14?
- Difficulty: Medium
- What interviewer expects: Next 14 cached `fetch()` by default (`force-cache`); Next 15/16 uses `auto no cache` (uncached at request time in dev and dynamic routes), and Next 16 uses `"use cache"` + `cacheLife` / `cacheTag` with `cacheComponents: true`.
- Short Interview Answer: "In Next.js 14, `fetch()` cached aggressively by default. Starting in Next.js 15/16, `fetch()` defaults to `auto no cache` (fresh per request on dynamic routes & dev; pass `cache: 'no-store'` to force dynamic even without request APIs). To cache intentionally in Next.js 16 Cache Components, we opt in with `'use cache'` and `cacheLife(...)`."
*/

/*
Q2. Explain `revalidatePath`, `revalidateTag`, and Next.js 16's `updateTag`.
- Difficulty: Medium
- Short Interview Answer: "`revalidatePath('/blog')` purges cached output for a specific URL path. `cacheTag('posts')` + `revalidateTag('posts', 'max')` invalidates all cached functions sharing that tag using stale-while-revalidate. In Next.js 16 Server Actions, `updateTag('posts')` immediately expires the cache so the user sees their own write right away."
*/

/*
Q3. What is Request Memoization vs Data Caching?
- Difficulty: Medium
- Short Interview Answer: "Request Memoization automatically deduplicates identical `GET` `fetch()` calls within a single render pass (for example, `generateMetadata` and `page.js` requesting the same post; for DB calls, wrap with `React.cache()`), while caching (`'use cache'`) persists results across multiple users and requests."
*/

/*
Q4. Why should a Server Component NOT `fetch("/api/posts")` from its own app?
- Difficulty: Easy / Medium
- Short Interview Answer: "Calling your own Route Handler over HTTP from a Server Component adds an extra network hop and can fail during static builds. Just call the shared database/service function directly inside the Server Component."
*/
