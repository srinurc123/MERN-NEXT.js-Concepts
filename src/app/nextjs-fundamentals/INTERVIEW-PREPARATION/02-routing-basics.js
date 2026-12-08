/*
===============================================================================
  FILE: 02-routing-basics.js
  TOPICS: File-Based Routing, Special Files (page, layout, loading, error, not-found), Dynamic & Catch-All Routes, Route Groups
  TARGET VERSIONS: Next.js 16.4.6 (App Router) & React 19.3.0
  QUESTIONS:
    3. File-based routing and special files (page, layout, loading, error, not-found)
    4. Dynamic routes, catch-all routes and route groups
===============================================================================
*/

// ============================================================================
// QUESTION 3: File-based routing and special files (page, layout, loading, error, not-found) (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests core App Router conventions—only `page.js` (or `route.js`) exposes a public
   URL, letting you safely co-locate helper components inside route folders, and knowing
   how Next.js wraps them in a React tree (`Layout -> Error -> Loading -> Page`).

3. What problem it solves:
   Eliminates giant central router config files and wires loading spinners, error
   boundaries, and 404 pages automatically per route segment.

4. Explanation in simple English:
   In the App Router (`app/`), folders define URL segments, and **special filenames** wire UI behavior:
   - **`page.js`**: Makes a folder publicly routable! Without `page.js` (or `route.js`), visiting that URL returns 404—so you can safely co-locate `components/` or `utils.js` inside `app/dashboard/`!
   - **`layout.js`**: Shared UI wrapper (header, sidebar) around `children` that **persists across child route navigations** without re-mounting! Root `app/layout.js` is required and must include `<html>` & `<body>`.
   - **`loading.js`**: Automatic `<Suspense fallback={<Loading />}>` wrapper shown instantly while `page.js` fetches data.
   - **`error.js`**: Automatic React Error Boundary (**MUST have `"use client"`**) catching runtime errors in that segment + children, with a `reset()` retry button.
   - **`not-found.js`**: UI rendered when `notFound()` is called or no route matches.

5. Code: Cohesive `/dashboard` route folder showing all 5 special files

Folder structure:
  app/
  ├── layout.js
  ├── not-found.js
  └── dashboard/
      ├── layout.js       # Persistent sidebar for /dashboard/*
      ├── loading.js      # Automatic Suspense fallback
      ├── error.js        # Segment Error Boundary ("use client")
      ├── page.js         # /dashboard
      └── DashboardCard.js # Co-located helper (NOT a route!)

// app/dashboard/layout.js
export default function DashboardLayout({ children }) {
  return (
    <div style={{ display: "flex", gap: 16 }}>
      <aside>Dashboard Sidebar (persists across sub-pages)</aside>
      <section>{children}</section>
    </div>
  );
}

// app/dashboard/loading.js
export default function DashboardLoading() {
  return <p aria-busy="true">Loading dashboard metrics...</p>;
}

// app/dashboard/error.js
// WRONG WAY: Omitting `"use client"` in `error.js` -> Next.js build error! Error Boundaries MUST be Client Components.
// RIGHT WAY:
"use client";
export default function DashboardError({ error, reset }) {
  return (
    <div role="alert">
      <h2>Something went wrong: {error.message}</h2>
      <button type="button" onClick={() => reset()}>Try Again</button>
    </div>
  );
}

// app/dashboard/not-found.js
import Link from "next/link";
export default function NotFound() {
  return (
    <div>
      <h2>404 — Page Not Found</h2>
      <Link href="/">Return Home</Link>
    </div>
  );
}

// app/dashboard/page.js
import { notFound } from "next/navigation";
export default async function DashboardPage() {
  const stats = await Promise.resolve({ revenue: 4200 });
  if (!stats) notFound(); // Triggers closest not-found.js!
  return <h1>Dashboard Revenue: ${stats.revenue}</h1>;
}

6. How it works / flow:
   Next.js nests the special files in this exact React component hierarchy:
   `<Layout> -> <Template> -> <ErrorBoundary fallback={<Error />}> -> <Suspense fallback={<Loading />}> -> <ErrorBoundary fallback={<NotFound />}> -> <Page />`
   Because `<Layout>` sits OUTSIDE `<ErrorBoundary>` and `<Suspense>`, a crash or loading state inside `page.js` does NOT break the surrounding layout!

7. Edge cases and gotchas:
   - **`error.js` does NOT catch errors thrown in its sibling `layout.js`!** Errors in `app/dashboard/layout.js` bubble UP to the parent `app/error.js` (and errors in Root `app/layout.js` are caught ONLY by `app/global-error.js`!).
   - **`page.js` + `route.js` collision**: You CANNOT put both `page.js` and `route.js` in the same folder!
   - **Private Folders (`_components`)**: Prefixing a folder with `_` (e.g. `app/_lib/`) explicitly opts it and all nested files out of routing (even if it contains a `page.js`).

8. Performance, SEO and security notes:
   - `loading.js` enables instant navigation feedback + streaming HTML without waiting for slow DB calls before sending the navbar/sidebar.
   - Calling `notFound()` in Next.js App Router returns an HTTP **404** status code properly for SEO (when not inside a streamed boundary after headers flushed).

9. Sample usage:
   - Create `app/dashboard/{layout,loading,error,page}.js` in a Next.js app, visit `/dashboard`, and throw `new Error("Boom")` temporarily in `page.js` to verify `error.js` catches it and `reset()` recovers!

10. Common follow-up questions:
    - Q: Why didn't `app/dashboard/error.js` catch an error thrown inside `app/dashboard/layout.js`?
      A: Because `ErrorBoundary` wraps `{children}` *inside* `Layout`! To catch errors in `dashboard/layout.js`, place `error.js` in the *parent* `app/` folder (or `global-error.js` for root layout).
    - Q: What happens when you call `notFound()` in a Server Component?
      A: It aborts rendering that segment, renders the nearest `not-found.js` boundary, and emits a `<meta name="robots" content="noindex" />` + 404 status!
    - Q: Can you put helper components inside `app/dashboard/components/` without them becoming URLs?
      A: Yes! Only `page.js` and `route.js` create public endpoints.

11. Mistakes to avoid:
    - Forgetting `"use client"` at the top of `error.js`.
    - Putting both `page.js` and `route.js` inside the exact same directory.

12. One-line answer:
    "In Next.js App Router, folders map to URL paths while special files wire UI automatically: `page.js` exposes the route, `layout.js` wraps persistent shared UI, `loading.js` creates a `<Suspense>` boundary, `error.js` (`'use client'`) creates an Error Boundary, and `not-found.js` handles 404s."
*/


// ============================================================================
// QUESTION 4: Dynamic routes, catch-all routes and route groups (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests URL pattern matching (`[slug]`, `[...slug]`, `[[...slug]]`), Next.js 15/16's
   async `params` breaking change, and organizing large apps cleanly with `(routeGroups)`
   without polluting URLs.

3. What problem it solves:
   Handles arbitrary product/blog URLs (`/products/shoes`), multi-level doc trees
   (`/docs/a/b/c`), and lets `(marketing)` and `(dashboard)` use completely different
   layouts without `/marketing` or `/dashboard` appearing in the URL!

4. Explanation in simple English:
   - **Dynamic Segment `[slug]`**: Matches **1** segment (`/blog/nextjs-16` -> `params = { slug: "nextjs-16" }`).
   - **Catch-All `[...slug]`**: Matches **1 or more** segments (`/docs/a/b` -> `params = { slug: ["a", "b"] }`), does **NOT** match `/docs`!
   - **Optional Catch-All `[[...slug]]`**: Matches **0 or more** segments (`/shop` -> `{ slug: undefined }`, `/shop/men/shoes` -> `{ slug: ["men", "shoes"] }`).
   - **Route Group `(folderName)`**: Parentheses are **omitted from the URL**! Great for:
     1) Grouping routes by feature (`(auth)/login`, `(auth)/register` -> `/login`, `/register`).
     2) Giving different sections distinct layouts (`(marketing)/layout.js` with footer vs `(app)/layout.js` with sidebar).
   - **Version Note (Next.js 13/14 vs 15/16)**: In Next 13/14 `params` was a synchronous object (`params.slug`); in Next 15 & 16 `params` is a **Promise** (`const { slug } = await params`).

5. Code: Dynamic, Catch-All, Optional Catch-All & Route Groups in one structure

Folder structure:
  app/
  ├── (marketing)/
  │   ├── layout.js                 # Marketing header/footer
  │   └── about/page.js             # URL: /about (NOT /marketing/about!)
  ├── (auth)/
  │   ├── layout.js                 # Centered card layout (no marketing navbar)
  │   └── login/page.js             # URL: /login
  ├── blog/
  │   └── [slug]/page.js            # /blog/abc -> { slug: "abc" }
  └── docs/
      └── [[...slug]]/page.js       # /docs AND /docs/hooks/useState!

// app/(marketing)/about/page.js -> URL is `/about`
export default function AboutPage() {
  return <h1>About Us (uses Marketing Layout)</h1>;
}

// app/blog/[slug]/page.js
// WRONG WAY (Next.js 15/16): `export default function BlogPost({ params }) { return <h1>{params.slug}</h1>; }`
// RIGHT WAY (Next.js 15/16): `await params` in Server Components (or `use(params)` in Client Components!)
export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  return <h1>Blog Post: {slug}</h1>;
}

// app/docs/[[...slug]]/page.js
export default async function DocsPage({ params }) {
  const { slug = [] } = await params; // `undefined` when visiting `/docs` directly!
  if (slug.length === 0) {
    return <h1>Docs Home (/docs)</h1>;
  }
  return <h1>Docs Path: /docs/{slug.join("/")}</h1>;
}

6. How it works / flow:
   - **Route specificity**: Static routes (`/blog/featured`) ALWAYS take priority over dynamic routes (`/blog/[slug]`), which take priority over catch-all routes (`/blog/[...slug]`).
   - **URL resolution**: Next.js strips `(group)` segments from the URL tree at build/route-compile time while preserving each group's `layout.js`.

7. Edge cases and gotchas:
   - **Two Route Groups resolving to the same URL**: Having BOTH `app/(a)/page.js` and `app/(b)/page.js` creates TWO `/` routes and throws a build error!
   - **Reading `params` in a Client Component (`"use client"`)** in Next 15/16: Client components cannot be `async`—unwrap `params` with React 19's `const { slug } = use(params);` (or pass `slug` down from a Server parent!).
   - **`[...slug]` vs `[[...slug]]`**: If you have `app/docs/[...slug]/page.js` WITHOUT `app/docs/page.js`, visiting `/docs` returns **404**! Use `[[...slug]]` if `/docs` should also be handled by the same file.
   - **Multiple root layouts**: If you remove `app/layout.js` and give `(marketing)/layout.js` and `(dashboard)/layout.js` their own `<html>`/`<body>` tags, navigating *between* those two root layouts triggers a **full browser page reload**!

8. Performance, SEO and security notes:
   - Pair `[slug]` with `generateStaticParams()` to pre-render popular dynamic pages at build time for instant CDN performance & SEO.
   - Always sanitize/validate `slug` before using it in DB queries or file paths (`path.join` traversal!).

9. Sample usage:
   - Visit `/about` -> renders Marketing About page; `/blog/react-19` -> `"Blog Post: react-19"`; `/docs` -> `"Docs Home"`; `/docs/a/b` -> `"Docs Path: /docs/a/b"`.

10. Common follow-up questions:
    - Q: What happens if you put both `app/docs/page.js` AND `app/docs/[[...slug]]/page.js`?
      A: Conflict! An optional catch-all `[[...slug]]` already matches `/docs` (0 segments), so you cannot also have a sibling `docs/page.js`.
    - Q: How do you access `params` inside a `"use client"` page in Next.js 16?
      A: `import { use } from "react"; const { slug } = use(params);` (or use `useParams()` from `"next/navigation"`!).
    - Q: Why might navigating between two Route Groups cause a full browser reload?
      A: Only when each Route Group defines its own separate root layout (`<html>` / `<body>`) instead of sharing a single top-level `app/layout.js`.

11. Mistakes to avoid:
    - Accessing `params.slug` synchronously without `await` in Next.js 15/16 Server Components.
    - Assuming `(auth)/login` creates the URL `/auth/login` (parentheses are stripped -> `/login`).

12. One-line answer:
    "`[slug]` matches one dynamic segment, `[...slug]` matches 1+ segments, `[[...slug]]` matches 0+ segments (all via `await params` in Next 15/16), and `(group)` folders organize code and apply separate layouts without changing the URL."
*/
