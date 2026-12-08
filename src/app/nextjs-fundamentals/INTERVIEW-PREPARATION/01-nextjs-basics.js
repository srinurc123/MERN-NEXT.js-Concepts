/*
===============================================================================
  FILE: 01-nextjs-basics.js
  TOPICS: Next.js vs Plain React, Full-Stack React Framework, App Router vs Pages Router
  TARGET VERSIONS: Next.js 16.4.6 (App Router) & React 19.3.0
  QUESTIONS:
    1. What is Next.js and why use it over plain React
    2. App Router vs Pages Router
===============================================================================
*/

// ============================================================================
// QUESTION 1: What is Next.js and why use it over plain React (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests whether you understand the boundary between a UI library (React) and a
   full-stack web framework (Next.js)—routing, server rendering, SEO, backend APIs,
   and asset/bundle optimizations.

3. What problem it solves:
   A plain React SPA (e.g., Vite) ships an empty `<div id="root"></div>` + giant JS bundle,
   forcing you to manually wire routing, SSR/SEO, code splitting, image compression, and a
   separate backend API server. Next.js gives you all of this out of the box.

4. Explanation in simple English:
   - **React** is a UI library for building interactive components in JavaScript.
   - **Next.js** is a full-stack React framework built on top of React that provides:
     1) **File-based Routing** (`app/about/page.js` -> `/about`).
     2) **Server Components & SSR/SSG/ISR**: renders real HTML on the server for fast First Contentful Paint (FCP) and SEO.
     3) **Backend inside the same repo**: Route Handlers (`route.js`) and Server Actions (`"use server"`).
     4) **Built-in Optimizations**: automatic route code-splitting, `next/image`, `next/font`, Turbopack bundler, and Metadata API.
   - *When plain React (Vite) is enough*: authenticated internal admin dashboards behind a login where SEO doesn't matter and you already have a separate backend API.

5. Code: Multi-file Next.js App Router example vs Plain React SPA comparison

Folder structure:
  my-next-app/
  └── src/
      └── app/
          ├── layout.js          # Root HTML shell
          ├── page.js            # "/" Home (Server Component)
          └── api/
              └── health/
                  └── route.js   # GET /api/health backend endpoint

// app/layout.js
export const metadata = {
  title: "My Next.js 16 App",
  description: "Full-stack React with built-in SEO",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

// app/page.js (Server Component by default — runs on server, 0 KB component JS sent to browser!)
// WRONG WAY in Next.js App Router: adding `"use client"` at the top of every page and fetching via `useEffect`!
// RIGHT WAY: Keep pages as async Server Components so data loads on the server with fast HTML & SEO!
export default async function HomePage() {
  // Runs ONLY on the server — secrets or DB calls never leak to client bundle
  const serverTime = new Date().toISOString();

  return (
    <main>
      <h1>Hello from Next.js 16</h1>
      <p>Server-rendered at: {serverTime}</p>
    </main>
  );
}

// app/api/health/route.js (Built-in HTTP API endpoint — no Express server needed!)
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ ok: true, framework: "Next.js 16" });
}

6. How it works / flow:
   - **Build time**: Next.js analyzes routes, compiles Server & Client bundles (via Turbopack in Next.js 16),
     and pre-renders static pages where possible.
   - **Server (Request time)**: Dynamic Server Components execute on Node.js/Edge, fetch data securely, and stream HTML + RSC payload.
   - **Browser**: Receives complete HTML immediately (great LCP & SEO), then hydrates ONLY `"use client"` interactive islands!

7. Edge cases and gotchas:
   - **Browser APIs in Server Components**: Accessing `window`, `document`, or `localStorage` inside `app/page.js` crashes on the server (`ReferenceError: window is not defined`)—put interactive browser logic in `"use client"` components.
   - **Static Export (`output: "export"`)**: If deploying purely to static CDN hosting (no Node server), server-only features like dynamic Route Handlers, `proxy.js`, and Server Actions cannot run.

8. Performance, SEO and security notes:
   - **Performance**: Automatic per-route code splitting + Server Components reduce client JavaScript payload dramatically.
   - **SEO**: Crawlers receive full HTML + `<title>`/`<meta>` tags without waiting for client JS execution.
   - **Security**: Database credentials and private API keys stay strictly inside Server Components, Server Actions, and Route Handlers.

9. Sample usage:
   - Run `npx create-next-app@latest my-app` -> `npm run dev` -> visit `http://localhost:3000` (renders `HomePage`) and `http://localhost:3000/api/health` (returns `{ "ok": true, "framework": "Next.js 16" }`).

10. Common follow-up questions:
    - Q: Can you build a Next.js app WITHOUT using its backend Route Handlers?
      A: Yes! Many teams use Next.js as a Frontend-for-Backend (BFF) or SSR layer calling an external Express/NestJS/Go API.
    - Q: Why did Next.js 16 default to Turbopack for `next dev` and `next build`?
      A: Turbopack (Rust-based) delivers much faster incremental HMR and build speeds than Webpack.
    - Q: Does Next.js replace React?
      A: No—Next.js *uses* React under the hood and adds routing, server rendering, bundling, and full-stack primitives.

11. Mistakes to avoid:
    - Putting `"use client"` at the top of `app/layout.js` or every `page.js` (loses Server Component zero-bundle & SEO benefits!).
    - Explaining Next.js as "just SSR"—modern Next.js mixes SSG, SSR, ISR, streaming RSCs, and Client interactivity per component/route.

12. One-line answer:
    "React is a UI rendering library, whereas Next.js is a full-stack React framework adding file-based routing, Server Components, SSR/SSG/ISR, API routes, Server Actions, and built-in image, font, and SEO optimizations."
*/


// ============================================================================
// QUESTION 2: App Router vs Pages Router (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests whether you know modern Next.js (`app/`, introduced v13, standard in v15/16)
   vs legacy `pages/` (`getServerSideProps`, `_app.js`, `next/router`), since many companies
   are actively maintaining or migrating older Pages Router apps.

3. What problem it solves:
   Explains why the App Router introduced Server Components, nested persistent layouts,
   streaming `<Suspense>`, and Server Actions—solving Pages Router's client-bundle bloat
   and full-page data waterfall limitations.

4. Explanation in simple English:
   - **Pages Router (`pages/`)** — Legacy (still supported):
     - Every file in `pages/` (`pages/about.js`) is a **Client-hydrated React component** by default!
     - Data fetching happens ONLY at the page level via `getStaticProps` / `getServerSideProps` (all props shipped as JSON to client!).
     - Global layout lives in `pages/_app.js` (harder to keep nested sidebar state persistent across sub-routes).
     - API routes live in `pages/api/*.js` (`(req, res)` Node style).
     - Navigation hooks come from **`next/router`**.
   - **App Router (`app/`)** — Modern Default (Next.js 13–16+):
     - Every component is a **React Server Component (RSC)** by default (`"use client"` opts into client interactivity).
     - Components fetch data directly with `async/await` (no `getServerSideProps`!).
     - Native nested **`layout.js`**, **`loading.js`**, **`error.js`**, and **Server Actions** (`"use server"`).
     - APIs use Web Standard `Request`/`Response` in `route.js`.
     - Navigation hooks (`useRouter`, `usePathname`, `useSearchParams`) come from **`next/navigation`**.

5. Code: Side-by-side Pages Router vs App Router for `/blog/[slug]`

Folder structure comparison:
  pages-style/                      app-style/ (Next.js 16)
  ├── pages/                        └── app/
  │   ├── _app.js                       ├── layout.js
  │   └── blog/                         └── blog/
  │       └── [slug].js                     └── [slug]/
  │                                           └── page.js

// --- LEGACY PAGES ROUTER: pages/blog/[slug].js ---
// import { useRouter } from "next/router"; // NOTE: next/router!
//
// export async function getServerSideProps(context) {
//   const { slug } = context.params;
//   const post = await fetch(`https://api.example.com/posts/${slug}`).then((r) => r.json());
//   return { props: { post } };
// }
//
// export default function LegacyBlogPage({ post }) {
//   const router = useRouter();
//   return (
//     <article>
//       <h1>{post.title}</h1>
//       <button onClick={() => router.push("/blog")}>Back</button>
//     </article>
//   );
// }

// --- MODERN APP ROUTER (Next.js 16): app/blog/[slug]/page.js ---
// WRONG WAY in Next.js 15/16: reading `params.slug` synchronously (`const { slug } = params`)!
// RIGHT WAY in Next.js 15/16: `params` is a Promise — always `await params`!
export default async function ModernBlogPage({ params }) {
  const { slug } = await params; // Async params in Next.js 15 & 16!
  const res = await fetch(`https://jsonplaceholder.typicode.com/posts/1`);
  const post = await res.json();

  return (
    <article>
      <h1>{slug}: {post.title}</h1>
      <p>{post.body}</p>
    </article>
  );
}

6. How it works / flow:
   - **Pages Router**: Request -> runs `getServerSideProps` -> renders page component to HTML + serializes ALL `props` into `<script id="__NEXT_DATA__">` -> downloads entire page JS bundle -> hydrates entire page in browser!
   - **App Router**: Request -> runs Server Components on server (component JS stays on server, NEVER sent to browser!) -> streams RSC payload + HTML -> browser hydrates ONLY `"use client"` leaf components!

7. Edge cases and gotchas:
   - **Wrong router import**: Importing `useRouter` from `"next/router"` inside `app/` throws `NextRouter was not mounted`! Always import from `"next/navigation"` in App Router.
   - **Incremental Migration**: You CAN run `pages/` and `app/` **side-by-side** in the same project, as long as both do NOT define the exact same URL path (e.g., `pages/about.js` + `app/about/page.js` causes a build conflict!).
   - **Async Request APIs (Next.js 15/16)**: `params`, `searchParams`, `cookies()`, and `headers()` are asynchronous and must be `await`ed (they were synchronous in Next.js 13/14).

8. Performance, SEO and security notes:
   - App Router reduces client JS bundle size because Server Components + their helper dependencies (like `marked` or `date-fns`) stay purely on the server.
   - App Router uses the newer `metadata` / `generateMetadata` API instead of `<Head>` from `next/head`.

9. Sample usage:
   - Place `app/blog/[slug]/page.js` in a `create-next-app` project and visit `/blog/hello-world` to see server-rendered dynamic route content.

10. Common follow-up questions:
    - Q: Why did Next.js replace `getServerSideProps` with async Server Components?
      A: `getServerSideProps` forced all data fetching to live at the top page level (causing prop drilling) and shipped all page UI JS to the client; Server Components let nested components fetch their own data directly on the server with zero client JS!
    - Q: Can a single Next.js project have BOTH `app/` and `pages/` folders?
      A: Yes—Next.js supports gradual migration route-by-route, provided no two routes resolve to the same URL.
    - Q: What replaced `pages/_app.js` and `pages/_document.js` in the App Router?
      A: A single `app/layout.js` (Root Layout) defining `<html>` and `<body>` replaces both `_app.js` and `_document.js`!

11. Mistakes to avoid:
    - Using `next/router` or `next/head` inside the `app/` directory.
    - Forgetting `await params` / `await searchParams` in Next.js 15 & 16 App Router.

12. One-line answer:
    "The legacy Pages Router (`pages/`) hydrates every page on the client using `getServerSideProps`/`getStaticProps` and `next/router`, whereas the modern App Router (`app/`) uses Server Components by default, nested `layout.js`/`loading.js`/`error.js`, async data fetching, Server Actions, and `next/navigation`."
*/
