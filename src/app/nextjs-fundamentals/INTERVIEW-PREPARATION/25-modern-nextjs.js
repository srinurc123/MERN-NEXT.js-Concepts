/*
===============================================================================
  FILE: 25-modern-nextjs.js
  TOPICS: Hydration Mismatch Errors (Causes & Fixes), Next.js 16 Features (Turbopack, Cache Components / PPR, React 19)
  TARGET VERSIONS: Next.js 16.4.6 (App Router) & React 19.3.0
  QUESTIONS:
   49. Hydration mismatch errors: causes and fixes
   50. Newer Next.js features: Turbopack, Partial Prerendering / Cache Components, React 19 support
===============================================================================
*/

// ============================================================================
// QUESTION 49: Hydration mismatch errors: causes and fixes (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests one of the most common real-world React/Next.js debugging scenarios:
   *"Text content does not match server-rendered HTML"* / *"Hydration failed because
   the server rendered HTML didn't match the client."*

3. What problem it solves:
   Eliminates broken UI, lost event handlers, and ugly dev/production hydration errors
   caused by Server SSR HTML differing from the Client's initial hydration render.

4. Explanation in simple English:
   - **What Hydration is**: On SSR, the server generates HTML; then in the browser, React
     runs your Client Component's *first render* and expects the exact same DOM structure so
     it can attach event listeners seamlessly.
   - **Top 5 Causes of Hydration Mismatch**:
     1) Rendering `new Date().toLocaleTimeString()` or `Math.random()` during render (server UTC time !== browser local time!).
     2) Branching on `typeof window !== "undefined"` or `localStorage.getItem(...)` during initial render (server renders fallback; client immediately renders stored value!).
     3) Invalid HTML nesting (`<p>` containing `<div>` or `<ul>`, `<a>` inside `<a>`, `<table>` missing `<tbody>`)—the browser auto-repairs invalid HTML, breaking React's expected tree!
     4) Browser extensions (Grammarly, Dark Reader) mutating `<html>`/`<body>` attributes.
     5) Timezone/locale formatting differences between server and client.
   - **How to Fix**:
     - Defer client-only values (`localStorage`, browser timezone, `window.innerWidth`) to `useEffect` (after mount!) using a `mounted` pattern or `useSyncExternalStore`.
     - Fix invalid HTML nesting (`<div>` instead of `<p>` around blocks).
     - Use `suppressHydrationWarning` ONLY on tiny unavoidable leaf elements like `<time suppressHydrationWarning>` (never as a band-aid over big components!).

5. Code: Wrong Way (Causes Hydration Mismatch) vs Right Way (Client-mount Effect / `useSyncExternalStore`)

Folder structure:
  app/
  └── components/
      └── LocalClock.js

// WRONG WAY: Server renders UTC time (or `typeof window` false branch); client renders local time -> HYDRATION MISMATCH!
// "use client";
// export function BrokenClock() {
//   return <p>Local time: {new Date().toLocaleTimeString()}</p>;
// }

// RIGHT WAY 1: Defer browser-only formatting until after client mount (`useEffect`), or pass server timestamp!
"use client";
import { useEffect, useState, useSyncExternalStore } from "react";

// Clean React 18/19 pattern without needing useEffect + setState lint warnings:
const emptySubscribe = () => () => {};
function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,  // Client snapshot
    () => false  // Server / SSR snapshot!
  );
}

export function SafeLocalClock() {
  const isClient = useIsClient();
  const [time, setTime] = useState("");

  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <p>
      Local time: <strong>{isClient && time ? time : "Loading clock..."}</strong>
    </p>
  );
}

6. How it works / flow:
   - **Server SSR**: `useIsClient()` returns `false` -> renders `Local time: Loading clock...`.
   - **Browser 1st Hydration Render**: `useIsClient()` STILL returns `false` during hydration (calling the server snapshot!) -> matches server HTML 100% (`0` hydration mismatch!).
   - **Immediately after hydration**: React switches `useIsClient()` to `true` and `useEffect` ticks local time cleanly!

7. Edge cases and gotchas:
   - **`suppressHydrationWarning` only applies 1 level deep**: Setting it on `<html>` (for `next-themes` dark class) only suppresses attribute mismatches on `<html>` itself—never put it on a container `<div>` hoping to hide subtree bugs!
   - **Next.js `dynamic(..., { ssr: false })` alternative**: For heavy browser-only widgets (charts/maps), `dynamic` with `ssr: false` skips SSR entirely so hydration mismatches cannot occur!

8. Performance, SEO and security notes:
   - Reserve placeholder height (`minHeight`) for deferred client-only widgets so popping in after hydration doesn't cause CLS layout shifts.
   - For SEO-critical dates, format consistently in UTC on the server (`new Intl.DateTimeFormat("en-US", { timeZone: "UTC" }).format(date)`), then enhance on client if needed!

9. Sample usage:
   - Render `<SafeLocalClock />` inside a Next.js page, reload with DevTools open—zero hydration warnings in console!

10. Common follow-up questions:
    - Q: Why did `const isBrowser = typeof window !== "undefined"` STILL cause a hydration mismatch?
      A: Because on the server `typeof window !== "undefined"` is `false`, while during the browser's very first hydration render it's `true`—producing two different trees! Use `useSyncExternalStore` or `useEffect` instead!
    - Q: How can `<p><div /></p>` cause a hydration error?
      A: HTML forbids block elements like `<div>` inside `<p>`, so the browser parser forcibly closes `<p>` early before `<div>`, changing the DOM structure from what React expects!
    - Q: Why is `useSyncExternalStore` cleaner than `const [mounted, setMounted] = useState(false); useEffect(() => setMounted(true), [])` in React 19?
      A: ESLint's `react-hooks/set-state-in-effect` rule flags synchronous `setMounted(true)` inside `useEffect`, whereas `useSyncExternalStore` is React's built-in SSR-safe client-detection primitive!

11. Mistakes to avoid:
    - Trying to fix hydration errors by branching on `typeof window !== "undefined"` during render.
    - Slapping `suppressHydrationWarning` on broken HTML nesting (`<a>` inside `<a>` or `<div>` inside `<p>`).

12. One-line answer:
    "Hydration mismatches happen when initial client render differs from server HTML (due to `Date`/`Math.random`, `typeof window` branching, or invalid HTML nesting); fix them by fixing HTML structure and deferring client-only values via `useSyncExternalStore` or `useEffect`."
*/


// ============================================================================
// QUESTION 50: Newer Next.js features: Turbopack, Partial Prerendering / Cache Components, React 19 support (Medium / Hard)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests whether you stay current with **Next.js 16 (installed here: 16.4.6)** and
   **React 19 (19.3.0)**—specifically Turbopack becoming default, how Partial Prerendering
   (PPR) evolved into Next.js 16 **Cache Components (`"use cache"`)**, React Compiler, and `proxy.js`!

3. What problem it solves:
   Eliminates slow Webpack rebuilds, solves the "whole page must be either static OR dynamic"
   trade-off (combining instant static shell + streaming dynamic holes in one route!),
   and cuts manual `useMemo`/`useCallback` boilerplate via React Compiler.

4. Explanation in simple English:
   - **1. Turbopack (Default Bundler in Next.js 16)**:
     - Rust-based bundler replacing Webpack for both `next dev` and `next build` in Next.js 16,
       with persistent filesystem caching (`turbopackFileSystemCache`) for near-instant startup and HMR!
   - **2. Cache Components & Partial Prerendering (PPR) in Next.js 16**:
     - Previously, a route was all-Static OR all-Dynamic.
     - With **PPR / Cache Components (`cacheComponents: true` + `partialPrefetching: true`)**:
       Next.js prerenders a **Static HTML Shell** (header, layout, product info, and any `"use cache"` components)
       served instantly from CDN, while leaving **dynamic holes** inside `<Suspense>` (user cart, personalized recs)
       that stream in at request time over the SAME response!
     - **`"use cache"` + `cacheLife` + `cacheTag`**: explicit opt-in caching at file, component, or function level.
   - **3. React 19 & React Compiler Support**:
     - Built-in React 19 (`useActionState`, `useFormStatus`, `use(promise)`, `ref` as normal prop without `forwardRef`).
     - **React Compiler** (`reactCompiler: true` in `next.config.js`, `babel-plugin-react-compiler` installed in this repo!): automatically memoizes components and hooks at compile time!
   - **4. Other Next.js 16 Updates**:
     - `middleware.js` -> **`proxy.js`** (Node.js runtime).
     - `after()` (from `"next/server"`): schedule non-blocking work (analytics, audit logs) *after* response finishes streaming!
     - Async `params`, `searchParams`, `cookies()`, `headers()`, and `updateTag` / 2-arg `revalidateTag(tag, "max")`.

5. Code: Next.js 16 Showcase (`next.config.js` + PPR/Cache Components + `after()`)

Folder structure:
  ├── next.config.js
  └── app/
      └── shop/page.js    # Combines static "use cache" catalog + dynamic <Suspense> user cart + after()

// next.config.js (Next.js 16)
const nextConfig = {
  cacheComponents: true,       // Unifies PPR + `"use cache"` directive!
  partialPrefetching: true,    // Prefetches static shells ahead of navigation
  reactCompiler: true,         // Auto-memoization via babel-plugin-react-compiler (stable in Next 16!)
};
module.exports = nextConfig;

// app/shop/page.js (Next.js 16 PPR / Cache Components in action!)
import { Suspense } from "react";
import { cookies } from "next/headers";
import { after } from "next/server";
import { cacheLife, cacheTag } from "next/cache";

// Cached into the Static Shell via `"use cache"`!
async function CachedCatalog() {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");
  const products = ["Keyboard", "Mouse", "Monitor"];
  return (
    <ul>
      {products.map((p) => <li key={p}>{p}</li>)}
    </ul>
  );
}

// Dynamic per-user component — runs at request time and streams into the <Suspense> hole!
async function LiveUserCart() {
  const user = (await cookies()).get("user")?.value || "Guest";
  return <p>Shopping Cart for {user}: 2 items</p>;
}

export default function ShopPage() {
  // Non-blocking background logging AFTER response flushes to user!
  after(() => {
    console.log("Analytics logged after streaming response!");
  });

  return (
    <main>
      <h1>Next.js 16 Shop (Static Shell + Dynamic Hole)</h1>
      {/* Instant static HTML from CDN */}
      <CachedCatalog />
      {/* Dynamic personalized hole streamed in parallel */}
      <Suspense fallback={<p>Loading your cart...</p>}>
        <LiveUserCart />
      </Suspense>
    </main>
  );
}

6. How it works / flow:
   - **Build time (`next build`)**: Next.js prerenders `<h1>` + `<CachedCatalog />` + `<Suspense>` fallback `"Loading your cart..."` into a static shell!
   - **Request time**: Browser receives the static shell immediately from CDN (0ms TTFB!), while the server simultaneously runs `LiveUserCart` (reading `cookies()`) and streams the cart into the hole—followed by `after()` running non-blocking telemetry!

7. Edge cases and gotchas:
   - **`cacheComponents: true` replaces `export const experimental_ppr`**: In Next.js 14/15 PPR was an experimental flag (`ppr: "incremental"`); in Next.js 16 it evolved into `cacheComponents: true` + `"use cache"` + `<Suspense>`!
   - **Dynamic code NOT wrapped in `<Suspense>` or `"use cache"`**: With `cacheComponents: true`, Next.js catches un-wrapped `cookies()`/`fetch()` during build so you don't accidentally block the whole route shell!

8. Performance, SEO and security notes:
   - Static shell + streaming dynamic holes gives **SSG-level TTFB** alongside **SSR-level personalization** on the very same URL!
   - `after()` runs post-response without delaying user TTFB (replacing unreliable fire-and-forget promises that serverless platforms might kill early!).

9. Sample usage:
   - Enable `cacheComponents: true`, `partialPrefetching: true`, and `reactCompiler: true` in `next.config.js`, build, and visit `/shop`.

10. Common follow-up questions:
    - Q: How did Partial Prerendering (PPR) change in Next.js 16?
      A: Next.js 16 unified PPR and explicit caching under **`cacheComponents: true`** with **`"use cache"`** (for static cached parts) and **`<Suspense>`** (for request-time streaming parts), replacing the older `experimental.ppr` flag!
    - Q: What does `after()` from `"next/server"` solve in serverless environments?
      A: Normally serverless functions freeze/terminate right after sending the HTTP response, killing unawaited background promises; `after(fn)` keeps the lifecycle alive safely until post-response logging/analytics finish without slowing down the user!
    - Q: Does React Compiler replace ALL `useMemo` and `useCallback`?
      A: It handles almost all render memoization automatically at compile time; manual `useMemo`/`useCallback` are still fine as escape hatches for strict effect dependencies or third-party integrations.

11. Mistakes to avoid:
    - Assuming `experimental: { ppr: true }` is still the final API in Next.js 16 (`cacheComponents: true` + `"use cache"` is the modern Next 16 model).
    - Calling `cookies()` outside `<Suspense>` when `cacheComponents: true` is enabled.

12. One-line answer:
    "Next.js 16 defaults to Turbopack, introduces `proxy.js`, enables React 19 + React Compiler (`reactCompiler: true`), adds `after()` for post-response work, and unifies Partial Prerendering via Cache Components (`'use cache'` for static shells + `<Suspense>` for streamed dynamic holes)."
*/
