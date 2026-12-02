// ============================================================
// 1. CONCEPT NAME: Production Build (`npm run build`, `npm run start`) & Dev vs Prod
// ============================================================

/*
2. WHAT IS IT?
Next.js has two very different modes:
1. **Development (`npm run dev`)**: Fast Refresh, on-demand compilation, helpful
   error overlays, React Strict Mode double-renders, no minification.
2. **Production (`npm run build` -> `npm run start`)**:
   - `npm run build` (`next build`): Type-checks, bundles, minifies JS/CSS,
     prerenders static routes (`○`), and generates `.next/` output.
   - `npm run start` (`next start`): Serves that optimized `.next/` build!

3. WHY DO WE NEED IT?
Things that "work in `next dev`" (like `useSearchParams()` without `<Suspense>`,
unlisted image domains, or unused ESLint errors) often fail during `npm run build`!
Always run `npm run build` locally before pushing!

4. WHAT PROBLEM DOES IT SOLVE?
Catches build-time prerender, type, and bundle errors before deploying to users.

5. SIMPLE REAL-LIFE ANALOGY
- `npm run dev`: Sketching in a workshop with lights on and tools everywhere.
- `npm run build`: Quality-inspecting, packaging, and sealing the product (`.next/`).
- `npm run start`: Selling the finished sealed product in the store!

6. SYNTAX
// package.json scripts:
// "dev": "next dev"
// "build": "next build"
// "start": "next start"
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Common Build Errors Checklist (What Breaks `npm run build`!)
export const commonNextBuildErrors = [
  {
    error: "useSearchParams() should be wrapped in a suspense boundary",
    cause: "A static page renders a Client Component calling useSearchParams() without <Suspense>.",
    fix: "Wrap that Client Component in <Suspense fallback={...}>.",
  },
  {
    error: "You're importing a component that needs `useState`... mark the file with 'use client'",
    cause: "Using React hooks or event handlers in a Server Component.",
    fix: "Add 'use client' at line 1 of the interactive component.",
  },
  {
    error: "Error: Image with src '...' is missing hostname in images.remotePatterns",
    cause: "Using external image URL with <Image /> without configuring next.config.",
    fix: "Add the domain to images.remotePatterns in next.config.ts.",
  },
];

/*
8. STEP-BY-STEP CODE EXPLANATION
- During `npm run build`, Next.js prints a route summary table (`○ Static`, `ƒ Dynamic`).
- `npm run start` cannot run unless `npm run build` succeeded first!

9. EXPECTED OUTPUT
`npm run build` outputs `.next/` production bundles; `npm run start` boots fast
production server on port 3000.

10. REAL-WORLD USAGE
Run `npm run build && npm run start` locally before every production release or PR merge.

11. COMMON MISTAKES
- Mistake 1: Deploying without testing `npm run build` locally first!
- Mistake 2: Running `next dev` in production (slow, high RAM, unminified, exposes dev details!).

12. INTERVIEW POINTS
1. `npm run dev` vs `npm run build` vs `npm run start`:
   `dev` = local hot-reload dev server; `build` = compiles & prerenders production
   `.next/` output; `start` = runs the production Node server from `.next/`.
2. What does `useSearchParams() should be wrapped in a suspense boundary` mean?
   Reading URL query params opts client rendering in during static prerender, so
   Next.js needs `<Suspense>` to show fallback HTML in the static shell.

13. QUICK REVISION
- Always run `npm run build` before deploying.
- Never run `next dev` in production—use `next build` + `next start`.
- Wrap `useSearchParams()` Client Components inside `<Suspense>`.

14. PRACTICE EXERCISES
1. Inspect `"scripts"` in this project's `package.json`.
2. Explain 3 differences between `next dev` and `next start`.
*/
