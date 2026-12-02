// ============================================================
// NEXT.JS INTERVIEW PREP: 04 - Data Fetching & Caching (Next 16 Aware)
// ============================================================

/*
Q1. How did `fetch()` caching change in Next.js 15/16 compared to Next.js 14?
- Difficulty: Medium
- What interviewer expects: Next 14 cached `fetch()` by default (`force-cache`); Next 15/16 does NOT cache `fetch()` by default (`no-store`), and Next 16 uses `"use cache"` + `cacheLife` / `cacheTag` with `cacheComponents: true`.
- Short Interview Answer: "In Next.js 14, `fetch()` cached by default. Starting in Next.js 15 and 16, `fetch()` is uncached by default to prevent accidental stale data. To cache in Next.js 16 (with Cache Components), we opt in with `'use cache'` and `cacheLife(...)` (or `{ cache: 'force-cache' }` / `{ next: { revalidate: 60 } }` in the classic model)."
*/

/*
Q2. Explain `revalidatePath`, `revalidateTag`, and Next.js 16's `updateTag`.
- Difficulty: Medium
- Short Interview Answer: "`revalidatePath('/blog')` purges cached output for a specific URL path. `cacheTag('posts')` + `revalidateTag('posts', 'max')` invalidates all cached functions sharing that tag using stale-while-revalidate. In Next.js 16 Server Actions, `updateTag('posts')` immediately expires the cache so the user sees their own write right away."
*/

/*
Q3. What is Request Memoization vs Data Caching?
- Difficulty: Medium
- Short Interview Answer: "Request Memoization automatically deduplicates identical `GET` `fetch()` calls within a single render pass (for example, `generateMetadata` and `page.js` requesting the same post), while caching (`'use cache'`) persists results across multiple users and requests."
*/

/*
Q4. Why should a Server Component NOT `fetch("/api/posts")` from its own app?
- Difficulty: Easy / Medium
- Short Interview Answer: "Calling your own Route Handler over HTTP from a Server Component adds an extra network hop and can fail during static builds. Just call the shared database/service function directly inside the Server Component."
*/
