/*
===============================================================================
  FILE: 06-data-fetching.js
  TOPICS: Server Component Fetching, Parallel vs Sequential Waterfalls, Client Fetching (SWR / React Query vs useEffect)
  TARGET VERSIONS: Next.js 16.4.6 (App Router) & React 19.3.0
  QUESTIONS:
   11. Fetching data in Server Components, parallel vs sequential fetching
   12. Fetching in Client Components (SWR / React Query vs useEffect) and when to use which
===============================================================================
*/

// ============================================================================
// QUESTION 11: Fetching data in Server Components, parallel vs sequential fetching (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests async Server Component data fetching and spotting accidental **request waterfalls**
   (`await a; await b;`) that double page load latency—plus fixing them via `Promise.all`
   or independent `<Suspense>` boundaries.

3. What problem it solves:
   Eliminates client-server network waterfalls, keeps DB queries close to data,
   and loads independent sections concurrently for minimal TTFB.

4. Explanation in simple English:
   - Server Components can be `async function Page()` and `await` `fetch()` or DB calls (`prisma`, `mongoose`) directly!
   - **Sequential Fetching (Waterfall)**: `const user = await getUser(); const posts = await getPosts();`
     If each takes 500ms, total wait = **1000ms**! Use sequential ONLY when the second call genuinely
     depends on a result from the first (`getOrders(user.accountId)`).
   - **Parallel Fetching**: Start independent promises **together** (`const userP = getUser(); const postsP = getPosts();`)
     and `await Promise.all([userP, postsP])` (or `Promise.allSettled`) -> total wait = **500ms**!
   - Even better: split independent slow panels into separate async components wrapped in `<Suspense>`
     so fast data renders immediately while slow data streams!

5. Code: Wrong Way (Sequential Waterfall) vs Right Way (`Promise.all` & Dependent Waterfall Note)

Folder structure:
  app/
  └── dashboard/
      └── page.js    # Server Component fetching user & stats in parallel

// app/dashboard/page.js
async function getProfile() {
  const res = await fetch("https://jsonplaceholder.typicode.com/users/1");
  return res.json();
}

async function getStats() {
  const res = await fetch("https://jsonplaceholder.typicode.com/posts?userId=1&_limit=3");
  return res.json();
}

// WRONG WAY (Sequential Waterfall — 500ms + 500ms = 1000ms!):
// export default async function SlowDashboard() {
//   const profile = await getProfile();
//   const stats = await getStats(); // Waits unnecessarily for getProfile() to finish!
//   return <div>{profile.name} ({stats.length} posts)</div>;
// }

// RIGHT WAY (Parallel Fetching with Promise.all — max(500ms, 500ms) = 500ms!):
export default async function DashboardPage() {
  // Initiate both requests concurrently BEFORE awaiting!
  const [profile, posts] = await Promise.all([getProfile(), getStats()]);

  return (
    <main>
      <h1>{profile.name}</h1>
      <ul>
        {posts.map((p) => (
          <li key={p.id}>{p.title}</li>
        ))}
      </ul>
    </main>
  );
}

6. How it works / flow:
   - Both `getProfile()` and `getStats()` fire their HTTP/DB requests immediately on the server in the same tick.
   - `Promise.all` waits only until the slowest of the two resolves, then renders the full HTML.
   - *Next.js 16 Note*: With `cacheComponents: true` (or dynamic uncached fetches), wrap dynamic fetches in `<Suspense>` if you want the page shell to stream immediately without blocking the whole route!

7. Edge cases and gotchas:
   - **`Promise.all` fail-fast**: If ONE request fails, `Promise.all` rejects the whole page (triggering `error.js`). For non-critical widgets (e.g., "Recommended Products"), use `Promise.allSettled` so one failing widget doesn't crash the main page!
   - **Preload pattern**: If a child component awaits a slow fetch, call `preloadData(id)` (`void getData(id)`) in the parent before awaiting another query to kick off both in parallel!
   - **Duplicate `fetch` calls**: Next.js automatically deduplicates identical `GET` `fetch()` calls within the SAME server render pass (**Request Memoization**); for non-`fetch` DB calls (`prisma`/`mongoose`), wrap with React's `cache(fn)`!

8. Performance, SEO and security notes:
   - Parallel fetching + `<Suspense>` streaming slashes TTFB and improves LCP directly.
   - Always check `if (!res.ok) throw new Error(...)`—`fetch` doesn't throw on 404/500!

9. Sample usage:
   - Visit `/dashboard`; both upstream endpoints resolve in parallel and render `profile.name` + `posts` directly in server HTML.

10. Common follow-up questions:
    - Q: When IS sequential fetching unavoidable?
      A: When Request B requires an ID or parameter returned by Request A (e.g., fetch `user` by session cookie, then fetch `team` using `user.teamId`).
    - Q: How do you deduplicate identical **Prisma / Mongoose** DB queries called by both `generateMetadata` and `Page` in the same request?
      A: Wrap the DB helper with `import { cache } from "react"; export const getPost = cache(async (slug) => ...);`!
    - Q: What happens if you run `Promise.all` inside a page vs splitting into two `<Suspense>` children?
      A: `Promise.all` waits for ALL promises before sending the page; two `<Suspense>` components let the faster component appear on screen first while the slower one streams later!

11. Mistakes to avoid:
    - Writing `await fetchA(); await fetchB();` when B does not depend on A.
    - Calling your own Next.js `/api/...` Route Handler from a Server Component instead of calling the shared DB/service function directly (adds pointless HTTP round-trip & breaks `next build`!).

12. One-line answer:
    "Fetch data directly in async Server Components; start independent requests concurrently with `Promise.all` (or `Promise.allSettled` / separate `<Suspense>` boundaries) to prevent sequential waterfalls, and use React `cache()` for deduplicating DB queries."
*/


// ============================================================================
// QUESTION 12: Fetching in Client Components (SWR / React Query vs useEffect) and when to use which (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests knowing when Client-side fetching IS still needed in Next.js (live polling,
   infinite scroll, user-triggered search, mutations/optimistic updates) and why
   SWR / TanStack Query is strongly preferred over raw `useEffect` + `fetch`.

3. What problem it solves:
   Prevents duplicate requests, race conditions, missing loading/error states, and stale
   UI when multiple client widgets read or mutate the same API endpoint.

4. Explanation in simple English:
   - **When to fetch on the Server (Default)**: initial page load, SEO content, private DB queries, static catalogs.
   - **When to fetch on the Client**:
     - Real-time polling (`refreshInterval`), infinite scroll, live search-as-you-type,
       or data tightly coupled to client interactions/local browser state.
   - **Raw `useEffect` vs SWR / TanStack Query**:
     - Raw `useEffect` gives you NO caching, NO request deduplication across components,
       NO automatic retries, NO focus revalidation, and requires manual `AbortController` boilerplate!
     - **SWR / TanStack Query** gives caching, deduping, background revalidation, pagination/infinite helpers,
       and optimistic mutations out of the box!
   - *React 19 Bonus*: You can also start a fetch Promise in a Server Component and pass it down to a Client Component to unwrap with React 19's `use(promise)` inside `<Suspense>`!

5. Code: Client Fetching with SWR (and TanStack Query equivalent) vs `useEffect` + `AbortController`

Folder structure:
  app/
  └── notifications/
      ├── LiveBadgeSWR.js     # Recommended Client fetching (SWR)
      └── LiveBadgeEffect.js  # Dependency-free useEffect + AbortController

// 1. Recommended Client Fetching (SWR — `npm install swr`)
// app/notifications/LiveBadgeSWR.js
"use client";
import useSWR from "swr";

const fetcher = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};

export default function LiveBadgeSWR() {
  // Automatically dedupes, caches, retries, and polls every 10 seconds!
  const { data, error, isLoading, mutate } = useSWR("/api/notifications", fetcher, {
    refreshInterval: 10000,
    revalidateOnFocus: true,
  });

  if (isLoading) return <span>Loading...</span>;
  if (error) return <button onClick={() => mutate()}>Retry notifications</button>;
  return <span>Unread: {data.unreadCount}</span>;
}

// 2. Zero-library Client Fetch (`useEffect` + `AbortController` — showing why boilerplate is needed)
// app/notifications/LiveBadgeEffect.js
"use client";
import { useEffect, useState } from "react";

export function LiveBadgeEffect({ userId }) {
  const [state, setState] = useState({ status: "loading", data: null, error: null });

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/notifications?userId=${encodeURIComponent(userId)}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => setState({ status: "success", data, error: null }))
      .catch((err) => {
        if (err.name !== "AbortError") {
          setState({ status: "error", data: null, error: err.message });
        }
      });

    // Cleanup prevents race condition if `userId` changes or component unmounts!
    return () => controller.abort();
  }, [userId]);

  if (state.status === "loading") return <span>Loading...</span>;
  if (state.status === "error") return <span>Error: {state.error}</span>;
  return <span>Unread: {state.data.unreadCount}</span>;
}

6. How it works / flow:
   - **SWR / React Query**: Hydrates on client -> checks cache key `"/api/notifications"` -> renders cached data immediately if present while revalidating in the background -> shares ONE network request even if 5 components mount with the same key!
   - **`useEffect`**: Component mounts empty -> downloads client JS -> runs `useEffect` -> fires HTTP request -> re-renders with data (client-side waterfall!).

7. Edge cases and gotchas:
   - **Client-side secrets**: Client fetches go straight from the browser—NEVER pass private API keys (`process.env.SECRET_KEY`) or direct DB credentials! Call your own Next.js Route Handler (`/api/...`) if a private backend key is needed.
   - **Initial SSR seeding**: Pass `fallbackData` (SWR) or `initialData` / `HydrationBoundary` (TanStack Query) from a Server Component so the page still renders real SSR HTML with zero loading spinner flash on initial load!

8. Performance, SEO and security notes:
   - Data fetched solely inside `useEffect` or client SWR (without `initialData`) shows a loading spinner in initial HTML and hurts SEO + LCP—prefer Server Components for initial page data!

9. Sample usage:
   - Use Server Components for initial page content; drop `<LiveBadgeSWR />` in the navbar for live 10-second polling of unread notifications.

10. Common follow-up questions:
    - Q: How do you combine SSR/Server Components with TanStack Query or SWR?
      A: Fetch initial data on the server (`page.js`) and pass it as `initialData` (or `SWRConfig value={{ fallback }}` / `dehydrate`) to the Client Component so initial render has full SEO HTML and client updates stay reactive!
    - Q: What is the React 19 `use(promise)` alternative in Next.js?
      A: Start `const dataPromise = getData()` in a Server Component (without `await`), pass `dataPromise` to a Client Component wrapped in `<Suspense>`, and call `const data = use(dataPromise)` inside the Client Component!
    - Q: Why is `useEffect` without `AbortController` dangerous when `userId` changes?
      A: A slower response for `userId=1` can resolve after `userId=2` and overwrite the UI with stale data!

11. Mistakes to avoid:
    - Fetching primary page content in `useEffect` instead of an async Server Component (causes spinner waterfalls and poor SEO).
    - Writing raw `useEffect` fetches without `AbortController` or `res.ok` checks.

12. One-line answer:
    "Default to async Server Components for initial load and SEO; use client fetching with SWR or TanStack Query (over raw `useEffect`) for polling, infinite scroll, and live user-triggered updates, optionally seeded with `initialData` from the server."
*/
