/*
===============================================================================
  FILE: 07-caching-and-revalidation.js
  TOPICS: 4 Caching Layers, Next.js 15/16 Defaults (`"use cache"`, `cacheComponents`), Time & On-Demand Revalidation
  TARGET VERSIONS: Next.js 16.4.6 (App Router) & React 19.3.0
  QUESTIONS:
   13. The caching layers in Next.js (request memoization, data cache, full route cache, router cache)
   14. Revalidation: time-based and on-demand (revalidatePath, revalidateTag)
===============================================================================
*/

// ============================================================================
// QUESTION 13: The caching layers in Next.js (Medium / Hard)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests deep Next.js architecture—knowing what lives on the server vs browser,
   what persists across requests vs single render, and **critical Next.js 14 vs 15 vs 16 differences**!

3. What problem it solves:
   Explains *why* stale data sometimes appears even after refreshing (Data Cache / Full Route Cache /
   Router Cache) and how to control each layer intentionally.

4. Explanation in simple English:
   Next.js has **4 Caching Layers** (3 on Server, 1 in Browser):
   1) **Request Memoization (Server — Single Request ONLY)**:
      Deduplicates identical `GET` `fetch()` calls (or React `cache(fn)`) inside ONE render pass
      (e.g., `generateMetadata` + `Page` + `Sidebar` all call `getUser()` -> hits DB/API once). Cleared after request ends!
   2) **Data Cache (Server — Persistent across requests & deployments)**:
      Stores the result of `fetch(..., { cache: "force-cache" })` or `"use cache"` functions on the server.
      - *Version Note*: Next 13/14 cached `fetch()` by default (`force-cache`). **Next 15 & 16 do NOT cache `fetch()` by default (`no-store`)**!
   3) **Full Route Cache (Server — Build/Revalidate time)**:
      Pre-rendered static HTML + RSC payload stored on disk/CDN for static routes (`○`). Cleared when Data Cache revalidates or on new deployment.
   4) **Router Cache (Client Browser — In-memory during session)**:
      Caches visited/prefetched RSC payloads in the browser for soft `<Link>` navigation.
      - *Version Note*: Next 14 cached dynamic `page.js` segments for 30s; **Next 15 & 16 set `staleTimes.dynamic = 0`** by default (dynamic pages are NOT cached client-side unless `staleTimes` or `prefetch={true}` is configured; static/shared layouts still cache!).

   **Next.js 16 New Unified Model (`cacheComponents: true`)**:
   Instead of implicit route caching, Next.js 16 introduces the explicit **`"use cache"`** directive
   with `cacheLife("hours")` and `cacheTag("products")` at function, component, or file level!

5. Code: Demonstrating Request Memoization (`cache`), Data Cache (`fetch` / `"use cache"`), and Version Differences

Folder structure:
  ├── next.config.js
  └── app/
      ├── lib/data.js      # Request Memoization + Next 16 `"use cache"`
      └── products/page.js # Uses cached & uncached data cleanly

// next.config.js (Next.js 16 Cache Components opt-in)
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
};
module.exports = nextConfig;

// app/lib/data.js
import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache"; // Next.js 16 API

// 1. Request Memoization for non-fetch DB calls (scoped to ONE HTTP request)
export const getCurrentSettings = cache(async () => {
  // Called by both Layout and Page in the same request -> executes DB query ONCE!
  return { currency: "USD" };
});

// 2. Persistent Cache with Next.js 16 `"use cache"` (replaces unstable_cache!)
export async function getFeaturedProducts() {
  "use cache";
  cacheLife("hours"); // Built-in lifetime profile ('seconds' | 'minutes' | 'hours' | 'days' | 'max')
  cacheTag("products");
  const res = await fetch("https://jsonplaceholder.typicode.com/posts?_limit=3");
  return res.json();
}

// 3. Classic fetch-based Data Cache (works in Next 14/15/16 without cacheComponents)
export async function getClassicCachedProducts() {
  // Explicit `force-cache` required in Next 15/16 (was implicit default in Next 14!)
  const res = await fetch("https://jsonplaceholder.typicode.com/posts?_limit=3", {
    cache: "force-cache",
    next: { tags: ["products"] },
  });
  return res.json();
}

6. How it works / flow:
   - **On Request**: Browser checks **Router Cache** -> hits server -> Server checks **Full Route Cache** -> if dynamic/stale, renders RSC tree -> React `cache()` / fetch memoization checks **Request Memoization** -> then checks **Data Cache** -> finally hits origin DB/API.

7. Edge cases and gotchas:
   - **Dynamic APIs inside `"use cache"`**: You CANNOT call `await cookies()` or `await headers()` inside a `"use cache"` function (otherwise one user's cookies would be cached for everyone!). Read `cookies()` outside and pass the non-sensitive key as an argument, or use `"use cache: private"` in Next 16 when appropriate.
   - **Client Router Cache staleness**: Calling `router.push("/posts")` after a mutation might show old client cache unless you mutated via Server Action (`revalidatePath` / `updateTag` also purges Router Cache!) or called `router.refresh()`.

8. Performance, SEO and security notes:
   - Never cache authenticated user-specific responses in shared Data Cache / Full Route Cache—always isolate per-user data outside `"use cache"`!

9. Sample usage:
   - Enable `cacheComponents: true` in `next.config.js`, build, and observe instant cached product responses without hitting the upstream API on every request.

10. Common follow-up questions:
    - Q: What is the difference between Request Memoization (`React.cache`) and the Data Cache?
      A: Request Memoization lasts ONLY for a single server render pass (dedupes multiple calls on the same page); the Data Cache persists across requests from ALL users until revalidated or redeployed.
    - Q: What changed with caching defaults in Next.js 15 & 16 compared to Next.js 14?
      A: Next.js 15/16 made `fetch()`, `GET` Route Handlers, and client Router Cache for dynamic pages **uncached by default** (`no-store` / `staleTime: 0`), making caching explicit (`force-cache` or `"use cache"` in Next 16).
    - Q: How do you bypass the client Router Cache when navigating?
      A: Call `router.refresh()`, or mutate via Server Actions calling `revalidatePath`/`revalidateTag`/`updateTag` (which automatically invalidates the Router Cache!).

11. Mistakes to avoid:
    - Assuming `fetch()` is still cached by default in Next.js 15/16.
    - Putting `cookies()` or `headers()` inside `"use cache"` / `unstable_cache`.

12. One-line answer:
    "Next.js has 4 caching layers—Request Memoization (per-request dedupe), Data Cache (persistent server data), Full Route Cache (static HTML/RSC), and Client Router Cache—with Next.js 15/16 defaulting `fetch()` to uncached unless opted in via `force-cache` or `'use cache'`."
*/


// ============================================================================
// QUESTION 14: Revalidation: time-based and on-demand (revalidatePath, revalidateTag) (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests cache invalidation—knowing how to keep cached pages fresh via time intervals
   vs immediate on-demand invalidation after mutations, including Next.js 16's updated
   `revalidateTag(tag, profile)` and `updateTag(tag)` APIs!

3. What problem it solves:
   Serves fast cached pages while guaranteeing edits (publishing a blog post, updating
   a product price, submitting a comment) show up promptly without rebuilding the whole site.

4. Explanation in simple English:
   - **1. Time-Based Revalidation**:
     - Classic: `fetch(url, { next: { revalidate: 60 } })` or `export const revalidate = 60` on a page.
     - Next.js 16 `"use cache"`: `cacheLife("minutes")` (or custom profile `{ stale, revalidate, expire }`).
     - Uses **stale-while-revalidate**: after `N` seconds, the next visitor still gets cached content instantly while fresh data regenerates in the background!
   - **2. On-Demand Revalidation** (Server Actions & Route Handlers ONLY):
     - **`revalidatePath("/blog")`** (or `revalidatePath("/blog/[slug]", "page")`): purges cached data for a specific URL path.
     - **`revalidateTag(tag, profile)`** (Next.js 16!): purges ALL cached entries tagged with `tag` (`next: { tags: ["posts"] }` or `cacheTag("posts")`) across the whole app!
       *Version Note (Next 16)*: Single-arg `revalidateTag("posts")` is deprecated in Next.js 16! Pass `revalidateTag("posts", "max")` (stale-while-revalidate) or use **`updateTag("posts")`** inside a **Server Action** when the user needs **immediate read-your-own-writes** freshness!

5. Code: Tagged Fetch / `"use cache"` + Server Action (`updateTag` / `revalidatePath`) + Webhook Route Handler (`revalidateTag`)

Folder structure:
  app/
  ├── blog/page.js              # Tagged cached data
  ├── actions.js                # Server Action using updateTag / revalidatePath
  └── api/revalidate/route.js   # CMS Webhook using revalidateTag(tag, "max")

// app/blog/page.js
import { cacheLife, cacheTag } from "next/cache";

async function getPosts() {
  "use cache";
  cacheTag("posts");
  cacheLife("days");
  const res = await fetch("https://jsonplaceholder.typicode.com/posts?_limit=5");
  return res.json();
}

export default async function BlogListPage() {
  const posts = await getPosts();
  return (
    <ul>
      {posts.map((p) => <li key={p.id}>{p.title}</li>)}
    </ul>
  );
}

// app/actions.js (Server Action — immediate read-your-own-writes!)
"use server";
import { revalidatePath, updateTag } from "next/cache";

export async function createPostAction(formData) {
  const title = formData.get("title");
  // Save to database here...
  void title;

  // Next.js 16: `updateTag` expires cache immediately so the author sees their new post right away!
  // (In Next 14/15, `revalidateTag("posts")` was used here.)
  updateTag("posts");
  revalidatePath("/blog");
}

// app/api/revalidate/route.js (Webhook from headless CMS like Sanity/Contentful)
import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";

export async function POST(request) {
  const secret = request.headers.get("x-webhook-secret");
  if (secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { tag } = await request.json();

  // Next.js 16 two-argument signature (`"max"` serves stale while revalidating in background)
  revalidateTag(tag || "posts", "max");
  return NextResponse.json({ revalidated: true, now: Date.now() });
}

6. How it works / flow:
   - Calling `revalidateTag("posts", "max")` marks matching Data Cache & Full Route Cache entries as stale; the *next incoming request* triggers background regeneration.
   - Calling `updateTag("posts")` inside a Server Action immediately expires the tag so the *very next render* (including the Server Action redirect/response!) waits for fresh data (read-your-own-writes!).

7. Edge cases and gotchas:
   - **Cannot call `revalidatePath`/`revalidateTag` inside `proxy.js` (Middleware) or Client Components**: They ONLY run in Server Actions and Route Handlers!
   - **Passing dynamic URL vs route pattern to `revalidatePath`**: `revalidatePath("/blog/my-post")` invalidates ONLY that one URL; `revalidatePath("/blog/[slug]", "page")` invalidates ALL dynamic blog posts matching that pattern!
   - **Unprotected webhook endpoint**: Always verify a secret header or HMAC signature on `/api/revalidate` so attackers can't spam cache invalidations (DoS!).

8. Performance, SEO and security notes:
   - Prefer `revalidateTag` over `revalidatePath("/", "layout")` (nuking the root layout purges the entire site's cache unnecessarily!).
   - Secure `/api/revalidate` with `POST` + secret token verification.

9. Sample usage:
   - Call `POST /api/revalidate` with header `x-webhook-secret` and `{ "tag": "posts" }` to invalidate all pages tagged `"posts"` across the entire site.

10. Common follow-up questions:
    - Q: What is the difference between `revalidateTag(tag, "max")` and `updateTag(tag)` in Next.js 16?
      A: `revalidateTag(tag, "max")` works in both Route Handlers and Server Actions with stale-while-revalidate semantics; `updateTag(tag)` works ONLY in Server Actions and expires immediately for instant read-your-own-writes!
    - Q: What does `revalidatePath("/blog", "layout")` do vs `revalidatePath("/blog")`?
      A: Without `"layout"`, it only revalidates `/blog/page.js`. With `"layout"`, it revalidates `/blog/layout.js` AND **every nested child page** under `/blog/*`!
    - Q: Does `revalidateTag` update the user's open browser immediately without refreshing?
      A: Only for the client who submitted the Server Action (whose Router Cache refreshes with the action response); other open browser tabs see updates on their next navigation/refresh.

11. Mistakes to avoid:
    - Calling `revalidatePath` during render of a Server Component (throws an error—only call in Server Actions or Route Handlers!).
    - Using single-argument `revalidateTag("posts")` in Next.js 16 (deprecated—pass `"max"` or use `updateTag`).

12. One-line answer:
    "Time-based revalidation refreshes cached data after a `revalidate`/`cacheLife` interval via stale-while-revalidate, while on-demand revalidation uses `revalidatePath`, `revalidateTag(tag, 'max')`, or `updateTag(tag)` inside Server Actions and authenticated Route Handlers."
*/
