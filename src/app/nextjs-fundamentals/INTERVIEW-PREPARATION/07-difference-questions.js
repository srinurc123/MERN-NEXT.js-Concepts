// ============================================================
// NEXT.JS INTERVIEW PREP: 07 - All 8 Essential Difference Questions
// ============================================================

/*
1. React vs Next.js:
   React is a UI library for building components; Next.js is a full-stack React
   framework adding App Router, Server Components, SSR/SSG/ISR, Route Handlers,
   Server Actions, and Image/Font/SEO optimizations.

2. Server Components vs Client Components:
   Server Components (default) run only on server, can be `async`, access DB/secrets,
   and add 0 KB to client JS. Client Components (`"use client"`) support hooks
   (`useState`/`useEffect`), event handlers, and browser APIs, and hydrate in browser.

3. SSR vs SSG vs ISR:
   - SSG: Pre-rendered once at build time (fastest CDN, static content).
   - ISR: Static cached output refreshed automatically over time (`cacheLife`/`revalidate`)
     or on-demand (`revalidateTag`/`revalidatePath`).
   - SSR: Rendered dynamically on every request (`cookies()`, `headers()`, uncached fetch).

4. Server Actions vs Route Handlers:
   Server Actions (`"use server"`) are `POST`-only RPC functions for React forms/UI
   mutations with built-in revalidation & `useActionState`. Route Handlers (`route.js`)
   are HTTP endpoints (`GET`/`POST`/`PUT`/`DELETE`) for webhooks, REST APIs, and mobile clients.

5. `Link` vs `useRouter`:
   `<Link href="...">` renders an accessible `<a>` tag and prefetches routes automatically
   in production (use for clickable navigation). `useRouter()` (`router.push/replace`) is
   for programmatic redirects after events/form actions.

6. Static vs Dynamic Rendering:
   Static prerenders once and shares cached output across users; Dynamic renders per
   incoming request because it uses `cookies()`, `headers()`, `searchParams`, or uncached data.

7. Server-side Fetching vs Client-side Fetching:
   Server fetching runs in `async` Server Components before HTML ships (zero waterfall,
   great SEO, secrets safe). Client fetching runs in the browser after hydration (`useEffect`/
   React Query—best for polling, infinite scroll, and live user interactions).

8. `layout.js` vs `template.js`:
   `layout.js` persists across child route navigations and preserves React state/scroll;
   `template.js` creates a brand-new instance and re-mounts state/effects on every navigation.

9. App Router vs Pages Router:
   App Router (`app/`) uses React Server Components by default, nested `layout.js`/
   `loading.js`/`error.js`, streaming `<Suspense>`, and Server Actions; Pages Router (`pages/`)
   renders Client-hydrated pages with `getServerSideProps`/`getStaticProps` and `next/router`.

10. `revalidatePath` vs `revalidateTag` vs `updateTag`:
    `revalidatePath("/posts")` purges a specific URL route. `revalidateTag("posts", "max")`
    invalidates every cache entry tagged `"posts"` using stale-while-revalidate (works in Route
    Handlers & Server Actions). `updateTag("posts")` (Server Actions only) expires immediately
    for read-your-own-writes UI updates.

11. `loading.js` vs `<Suspense>`:
    `loading.js` wraps an entire route segment (`page.js`) automatically. `<Suspense>` gives
    fine-grained streaming around individual slow widgets inside a page so the rest renders fast.

12. `NextResponse.redirect()` vs `NextResponse.rewrite()`:
    `redirect()` sends a 307/308 response and changes the browser URL bar; `rewrite()` proxies
    internally to another route while keeping the original URL in the browser bar.

13. `proxy.js` (`middleware.js`) vs Server Data/DAL Auth Checks:
    `proxy.js` runs before rendering for fast optimistic redirects (cookie presence check),
    whereas true authorization and DB permission verification belong inside Server Components,
    Server Actions, and Route Handlers right next to the data.
*/

console.log("All 13 Next.js difference pairs covered cleanly.");
