/*
===============================================================================
  FILE: 08-pages-router-data.js
  TOPICS: Legacy Pages Router (getStaticProps, getServerSideProps, getStaticPaths), Migrating to App Router
  TARGET VERSIONS: Next.js 16.4.6 (Pages Router legacy compatibility + App Router migration)
  QUESTIONS:
   15. getStaticProps, getServerSideProps and getStaticPaths
   16. Migrating from Pages Router to App Router
===============================================================================
*/

// ============================================================================
// QUESTION 15: getStaticProps, getServerSideProps and getStaticPaths (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests familiarity with the Pages Router (`pages/`) data-fetching model still used
   in many existing codebases—knowing build-time vs request-time execution and how
   `fallback` modes behave on dynamic SSG pages.

3. What problem it solves:
   Allowed pre-App-Router Next.js pages to run server-only DB/API queries at build time
   (SSG/ISR) or per-request (SSR) without shipping server secrets to the browser.

4. Explanation in simple English:
   - **`getStaticProps`** (SSG / ISR): Runs on the server **at build time** (or in background every `revalidate` seconds for ISR) and passes `{ props }` to the page component.
   - **`getServerSideProps`** (SSR): Runs on the server **on EVERY HTTP request** (receives `context.req`, `context.res`, `context.query`) and passes `{ props }` to the page.
   - **`getStaticPaths`**: Required ONLY on **dynamic** Pages Router routes (`pages/blog/[slug].js`) that use `getStaticProps`—tells Next.js *which* `[slug]` paths to pre-build, and how to handle unbuilt slugs (`fallback`):
     - `fallback: false` -> unknown slugs return 404 immediately.
     - `fallback: true` -> unknown slugs show a `router.isFallback` loading state while generating HTML in background, then cache it!
     - `fallback: "blocking"` -> waits on server to generate HTML on first visit (no loading flash, great for SEO!), then caches it!

5. Code: Pages Router `pages/blog/[slug].js` (SSG + ISR + getStaticPaths) & `pages/dashboard.js` (SSR)

Folder structure (Legacy Pages Router):
  pages/
  ├── dashboard.js        # SSR via getServerSideProps
  └── blog/
      └── [slug].js       # SSG/ISR via getStaticPaths + getStaticProps

// pages/blog/[slug].js (Legacy Pages Router)
import { useRouter } from "next/router";

export async function getStaticPaths() {
  // Pre-build top 2 posts at build time
  return {
    paths: [{ params: { slug: "intro" } }, { params: { slug: "hooks" } }],
    fallback: "blocking", // Generate any new slug on first request & cache it!
  };
}

export async function getStaticProps({ params }) {
  const res = await fetch(`https://jsonplaceholder.typicode.com/posts/1`);
  if (!res.ok) return { notFound: true }; // Triggers 404 page!
  const post = await res.json();

  return {
    props: { slug: params.slug, post },
    revalidate: 60, // ISR: refresh in background every 60s
  };
}

export default function LegacyBlogPost({ slug, post }) {
  const router = useRouter();
  if (router.isFallback) return <p>Generating page...</p>; // Needed only if fallback: true
  return (
    <article>
      <h1>{slug}: {post.title}</h1>
      <p>{post.body}</p>
    </article>
  );
}

// pages/dashboard.js (Legacy Pages Router SSR)
export async function getServerSideProps(context) {
  const token = context.req.cookies?.session;
  if (!token) {
    return { redirect: { destination: "/login", permanent: false } };
  }
  return { props: { user: "Aarav" } };
}

// WRONG WAY in Pages Router: Exporting BOTH `getStaticProps` AND `getServerSideProps` in the same file -> Build error!

6. How it works / flow:
   - `getStaticProps` / `getServerSideProps` are **tree-shaken completely** out of the browser bundle!
   - When navigating via `<Link>` in Pages Router, Next.js fetches `/_next/data/<buildId>/blog/intro.json` (the serialized `props` JSON) rather than full HTML.

7. Edge cases and gotchas:
   - **Non-JSON-serializable props**: Returning a JS `Date` object or `undefined` from `getStaticProps` / `getServerSideProps` throws a serialization error! Convert Dates with `.toISOString()` and replace `undefined` with `null`.
   - **Cannot use `getStaticProps` in a non-page component**: Only files inside `pages/` can export `getStaticProps` / `getServerSideProps` (you can't put them in `components/Header.js`!).

8. Performance, SEO and security notes:
   - Prefer `fallback: "blocking"` over `fallback: true` for SEO-critical pages so crawlers never see a loading state.
   - Never pass secrets in `{ props: ... }`—everything returned in `props` is embedded in plain text inside `<script id="__NEXT_DATA__">` in the HTML!

9. Sample usage:
   - In a `pages/` Next.js project, build and visit `/blog/intro` (pre-built instant) and `/blog/new-post` (`fallback: "blocking"` generates and caches on first visit).

10. Common follow-up questions:
    - Q: What is the App Router equivalent of `getStaticPaths`?
      A: `generateStaticParams()` (and `dynamicParams = true | false` replaces `fallback`)!
    - Q: Why did `getStaticProps` throw an error when returning `{ props: { createdAt: new Date() } }`?
      A: Pages Router serializes props as strict JSON (`__NEXT_DATA__`), which doesn't support `Date` or `undefined`—call `.toISOString()` first.
    - Q: Why can't you use `getStaticProps` inside `components/Navbar.js`?
      A: Pages Router only invokes data-fetching exports on route files inside `pages/` (one of the core limitations that motivated App Router Server Components!).

11. Mistakes to avoid:
    - Returning `Date` objects or `undefined` inside `{ props }` from `getStaticProps`/`getServerSideProps`.
    - Using `getServerSideProps` for public marketing pages that rarely change (loses CDN static caching).

12. One-line answer:
    "In the legacy Pages Router, `getStaticProps` fetches data at build/ISR time, `getStaticPaths` specifies which dynamic paths to pre-build (with `fallback: false | true | 'blocking'`), and `getServerSideProps` runs on every request."
*/


// ============================================================================
// QUESTION 16: Migrating from Pages Router to App Router (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests real-world migration experience—how to move an existing production `pages/`
   app to `app/` **incrementally** without rewriting everything in one big-bang PR,
   and mapping every legacy API to its App Router counterpart.

3. What problem it solves:
   Lets teams adopt Server Components, nested layouts, and streaming route-by-route
   while keeping existing `pages/` routes running side by side in production.

4. Explanation in simple English:
   - **Incremental Coexistence**: Next.js supports `app/` and `pages/` in the **same project** simultaneously!
     Move one route at a time (e.g. `pages/about.js` -> `app/about/page.js`, deleting the old `pages/about.js` so URLs don't collide).
   - **Step-by-step Migration Mapping**:
     1) **`_app.js` + `_document.js` -> `app/layout.js`** (Root Layout with `<html>`, `<body>`, global CSS, and Client Providers).
     2) **`next/head` -> `metadata` / `generateMetadata()`**.
     3) **`getStaticProps` -> async Server Component + `cache: "force-cache"` / `"use cache"`**.
     4) **`getServerSideProps` -> async Server Component + `cookies()`/`headers()`/`connection()` / uncached `fetch()`**.
     5) **`getStaticPaths` -> `generateStaticParams()`**.
     6) **`next/router` (`useRouter`, `router.events`) -> `next/navigation` (`useRouter`, `usePathname`, `useSearchParams`)**.
     7) **`pages/api/*.js` -> `app/api/.../route.js` (Web `Request`/`Response`)**.

5. Code: Incremental Migration Example (Before `pages/` -> After `app/`)

Folder structure during migration:
  src/
  ├── pages/
  │   ├── _app.js              # Serves remaining legacy routes
  │   └── legacy-checkout.js   # Still on Pages Router for now
  └── app/
      ├── layout.js            # Replaces _app.js & _document.js for app/* routes
      ├── Providers.js         # Client wrapper for Theme/Redux Context
      └── products/
          └── [id]/
              └── page.js      # Migrated route! (Deleted from pages/products/[id].js)

// --- BEFORE: pages/products/[id].js ---
// import Head from "next/head";
// export async function getStaticPaths() { return { paths: [{ params: { id: "1" } }], fallback: "blocking" }; }
// export async function getStaticProps({ params }) {
//   const product = await fetch(`https://api.example.com/products/${params.id}`).then((r) => r.json());
//   return { props: { product }, revalidate: 120 };
// }
// export default function ProductPage({ product }) {
//   return <><Head><title>{product.title}</title></Head><h1>{product.title}</h1></>;
// }

// --- AFTER: app/products/[id]/page.js (Next.js 16 App Router) ---
export async function generateStaticParams() {
  return [{ id: "1" }];
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = await fetch(`https://jsonplaceholder.typicode.com/posts/${id}`, {
    next: { revalidate: 120 },
  }).then((r) => r.json());
  return { title: product.title };
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = await fetch(`https://jsonplaceholder.typicode.com/posts/${id}`, {
    next: { revalidate: 120 },
  }).then((r) => r.json());

  return <h1>{product.title}</h1>;
}

6. How it works / flow:
   - Requests to `/legacy-checkout` still run through `pages/_app.js` + Pages Router.
   - Requests to `/products/1` run through `app/layout.js` + App Router Server Components.
   - Once all routes move to `app/`, delete `pages/_app.js` and `pages/_document.js`!

7. Edge cases and gotchas:
   - **Duplicate route conflict**: Keeping BOTH `pages/products/[id].js` AND `app/products/[id]/page.js` causes a build error! Always delete the `pages/` file as soon as its `app/` replacement is ready.
   - **`router.events` (`routeChangeStart`) removed**: In App Router, `useRouter()` does NOT have `.events`! Use `usePathname()` + `useSearchParams()` inside a `<Suspense>`-wrapped `useEffect` (or `template.js`) to track navigation changes!
   - **Client components relying on `useRouter().query` or `isReady`**: Replaced by `useParams()` and `useSearchParams()` in `"next/navigation"`.
   - **Remember `await params`**: Pages Router passed `context.params.id` synchronously, while Next 15/16 App Router requires `const { id } = await params`.

8. Performance, SEO and security notes:
   - Migrating routes to `app/` removes page-level JS from the client bundle and avoids serializing massive `__NEXT_DATA__` payloads for non-interactive server markup.

9. Sample usage:
   - Keep `pages/` active for complex legacy pages while migrating simple static/blog/product pages into `app/` first—verify each route in staging before removing its `pages/` counterpart.

10. Common follow-up questions:
    - Q: What is the easiest way to share a Redux/Auth Provider while migrating between `pages/` and `app/`?
      A: Extract `<Providers>` into a `"use client"` component and wrap both `pages/_app.js` and `app/layout.js` with it (note navigating *between* `pages/` and `app/` triggers a hard reload, so keep shared auth in HTTP-only cookies!).
    - Q: Notice `generateMetadata` and `ProductPage` both called `fetch(...)`—does that fetch twice?
      A: **No!** Next.js Request Memoization automatically deduplicates identical `GET` `fetch()` calls within the same render pass!
    - Q: What replaces `pages/api/users.js` (`req.method`, `res.status(200).json(...)`)?
      A: `app/api/users/route.js` exporting `export async function GET(request)` / `POST(request)` returning `NextResponse.json(...)`!

11. Mistakes to avoid:
    - Leaving both `pages/foo.js` and `app/foo/page.js` in the repo at the same time.
    - Trying to import `next/router` or `router.events` inside `app/` components.

12. One-line answer:
    "Migrate incrementally with `pages/` and `app/` coexisting side by side—replacing `_app`/`_document` with `app/layout.js`, `Head` with `metadata`, `getStaticProps`/`getServerSideProps` with async Server Components, `getStaticPaths` with `generateStaticParams`, and `next/router` with `next/navigation`."
*/
