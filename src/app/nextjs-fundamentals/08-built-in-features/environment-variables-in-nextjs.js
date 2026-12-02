// ============================================================
// 1. CONCEPT NAME: Environment Variables in Next.js (Public vs Private)
// ============================================================

/*
2. WHAT IS IT?
Next.js has built-in `.env` support (`.env`, `.env.local`, `.env.production`):
1. **Private (Server-only)**: Any variable WITHOUT `NEXT_PUBLIC_` (e.g., `DATABASE_URL`,
   `API_SECRET`). Available ONLY in Server Components, Route Handlers, Server Actions,
   and `proxy.js`. Evaluates to `undefined` in browser Client Components!
2. **Public (Browser-exposed)**: Prefixed with `NEXT_PUBLIC_` (e.g., `NEXT_PUBLIC_APP_URL`).
   Inlined into the browser JS bundle at **build time**!

3. WHY DO WE NEED IT?
Keeps database URLs and private API keys strictly on the server while sharing
public URLs/analytics IDs with client code safely.

4. WHAT PROBLEM DOES IT SOLVE?
Prevents accidentally leaking backend secrets into browser JavaScript bundles!

5. SIMPLE REAL-LIFE ANALOGY
- Unprefixed (`DB_URI`): Safe inside the manager's back office (Server only).
- `NEXT_PUBLIC_*`: Printed on the front window sign (visible to every customer in browser!).

6. SYNTAX
// In .env.local (gitignored!):
// MONGODB_URI=mongodb://...           -> Server ONLY!
// NEXT_PUBLIC_SITE_NAME=Fundamentals  -> Available in Client & Server!
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1: Safe Server-Only vs Public Env Reading
export function getPublicAppInfo() {
  return {
    appName: process.env.NEXT_PUBLIC_APP_NAME || "FundamentalsApp",
  };
}

export function getServerConfigSafely() {
  // Runs in Server Component / Route Handler ONLY
  const hasSecret = Boolean(process.env.SESSION_SECRET);
  return {
    hasSecret,
    nodeEnv: process.env.NODE_ENV,
  };
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- `NEXT_PUBLIC_APP_NAME` is replaced with its literal string value when Next.js
  builds the client bundle.
- `process.env.SESSION_SECRET` is NEVER sent to the browser unless you explicitly
  pass it as a prop to a Client Component (don't do that!).

9. EXPECTED OUTPUT
Client sees `NEXT_PUBLIC_APP_NAME`; private secrets remain `undefined` in browser.

10. REAL-WORLD USAGE
`.env.local` for local secrets (gitignored), `.env.example` committed with blank
keys, platform env settings (Vercel/Render) in production.

11. COMMON MISTAKES
- Mistake 1: Naming a secret `NEXT_PUBLIC_JWT_SECRET` -> exposes it to everyone
  who opens browser DevTools!
- Mistake 2: Destructuring `const { NEXT_PUBLIC_API } = process.env` in Client
  Components! Next.js inlines `process.env.NEXT_PUBLIC_API` ONLY when accessed
  using full dot notation!
- Mistake 3: Expecting changes to `NEXT_PUBLIC_*` in `.env` to reflect in an
  already-built Docker image without rebuilding (`next build` bakes them in!).

12. INTERVIEW POINTS
1. Public vs Private env vars in Next.js: `NEXT_PUBLIC_*` is inlined into client
   bundles at build time; unprefixed vars exist only on the server.
2. Why does `const { NEXT_PUBLIC_URL } = process.env` fail in Client Components?
   Because Next.js compiler replaces literal `process.env.NEXT_PUBLIC_URL` expressions!

13. QUICK REVISION
- No `NEXT_PUBLIC_` = server-only (safe for DB URIs & secrets).
- `NEXT_PUBLIC_` = public browser bundle (baked in at build time; use dot notation).
- Put local secrets in `.env.local` (never commit `.env*` with real credentials).

14. PRACTICE EXERCISES
1. List which should have `NEXT_PUBLIC_`: `STRIPE_SECRET_KEY`, `APP_SUPPORT_EMAIL`, `MONGODB_URI`.
2. Explain why passing `process.env.API_SECRET` as a prop to `<ClientWidget />` still leaks it.
*/
