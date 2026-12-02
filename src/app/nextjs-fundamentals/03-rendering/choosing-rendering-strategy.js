// ============================================================
// 1. CONCEPT NAME: Choosing Rendering Strategies in Practical Applications
// ============================================================

/*
2. WHAT IS IT?
A practical mental checklist for deciding **how** each page or component in a
real Next.js app should render.

3. WHY DO WE NEED IT?
Interviewers love asking: "If you're building an e-commerce app / blog / admin
dashboard in Next.js, how would you render each page and why?"

4. WHAT PROBLEM DOES IT SOLVE?
Prevents blindly making every page dynamic SSR or blindly making everything `"use client"`.

5. SIMPLE REAL-LIFE ANALOGY
Choosing the right vehicle for each trip: walking (Static), bus (ISR), taxi (SSR),
or driving yourself (CSR).

6. SYNTAX
// Decision Rules:
// - Never changes & public?        -> Static / `"use cache"` + `cacheLife("days")`
// - Changes periodically & public? -> ISR (`"use cache"` + `cacheLife("hours")` / `revalidateTag`)
// - Private or per-request data?   -> Dynamic SSR Server Component (`cookies()` + `<Suspense>`)
// - Interactive browser widget?    -> Client Component (`"use client"`)
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1 & 2: Real E-Commerce App Rendering Blueprint
export const ecommerceRenderingPlan = [
  {
    route: "/ (Home) & /about",
    strategy: "Static / Cached Server Component",
    reason: "Same marketing content for all visitors; best SEO and fastest CDN load.",
  },
  {
    route: "/products/[slug]",
    strategy: "Static/ISR (`use cache` + `cacheTag`) + `<Suspense>` for live stock",
    reason: "Product details are SEO-critical and shared; only stock/reviews stream dynamically.",
  },
  {
    route: "/cart & /orders",
    strategy: "Dynamic Server Component (`cookies()`) + Client interactions",
    reason: "Private per-user data must never be shared/cached across users!",
  },
  {
    route: "/dashboard/chart-widget",
    strategy: "Client Component (`\"use client\"`) + interactive filters/hover",
    reason: "Needs browser clicks, tooltips, `useState`, and local UI interactivity.",
  },
];

/*
8. STEP-BY-STEP CODE EXPLANATION
- Public SEO pages stay static/cached for instant loading.
- Hybrid pages combine a cached shell (`ProductDetails`) with a `<Suspense>` dynamic
  slot (`LivePriceOrStock`) and tiny `"use client"` islands (`AddToCartButton`).

9. EXPECTED OUTPUT
Optimal speed, strong SEO, zero stale private user data, and minimal JS sent to browser.

10. REAL-WORLD USAGE
This exact hybrid pattern (Partial Prerendering / Cache Components + Client Islands)
is the standard Next.js 16 production architecture!

11. COMMON MISTAKES
- Mistake: Caching user-specific `/profile` or `/cart` responses globally (`"use cache"`
  around `cookies()` is disallowed/unsafe—keep private per-user pages dynamic!).

12. INTERVIEW POINTS
1. "How would you render an e-commerce product page in Next.js?"
   Cache/ISR the product title, images, and description for SEO & speed; stream live
   cart/stock via `<Suspense>`; make "Add to Cart" a small `"use client"` island!

13. QUICK REVISION
- Public & rarely changing -> Static.
- Public & updated occasionally -> ISR (`use cache` + `cacheLife` / `revalidateTag`).
- User-specific / private -> Dynamic SSR (`cookies()`).
- Interactive UI -> small `"use client"` leaf components.

14. PRACTICE EXERCISES
1. Design the rendering strategy for a SaaS app: `/pricing`, `/blog/[slug]`, and `/app/settings`.
2. Explain why "Add to Cart" button should be its own small `"use client"` component
   instead of marking the entire product page `"use client"`.
*/
