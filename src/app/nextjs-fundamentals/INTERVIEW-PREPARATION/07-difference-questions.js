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
*/

console.log("All 8 Next.js difference pairs covered cleanly.");
