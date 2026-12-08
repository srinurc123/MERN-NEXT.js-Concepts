/*
===============================================================================
  FILE: 23-runtime-and-deployment.js
  TOPICS: Edge Runtime vs Node.js Runtime, Deployment (Vercel vs Self-Hosting, output: "standalone", Docker)
  TARGET VERSIONS: Next.js 16.4.6 (App Router) & React 19.3.0
  QUESTIONS:
   45. Edge runtime vs Node.js runtime
   46. Deployment: Vercel vs self-hosting, standalone output and Docker
===============================================================================
*/

// ============================================================================
// QUESTION 45: Edge runtime vs Node.js runtime (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests runtime constraints in Next.js—knowing why Node-only libraries (`fs`, `bcrypt`,
   `mongoose`, `sharp`) fail on the Edge runtime, and noting Next.js 16's move back
   toward Node.js runtime for `proxy.js`!

3. What problem it solves:
   Helps decide between ultra-low cold-start global routing/Web APIs (Edge) vs full
   Node.js ecosystem compatibility close to your primary database (Node.js).

4. Explanation in simple English:
   - **Node.js Runtime (Default in Next.js App Router & Next.js 16 `proxy.js`)**:
     - Full Node.js APIs (`fs`, `crypto`, `path`, `Buffer`, TCP sockets) + full npm compatibility (`mongoose`, `prisma`, `bcrypt`, `nodemailer`).
     - Best when your Server Component/Route Handler queries a regional database (avoiding cross-ocean latency!).
   - **Edge Runtime (`export const runtime = "edge"`)**:
     - Lightweight V8 isolate running on CDN nodes close to users with near-zero cold starts (~5ms) and Web Standard APIs (`fetch`, `Request`, `Response`, `crypto.subtle`).
     - **Limitations**: NO `fs`, NO Node `crypto`/`Buffer`/TCP sockets (so standard `pg`/`mysql`/`mongoose` fail!), strict bundle size limits (1–4 MB).
   - **Version Note**: In Next.js 13–15, `middleware.js` ran ONLY on Edge by default (Node runtime experimental in 15.2+); in **Next.js 16**, **`proxy.js`** runs on **Node.js runtime**!

5. Code: Opting a Route Handler into Edge vs Node.js runtime + Incompatible API example

Folder structure:
  app/
  └── api/
      ├── geo-ping/route.js    # Edge Runtime (Web APIs only, ultra-fast cold start!)
      └── pdf-export/route.js  # Node.js Runtime (uses fs / Node libraries)

// app/api/geo-ping/route.js (Edge Runtime — Web Standard APIs ONLY!)
import { NextResponse } from "next/server";

export const runtime = "edge"; // Optional opt-in

// WRONG WAY on Edge: `import fs from "fs";` or `import mongoose from "mongoose";` -> Build fails!
// RIGHT WAY on Edge: Use Web Standard APIs (`fetch`, `Response`, `crypto.subtle`)!
export async function GET(request) {
  const country = request.headers.get("x-vercel-ip-country") || "UNKNOWN";
  return NextResponse.json({ runtime: "edge", country, now: Date.now() });
}

// app/api/pdf-export/route.js (Node.js Runtime — Default)
// export const runtime = "nodejs"; // Default; omit or set explicitly
// import { readFile } from "node:fs/promises";
// export async function GET() { ... }

6. How it works / flow:
   - Edge routes deploy across global CDN PoPs close to users, executing in lightweight V8 isolates.
   - Node.js routes run in regional Node servers/containers, ideally placed in the **same cloud region** (`us-east-1`, `ap-south-1`) as your PostgreSQL/MongoDB database!

7. Edge cases and gotchas:
   - **Edge + Regional DB Latency Trap**: Running an Edge function in Tokyo while your Postgres DB is in Virginia makes 5 sequential queries take 5 x 200ms = **1,000ms** across the Pacific—slower than running on Node.js right next to your DB!
   - **In Next.js 16 `cacheComponents: true`**: Note `export const runtime` segment config behaves differently or isn't compatible with `cacheComponents` in the same way—stick to default Node.js runtime unless specifically targeting Edge!

8. Performance, SEO and security notes:
   - Put compute **next to your data** (Node.js in the same region as your DB) for DB-heavy routes; use Edge only for stateless auth/geo/redirect checks or globally distributed caches/KV!

9. Sample usage:
   - Hit `GET /api/geo-ping` -> returns `{ runtime: "edge", country: "...", now: ... }`.

10. Common follow-up questions:
    - Q: Why can running a DB-heavy API on the Edge actually make it *slower* than Node.js?
      A: The Edge node is close to the user, which means it's far from your single-region database—multiplying every DB round-trip by cross-continent latency!
    - Q: Which runtime does Next.js 16 `proxy.js` use compared to Next.js 14 `middleware.js`?
      A: Next.js 14 `middleware.js` ran on the Edge runtime; Next.js 16 `proxy.js` runs on the **Node.js runtime**!
    - Q: How do you check JWTs if you DO run on the Edge runtime?
      A: Use `jose` or Web Crypto `crypto.subtle` (avoid `jsonwebtoken` which depends on Node's `crypto`).

11. Mistakes to avoid:
    - Setting `export const runtime = "edge"` globally in `app/layout.js` (forces every child route onto Edge and breaks Node libraries!).
    - Importing `fs`, `bcrypt`, or `mongoose` in an `edge` route.

12. One-line answer:
    "Node.js runtime (the default, and used by Next.js 16 `proxy.js`) supports full Node APIs and regional DB proximity, while Edge runtime (`runtime = 'edge'`) uses lightweight V8 isolates with Web APIs only for stateless global low-cold-start endpoints."
*/


// ============================================================================
// QUESTION 46: Deployment: Vercel vs self-hosting, standalone output and Docker (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests real-world deployment options—how Vercel compares to self-hosting on
   Docker/VPS/Kubernetes, what `output: "standalone"` actually produces (shrinking Docker
   images from ~1 GB to ~150 MB!), and self-hosted ISR/Image caveats across multiple pods!

3. What problem it solves:
   Deploys fast, lightweight Next.js production containers reliably without shipping
   500 MB of `node_modules` or losing cache consistency across scaled instances.

4. Explanation in simple English:
   - **Vercel (Managed Platform)**: Zero-config CI/CD, global Edge CDN, automatic Preview URLs per PR, distributed Data/ISR Cache, and out-of-the-box Image Optimization.
   - **Self-Hosting (Docker / VPS / AWS ECS / Kubernetes)**:
     - Full infrastructure control, no serverless timeouts/bandwidth overages, VPC-private DB access.
     - **Must enable `output: "standalone"` in `next.config.js`**:
       Next.js traces ONLY the exact files & minimal `node_modules` needed for production into `.next/standalone/server.js`!
     - **Important Self-Hosting Gotcha**: `standalone` does NOT automatically copy `public/` or `.next/static/`—your Dockerfile MUST copy both into `.next/standalone/`!
     - **Multi-Instance Cache Warning**: If running 3 Docker replicas behind a load balancer, default ISR/Data Cache writes to local container disk (each container sees different cache!) unless you configure a shared **`cacheHandler`** (like Redis)!

5. Code: `next.config.js` (`output: "standalone"`) + Production Multi-Stage `Dockerfile`

Folder structure:
  my-next-app/
  ├── next.config.js
  ├── Dockerfile
  └── .dockerignore

// next.config.js
const nextConfig = {
  // Generates minimal self-contained `.next/standalone/server.js` for Docker!
  output: "standalone",
};
module.exports = nextConfig;

// Dockerfile (Multi-stage production build — ~120-180 MB final image!)
// # Stage 1: Install deps & build
// FROM node:22-alpine AS builder
// WORKDIR /app
// COPY package*.json ./
// RUN npm ci
// COPY . .
// RUN npm run build
//
// # Stage 2: Minimal production runner (NO devDependencies or full node_modules!)
// FROM node:22-alpine AS runner
// WORKDIR /app
// ENV NODE_ENV=production
// ENV PORT=3000
// ENV HOSTNAME="0.0.0.0"
//
// # Copy standalone server + traced minimal node_modules
// COPY --from=builder /app/.next/standalone ./
// # CRITICAL: Must manually copy public/ and .next/static/!
// COPY --from=builder /app/public ./public
// COPY --from=builder /app/.next/static ./.next/static
//
// EXPOSE 3000
// CMD ["node", "server.js"]

6. How it works / flow:
   - `npm run build` with `output: "standalone"` runs `@vercel/nft` (Node File Trace) to trace runtime imports and build `.next/standalone/server.js`.
   - In Docker Stage 2, `node server.js` boots the production Next.js server immediately without needing `npm install` or `next` CLI dev dependencies!

7. Edge cases and gotchas:
   - **Missing `public/` or `.next/static/` in standalone Docker**: App starts up, HTML loads, and then ALL CSS/JS/images return **404**! Always copy `./public` and `./.next/static`!
   - **Image Optimization (`sharp`)**: In standalone self-hosted builds, install `sharp` so `/_next/image` runs fast in production.
   - **Multi-pod `revalidatePath` / ISR cache mismatch**: Without a custom Redis `cacheHandler` in `next.config.js`, calling `revalidatePath` on Pod A leaves Pod B and Pod C serving stale disk caches!

8. Performance, SEO and security notes:
   - Run Docker container as a **non-root user** (`USER nextjs`) and keep `.env` secrets injected at container runtime (not `COPY .env` baked into the Docker image!).
   - Put a CDN (Cloudflare / CloudFront) in front of self-hosted Next.js to cache `/_next/static/*` (`immutable, max-age=31536000`) and reduce origin server load.

9. Sample usage:
   - Add `output: "standalone"` -> `docker build -t my-next-app .` -> `docker run -p 3000:3000 -e MONGODB_URI=... my-next-app` -> visit `http://localhost:3000`.

10. Common follow-up questions:
    - Q: What happens when you scale a self-hosted Next.js app to 4 Docker containers behind a load balancer and use ISR or `revalidateTag`?
      A: By default, each container caches ISR/Data Cache on its own local filesystem—so Pod 1 revalidates while Pods 2–4 still serve stale data! Fix it by configuring a shared Redis **`cacheHandler`** (or `cacheHandlers` in Next 16) in `next.config.js`.
    - Q: What is `output: "export"` vs `output: "standalone"`?
      A: `output: "export"` produces purely static HTML/CSS/JS files (`out/`) requiring NO Node.js server (cannot run SSR, Server Actions, or dynamic Route Handlers); `output: "standalone"` builds a minimal Node.js server supporting all dynamic Next.js features!
    - Q: Why does `HOSTNAME="0.0.0.0"` matter in a Next.js Docker container?
      A: `server.js` binds to `process.env.HOSTNAME` (which Docker sometimes sets to container ID or localhost); setting `"0.0.0.0"` ensures container port mapping works externally.

11. Mistakes to avoid:
    - Copying `.next/standalone` into Docker without copying `public/` and `.next/static/`.
    - Baking `.env` secrets or `NEXT_PUBLIC_` staging URLs blindly into Docker images without a clear build/runtime separation.

12. One-line answer:
    "Vercel handles CDN, ISR cache, and Image Optimization automatically, while self-hosting in Docker uses `output: 'standalone'` (`node server.js` + copying `public/` & `.next/static/`) and a shared Redis `cacheHandler` when scaling across multiple replicas."
*/
