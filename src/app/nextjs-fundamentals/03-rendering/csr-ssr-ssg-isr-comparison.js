// ============================================================
// 1. CONCEPT NAME: CSR vs SSR vs SSG vs ISR (Rendering Strategies)
// ============================================================

/*
2. WHAT IS IT?
Four ways web pages are rendered to HTML:
1. **CSR (Client-Side Rendering)**: Server sends an empty HTML shell + JS bundle;
   the browser fetches data and builds HTML (`"use client"` + `useEffect`).
2. **SSR (Server-Side Rendering)**: Server runs on EVERY request and sends fresh
   HTML straight to the browser (great for user-specific live pages).
3. **SSG (Static Site Generation)**: HTML is pre-built ONCE at build time (`npm run build`)
   and served super fast from a CDN (great for docs, landing pages).
4. **ISR (Incremental Static Regeneration)**: Static HTML served fast from cache,
   then automatically refreshed in the background after a set time (`cacheLife` / `revalidate`)
   or on-demand (`revalidateTag` / `revalidatePath`).

3. WHY DO WE NEED IT?
Not every page needs fresh per-user data on every millisecond, and not every page
can be built once at deploy time. Next.js lets you pick per route or per component!

4. WHAT PROBLEM DOES IT SOLVE?
Balances speed/cost (SSG/ISR), SEO (SSR/SSG/ISR), and rich interactivity (CSR).

5. SIMPLE REAL-LIFE ANALOGY
- SSG: Printed book (made once, handed out instantly).
- ISR: Daily newspaper (printed & cached, updated every hour or on breaking news).
- SSR: Freshly cooked meal made to order on every customer request.
- CSR: DIY meal kit—customer cooks the HTML in their own browser kitchen!

6. SYNTAX
// Next.js 16 App Router:
// Static / Cached:  async function Page() { "use cache"; cacheLife("hours"); ... }
// Dynamic (SSR):    reading `await cookies()`, `await headers()`, or uncached `fetch`
// Client (CSR):     "use client"; + `useEffect(() => fetch(...), [])`
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1: Static / ISR-Style Cached Page Using Next.js 16 `use cache` + `cacheLife`
/*
import { cacheLife } from "next/cache";

export default async function BlogIndexPage() {
  "use cache";
  cacheLife("hours"); // Revalidates cached HTML automatically every hour (ISR behavior!)
  const posts = [{ id: 1, title: "Understanding Rendering" }];
  return <ul>{posts.map((p) => <li key={p.id}>{p.title}</li>)}</ul>;
}
*/

// Example 2: Quick Decision Comparison Object
export const renderingComparison = [
  { strategy: "CSR", renderedWhere: "Browser", seo: "Weaker", bestFor: "Private interactive widgets / charts" },
  { strategy: "SSR", renderedWhere: "Server (per request)", seo: "Great", bestFor: "Personalized dashboards, live cart" },
  { strategy: "SSG", renderedWhere: "Build time", seo: "Best", bestFor: "About page, docs, marketing landing page" },
  { strategy: "ISR", renderedWhere: "Build + background refresh", seo: "Best", bestFor: "E-commerce product catalogs, blogs" },
];

/*
8. STEP-BY-STEP CODE EXPLANATION
- SSG builds HTML during `next build`.
- ISR serves cached static HTML and refreshes on `cacheLife` expiry (or `revalidate: 60` in classic mode).
- SSR renders fresh HTML per incoming request.
- CSR fetches and renders inside the browser after JS loads.

9. EXPECTED OUTPUT
Blog page renders instantaneously from cache and refreshes hourly without full rebuilds!

10. REAL-WORLD USAGE
Next.js apps mix all 4: SSG for `/about`, ISR for `/products/[id]`, SSR for `/orders`,
and CSR widgets inside interactive Client Components.

11. COMMON MISTAKES
- Mistake: Trying to force CSR (`"use client"` + `useEffect`) for public blog/product
  pages—hurts SEO and shows loading spinners unnecessarily!

12. INTERVIEW POINTS
1. Compare CSR, SSR, SSG, and ISR with one real use case for each.
2. Why is ISR better than pure SSG for an e-commerce store with 50,000 products?
   Rebuilding 50,000 pages on every price change takes too long—ISR updates pages lazily!

13. QUICK REVISION
- SSG = built once; ISR = static + timed/on-demand refresh.
- SSR = rendered per request; CSR = rendered in browser.
- Mix strategies per route/component in App Router.

14. PRACTICE EXERCISES
1. Pick the best strategy for: (a) Pricing page, (b) User Inbox, (c) Blog post, (d) Drawing canvas.
2. Explain how ISR avoids a full site rebuild when one blog post updates.
*/
