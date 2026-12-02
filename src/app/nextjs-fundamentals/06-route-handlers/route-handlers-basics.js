// ============================================================
// 1. CONCEPT NAME: Route Handlers Basics (`route.js`, `Request`, `Response`, `NextResponse`)
// ============================================================

/*
2. WHAT IS IT?
**Route Handlers** (`app/api/.../route.js`) let you create custom REST API
endpoints inside Next.js App Router using the standard Web `Request` and
`Response` APIs (plus `NextResponse` / `NextRequest` helpers from `"next/server"`).

3. WHY DO WE NEED IT?
Webhooks (Stripe/GitHub), external mobile/third-party API endpoints, custom
GET/POST REST endpoints, or auth callbacks that need an HTTP JSON endpoint.

4. WHAT PROBLEM DOES IT SOLVE?
Lets Next.js serve backend JSON endpoints in the same repo without spinning up
a separate Express server!

5. SIMPLE REAL-LIFE ANALOGY
`page.js` is the storefront window serving HTML UI to browsers; `route.js` is
the loading dock serving pure JSON data to fetch calls, webhooks, and mobile apps!

6. SYNTAX
// app/api/health/route.js
import { NextResponse } from "next/server";
export async function GET() {
  return NextResponse.json({ ok: true }, { status: 200 });
}
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import { NextResponse } from "next/server";

// Example 1: Simple Health Check Handler (`app/api/health/route.js`)
export async function GET() {
  return NextResponse.json(
    { status: "ok", timestamp: new Date().toISOString() },
    { status: 200 }
  );
}

// Example 2: Using Standard `Response.json` + Reading Request Headers
export async function checkClientHeaderGET(request) {
  const userAgent = request.headers.get("user-agent") ?? "unknown";
  return Response.json({ userAgent }, { status: 200 });
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- Export named async functions matching HTTP methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`).
- Returning `NextResponse.json(data, { status: 200 })` (or standard `Response.json(...)`)
  automatically sets `Content-Type: application/json`.
- Calling an unsupported HTTP method (e.g. `POST` when only `GET` is exported)
  automatically returns `405 Method Not Allowed`.

9. EXPECTED OUTPUT
`GET /api/health` -> `200 OK` with `{ "status": "ok", "timestamp": "..." }`.

10. REAL-WORLD USAGE
Health checks, webhook listeners, OAuth callbacks, public JSON APIs.

11. COMMON MISTAKES
- Mistake 1: Placing `route.js` and `page.js` in the EXACT same folder (`app/users/page.js`
  AND `app/users/route.js`) -> **Build Conflict!** Put API routes under `app/api/users/route.js`!
- Mistake 2: Using default export `export default function handler(req, res)` (Pages
  Router style!)—App Router requires named HTTP exports (`export async function GET`)!

12. INTERVIEW POINTS
1. Can `page.js` and `route.js` exist in the same route folder? **NO**—both would
   claim the same URL!
2. What HTTP status does Next.js return if a client sends `DELETE` to a `route.js`
   that only exports `GET`? `405 Method Not Allowed`.

13. QUICK REVISION
- Route Handlers live in `route.js` and export named HTTP methods (`GET`, `POST`, etc.).
- Note: `GET` Route Handlers are **uncached/dynamic by default** in Next.js 15/16 (opt in with `"use cache"` if static caching is desired).
- Return `NextResponse.json(...)` or `Response.json(...)`.
- Never put `route.js` and `page.js` in the same folder.

14. PRACTICE EXERCISES
1. Write a `GET /api/ping/route.js` returning `{ pong: true }`.
2. Explain why `app/api/ping/route.js` works alongside `app/page.js`.
*/
