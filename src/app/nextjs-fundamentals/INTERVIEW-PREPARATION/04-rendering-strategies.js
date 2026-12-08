/*
===============================================================================
  FILE: 04-rendering-strategies.js
  TOPICS: CSR vs SSR vs SSG vs ISR, Static vs Dynamic Rendering in App Router, Dynamic APIs
  TARGET VERSIONS: Next.js 16.4.6 (App Router) & React 19.3.0
  QUESTIONS:
    7. CSR vs SSR vs SSG vs ISR
    8. Static vs dynamic rendering in the App Router and how Next.js decides
===============================================================================
*/

// ============================================================================
// QUESTION 7: CSR vs SSR vs SSG vs ISR (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests core web architecture—understanding *where* and *when* HTML is generated,
   and choosing the right trade-off between TTFB/CDN speed, data freshness, and SEO.

3. What problem it solves:
   Lets you serve marketing/docs pages at CDN edge speed (SSG/ISR), user-specific
   dashboards fresh on every request (SSR), and interactive widgets smoothly in the browser (CSR).

4. Explanation in simple English:
   - **CSR (Client-Side Rendering)**: Server sends minimal HTML + JS; the browser downloads JS,
     runs React, and fetches data (`useEffect` / SWR). Great for private interactive widgets, weak for initial load & SEO.
   - **SSG (Static Site Generation)**: HTML is generated **ONCE at `next build` time** and served
     from a CDN in milliseconds! Best for blogs, docs, landing pages.
   - **ISR (Incremental Static Regeneration)**: Static HTML served fast from CDN, AND regenerated
     automatically in the background after `N` seconds (or on-demand via `revalidateTag` / `revalidatePath`).
     Best for e-commerce product pages or news sites (thousands of pages, periodic updates!).
   - **SSR (Server-Side Rendering)**: HTML is generated fresh **on every HTTP request** on the server.
     Best for personalized dashboards, live inventory/cart, or cookie-authenticated pages.

5. Code: Implementing SSG, ISR, SSR, and CSR in App Router (Next.js 15/16)

Folder structure:
  app/
  ├── about/page.js         # SSG (Static at build time)
  ├── catalog/page.js       # ISR (Revalidates every 60s)
  ├── dashboard/page.js     # SSR (Dynamic per-request)
  └── widgets/Counter.js    # CSR ("use client")

// 1. SSG — app/about/page.js (No dynamic APIs & no uncached fetches -> static at build time!)
export default function AboutPage() {
  return <h1>Built once at build time (SSG)</h1>;
}

// 2. ISR — app/catalog/page.js
// Note: In Next.js 15/16, `fetch()` is uncached by default; setting `revalidate = 60`
// (or `next: { revalidate: 60 }`, or `'use cache'` + `cacheLife('minutes')` in Next 16) enables ISR!
export const revalidate = 60; // Re-generate static HTML at most once every 60 seconds

export default async function CatalogPage() {
  const res = await fetch("https://jsonplaceholder.typicode.com/posts?_limit=3", {
    next: { revalidate: 60 },
  });
  const items = await res.json();
  return (
    <ul>
      {items.map((item) => <li key={item.id}>{item.title}</li>)}
    </ul>
  );
}

// 3. SSR — app/dashboard/page.js (Uses `cookies()` or `connection()` -> runs fresh every request!)
import { cookies } from "next/headers";

export default async function DashboardPage() {
  const userCookie = (await cookies()).get("user")?.value || "Guest";
  return <h1>Live SSR Dashboard for {userCookie}</h1>;
}

// 4. CSR — app/widgets/Counter.js ("use client" hydrates & runs interactive state in browser)
"use client";
import { useState } from "react";
export function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount((c) => c + 1)}>Clicks: {count}</button>;
}

6. How it works / flow:
   - **SSG**: `next build` renders `AboutPage` to `.html` + `.rsc` files; CDN serves them without running Node.js on requests.
   - **ISR**: First request within 60s gets cached static HTML immediately; first request *after* 60s STILL gets stale cached HTML immediately while Next.js rebuilds fresh HTML in the background (stale-while-revalidate)!
   - **SSR**: Request hits Node/Edge server -> executes component + fetches live data -> streams HTML -> browser hydrates Client Components.

7. Edge cases and gotchas:
   - **ISR `next build` trap**: During `next build`, Next.js executes `CatalogPage`! If `CatalogPage` calls your own internal `/api/...` route handler that isn't running yet during build, the build fails—always query DB/external API directly inside Server Components!
   - **Next.js 16 `cacheComponents: true`**: Replaces route segment config `export const revalidate = 60` with explicit `"use cache"` + `cacheLife(...)` inside functions/components! (Know both!)

8. Performance, SEO and security notes:
   - SSG & ISR deliver the lowest TTFB and handle huge traffic spikes effortlessly via CDN caching.
   - SSR protects per-user data and ensures zero stale prices/auth state, at higher server compute cost.

9. Sample usage:
   - Run `npm run build` and inspect the build output table: `○` (Static), `ƒ` (Dynamic SSR), or ISR revalidate intervals!

10. Common follow-up questions:
    - Q: In ISR, does the user who visits at second 61 wait for the regeneration to finish?
      A: **No!** With time-based ISR (`revalidate: 60`), that visitor receives the cached stale page immediately while Next.js regenerates in the background for the *next* visitor!
    - Q: What if you need the page to update IMMEDIATELY after an admin edits a product?
      A: Use **On-Demand Revalidation** (`revalidatePath` / `revalidateTag` / `updateTag` in Next 16) inside a Server Action!
    - Q: Can one single page combine Static/ISR parts AND live SSR parts?
      A: Yes! Wrap the live SSR component in `<Suspense fallback={...}>` (Streaming / Partial Prerendering in Next 16)!

11. Mistakes to avoid:
    - Fetching `http://localhost:3000/api/...` inside a Server Component during `next build` (your server isn't listening during build!).
    - Saying "Next.js is only SSR" (Next.js defaults to static prerendering whenever no dynamic APIs/uncached fetches exist!).

12. One-line answer:
    "CSR renders in the browser, SSG pre-builds HTML once at build time, ISR serves cached static HTML and refreshes it in the background (by time or on-demand), and SSR renders fresh HTML per request."
*/


// ============================================================================
// QUESTION 8: Static vs dynamic rendering in the App Router and how Next.js decides (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests the crucial Next.js App Router mental model shift: how Next.js automatically
   switches a route from **Static** (`○`) to **Dynamic** (`ƒ`)—and why Next.js 15/16
   changed `fetch()` caching defaults!

3. What problem it solves:
   Helps developers avoid accidentally forcing an entire marketing page into slow Dynamic SSR
   (or accidentally caching user-specific data statically!).

4. Explanation in simple English:
   - **Without `cacheComponents` (classic App Router in Next 14 / 15 / 16 default)**:
     Next.js renders a route **Statically** at build time UNLESS it detects any **Dynamic trigger**:
     1) **Dynamic APIs**: `await cookies()`, `await headers()`, `await searchParams` (in `page.js`), `draftMode()`.
     2) **Uncached `fetch()`**:
        - *Next 13/14*: `fetch()` defaulted to `force-cache` (Static!).
        - *Next 15/16*: `fetch()` defaults to **`no-store` (Dynamic!)** unless you opt into `cache: "force-cache"` or `next: { revalidate }`.
     3) **Explicit opt-out**: `await connection()` (Next 15/16) or `export const dynamic = "force-dynamic"`.
   - **With Next.js 16 `cacheComponents: true`**:
     Everything is dynamic by default unless wrapped in `"use cache"` (cached into the static shell) or `<Suspense>` (streamed dynamically at request time)!

5. Code: Demonstrating Dynamic opt-in, `connection()`, and Wrong vs Right static assumptions

Folder structure:
  app/
  ├── static-posts/page.js     # Explicitly cached fetch -> Static (○)
  └── dynamic-time/page.js     # Dynamic via connection() / cookies() -> Dynamic (ƒ)

// WRONG WAY (Next 15/16): Assuming `await fetch(url)` is statically cached at build time like Next 14!
// In Next 15 & 16, plain `fetch(url)` is NOT cached by default and switches the route to Dynamic SSR!

// RIGHT WAY 1 (Static route in Next 15/16): app/static-posts/page.js
export default async function StaticPostsPage() {
  // Explicitly opt into caching in Next.js 15/16
  const res = await fetch("https://jsonplaceholder.typicode.com/posts?_limit=3", {
    cache: "force-cache",
  });
  const posts = await res.json();
  return <pre>{JSON.stringify(posts.map((p) => p.title), null, 2)}</pre>;
}

// RIGHT WAY 2 (Force Dynamic without needing cookies/headers): app/dynamic-time/page.js
import { connection } from "next/server"; // Introduced in Next.js 15+ (replaces `unstable_noStore`)

export default async function DynamicTimePage() {
  // Signals Next.js: wait for an incoming request before rendering (marks route Dynamic!)
  await connection();
  return <p>Live request timestamp: {new Date().toISOString()}</p>;
}

6. How it works / flow:
   - During `next build`, Next.js executes `StaticPostsPage` and sees `cache: "force-cache"` with no dynamic APIs -> outputs static HTML (`○`).
   - When executing `DynamicTimePage`, `await connection()` throws a prerender signal telling Next.js to skip static build caching and render dynamically (`ƒ`) on every HTTP request!

7. Edge cases and gotchas:
   - **Static `new Date()` Trap**: If a Server Component runs `new Date().toISOString()` *without* any dynamic API (`cookies`, `connection`, uncached `fetch`), Next.js renders it **once at build time** and freezes that timestamp for all users!
   - **`searchParams` prop in `page.js`**: Merely reading `await searchParams` switches `page.js` to Dynamic rendering (whereas `layout.js` doesn't receive `searchParams` at all!).
   - **Dynamic segments without `generateStaticParams`**: `/products/[id]` renders dynamically at request time on first visit unless `generateStaticParams` pre-generates known IDs.

8. Performance, SEO and security notes:
   - Don't call `await cookies()` in the root `app/layout.js` if you want child marketing pages to stay static—calling `cookies()` in a layout forces **every** route under that layout into Dynamic rendering!

9. Sample usage:
   - Run `npm run build` and check the terminal route table: `/static-posts` shows `○` (Static) while `/dynamic-time` shows `ƒ` (Dynamic).

10. Common follow-up questions:
    - Q: Why did `new Date()` in my production Next.js page show yesterday's build date?
      A: Because the page had no dynamic APIs or uncached fetches, so Next.js statically prerendered it at `next build` time! Add `await connection()` or wrap dynamic UI in `<Suspense>` + `"use cache"` boundaries.
    - Q: What replaced `unstable_noStore()` in Next.js 15 & 16?
      A: `await connection()` from `"next/server"`!
    - Q: What changed between Next.js 14 and Next.js 15/16 for `fetch()`?
      A: Next.js 14 defaulted `fetch()` to `force-cache` (cached); Next.js 15 & 16 changed the default to uncached (`no-store`) so dynamic data isn't cached unexpectedly.

11. Mistakes to avoid:
    - Calling `cookies()` or `headers()` in `app/layout.js`, accidentally opting the whole app out of static optimization!
    - Assuming `fetch()` is still cached by default in Next.js 15/16.

12. One-line answer:
    "Next.js renders a route statically unless it encounters a Dynamic API (`cookies`, `headers`, `searchParams`, `connection()`), an uncached `fetch()` (the default in Next 15/16), or `dynamic = 'force-dynamic'`—or with Next 16 `cacheComponents`, explicit `'use cache'` vs `<Suspense>` boundaries."
*/
