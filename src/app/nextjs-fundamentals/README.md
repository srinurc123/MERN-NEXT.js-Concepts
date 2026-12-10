# Next.js Learning & Interview Preparation Library (Next.js 16 App Router)

A practical Next.js App Router learning library for developers with **~1 year of experience** preparing for React/Next.js interviews and full-stack development.

> **Version Note:** Written for **Next.js 16 (`16.4.6`) + React 19 (`19.3.0`)** (verified against `node_modules/next/dist/docs/`). Where Next.js 16 changed conventions from Next.js 14/15 (`proxy.js` replacing `middleware.js`, async `params`/`searchParams`/`cookies()`, `"use cache"` + `cacheLife`/`updateTag`, uncached `fetch()` default), both current and previous conventions are clearly noted for interviews!

---

## Complete Learning Roadmap & Recommended Order

| Step | Folder | Focus |
| :--- | :--- | :--- |
| **1** | [01-fundamentals](./01-fundamentals) | What Next.js is, React vs Next.js, App vs Pages Router, `page`/`layout`/`template`/`loading`/`error`/`not-found`, Route Groups & Private folders |
| **2** | [02-routing](./02-routing) | Nested & dynamic `[slug]` (`await params`), `generateStaticParams`, catch-all `[...slug]` & `[[...slug]]`, `Link` & navigation hooks, `redirect`/`notFound`, `proxy.js` |
| **3** | [03-rendering](./03-rendering) | CSR vs SSR vs SSG vs ISR, Static vs Dynamic rendering, Hydration & mismatch fixes, Streaming & `<Suspense>`, choosing strategies |
| **4** | [04-server-and-client-components](./04-server-and-client-components) | Server Components, `"use client"`, Server vs Client matrix, `children` composition & serialization rules |
| **5** | [05-data-fetching](./05-data-fetching) | Server vs Client fetching, Request Memoization, `React.cache` & DTOs, `"use cache"` & `cacheLife`, `revalidatePath`/`revalidateTag`/`updateTag`, parallel vs sequential |
| **6** | [06-route-handlers](./06-route-handlers) | `route.js`, `NextResponse`, `GET`/`POST`/`PUT`/`PATCH`/`DELETE`, validation, dynamic `[id]/route.js`, Route Handler vs Server Action |
| **7** | [07-server-actions](./07-server-actions) | `"use server"`, `FormData`, `useActionState` validation & pending UI, revalidation, Server Action security |
| **8** | [08-built-in-features](./08-built-in-features) | `next/image`, `next/font`, Metadata API & `generateMetadata`, `sitemap`/`robots`, env vars (`NEXT_PUBLIC_`), `next/script`, `next/dynamic` |
| **9** | [09-authentication-basics](./09-authentication-basics) | AuthN vs AuthZ, `HttpOnly`/`Secure` cookies (`await cookies()`), server-side protected pages/APIs & RBAC |
| **10** | [10-state-and-data-management](./10-state-and-data-management) | URL `searchParams` state, Client Context `<Providers>` hydrated from Server data |
| **11** | [11-performance](./11-performance) | Shrinking Client JS bundles, `<Link>` prefetching, avoiding waterfalls |
| **12** | [12-deployment](./12-deployment) | `npm run build` / `start`, common build errors, production logs & troubleshooting |
| **13** | [13-practical-examples](./13-practical-examples) | Dynamic product app, Server Action + Route Handler patterns, URL search/filter + protected page |
| **14** | [INTERVIEW-PREPARATION](./INTERVIEW-PREPARATION) | 25 interview Q&A files (50 questions total) covering App Router, Server/Client Components, caching, Route Handlers, Server Actions, `proxy.js`, auth, DBs & Next.js 16 features |

---

## How to Study & Practice

1. **Read folders `01` → `13` in order** and track progress in [PROGRESS-CHECKLIST.md](./PROGRESS-CHECKLIST.md).
2. **Try examples live:** Since this workspace is already a Next.js 16 app, you can test any pattern by wiring a temporary route under `src/app/` and running `npm run dev` (and `npm run build` before deploying!).
3. **Revise interviews:** Drill [05-server-vs-client-components.js](./INTERVIEW-PREPARATION/05-server-vs-client-components.js), [07-caching-and-revalidation.js](./INTERVIEW-PREPARATION/07-caching-and-revalidation.js), [11-route-handlers.js](./INTERVIEW-PREPARATION/11-route-handlers.js), [12-server-actions.js](./INTERVIEW-PREPARATION/12-server-actions.js), and [25-modern-nextjs.js](./INTERVIEW-PREPARATION/25-modern-nextjs.js).
