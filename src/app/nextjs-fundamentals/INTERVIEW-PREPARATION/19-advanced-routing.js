/*
===============================================================================
  FILE: 19-advanced-routing.js
  TOPICS: generateStaticParams, dynamicParams, Parallel Routes (@slot), Intercepting Routes ((.)path) Modal Pattern
  TARGET VERSIONS: Next.js 16.4.6 (App Router) & React 19.3.0
  QUESTIONS:
   37. generateStaticParams and static generation of dynamic routes
   38. Parallel routes and intercepting routes (modal pattern)
===============================================================================
*/

// ============================================================================
// QUESTION 37: generateStaticParams and static generation of dynamic routes (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests static pre-rendering of dynamic routes (`[slug]`) in the App Router—replacing
   Pages Router's `getStaticPaths`, handling unknown slugs (`dynamicParams`), and nested
   multi-segment params.

3. What problem it solves:
   Pre-builds hundreds/thousands of product or blog pages at `next build` time for
   instant CDN performance and zero DB load, while optionally allowing new slugs
   to generate on demand!

4. Explanation in simple English:
   - Export **`generateStaticParams()`** inside a dynamic route (`app/blog/[slug]/page.js`)
     returning an array of param objects: `[{ slug: "post-1" }, { slug: "post-2" }]`.
   - Next.js calls it at build time and pre-renders HTML + RSC for each returned slug!
   - **`export const dynamicParams = true | false`** (replaces `fallback` from Pages Router):
     - `true` (default): unreturned slugs render dynamically on first request and cache!
     - `false`: unreturned slugs immediately return **404**!
   - **Next.js 16 `cacheComponents: true` note**: Returning at least 1 param lets Next.js validate the static shell, and remember `await params` inside `page.js`!

5. Code: Dynamic Blog Route with `generateStaticParams` + `dynamicParams` + `generateMetadata`

Folder structure:
  app/
  └── blog/
      └── [slug]/
          └── page.js

// app/blog/[slug]/page.js
import { notFound } from "next/navigation";

const POSTS = [
  { slug: "nextjs-16-intro", title: "Next.js 16 Overview", body: "Turbopack & Proxy!" },
  { slug: "react-19-hooks", title: "React 19 Hooks", body: "useActionState & use()!" },
];

// Return false if you ONLY want the pre-generated slugs to exist (others -> 404)
export const dynamicParams = true;

// Runs at `next build` time to pre-generate static pages (replaces getStaticPaths)
export async function generateStaticParams() {
  return POSTS.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = POSTS.find((p) => p.slug === slug);
  return { title: post ? post.title : "Not Found" };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params; // Async in Next 15/16!
  const post = POSTS.find((p) => p.slug === slug);
  if (!post) notFound();

  return (
    <article>
      <h1>{post.title}</h1>
      <p>{post.body}</p>
    </article>
  );
}

6. How it works / flow:
   - **Build time**: Next.js calls `generateStaticParams()` -> receives `[{ slug: "nextjs-16-intro" }, { slug: "react-19-hooks" }]` -> renders both routes into static HTML/RSC files (`●` SSG).
   - **Request time**: `/blog/nextjs-16-intro` serves straight from CDN. Visiting `/blog/unknown`: with `dynamicParams = true`, renders on server (`notFound()` -> 404 here, or caches if found in DB); with `dynamicParams = false`, immediately returns 404 without running `BlogPostPage`!

7. Edge cases and gotchas:
   - **Nested dynamic routes (`app/shop/[category]/[product]/page.js`)**: Parent `generateStaticParams` runs **top-down**, passing `{ category }` as an argument into child `generateStaticParams({ params: { category } })` so you don't need an awkward nested loop!
   - **Using `await cookies()` / `await headers()` inside a `generateStaticParams` page**: Accessing dynamic request APIs forces the route to render per-request even if `generateStaticParams` is exported!
   - **Millions of pages at build time**: Only return your top 500 most-visited slugs in `generateStaticParams()`, keep `dynamicParams = true`, and let long-tail pages render & cache on first visit (keeps `next build` fast!).

8. Performance, SEO and security notes:
   - Pre-rendering dynamic pages cuts TTFB to <50ms on CDN and shields your database from traffic spikes.
   - Deduplicate fetches used by both `generateStaticParams` / `generateMetadata` / `Page` (Next.js memoizes identical `GET` `fetch()` calls during build!).

9. Sample usage:
   - Run `npm run build` and check output: `/blog/nextjs-16-intro` and `/blog/react-19-hooks` are listed as pre-rendered `●` SSG pages!

10. Common follow-up questions:
    - Q: What if you have 100,000 e-commerce product pages—should `generateStaticParams` return all 100,000?
      A: No! That would make `next build` take 45+ minutes. Return the top ~1,000 bestsellers (or `[]` with `dynamicParams: true`) so remaining pages generate & cache lazily on first request!
    - Q: What is the difference between `dynamicParams = false` and `fallback: false`?
      A: They behave the same conceptually—`dynamicParams = false` is the App Router replacement for Pages Router `fallback: false` (returns 404 for any slug not returned by `generateStaticParams`).
    - Q: What format must `generateStaticParams` return for a catch-all route `[...slug]`?
      A: An array of string arrays: `[{ slug: ["docs", "intro"] }, { slug: ["docs", "api"] }]`!

11. Mistakes to avoid:
    - Returning `[{ params: { slug: "..." } }]` (legacy `getStaticPaths` shape!) instead of `[{ slug: "..." }]`.
    - Forgetting `await params` inside `Page` / `generateMetadata` in Next.js 15/16.

12. One-line answer:
    "`generateStaticParams` replaces `getStaticPaths` in the App Router by returning param objects (`[{ slug }]`) to pre-render dynamic routes at build time, while `dynamicParams` controls whether unreturned slugs render on demand or 404."
*/


// ============================================================================
// QUESTION 38: Parallel routes and intercepting routes (modal pattern) (Hard)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests one of Next.js App Router's signature architectural patterns: Instagram/Pinterest-style
   shareable modals where clicking a photo opens a **Modal over the feed** (`/photos/1` via Intercepting Route),
   while **refreshing or sharing `/photos/1`** renders the **full standalone Photo page**!

3. What problem it solves:
   Gives users instant overlay modals with real shareable URLs (`/photos/42`) AND full
   SEO-friendly standalone pages on direct URL visits or browser refreshes—without losing
   feed scroll position!

4. Explanation in simple English:
   - **Parallel Routes (`@slotName`)**:
     Named folder starting with `@` (e.g., `@modal/`) that does NOT affect the URL, and is passed
     as a prop (`{ children, modal }`) into the parent `layout.js`—allowing two routes to render simultaneously!
     *Important*: Always add a **`default.js`** (returning `null` for `@modal/default.js`) so hard refreshes don't 404 when the slot has no matching route!
     *(Next.js 16 Note: In Next.js 16, ALL parallel route slots require an explicit `default.js`—missing `default.js` fails the build!)*
   - **Intercepting Routes (`(.)`, `(..)`, `(..)(..)`, `(...)`)**:
     Intercepts a **soft client `<Link>` navigation** inside the current layout and renders the modal
     version instead of leaving the feed—while a hard refresh bypasses interception and renders the normal `page.js`!
     - `(.)` = same segment level | `(..)` = one level up | `(...)` = from root `app/`.

5. Code: Complete Shareable Photo Modal Pattern (`@modal` + `(.)photos/[id]` + `default.js`)

Folder structure:
  app/
  ├── layout.js                            # Renders {children} AND {modal}!
  ├── default.js
  ├── @modal/
  │   ├── default.js                       # MUST exist (returns null when modal closed!)
  │   └── (.)photos/[id]/page.js           # Intercepts soft navigation to /photos/[id] -> Modal!
  └── photos/
      ├── page.js                          # Feed (/photos) linking to /photos/1
      └── [id]/page.js                     # Direct visit / hard refresh -> Full Photo Page!

// app/layout.js
export default function RootLayout({ children, modal }) {
  return (
    <html lang="en">
      <body>
        {children}
        {/* Parallel route slot renders the modal overlay alongside children! */}
        {modal}
      </body>
    </html>
  );
}

// app/@modal/default.js (Required in Next.js 16 for every @slot!)
export default function ModalDefault() {
  return null; // Render nothing when no modal route is active
}

// app/photos/page.js (Feed linking to /photos/1)
import Link from "next/link";
export default function PhotosFeed() {
  return (
    <main>
      <h1>Photo Feed</h1>
      <Link href="/photos/1">Open Photo #1 (Opens Modal on Click!)</Link>
    </main>
  );
}

// app/photos/[id]/page.js (Full page when visited directly or refreshed!)
export default async function FullPhotoPage({ params }) {
  const { id } = await params;
  return (
    <main>
      <h1>Standalone Full Photo Page #{id}</h1>
    </main>
  );
}

// app/@modal/(.)photos/[id]/page.js (Intercepts soft navigation to /photos/[id]!)
import PhotoModalCloseBtn from "./CloseBtn"; // Small "use client" button calling router.back()
export default async function InterceptedPhotoModal({ params }) {
  const { id } = await params;
  return (
    <div role="dialog" aria-modal="true" style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "grid", placeItems: "center" }}>
      <div style={{ background: "#fff", padding: 24, borderRadius: 8 }}>
        <h2>Modal Preview: Photo #{id}</h2>
        <PhotoModalCloseBtn />
      </div>
    </div>
  );
}

// app/@modal/(.)photos/[id]/CloseBtn.js
"use client";
import { useRouter } from "next/navigation";
export default function PhotoModalCloseBtn() {
  const router = useRouter();
  return <button type="button" onClick={() => router.back()}>Close Modal</button>;
}

6. How it works / flow:
   - **Soft navigation (`<Link href="/photos/1">` from `/photos`)**:
     Next.js intercepts the `/photos/1` route inside `@modal/(.)photos/[id]/page.js`, renders the modal in `{modal}`, and keeps `PhotosFeed` mounted underneath in `{children}` with URL updated to `/photos/1`!
   - **Clicking Close (`router.back()`)**: Pops URL back to `/photos` and `@modal/default.js` returns `null` (modal closes!).
   - **Hard refresh / shared link (`/photos/1`)**: Interception does NOT run on initial full page load—Next.js renders `app/photos/[id]/page.js` (full standalone page) and `@modal/default.js` (`null`)!

7. Edge cases and gotchas:
   - **Relative segment depth of `(.)` vs `(..)`**: Intercepting syntax counts **URL route segments**, NOT filesystem `@slot` folders! `@modal` does NOT count as a URL segment—so from `app/@modal/` to `app/photos/[id]`, use **`(.)photos/[id]`** (same URL level as `app/`), NOT `(..)photos`!
   - **Missing `default.js` in Next.js 16**: Next.js 16 strictly enforces `default.js` inside every `@slot` directory (failing builds if omitted so hard reloads never mysteriously 404!).
   - **Closing modal with `<Link href="/photos">` vs `router.back()`**: `router.back()` cleanly returns to wherever the user opened the modal from; if the user clicks a link *inside* the modal to `/checkout`, make sure `@modal` clears or has a catch-all returning `null`!

8. Performance, SEO and security notes:
   - Users get instant modal UX with zero context switch, while Googlebot / direct links get a complete, indexable standalone HTML page at `/photos/1`!

9. Sample usage:
   - Visit `/photos`, click `Open Photo #1` -> URL becomes `/photos/1` and modal opens over feed; press **F5 / Refresh** -> full standalone `Standalone Full Photo Page #1` renders!

10. Common follow-up questions:
    - Q: Why didn't `@modal/(..)photos/[id]` intercept `/photos/1` when `@modal` is a sibling of `photos`?
      A: Because `@slot` folders are parallel route slots, NOT URL segments! Relative prefixes `(.)` / `(..)` match **route/URL segments**, so from `app/@modal/` to `app/photos/` it's `(.)`!
    - Q: What happens on hard reload of `/dashboard/analytics` if `@sidebar` only has a `page.js` for `/dashboard` and NO `default.js`?
      A: In Next 14/15 it caused a 404; in Next.js 16, `default.js` is mandatory on every parallel slot so Next knows what fallback to render!
    - Q: What other use cases fit Parallel Routes besides modals?
      A: Independent split dashboards (`@analytics`, `@team`) with separate `loading.js` and `error.js` boundaries per slot, or conditional Auth rendering (`session ? @admin : @user` inside `layout.js`)!

11. Mistakes to avoid:
    - Counting `@modal` as a directory level and using `(..)photos` instead of `(.)photos`.
    - Forgetting `app/@modal/default.js` returning `null`.

12. One-line answer:
    "Parallel Routes (`@modal`) render an independent layout slot alongside `children` (requiring `default.js`), while Intercepting Routes (`(.)photos/[id]`) catch soft `<Link>` clicks to show a modal over the feed while direct visits/refreshes render the full `photos/[id]/page.js`."
*/
