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

/*
Bug 6 [Medium]: Invalid HTML Nesting Hydration Mismatch (`<p><div>...</div></p>` or `<Link><a/></Link>`)
- Why: The browser auto-repairs invalid nested tags before React hydrates, creating a DOM mismatch!
- Fix: Keep block elements (`<div>`, `<ul>`) outside `<p>`, and remember Next `<Link>` already renders `<a>`!
*/

/*
Bug 7 [Easy]: Importing a `"server-only"` DB helper or `fs` into a `"use client"` file
- Fix: Move DB/secret work into a Server Component or Server Action, and pass only sanitized serializable DTO props down.
*/

/*
Bug 8 [Medium]: `useActionState` throws `formData.get is not a function`!
- Broken: `async function saveNote(formData) { ... }` passed to `useActionState(saveNote, init)`.
- Why: `useActionState` passes `(prevState, formData)` — `formData` is the 2nd argument!
- Fix: `async function saveNote(_prevState, formData) { ... }`.
*/

/*
Bug 9 [Easy]: `next/image` throws `Invalid src prop ... is not configured under images in your next.config.js`
- Fix: Add the external hostname to `images: { remotePatterns: [{ protocol: "https", hostname: "..." }] }` in `next.config.ts`.
*/

/*
Bug 10 [Easy / Medium]: Destructuring `const { NEXT_PUBLIC_API } = process.env` returns `undefined` in browser!
- Why: Next.js inlines `process.env.NEXT_PUBLIC_*` statically at build time ONLY on full dot references!
- Fix: Read `process.env.NEXT_PUBLIC_API` directly without destructuring `process.env`.
*/
