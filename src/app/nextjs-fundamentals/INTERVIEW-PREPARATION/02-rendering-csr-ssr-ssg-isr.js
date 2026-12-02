// ============================================================
// NEXT.JS INTERVIEW PREP: 02 - Rendering (CSR, SSR, SSG, ISR, Streaming)
// ============================================================

/*
Q1. Compare CSR, SSR, SSG, and ISR in Next.js.
- Difficulty: Easy / Medium
- What interviewer expects: Where HTML renders, SEO/speed tradeoffs, and 1 real use case each.
- Short Interview Answer: "SSG builds HTML once at build time (fastest CDN, great for static docs/landing pages). ISR serves cached static pages and refreshes them in the background on a schedule or via `revalidateTag`/`revalidatePath` (great for blogs/e-commerce). SSR renders fresh HTML on every server request (great for private user dashboards). CSR renders in the browser after JS loads (good for interactive client widgets)."
*/

/*
Q2. What triggers Dynamic Rendering automatically in Next.js App Router?
- Difficulty: Medium
- Short Interview Answer: "A route switches from static prerendering to dynamic request-time rendering when it reads runtime APIs like `await cookies()`, `await headers()`, `await searchParams`, or performs uncached `fetch`/DB queries outside a `'use cache'` boundary."
*/

/*
Q3. What is Hydration and what causes Hydration Mismatch Errors?
- Difficulty: Medium
- What interviewer expects: Browser attaching React events to SSR HTML; non-deterministic values (`Date`, `Math.random`, `window`) or invalid HTML (`<p><div>`) causing mismatches.
- Short Interview Answer: "Hydration is React attaching event listeners and state in the browser to server-rendered HTML. A hydration error happens when the client's first render differs from the server HTML—most commonly from using `Date.now()`, `Math.random()`, `window`, or invalid HTML nesting directly during render. Fixing it means deferring browser-only reads into `useEffect`."
*/

/*
Q4. How do Streaming and `<Suspense>` improve Next.js page performance?
- Difficulty: Medium
- Short Interview Answer: "Streaming sends the fast static shell immediately and streams slower dynamic Server Components wrapped in `<Suspense fallback={...}>` as soon as their data resolves—preventing one slow query from blocking the whole page."
*/
