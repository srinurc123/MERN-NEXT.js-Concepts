// ============================================================
// 1. CONCEPT NAME: Deployment Basics, Logs & Common Production Issues
// ============================================================

/*
2. WHAT IS IT?
How Next.js apps are deployed to platforms like **Vercel** (zero-config) or
**Node.js / Docker / VPS** (`npm ci && npm run build && npm run start`), and how
to diagnose runtime errors using server logs vs browser DevTools.

3. WHY DO WE NEED IT?
Many bugs ONLY show up after deployment: missing production environment variables,
hardcoded `http://localhost:3000` fetch URLs, or CORS/cookie `secure` issues!

4. WHAT PROBLEM DOES IT SOLVE?
Prepares you to debug live production issues calmly and systematically.

5. SIMPLE REAL-LIFE ANALOGY
Launching a restaurant branch in a new city: make sure the local kitchen actually
has its own stove plugged in (production env vars), doesn't call your home phone
(`localhost:3000`), and has security cameras on (server logs)!

6. SYNTAX
// Bad:  fetch("http://localhost:3000/api/posts") -> FAILS in production!
// Good: fetch("/api/posts") on client, OR call DB/service directly on server!
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1 & 2: Production-Safe Server Logging & Pre-Deploy Checklist
export function logServerError(context, err) {
  // Server logs appear in Vercel Runtime Logs / Docker stdout—never leak `err.stack` to UI!
  console.error(
    JSON.stringify({
      level: "error",
      context,
      message: err?.message || "Unknown error",
      timestamp: new Date().toISOString(),
    })
  );
}

export const preDeploymentChecklist = [
  "1. `npm run build` passes cleanly with zero errors.",
  "2. All `.env.local` keys are added to hosting dashboard (Vercel/Railway/Render).",
  "3. Zero hardcoded `http://localhost:3000` URLs in fetch/redirects.",
  "4. `images.remotePatterns` includes production CDN/S3 domains.",
  "5. Session cookies use `httpOnly: true` and `secure: process.env.NODE_ENV === 'production'`.",
];

/*
8. STEP-BY-STEP CODE EXPLANATION
- `logServerError` writes structured JSON logs to server logs so ops/developers
  can trace failures without exposing stack traces to end users.
- The checklist prevents the 5 most common Next.js deployment failures.

9. EXPECTED OUTPUT
Structured JSON error log in server console; clean production deployment.

10. REAL-WORLD USAGE
Check Vercel "Runtime Logs" (for Server Components, Actions, Route Handlers) and
browser Console/Network tab (for Client Components).

11. COMMON MISTAKES
- Mistake 1: Forgetting to add environment variables in the hosting dashboard
  (`.env.local` is gitignored, so hosting doesn't have it automatically!).
- Mistake 2: Hardcoding `http://localhost:3000` in API calls or metadata `metadataBase`.

12. INTERVIEW POINTS
1. Where do `console.log()` statements inside a Server Component vs Client Component
   appear? Server Component logs print in **server terminal / hosting runtime logs**;
   Client Component logs print in the **browser DevTools console**!
2. What are 3 common Next.js deployment issues? Missing env vars in hosting platform,
   hardcoded `localhost` URLs, and missing `<Suspense>` around `useSearchParams()`.

13. QUICK REVISION
- Server Component logs -> server terminal; Client Component logs -> browser console.
- Always configure production env vars in your hosting platform.
- Never hardcode `localhost:3000` in fetches or redirects.

14. PRACTICE EXERCISES
1. Add `metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000")`
   to a sample root `metadata` export.
2. Explain how to debug a `500 Internal Server Error` on a deployed Next.js Server Action.
*/
