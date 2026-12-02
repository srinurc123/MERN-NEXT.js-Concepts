// ============================================================
// NEXT.JS INTERVIEW PREP: 03 - Server vs Client Components
// ============================================================

/*
Q1. What is the difference between Server Components and Client Components?
- Difficulty: Easy / Medium
- What interviewer expects: Default vs `"use client"`, 0 KB bundle & direct DB/secrets vs hooks/events/browser APIs.
- Common Mistake: Saying Client Components don't render on the server at all (they DO pre-render HTML on SSR, then hydrate in browser!).
- Short Interview Answer: "Server Components are the App Router default: they run only on the server, can be `async`, access DBs and private env vars safely, and send zero component JS to the browser. Client Components require `'use client'` at line 1, support `useState`, `useEffect`, event handlers, and browser APIs, and still SSR initial HTML before hydrating."
*/

/*
Q2. Can you pass a Server Component inside a Client Component, and what are the prop rules?
- Difficulty: Medium / Hard
- What interviewer expects: Cannot `import` Server Component into Client file; pass as `children` from a Server Parent; props must be JSON-serializable (except Server Actions).
- Short Interview Answer: "You shouldn't `import` a Server Component directly inside a `'use client'` file because that converts it into client code. Instead, pass the Server Component as `children` (or a JSX prop) from a Server Parent—like `<ClientModal>{<ServerData />}</ClientModal>`. Props passed across the Server-to-Client boundary must be serializable (no regular functions or class instances, except `'use server'` actions)."
*/

/*
Q3. Why should `"use client"` be pushed as deep into leaf components as possible?
- Difficulty: Easy / Medium
- Short Interview Answer: "Because every component imported into a `'use client'` file gets bundled into client JavaScript. Keeping pages/layouts as Server Components and putting `'use client'` only on small interactive buttons, search bars, or modals minimizes bundle size and keeps data fetching on the server."
*/
