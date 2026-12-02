// ============================================================
// 1. CONCEPT NAME: Project Creation & Folder Structure (`app/` Directory)
// ============================================================

/*
2. WHAT IS IT?
You create a new Next.js project using `npx create-next-app@latest my-app`.
Key folders & files in a Next.js App Router project:
- `src/app/` (or `app/`): Contains all routes (`page.js`), layouts (`layout.js`),
  global CSS (`globals.css`), and API `route.js` files.
- `public/`: Static assets served directly at `/` (e.g. `public/logo.png` -> `/logo.png`).
- `next.config.ts` / `next.config.mjs`: Framework configuration (images, redirects, `cacheComponents`).
- `package.json`: Scripts (`dev`, `build`, `start`, `lint`) and dependencies.

3. WHY DO WE NEED IT?
Knowing where files go prevents 404s and lets you organize components cleanly
without accidentally exposing helper files as web pages!

4. WHAT PROBLEM DOES IT SOLVE?
Standardizes full-stack project layout across every Next.js team.

5. SIMPLE REAL-LIFE ANALOGY
An office building directory: `app/` is the public floor map where ONLY rooms
with a `page.js` sign are open to visitors; `public/` is the lobby brochure rack.

6. SYNTAX
// npx create-next-app@latest my-next-app
// Key rule: A folder inside `app/` only becomes a live URL route if it has `page.js` or `route.js`!
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1: Standard Next.js App Router Tree Reference
export const appStructureGuide = {
  "src/app/layout.js": "Required Root Layout (must render <html> and <body>)",
  "src/app/page.js": "Home route -> '/'",
  "src/app/about/page.js": "About route -> '/about'",
  "src/app/api/health/route.js": "API endpoint -> '/api/health'",
  "src/components/Navbar.js": "Reusable UI components (safe outside app/ or in _components/)",
  "public/images/hero.png": "Served at '/images/hero.png'",
};

// Example 2: Root Layout Requirement (`app/layout.js`)
export function SampleRootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>My App</header>
        {children}
      </body>
    </html>
  );
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- Only folders containing `page.js` (UI route) or `route.js` (API route) are publicly
  accessible URLs—putting `Button.js` inside `app/dashboard/` does NOT expose `/dashboard/Button`!
- Root `app/layout.js` is mandatory and must include `<html>` and `<body>`.

9. EXPECTED OUTPUT
Maps `/` to `app/page.js` wrapped inside `SampleRootLayout`.

10. REAL-WORLD USAGE
Check this very repo (`src/app/layout.tsx`, `src/app/page.tsx`, `public/`, `next.config.ts`)!

11. COMMON MISTAKES
- Mistake 1: Referencing `public/logo.png` as `<img src="/public/logo.png" />` ->
  WRONG! Omit `/public`: use `src="/logo.png"`.
- Mistake 2: Omitting `<html>` or `<body>` in root `app/layout.js` (Next.js throws an error).

12. INTERVIEW POINTS
1. Does creating `app/utils/format.js` expose a `/utils/format` route? No—only
   `page.js` or `route.js` creates a publicly accessible route!
2. How do you serve static files in `public/favicon.ico`? At `/favicon.ico`.

13. QUICK REVISION
- `npx create-next-app@latest` scaffolds a Next.js App Router project.
- `app/` folders need `page.js` (UI) or `route.js` (API) to become reachable URLs.
- Root `layout.js` requires `<html>` and `<body>`; `public/` maps to `/`.

14. PRACTICE EXERCISES
1. Inspect `src/app/layout.tsx` and `next.config.ts` in this repository.
2. Map URLs for `app/pricing/page.js` and `public/icons/cart.svg`.
*/
