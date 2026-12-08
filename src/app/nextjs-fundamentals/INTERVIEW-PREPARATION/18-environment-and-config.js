/*
===============================================================================
  FILE: 18-environment-and-config.js
  TOPICS: Environment Variables (NEXT_PUBLIC_ vs Server-Only), next.config.js (Redirects, Rewrites, Headers, Images)
  TARGET VERSIONS: Next.js 16.4.6 (App Router) & React 19.3.0
  QUESTIONS:
   35. Environment variables: NEXT_PUBLIC_ vs server-only
   36. next.config.js: redirects, rewrites, headers and image domains
===============================================================================
*/

// ============================================================================
// QUESTION 35: Environment variables: NEXT_PUBLIC_ vs server-only (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests one of the highest-impact security rules in Next.js: knowing which env vars
   stay strictly on the server vs which get **inlined directly into public browser JS bundles**,
   plus `.env` load precedence and `NEXT_PUBLIC_` build-time vs runtime behavior!

3. What problem it solves:
   Prevents leaking database passwords, Stripe secret keys, or JWT secrets to anyone
   opening Browser DevTools -> View Source!

4. Explanation in simple English:
   - **Server-Only Env Vars** (`DATABASE_URL`, `AUTH_SECRET`, `STRIPE_SECRET_KEY`):
     - NO `NEXT_PUBLIC_` prefix!
     - Readable ONLY in Server Components, Server Actions, Route Handlers, and `proxy.js`.
     - Inside any `"use client"` component, `process.env.DATABASE_URL` evaluates to `undefined`!
   - **Public Client Env Vars (`NEXT_PUBLIC_...`)** (`NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`):
     - Next.js replaces `process.env.NEXT_PUBLIC_...` **literally at build time** (`next build`)
       with the string value across ALL client JS bundles!
     - **NEVER** put secrets in `NEXT_PUBLIC_*`! Also note: changing a `NEXT_PUBLIC_` var on your server
       *without rebuilding* does NOT update already-built client JS!
   - **File Load Order** (highest priority first):
     `process.env` (host OS) -> `.env.$(NODE_ENV).local` -> `.env.local` (ignored by `test`) -> `.env.$(NODE_ENV)` -> `.env`.

5. Code: Wrong Way vs Right Way Env Usage + Server/Client Components

Folder structure:
  ├── .env.local              # Gitignored local secrets
  ├── .env.example            # Committed template (no real values!)
  └── app/
      ├── lib/env.js          # Server-only startup validation
      ├── page.js             # Server Component reads secret env
      └── PublicConfig.js     # Client Component reads NEXT_PUBLIC_ env

// .env.local (NEVER commit .env.local to Git!)
// DATABASE_URL=postgres://user:secret@localhost:5432/app
// NEXT_PUBLIC_SITE_NAME=MyNextApp

// app/lib/env.js
import "server-only";

export function getServerEnv() {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) throw new Error("Missing server env: DATABASE_URL");
  return { dbUrl };
}

// WRONG WAY in Client Component ("use client"):
// - Reading `process.env.DATABASE_URL` -> returns `undefined`!
// - Naming a secret `NEXT_PUBLIC_API_SECRET=...` -> baked directly into public client JS!
// - Using dynamic bracket lookup `const key = "NEXT_PUBLIC_FOO"; process.env[key]` ->
//   Next.js CANNOT inline dynamic bracket keys at build time, so it evaluates to `undefined` in browser!

// RIGHT WAY: app/PublicConfig.js ("use client")
"use client";
export default function PublicConfig() {
  // Must use exact dot-notation `process.env.NEXT_PUBLIC_*` so Next.js inlines it at build time
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME || "Next.js 16";
  return <small>Site: {siteName}</small>;
}

6. How it works / flow:
   - **Build time (`next build`)**: Bundler scans client modules for literal `process.env.NEXT_PUBLIC_*` expressions and hardcodes their build-time string values into static `.js` chunks.
   - **Runtime (Server)**: Server Components / Route Handlers read `process.env.SECRET_KEY` dynamically from the Node process environment at request time!

7. Edge cases and gotchas:
   - **Destructuring `process.env` in Client Components**: `const { NEXT_PUBLIC_FOO } = process.env` FAILS in client components because the bundler only replaces direct `process.env.NEXT_PUBLIC_FOO` expressions!
   - **Docker "build once, deploy to staging & prod" trap**: Since `NEXT_PUBLIC_*` bakes in at `next build` time, baking `NEXT_PUBLIC_API_URL=https://staging...` into a Docker image won't change when run in production! Fix: pass runtime public config from a dynamic Server Component (`<ClientApp apiUrl={process.env.PUBLIC_API_URL} />`) or `/api/config`!

8. Performance, SEO and security notes:
   - Keep `.env.local` in `.gitignore` (commit only `.env.example` with blank placeholders).
   - Add `import "server-only"` on any config module reading server secrets.

9. Sample usage:
   - Set `NEXT_PUBLIC_SITE_NAME=InterviewPrep` in `.env.local`, restart dev server (`npm run dev`), and render `<PublicConfig />`.

10. Common follow-up questions:
    - Q: Why did `const { NEXT_PUBLIC_API_URL } = process.env;` evaluate to `undefined` in a Client Component?
      A: Next.js performs static AST string replacement ONLY on full `process.env.NEXT_PUBLIC_...` member expressions, not destructured or computed `process.env[key]` accesses!
    - Q: Why can't you change a `NEXT_PUBLIC_` variable in a pre-built Docker container at runtime?
      A: Because `NEXT_PUBLIC_` values are hardcoded into client JS chunks during `next build`! Pass runtime public config from a dynamic Server Component (`await connection()`) as props instead.
    - Q: Does Next.js load `.env.local` during `npm test` (`NODE_ENV=test`)?
      A: No—Next.js intentionally skips `.env.local` when `NODE_ENV === "test"` so tests stay deterministic across developer machines (use `.env.test` instead)!

11. Mistakes to avoid:
    - Prefixing private API keys or DB secrets with `NEXT_PUBLIC_`.
    - Destructuring `process.env` or using `process.env[dynamicKey]` in Client Components.

12. One-line answer:
    "Env vars without `NEXT_PUBLIC_` stay strictly on the server, while `NEXT_PUBLIC_` variables are statically inlined into browser JS at build time (must be accessed via `process.env.NEXT_PUBLIC_...` without destructuring and must never hold secrets)."
*/


// ============================================================================
// QUESTION 36: next.config.js: redirects, rewrites, headers and image domains (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests configuring Next.js routing/security/image rules declaratively in `next.config.js`
   (or `next.config.mjs` / `.ts`) without writing imperative `proxy.js` code for static rules.

3. What problem it solves:
   Handles permanent SEO URL migrations (`redirects`), proxying external APIs without
   CORS (`rewrites`), hardening HTTP security headers (`headers`), and allowing remote
   optimized images (`images.remotePatterns`).

4. Explanation in simple English:
   In `next.config.js` (async functions returning arrays of rules):
   - **`redirects()`**: Tells the browser/crawler *"This URL moved!"* (changes URL bar, returns `308` if `permanent: true` or `307` if `false`).
   - **`rewrites()`**: Silently proxies/maps incoming URL `/api/ext/:path*` to `https://backend.example.com/:path*` **without changing the browser URL** (great for avoiding CORS and hiding backend origins!).
   - **`headers()`**: Attaches HTTP response headers (`X-Frame-Options`, `X-Content-Type-Options`, `Cache-Control`, `CSP`) to matching routes!
   - **`images.remotePatterns`**: Replaces deprecated `images.domains` to allow `<Image>` optimization for trusted external CDNs.

5. Code: Complete `next.config.js` (Next.js 16)

Folder structure:
  my-next-app/
  ├── next.config.js
  └── src/app/...

// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  // 1. Optimize external images safely (replaces deprecated `images.domains`)
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.example.com",
        pathname: "/uploads/**",
      },
    ],
  },

  // 2. Redirects: Browser URL changes (308 permanent for SEO, 307 temporary)
  async redirects() {
    return [
      {
        source: "/old-docs/:slug",
        destination: "/docs/:slug",
        permanent: true, // HTTP 308 (cached by browsers & search engines)
      },
    ];
  },

  // 3. Rewrites: Proxies cleanly without changing the browser URL (avoids CORS!)
  async rewrites() {
    return [
      {
        source: "/api/external/:path*",
        destination: "https://api.partner.com/v1/:path*",
      },
    ];
  },

  // 4. Custom HTTP Security Headers
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

module.exports = nextConfig;

6. How it works / flow:
   Execution order in Next.js request pipeline:
   1) `headers()` apply -> 2) `redirects()` checked -> 3) `proxy.js` (formerly `middleware.js`) runs -> 4) `beforeFiles` rewrites -> 5) static/App Router files checked -> 6) `afterFiles` / `fallback` rewrites.

7. Edge cases and gotchas:
   - **Don't set `permanent: true` (308) while testing**: Browsers cache 308 redirects aggressively! Use `permanent: false` (307) until you're 100% certain of the destination URL.
   - **Restart server on `next.config.js` edits**: Wait—newer Next.js auto-restarts dev server on `next.config.js` changes, though production builds bake it in at `next build`!
   - **Rewrites + `basePath` / `trailingSlash`**: Relative destinations prepend `basePath` automatically unless `basePath: false` is set.

8. Performance, SEO and security notes:
   - Static rules in `next.config.js` are evaluated directly by Next.js/Vercel routing edge with zero extra Serverless/Node function cold start!
   - `rewrites()` solve browser CORS cleanly by making requests same-origin (`/api/external/...`) while proxying server-to-server!
   - Use `images.remotePatterns` with tight `hostname` and `pathname` globs (never `hostname: "**"` unless intentionally building a public open proxy!).

9. Sample usage:
   - Visit `/old-docs/hooks` -> browser redirects (308) to `/docs/hooks`; fetch `/api/external/users` -> browser sees `localhost:3000/api/external/users` while Next.js proxies to `https://api.partner.com/v1/users`.

10. Common follow-up questions:
    - Q: When should you put redirects in `next.config.js` vs `proxy.js`?
      A: Use `next.config.js` `redirects()` for known static/pattern URL lists (faster, edge-compiled); use `proxy.js` when redirects depend on runtime cookies, headers, geo-IP, or DB lookups!
    - Q: What are `beforeFiles`, `afterFiles`, and `fallback` rewrites?
      A: Returning `{ beforeFiles, afterFiles, fallback }` from `rewrites()` lets you choose whether a rewrite runs *before* checking `public/`/`app/` pages, *after* static pages (`before` dynamic routes), or only as a last resort *fallback* (great for incremental migrations from a legacy backend!).
    - Q: Why was `images.domains` replaced by `images.remotePatterns`?
      A: `remotePatterns` restricts protocol (`https` only), port, and `pathname` prefixes—much safer than allowing every HTTP/HTTPS path on a domain!

11. Mistakes to avoid:
    - Using `permanent: true` on temporary maintenance redirects (308 sticks in users' browser caches!).
    - Using `images.domains` (deprecated in Next 14+, removed in Next 16 in favor of `remotePatterns`).

12. One-line answer:
    "`next.config.js` configures static routing and security declaratively: `redirects()` moves URLs (307/308), `rewrites()` proxies paths silently without changing the URL, `headers()` sets HTTP security/cache headers, and `images.remotePatterns` whitelists external image hosts."
*/
