# Next.js Learning & Interview Preparation Library (Next.js 16 App Router)

A practical Next.js App Router learning library for developers with **~1 year of experience** preparing for React/Next.js interviews and full-stack development.

> **Version Note:** Written for **Next.js 16 (`16.4.6`) + React 19 (`19.3.0`)** (verified against `node_modules/next/dist/docs/`). Where Next.js 16 changed conventions from Next.js 14/15 (`proxy.js` replacing `middleware.js`, async `params`/`searchParams`/`cookies()`, `"use cache"` + `cacheLife`/`updateTag`, uncached `fetch()` default), both current and previous conventions are clearly noted for interviews!

---

## Complete Learning Roadmap & Recommended Order

| Step | Folder | Focus |
| :--- | :--- | :--- |
| **1** | [01-fundamentals](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nextjs-fundamentals/01-fundamentals) | What Next.js is, React vs Next.js, App vs Pages Router, `page`/`layout`/`template`/`loading`/`error`/`not-found`, Route Groups & Private folders |
| **2** | [02-routing](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nextjs-fundamentals/02-routing) | Nested & dynamic `[slug]` (`await params`), `generateStaticParams`, catch-all `[...slug]` & `[[...slug]]`, `Link` & navigation hooks, `redirect`/`notFound`, `proxy.js` |
| **3** | [03-rendering](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nextjs-fundamentals/03-rendering) | CSR vs SSR vs SSG vs ISR, Static vs Dynamic rendering, Hydration & mismatch fixes, Streaming & `<Suspense>`, choosing strategies |
| **4** | [04-server-and-client-components](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nextjs-fundamentals/04-server-and-client-components) | Server Components, `"use client"`, Server vs Client matrix, `children` composition & serialization rules |
| **5** | [05-data-fetching](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nextjs-fundamentals/05-data-fetching) | Server vs Client fetching, Request Memoization, `React.cache` & DTOs, `"use cache"` & `cacheLife`, `revalidatePath`/`revalidateTag`/`updateTag`, parallel vs sequential |
| **6** | [06-route-handlers](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nextjs-fundamentals/06-route-handlers) | `route.js`, `NextResponse`, `GET`/`POST`/`PUT`/`PATCH`/`DELETE`, validation, dynamic `[id]/route.js`, Route Handler vs Server Action |
| **7** | [07-server-actions](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nextjs-fundamentals/07-server-actions) | `"use server"`, `FormData`, `useActionState` validation & pending UI, revalidation, Server Action security |
| **8** | [08-built-in-features](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nextjs-fundamentals/08-built-in-features) | `next/image`, `next/font`, Metadata API & `generateMetadata`, `sitemap`/`robots`, env vars (`NEXT_PUBLIC_`), `next/script`, `next/dynamic` |
| **9** | [09-authentication-basics](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nextjs-fundamentals/09-authentication-basics) | AuthN vs AuthZ, `HttpOnly`/`Secure` cookies (`await cookies()`), server-side protected pages/APIs & RBAC |
| **10** | [10-state-and-data-management](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nextjs-fundamentals/10-state-and-data-management) | URL `searchParams` state, Client Context `<Providers>` hydrated from Server data |
| **11** | [11-performance](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nextjs-fundamentals/11-performance) | Shrinking Client JS bundles, `<Link>` prefetching, avoiding waterfalls |
| **12** | [12-deployment](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nextjs-fundamentals/12-deployment) | `npm run build` / `start`, common build errors, production logs & troubleshooting |
| **13** | [13-practical-examples](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nextjs-fundamentals/13-practical-examples) | Dynamic product app, Server Action + Route Handler patterns, URL search/filter + protected page |
| **14** | [INTERVIEW-PREPARATION](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nextjs-fundamentals/INTERVIEW-PREPARATION) | 6 topic Q&A files (24 Qs), 13 difference pairs, 10 debugging bugs, 9 coding tasks, and 4 real-world scenarios (10 files total) |

---

## How to Study & Practice

1. **Read folders `01` → `13` in order** and track progress in [PROGRESS-CHECKLIST.md](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nextjs-fundamentals/PROGRESS-CHECKLIST.md).
2. **Try examples live:** Since this workspace is already a Next.js 16 app, you can test any pattern by wiring a temporary route under `src/app/` and running `npm run dev` (and `npm run build` before deploying!).
3. **Revise interviews:** Drill [07-difference-questions.js](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nextjs-fundamentals/INTERVIEW-PREPARATION/07-difference-questions.js), [08-debugging-and-hydration-questions.js](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nextjs-fundamentals/INTERVIEW-PREPARATION/08-debugging-and-hydration-questions.js), and [09-practical-coding-problems.js](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/nextjs-fundamentals/INTERVIEW-PREPARATION/09-practical-coding-problems.js).
