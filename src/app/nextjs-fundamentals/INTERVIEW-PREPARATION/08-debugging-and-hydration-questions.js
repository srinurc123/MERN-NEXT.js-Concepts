// ============================================================
// NEXT.JS INTERVIEW PREP: 08 - Debugging & Hydration Questions
// ============================================================

/*
Bug 1 [Medium]: `redirect()` inside `try/catch` never redirects!
- Broken:
    try { await saveItem(); redirect("/items"); } catch (err) { return { error: "Failed" }; }
- Why: Next.js implements `redirect()` and `notFound()` by throwing special internal errors!
- Fix: Put `redirect("/items")` AFTER the `try/catch` block!
*/

/*
Bug 2 [Easy / Medium]: Hydration mismatch from `new Date().toLocaleTimeString()` or `window.innerWidth`
- Broken:
    "use client";
    export function Clock() { return <p>{new Date().toLocaleTimeString()}</p>; }
- Why: Server render time !== browser hydration time!
- Fix: Store in `useState("")` and populate inside `useEffect(() => setTime(...), [])`.
*/

/*
Bug 3 [Medium]: `npm run build` fails with `useSearchParams() should be wrapped in a suspense boundary`
- Why: Calling `useSearchParams()` in a Client Component on a static page needs a `<Suspense>` boundary so Next.js knows what fallback to prerender.
- Fix: Wrap `<FilterBar />` in `<Suspense fallback={<p>Loading filters...</p>}>` inside the parent page.
*/

/*
Bug 4 [Easy]: `params.id` is `undefined` or logs async-params error in Next.js 15/16
- Broken: `export default function Page({ params }) { return <p>{params.id}</p>; }`
- Fix: `export default async function Page({ params }) { const { id } = await params; return <p>{id}</p>; }`
*/

/*
Bug 5 [Medium]: `app/error.js` doesn't catch error thrown inside `app/layout.js`
- Why: `layout.js` wraps `error.js` in the same segment!
- Fix: Place `error.js` in a parent folder, or create `app/global-error.js` (with `<html><body>`) for root layout errors.
*/
