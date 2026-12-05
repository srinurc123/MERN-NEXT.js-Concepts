# 04 — Next.js App Router (v16) Syllabus ([src/app/nextjs-fundamentals/](../nextjs-fundamentals/))

- **Root Documentation**: [README.md](../nextjs-fundamentals/README.md) | [PROGRESS-CHECKLIST.md](../nextjs-fundamentals/PROGRESS-CHECKLIST.md)
- **Totals**: 13 Concept Modules (**49** `.js` concept files) + **10** Interview Preparation files (**60** interview items; **61** files total).

---

## Concept Modules

### [01-fundamentals/](../nextjs-fundamentals/01-fundamentals/) (6 files)
- [what-is-nextjs-and-why.js](../nextjs-fundamentals/01-fundamentals/what-is-nextjs-and-why.js) — React vs Next.js full-stack capabilities
- [nextjs-architecture-and-routers.js](../nextjs-fundamentals/01-fundamentals/nextjs-architecture-and-routers.js) — App Router vs Pages Router
- [project-setup-and-folder-structure.js](../nextjs-fundamentals/01-fundamentals/project-setup-and-folder-structure.js) — `src/app/`, `public/`, `next.config`
- [special-files-page-layout-template.js](../nextjs-fundamentals/01-fundamentals/special-files-page-layout-template.js) — `page.js`, `layout.js` vs `template.js`
- [loading-error-and-not-found.js](../nextjs-fundamentals/01-fundamentals/loading-error-and-not-found.js) — `loading.js`, `error.js`, `global-error.js`, `not-found.js`
- [route-groups-and-private-folders.js](../nextjs-fundamentals/01-fundamentals/route-groups-and-private-folders.js) — `(group)` & `_private` conventions

### [02-routing/](../nextjs-fundamentals/02-routing/) (6 files)
- [nested-and-dynamic-routes.js](../nextjs-fundamentals/02-routing/nested-and-dynamic-routes.js) — Nested segments & async `await params`
- [generate-static-params.js](../nextjs-fundamentals/02-routing/generate-static-params.js) — Build-time `[slug]` static generation & `dynamicParams`
- [catch-all-routes.js](../nextjs-fundamentals/02-routing/catch-all-routes.js) — `[...slug]` vs `[[...slug]]`
- [link-and-navigation-hooks.js](../nextjs-fundamentals/02-routing/link-and-navigation-hooks.js) — `<Link>`, `useRouter`, `usePathname`, `useSearchParams`
- [redirects-and-not-found.js](../nextjs-fundamentals/02-routing/redirects-and-not-found.js) — Server `redirect()`, `permanentRedirect()`, `notFound()`
- [proxy-and-middleware-basics.js](../nextjs-fundamentals/02-routing/proxy-and-middleware-basics.js) — Next.js 16 `proxy.js` (formerly `middleware.js`) & `config.matcher`

### [03-rendering/](../nextjs-fundamentals/03-rendering/) (5 files)
- [csr-ssr-ssg-isr-comparison.js](../nextjs-fundamentals/03-rendering/csr-ssr-ssg-isr-comparison.js) — CSR vs SSR vs SSG vs ISR
- [static-vs-dynamic-rendering.js](../nextjs-fundamentals/03-rendering/static-vs-dynamic-rendering.js) — Prerendered vs per-request rendering
- [hydration-basics.js](../nextjs-fundamentals/03-rendering/hydration-basics.js) — Hydration flow & avoiding mismatch bugs
- [streaming-and-suspense.js](../nextjs-fundamentals/03-rendering/streaming-and-suspense.js) — Streaming HTML with `<Suspense>`
- [choosing-rendering-strategy.js](../nextjs-fundamentals/03-rendering/choosing-rendering-strategy.js) — Decision framework by page type

### [04-server-and-client-components/](../nextjs-fundamentals/04-server-and-client-components/) (4 files)
- [server-components-basics.js](../nextjs-fundamentals/04-server-and-client-components/server-components-basics.js) — Async DB/secret access & zero client JS
- [client-components-and-use-client.js](../nextjs-fundamentals/04-server-and-client-components/client-components-and-use-client.js) — `"use client"` boundary & hooks/events
- [server-vs-client-components.js](../nextjs-fundamentals/04-server-and-client-components/server-vs-client-components.js) — Side-by-side comparison & split points
- [composition-and-serialization.js](../nextjs-fundamentals/04-server-and-client-components/composition-and-serialization.js) — Passing Server Components via `children` & serializable props

### [05-data-fetching/](../nextjs-fundamentals/05-data-fetching/) (6 files)
- [fetching-in-server-vs-client.js](../nextjs-fundamentals/05-data-fetching/fetching-in-server-vs-client.js) — Server Components vs browser fetching
- [fetch-caching-and-use-cache.js](../nextjs-fundamentals/05-data-fetching/fetch-caching-and-use-cache.js) — `auto no cache` default `fetch()`, memoization & `"use cache"`
- [revalidation-path-and-tag.js](../nextjs-fundamentals/05-data-fetching/revalidation-path-and-tag.js) — `cacheLife`, `cacheTag`, `revalidateTag`, `updateTag`, `revalidatePath`
- [parallel-vs-sequential-fetching.js](../nextjs-fundamentals/05-data-fetching/parallel-vs-sequential-fetching.js) — `Promise.all` avoiding waterfalls
- [dynamic-data-and-error-handling.js](../nextjs-fundamentals/05-data-fetching/dynamic-data-and-error-handling.js) — Safe error handling & fallbacks
- [react-cache-and-data-security.js](../nextjs-fundamentals/05-data-fetching/react-cache-and-data-security.js) — `React.cache()` DB deduplication & safe DTO sanitization

### [06-route-handlers/](../nextjs-fundamentals/06-route-handlers/) (3 files)
- [route-handlers-basics.js](../nextjs-fundamentals/06-route-handlers/route-handlers-basics.js) — `route.js` `GET`/`POST`, `NextResponse`
- [crud-methods-and-validation.js](../nextjs-fundamentals/06-route-handlers/crud-methods-and-validation.js) — Request JSON parsing, validation, HTTP status codes
- [dynamic-route-handlers-and-errors.js](../nextjs-fundamentals/06-route-handlers/dynamic-route-handlers-and-errors.js) — Dynamic `[id]` `await params` & error handling

### [07-server-actions/](../nextjs-fundamentals/07-server-actions/) (3 files)
- [server-actions-basics.js](../nextjs-fundamentals/07-server-actions/server-actions-basics.js) — `"use server"` functions & `<form action>`
- [validation-errors-and-revalidation.js](../nextjs-fundamentals/07-server-actions/validation-errors-and-revalidation.js) — `useActionState`, `useFormStatus`, auth check + `revalidatePath`
- [server-actions-vs-route-handlers.js](../nextjs-fundamentals/07-server-actions/server-actions-vs-route-handlers.js) — When to pick Server Actions vs Route Handlers

### [08-built-in-features/](../nextjs-fundamentals/08-built-in-features/) (4 files)
- [next-image-and-font.js](../nextjs-fundamentals/08-built-in-features/next-image-and-font.js) — `next/image` & `next/font/google`
- [metadata-api-and-seo.js](../nextjs-fundamentals/08-built-in-features/metadata-api-and-seo.js) — Static `metadata`, `generateMetadata`, SEO files
- [environment-variables-in-nextjs.js](../nextjs-fundamentals/08-built-in-features/environment-variables-in-nextjs.js) — Server-only env vs `NEXT_PUBLIC_`
- [next-script-and-dynamic-imports.js](../nextjs-fundamentals/08-built-in-features/next-script-and-dynamic-imports.js) — `next/script` strategies & `next/dynamic`

### [09-authentication-basics/](../nextjs-fundamentals/09-authentication-basics/) (3 files)
- [auth-concepts-and-sessions.js](../nextjs-fundamentals/09-authentication-basics/auth-concepts-and-sessions.js) — AuthN vs AuthZ, JWT vs Session cookies
- [cookies-http-only-and-secure.js](../nextjs-fundamentals/09-authentication-basics/cookies-http-only-and-secure.js) — `await cookies()`, `httpOnly`, `secure`, `sameSite`
- [protecting-pages-api-and-rbac.js](../nextjs-fundamentals/09-authentication-basics/protecting-pages-api-and-rbac.js) — Guarding pages, Route Handlers, Server Actions & RBAC

### [10-state-and-data-management/](../nextjs-fundamentals/10-state-and-data-management/) (2 files)
- [url-state-and-search-params.js](../nextjs-fundamentals/10-state-and-data-management/url-state-and-search-params.js) — Shareable filters via `await searchParams`
- [react-state-context-and-server-data.js](../nextjs-fundamentals/10-state-and-data-management/react-state-context-and-server-data.js) — Separating server state from UI state

### [11-performance/](../nextjs-fundamentals/11-performance/) (2 files)
- [nextjs-performance-essentials.js](../nextjs-fundamentals/11-performance/nextjs-performance-essentials.js) — Small client bundles, `Promise.all`, Suspense
- [caching-and-prefetching-basics.js](../nextjs-fundamentals/11-performance/caching-and-prefetching-basics.js) — `<Link>` prefetching & static/ISR caching

### [12-deployment/](../nextjs-fundamentals/12-deployment/) (2 files)
- [production-build-and-env.js](../nextjs-fundamentals/12-deployment/production-build-and-env.js) — `next build` checks & production env config
- [deployment-logs-and-troubleshooting.js](../nextjs-fundamentals/12-deployment/deployment-logs-and-troubleshooting.js) — Reading build errors & runtime logs

### [13-practical-examples/](../nextjs-fundamentals/13-practical-examples/) (3 files)
- [multi-page-and-dynamic-product-app.js](../nextjs-fundamentals/13-practical-examples/multi-page-and-dynamic-product-app.js) — App Router pages, layouts, dynamic details
- [server-action-and-route-handler-patterns.js](../nextjs-fundamentals/13-practical-examples/server-action-and-route-handler-patterns.js) — End-to-end mutations & API endpoints
- [url-search-filter-and-protected-page.js](../nextjs-fundamentals/13-practical-examples/url-search-filter-and-protected-page.js) — Search filter pagination & cookie-protected dashboard

---

## Interview Preparation ([INTERVIEW-PREPARATION/](../nextjs-fundamentals/INTERVIEW-PREPARATION/), 10 files, 60 items)
- [01-nextjs-fundamentals-and-routing.js](../nextjs-fundamentals/INTERVIEW-PREPARATION/01-nextjs-fundamentals-and-routing.js) (4)
- [02-rendering-csr-ssr-ssg-isr.js](../nextjs-fundamentals/INTERVIEW-PREPARATION/02-rendering-csr-ssr-ssg-isr.js) (4)
- [03-server-vs-client-components.js](../nextjs-fundamentals/INTERVIEW-PREPARATION/03-server-vs-client-components.js) (3)
- [04-data-fetching-and-caching.js](../nextjs-fundamentals/INTERVIEW-PREPARATION/04-data-fetching-and-caching.js) (4)
- [05-route-handlers-and-server-actions.js](../nextjs-fundamentals/INTERVIEW-PREPARATION/05-route-handlers-and-server-actions.js) (4)
- [06-built-in-features-auth-and-deployment.js](../nextjs-fundamentals/INTERVIEW-PREPARATION/06-built-in-features-auth-and-deployment.js) (5)
- [07-difference-questions.js](../nextjs-fundamentals/INTERVIEW-PREPARATION/07-difference-questions.js) (13 comparisons)
- [08-debugging-and-hydration-questions.js](../nextjs-fundamentals/INTERVIEW-PREPARATION/08-debugging-and-hydration-questions.js) (10 debugging cases)
- [09-practical-coding-problems.js](../nextjs-fundamentals/INTERVIEW-PREPARATION/09-practical-coding-problems.js) (9 App Router tasks)
- [10-real-world-scenarios.js](../nextjs-fundamentals/INTERVIEW-PREPARATION/10-real-world-scenarios.js) (4)
