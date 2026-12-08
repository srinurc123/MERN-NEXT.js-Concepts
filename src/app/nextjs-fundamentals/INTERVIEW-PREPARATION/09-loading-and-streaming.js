/*
===============================================================================
  FILE: 09-loading-and-streaming.js
  TOPICS: loading.js, React Suspense, HTTP Streaming, Skeleton UIs with Parallel Data Streaming
  TARGET VERSIONS: Next.js 16.4.6 (App Router) & React 19.3.0
  QUESTIONS:
   17. loading.js, Suspense and streaming
   18. Build a skeleton loading UI with parallel data streaming
===============================================================================
*/

// ============================================================================
// QUESTION 17: loading.js, Suspense and streaming (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests understanding of HTTP streaming SSR in the App Router—how Next.js avoids
   blocking the entire page on the slowest database query, sending fast UI shells
   immediately while streaming slow chunks over the same HTTP connection.

3. What problem it solves:
   Without streaming, one slow 2-second API call (like "Recommended Products" or
   "Analytics Chart") stalls the ENTIRE page (blank screen / high TTFB). Streaming
   shows the header, sidebar, and ready content instantly!

4. Explanation in simple English:
   - **`loading.js`**: A route-level special file in `app/dashboard/loading.js`.
     Next.js automatically wraps `page.js` inside `<Suspense fallback={<Loading />}>`!
     - Great for **instant navigation** between routes (clicking `<Link>` swaps immediately to `loading.js` while data loads!).
   - **Granular `<Suspense fallback={...}>`**:
     Instead of blocking the whole page behind one `loading.js`, place `<Suspense>` around
     ONLY the slow async Server Component(s)! Fast parts render immediately; slow parts stream in
     as soon as their Promises resolve—over ONE HTTP response with zero extra client `fetch()` round-trips!

5. Code: Wrong Way (`await` blocks whole page) vs Right Way (`loading.js` + granular `<Suspense>`)

Folder structure:
  app/
  └── article/
      ├── loading.js          # Route-level fallback during navigation
      ├── page.js             # Fast article content + streamed slow comments!
      └── SlowComments.js     # Async Server Component inside <Suspense>

// app/article/loading.js
export default function ArticleLoading() {
  return <p aria-busy="true">Loading article shell...</p>;
}

// WRONG WAY: Awaiting slow comments at the top of `page.js` blocks the fast article title & body!
// export default async function BlockingArticlePage() {
//   const article = await getArticle();   // 50ms
//   const comments = await getComments(); // 2000ms -> user waits 2050ms to see ANYTHING!
//   return <main><h1>{article.title}</h1><Comments list={comments} /></main>;
// }

// RIGHT WAY: app/article/page.js — sends article immediately (50ms) and streams comments (2000ms)!
import { Suspense } from "react";
import SlowComments from "./SlowComments";

export default async function ArticlePage() {
  const article = await Promise.resolve({ title: "Streaming in Next.js 16", body: "Fast shell!" });

  return (
    <main>
      <article>
        <h1>{article.title}</h1>
        <p>{article.body}</p>
      </article>
      {/* SlowComments streams in automatically when ready without blocking <article>! */}
      <Suspense fallback={<p>Loading comments...</p>}>
        <SlowComments />
      </Suspense>
    </main>
  );
}

// app/article/SlowComments.js
async function fetchCommentsSlow() {
  await new Promise((r) => setTimeout(r, 800));
  return ["Great explanation!", "Streaming makes TTFB super fast."];
}

export default async function SlowComments() {
  const comments = await fetchCommentsSlow();
  return (
    <ul>
      {comments.map((c) => (
        <li key={c}>{c}</li>
      ))}
    </ul>
  );
}

6. How it works / flow:
   - **Server**: Immediately flushes HTML for `<article>` + `<template id="B:0">` placeholder + `<p>Loading comments...</p>` (TTFB ~50ms!).
   - **800ms later on the same HTTP connection**: Server finishes `SlowComments`, streams `<div hidden id="S:0"><ul>...</ul></div>` + a tiny inline `<script>` that swaps `Loading comments...` with the real `<ul>`!
   - **Browser**: Displays article at 50ms, then swaps comments in cleanly at 800ms—no client `useEffect` fetch needed!

7. Edge cases and gotchas:
   - **`loading.js` hides the static shell if the whole `page.js` awaits slow data**: If `page.js` does `await slowThing()` at top-level, `loading.js` replaces the entire page until `slowThing()` finishes. Move `await slowThing()` into a child component inside `<Suspense>`!
   - **Next.js 16 `cacheComponents: true`**: Any uncached async dynamic component MUST be wrapped in `<Suspense>` (or `"use cache"`), otherwise Next.js 16 throws a clear build error telling you to wrap it so the static shell can prerender!
   - **Query-param changes (`?page=2`)**: Adding `key={searchParamsKey}` onto `<Suspense key={page} fallback={...}>` forces React to show the skeleton fallback again when switching filters/pages!

8. Performance, SEO and security notes:
   - **SEO**: Googlebot waits for streaming HTML to finish, AND critical `<title>`/`<meta>`/`<h1>` arrive in the initial flush; note that HTTP status codes (`200` vs `404`/`500`) are locked in once streaming headers flush! (Always check `notFound()` for the main resource *before* streaming starts!)

9. Sample usage:
   - Visit `/article`—notice `<h1>Streaming in Next.js 16</h1>` and `"Loading comments..."` appear instantly, followed 800ms later by the streamed comments list!

10. Common follow-up questions:
    - Q: Why doesn't `notFound()` inside a streamed `<Suspense>` child change the HTTP status code from `200` to `404`?
      A: Because HTTP headers (`200 OK`) were already sent to the browser when the initial shell streamed! Always verify the primary entity exists *before* streaming sub-sections.
    - Q: Does streaming work for bots/SEO crawlers?
      A: Yes—Next.js automatically waits for suspended boundaries (or streams fast) for known crawlers or when metadata resolves before body flush.
    - Q: How do you show the `<Suspense>` fallback again when search params change (`?tab=revenue` -> `?tab=users`)?
      A: Pass a changing `key` prop to `<Suspense key={tab} fallback={<Skeleton />}>`!

11. Mistakes to avoid:
    - Awaiting ALL fetches at the top of `page.js` while wondering why `<Suspense>` inside JSX never triggers.
    - Calling `notFound()` for the page's core entity *inside* a slow `<Suspense>` child after HTTP `200` headers flushed.

12. One-line answer:
    "`loading.js` wraps a whole route segment in `<Suspense>` for instant navigation feedback, while granular `<Suspense>` boundaries let Next.js stream the fast HTML shell immediately and flush slow Server Components on the same HTTP response as they resolve."
*/


// ============================================================================
// QUESTION 18: Build a skeleton loading UI with parallel data streaming (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests practical streaming UI architecture—combining parallel Server Components
   inside independent `<Suspense>` boundaries with accessible, layout-shift-free
   skeleton loaders (`min-height` matching real cards to protect CLS!).

3. What problem it solves:
   Builds modern dashboard UX (like Vercel, GitHub, Linear) where fast KPI cards
   appear first, medium tables appear next, and slow activity feeds stream independently
   without jarring page jumps (CLS = 0).

4. Explanation in simple English:
   - **Basic version**: one `loading.js` skeleton showing placeholder blocks while `page.js` loads.
   - **Improved version**:
     1) Split dashboard into 3 independent async Server Components (`StatsPanel`, `OrdersPanel`, `ActivityPanel`)—each fetches its own data!
     2) Wrap EACH one in its own `<Suspense fallback={<PanelSkeleton />}>` so they run **in parallel** and stream independently as each finishes!
     3) Match each skeleton's `height` to the real card to prevent Cumulative Layout Shift (CLS) and add `aria-busy="true"` + `aria-label`.
*/

// 5a. Basic Route-Level Skeleton (`app/overview/loading.js`)
/*
// app/overview/loading.js
export default function BasicOverviewLoading() {
  return (
    <div aria-busy="true" aria-label="Loading overview">
      <div style={{ height: 32, width: 220, background: "#e2e8f0", marginBottom: 16 }} />
      <div style={{ height: 120, background: "#e2e8f0", borderRadius: 8 }} />
    </div>
  );
}
*/

// 5b. Improved Parallel Streaming Dashboard (`page.js` + Skeletons + 3 Independent Panels)

// Folder structure:
//   app/
//   └── streaming-dashboard/
//       ├── page.js
//       ├── skeletons.js
//       └── panels.js

// app/streaming-dashboard/skeletons.js
export function CardSkeleton({ label, height = 100 }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={`Loading ${label}`}
      style={{
        height,
        borderRadius: 8,
        background: "linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)",
        padding: 12,
        boxSizing: "border-box",
        color: "#64748b",
      }}
    >
      Loading {label}...
    </div>
  );
}

// app/streaming-dashboard/panels.js
async function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function RevenueKpiPanel() {
  await delay(150); // Fast query (150ms)
  return (
    <div style={{ height: 100, padding: 12, border: "1px solid #cbd5e1", borderRadius: 8, boxSizing: "border-box" }}>
      <h3>Revenue</h3>
      <p>$48,200 (+12%)</p>
    </div>
  );
}

export async function RecentOrdersPanel() {
  await delay(600); // Medium query (600ms)
  return (
    <div style={{ height: 140, padding: 12, border: "1px solid #cbd5e1", borderRadius: 8, boxSizing: "border-box" }}>
      <h3>Recent Orders</h3>
      <ul>
        <li>Order #101 — $120</li>
        <li>Order #102 — $340</li>
      </ul>
    </div>
  );
}

export async function AuditFeedPanel() {
  await delay(1200); // Slow external API (1.2s)
  return (
    <div style={{ height: 140, padding: 12, border: "1px solid #cbd5e1", borderRadius: 8, boxSizing: "border-box" }}>
      <h3>Live Activity</h3>
      <p>Priya deployed v2.4.1</p>
    </div>
  );
}

// app/streaming-dashboard/page.js
import { Suspense } from "react";
// In real project: import { CardSkeleton } from "./skeletons";
// import { RevenueKpiPanel, RecentOrdersPanel, AuditFeedPanel } from "./panels";

export default function StreamingDashboardPage() {
  // Notice `page.js` itself is NOT async and awaits NOTHING!
  // All 3 panels launch in parallel and stream independently into their exact-height slots!
  return (
    <main style={{ display: "grid", gap: 16 }}>
      <h1>Executive Dashboard</h1>

      <Suspense fallback={<CardSkeleton label="Revenue KPI" height={100} />}>
        <RevenueKpiPanel />
      </Suspense>

      <Suspense fallback={<CardSkeleton label="Recent Orders" height={140} />}>
        <RecentOrdersPanel />
      </Suspense>

      <Suspense fallback={<CardSkeleton label="Live Activity" height={140} />}>
        <AuditFeedPanel />
      </Suspense>
    </main>
  );
}

/*
6. How it works / flow:
   - `t = 0ms`: Header `<h1>Executive Dashboard</h1>` + all 3 exact-height skeletons arrive immediately!
   - `t = 150ms`: `RevenueKpiPanel` streams in and replaces its skeleton.
   - `t = 600ms`: `RecentOrdersPanel` streams in (independent of `AuditFeedPanel`!).
   - `t = 1200ms`: `AuditFeedPanel` streams in—total wall-clock wait = `max(150, 600, 1200)` = 1.2s instead of 1.95s, AND user saw usable UI at 0ms!

7. Edge cases and gotchas:
   - **Unmatched skeleton height**: If `CardSkeleton` is `40px` tall and the real panel is `220px` tall, content below jumps downward when it streams in -> poor **CLS (Cumulative Layout Shift)**!
   - **Too many tiny skeletons**: Wrapping every single `<li>` or small text badge in `<Suspense>` causes visual "popcorn flicker"—group related cards into 2–4 clean visual regions!
   - **Error inside one streamed panel**: If `AuditFeedPanel` throws, it bubbles to the nearest `error.js` unless wrapped in its own local Error Boundary (`"use client"`), which keeps `RevenueKpiPanel` visible!

8. Performance, SEO and security notes:
   - Fixed-height skeletons keep CLS near `0.0`.
   - Use `role="status"` / `aria-busy="true"` so screen readers know regions are still loading.

9. Sample usage:
   - Visit `/streaming-dashboard` in `next dev` or `next start` and watch each panel pop in progressively at 150ms, 600ms, and 1200ms.

10. Common follow-up questions:
    - Q: What happens if `AuditFeedPanel` throws an error while `RevenueKpiPanel` succeeded?
      A: Without a granular Error Boundary around `AuditFeedPanel`, the route's `error.js` replaces the whole segment! Wrap non-critical streamed widgets in their own small Client Error Boundary so one failed widget doesn't hide healthy panels.
    - Q: How do you prevent "layout shift" (CLS) during streaming?
      A: Give every `<Suspense>` skeleton the same fixed height/aspect ratio as the resolved component.
    - Q: Why shouldn't `StreamingDashboardPage` `await` all 3 fetches with `Promise.all`?
      A: `Promise.all` forces the fast 150ms KPI card to wait 1200ms for the slowest panel before sending ANY data!

11. Mistakes to avoid:
    - Fetching all 3 panels in `page.js` with `Promise.all` and passing props into `<Suspense>` children (defeats streaming!).
    - Putting `<Suspense>` inside the async component itself instead of *wrapping* the async component from outside!

12. One-line answer:
    "Move each independent async fetch into its own Server Component wrapped in a separate exact-height `<Suspense fallback={<Skeleton />}>` boundary so all queries run in parallel and stream into place as each finishes without layout shift."
*/
