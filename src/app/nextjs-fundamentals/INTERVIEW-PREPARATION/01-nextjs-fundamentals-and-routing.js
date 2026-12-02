// ============================================================
// NEXT.JS INTERVIEW PREP: 01 - Fundamentals & App Router Routing
// ============================================================

/*
Q1. What is Next.js and how is it different from React?
- Difficulty: Easy
- What interviewer expects: React = UI library; Next.js = full-stack React framework (routing, SSR/SSG, Server Components, APIs, optimization).
- Short Interview Answer: "React is a UI library for building components, whereas Next.js is a full-stack React framework built on top of React that adds file-system App Router, Server Components, SSR/SSG/ISR, API Route Handlers, Server Actions, and automatic image/font/bundle optimization."
*/

/*
Q2. Compare App Router (`app/`) vs Pages Router (`pages/`).
- Difficulty: Easy / Medium
- What interviewer expects: Server Components by default, nested layouts, async components, `next/navigation`, Server Actions vs `getServerSideProps`/`next/router`.
- Short Interview Answer: "The App Router (`app/`) uses React Server Components by default, supports nested `layout.js`, `loading.js`, `error.js`, streaming `<Suspense>`, and Server Actions, and imports navigation hooks from `next/navigation`. The legacy Pages Router (`pages/`) renders Client-hydrated pages using `getServerSideProps`/`getStaticProps` and `next/router`."
*/

/*
Q3. How do Route Groups `(group)`, Private Folders `_folder`, Dynamic `[slug]`, and Catch-All `[...slug]` vs `[[...slug]]` work?
- Difficulty: Medium
- Short Interview Answer: "`(group)` organizes routes and shares layouts without adding the folder name to the URL. `_folder` excludes helpers from routing completely. `[slug]` matches one dynamic segment (accessed via `await params` in Next 15/16). `[...slug]` matches 1+ segments as an array, whereas `[[...slug]]` also matches the base path with 0 segments."
*/

/*
Q4. What changed with `Middleware` in Next.js 16?
- Difficulty: Easy / Medium
- Short Interview Answer: "Starting in Next.js 16, `middleware.js` was renamed to `proxy.js` (exporting `proxy(request)`) to clarify its role at the network boundary for redirects, rewrites, and headers—while keeping `config.matcher`."
*/
