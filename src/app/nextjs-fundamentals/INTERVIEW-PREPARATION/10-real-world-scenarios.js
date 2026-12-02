// ============================================================
// NEXT.JS INTERVIEW PREP: 10 - Real-World Next.js Scenarios
// ============================================================

/*
Scenario 1: A dashboard page imports `ChartComponent` which uses `window.innerWidth`
and crashes during SSR with `ReferenceError: window is not defined`.
- Difficulty: Easy / Medium
- Short Interview Answer: "Even `'use client'` components pre-render on the server on initial load. I'd move `window.innerWidth` inside `useEffect`, or if the charting library itself reads `window` at import time, load it inside a Client Component using `next/dynamic(() => import('./Chart'), { ssr: false })`."
*/

/*
Scenario 2: An admin updates a product price in a Server Action, redirects to
`/products`, and users STILL see the old cached price!
- Difficulty: Medium
- Short Interview Answer: "The `/products` page or data query is cached. Inside the Server Action right after updating the database, I'd call `updateTag('products')` (for immediate read-your-own-writes in Next 16) or `revalidatePath('/products')` / `revalidateTag('products', 'max')` before calling `redirect('/products')`."
*/

/*
Scenario 3: Clicking a `<Link href="/products?page=2">` works, but refreshing
the page or copying the URL loses your filter if stored in `useState`!
- Difficulty: Easy / Medium
- Short Interview Answer: "Move filter/search/pagination state into URL `searchParams`. Update the URL via `useSearchParams` + `router.replace`, and read `await searchParams` in the Server Component page so refreshes and shared links render the exact filtered state on SSR."
*/

/*
Scenario 4: Adding `await cookies()` inside `app/layout.js` caused EVERY marketing
page in the app to lose static caching and render dynamically!
- Difficulty: Medium / Hard
- Short Interview Answer: "Calling `cookies()` in root `layout.js` forces the whole route tree beneath it into dynamic rendering. Instead, move the user-specific header widget (`<UserMenu />`) into its own child Server Component wrapped in `<Suspense>` so all static pages prerender fast while only `<UserMenu />` streams dynamically."
*/
