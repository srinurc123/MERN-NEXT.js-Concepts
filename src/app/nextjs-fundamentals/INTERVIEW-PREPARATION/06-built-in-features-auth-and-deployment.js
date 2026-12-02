// ============================================================
// NEXT.JS INTERVIEW PREP: 06 - Built-in Features, Auth & Deployment
// ============================================================

/*
Q1. How do `next/image` and `next/font` improve performance?
- Difficulty: Easy
- Short Interview Answer: "`next/image` automatically serves responsive WebP/AVIF images, lazy-loads offscreen images, and reserves aspect-ratio dimensions to eliminate layout shift (CLS). `next/font` self-hosts Google/local fonts at build time so the browser makes zero external font requests and has zero layout shift."
*/

/*
Q2. Static `metadata` vs `generateMetadata`, and why can't Client Components export them?
- Difficulty: Easy / Medium
- Short Interview Answer: "Static `export const metadata` sets fixed `<head>` SEO tags for static pages, while `export async function generateMetadata({ params })` fetches dynamic data for routes like `/products/[id]`. Both work ONLY in Server Components so `<head>` metadata is ready in initial server HTML for search crawlers."
*/

/*
Q3. How do `HttpOnly` cookies and `cookies()` protect authentication in Next.js?
- Difficulty: Medium
- Short Interview Answer: "In Next.js 15/16, `const store = await cookies()` reads cookies on the server. Setting `httpOnly: true`, `sameSite: 'lax'`, and `secure` (in prod) inside Server Actions or Route Handlers prevents browser JS XSS scripts from reading session tokens while making them available automatically to Server Components."
*/

/*
Q4. How do Public vs Private environment variables work in Next.js?
- Difficulty: Easy
- Short Interview Answer: "Variables without `NEXT_PUBLIC_` exist ONLY on the server (`Server Components`, `Route Handlers`, `Server Actions`). Variables prefixed with `NEXT_PUBLIC_` are inlined into browser JS at build time (must be accessed with full dot notation `process.env.NEXT_PUBLIC_...`). Never put secrets in `NEXT_PUBLIC_`!"
*/

/*
Q5. What is the difference between `npm run dev`, `npm run build`, and `npm run start`?
- Difficulty: Easy
- Short Interview Answer: "`npm run dev` starts the local Fast-Refresh development server. `npm run build` compiles, type-checks, bundles, and prerenders production output into `.next/`. `npm run start` serves that production `.next/` build—and should always be tested locally before deployment."
*/
