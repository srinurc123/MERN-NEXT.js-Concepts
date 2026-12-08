/*
===============================================================================
  FILE: 24-testing-and-security.js
  TOPICS: Testing Next.js (Vitest/Jest + Playwright E2E for Async Server Components), Security (Server Actions, XSS, Secrets, Security Headers)
  TARGET VERSIONS: Next.js 16.4.6 (App Router) & React 19.3.0
  QUESTIONS:
   47. Testing Next.js apps (Jest or Vitest, and Playwright)
   48. Security: Server Action safety, XSS, leaking secrets, security headers
===============================================================================
*/

// ============================================================================
// QUESTION 47: Testing Next.js apps (Jest or Vitest, and Playwright) (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests practical Next.js testing strategy—knowing why **async Server Components**
   don't render easily inside JSDOM unit tests (`render(<AsyncPage />)` fails!) and why
   combining Vitest/Jest (unit/Client Components/Route Handlers) + **Playwright E2E**
   is the Next.js-recommended testing pyramid!

3. What problem it solves:
   Catches broken routing, hydration errors, Server Action bugs, and auth regressions
   before shipping to production without wasting time fighting JSDOM async RSC limitations.

4. Explanation in simple English:
   - **Unit & Client Component Tests (Vitest or Jest + React Testing Library)**:
     - Best for pure helpers, hooks, Client Components (`"use client"`), and calling Route Handler functions directly!
     - **Important**: JSDOM (`Vitest` / `Jest`) CANNOT natively render **`async` Server Components** (`export default async function Page()`) or test Next.js routing/cookies realistically!
     - Workaround for unit testing logic: extract pure components or `await AsyncPage({ params: Promise.resolve({ id: "1" }) })` and pass the returned JSX into `render(...)`, OR test via Playwright!
   - **End-to-End Tests (Playwright)**:
     - Runs a **real browser** against your Next.js production/dev server (`npm run build && npm run start`).
     - Tests EVERYTHING end-to-end: async Server Components, `proxy.js` auth redirects, Server Actions, `<Link>` navigation, cookies, and Metadata tags!

5. Code: Vitest Client Component & Route Handler Test + Playwright E2E Test

Folder structure:
  ├── tests/
  │   ├── Counter.test.jsx       # Vitest + RTL unit test
  │   └── auth-flow.spec.js      # Playwright E2E test (tests async RSC + proxy.js!)
  └── app/
      └── components/Counter.js

// tests/Counter.test.jsx (Vitest + React Testing Library)
// import { render, screen } from "@testing-library/react";
// import userEvent from "@testing-library/user-event";
// import { describe, it, expect, vi } from "vitest";
// import Counter from "@/app/components/Counter";
//
// // Mock `next/navigation` when testing Client Components that call useRouter()
// vi.mock("next/navigation", () => ({
//   useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
//   usePathname: () => "/dashboard",
// }));
//
// describe("Counter", () => {
//   it("increments when clicked", async () => {
//     const user = userEvent.setup();
//     render(<Counter />);
//     await user.click(screen.getByRole("button", { name: /increment/i }));
//     expect(screen.getByText(/count: 1/i)).toBeInTheDocument();
//   });
// });

// tests/auth-flow.spec.js (Playwright E2E — tests real async Server Components & proxy redirects!)
// import { test, expect } from "@playwright/test";
//
// test("redirects unauthenticated user from /dashboard to /login", async ({ page }) => {
//   await page.goto("http://localhost:3000/dashboard");
//   await expect(page).toHaveURL(/\/login/);
//   await expect(page.getByRole("heading", { name: /sign in/i })).toBeVisible();
// });

6. How it works / flow:
   - **Vitest/Jest**: Runs fast in milliseconds using JSDOM (no real browser or Next.js server); mocks `next/navigation` and `fetch`/DB calls.
   - **Playwright**: Boots Next.js (`webServer` in `playwright.config.js`), launches real Chromium/WebKit/Firefox, executes full HTTP requests through `proxy.js` -> Server Components -> Browser Hydration!

7. Edge cases and gotchas:
   - **Testing `async` Server Components with `render(<AsyncPage />)`**: Throws `Objects are not valid as a React child (found: [object Promise])` in RTL/JSDOM! Use Playwright E2E for async Server Components (or `render(await AsyncPage(...))` only when there are no nested async child RSCs).
   - **Testing against `next dev` vs `next start` in Playwright**: Prefer running Playwright against `npm run build && npm run start` in CI so production caching, prefetching, and static rendering bugs are caught too!

8. Performance, SEO and security notes:
   - Playwright can assert SEO metadata directly (`await expect(page).toHaveTitle("...")`) and catch accidental hydration mismatches by failing tests on `page.on("console", msg => msg.type() === "error")`!

9. Sample usage:
   - Run `npx vitest run` for fast unit/component feedback on save; run `npx playwright test` in CI before merging PRs.

10. Common follow-up questions:
    - Q: Why does Next.js recommend E2E testing (Playwright) specifically for Server Components?
      A: Because `async` Server Components rely on Next.js server primitives (`cookies()`, `headers()`, streaming `<Suspense>`, `proxy.js`, caching) that JSDOM cannot faithfully emulate.
    - Q: How do you test a Next.js Route Handler (`GET` / `POST` in `route.js`) in Vitest/Jest without starting a server?
      A: Import the handler directly (`import { POST } from "@/app/api/todos/route"`), pass `new NextRequest("http://localhost/api/todos", { method: "POST", body: JSON.stringify(...) })`, and assert `res.status` and `await res.json()`!
    - Q: How can you catch React hydration mismatches automatically in Playwright?
      A: Listen to `page.on("console", ...)` and `page.on("pageerror", ...)` and fail the test if any `"Hydration failed"` warning or error appears!

11. Mistakes to avoid:
    - Trying to render deeply nested `async` Server Components directly in Jest/Vitest JSDOM.
    - Mocking half of Next.js internals instead of writing a 15-line Playwright E2E test.

12. One-line answer:
    "Use Vitest or Jest + React Testing Library for fast unit tests on helpers, Client Components, and Route Handlers, and use Playwright E2E tests against a real Next.js server for async Server Components, Server Actions, routing, and `proxy.js`."
*/


// ============================================================================
// QUESTION 48: Security: Server Action safety, XSS, leaking secrets, security headers (Medium / Hard)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests production full-stack security in Next.js App Router: remembering Server Actions
   are public `POST` endpoints, preventing secret leaks in Client Component props/RSC payloads,
   preventing XSS, and configuring CSP + security headers.

3. What problem it solves:
   Protects apps from unauthorized data mutations, leaked database credentials/PII
   in HTML source, cross-site scripting (XSS), and clickjacking.

4. Explanation in simple English:
   - **1. Server Action Safety**:
     Every exported `"use server"` function is a public HTTP `POST` route!
     - Always call `verifySession()` + ownership check inside the action.
     - Always validate `FormData`/arguments with a strict schema (e.g., Zod) and whitelist fields.
     - Never trust `.bind(null, userId)` alone or hidden `<input name="price" value="10" />` without server-side ownership/price lookup!
   - **2. Preventing Secret Leaks**:
     - Put `import "server-only";` in DB/auth/API-key modules.
     - Return **DTOs** (minimal safe fields) from DAL/Server Components—NEVER pass full `{ ...user }` DB objects into `"use client"` components!
     - Never prefix secrets with `NEXT_PUBLIC_`.
   - **3. Preventing XSS**:
     - JSX escapes `{text}` automatically.
     - Avoid `dangerouslySetInnerHTML` (if rendering user HTML/Markdown, sanitize strictly with DOMPurify/sanitize-html on server!).
     - Validate URLs (`href={userUrl}` -> reject `javascript:alert(1)`! Allow only `https:`/`http:`!).
   - **4. Security Headers**:
     Configure `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Strict-Transport-Security`, and `Content-Security-Policy` (CSP) via `next.config.js` `headers()` (or nonce-based CSP in `proxy.js`!).

5. Code: Secure Server Action + Safe DTO + URL XSS Guard + `next.config.js` Security Headers

Folder structure:
  ├── next.config.js
  └── app/
      ├── lib/security.js
      └── orders/actions.js

// app/lib/security.js
export function safeHttpUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl));
    // Blocks `javascript:alert(1)` and `data:text/html,...` XSS links!
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.toString() : "#";
  } catch {
    return "#";
  }
}

// app/orders/actions.js
"use server";
// WRONG WAY: `export async function deleteOrder(orderId, userId) { await db.delete({ _id: orderId, userId }); }`
// Attacker calls `deleteOrder("ord_victim", "victim_id")` directly via HTTP POST!

// RIGHT WAY: Read `session.userId` ONLY from verified server cookie/session, NEVER from arguments!
export async function deleteMyOrderAction(orderId) {
  if (typeof orderId !== "string" || !orderId) {
    return { ok: false, error: "Invalid order ID" };
  }
  // const session = await verifySession(); // Authoritative server-side auth!
  const sessionUserId = "user_1"; // From verified session

  // Enforce ownership in DB query (`{ _id: orderId, userId: sessionUserId }`)
  // const deleted = await Order.findOneAndDelete({ _id: orderId, userId: sessionUserId });
  void sessionUserId;
  return { ok: true };
}

// next.config.js (Security Headers)
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" }, // Blocks clickjacking iframes
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];
// Export inside `async headers() { return [{ source: "/(.*)", headers: securityHeaders }]; }`

6. How it works / flow:
   - Even if an attacker extracts an action ID from browser JS and sends a forged `POST` with `orderId` of another user, `deleteMyOrderAction` resolves `session.userId` from the `httpOnly` cookie and scopes the DB query to `{ _id: orderId, userId: session.userId }`.
   - Security headers instruct the browser to refuse MIME-sniffing, clickjacking `<iframe>` embedding, and unencrypted HTTP downgrades.

7. Edge cases and gotchas:
   - **Hidden `javascript:` URL XSS**: `<a href={userWebsite}>` is NOT escaped as text by JSX—if `userWebsite` is `"javascript:alert(document.cookie)"`, clicking it runs JS! Always validate protocol with `new URL(...)`!
   - **Dynamic CSP Nonces**: If using strict `Content-Security-Policy` with nonces (`'nonce-...'`), generate the nonce per request inside `proxy.js` (requires dynamic rendering on routes reading `headers()`!).
   - **`taintObjectReference` / `taintUniqueValue`**: Can be enabled in `next.config.js` (`experimental: { taint: true }`) as an extra safety net against passing secret tokens into Client Components!

8. Performance, SEO and security notes:
   - Static security headers in `next.config.js` cost zero runtime compute.
   - Always combine `httpOnly` cookies + DTOs + Server Action auth + `server-only` guards.

9. Sample usage:
   - Test `safeHttpUrl("javascript:alert(1)")` -> returns `"#"`; test `safeHttpUrl("https://nextjs.org")` -> returns `"https://nextjs.org/"`.

10. Common follow-up questions:
    - Q: Why shouldn't you trust a `userId` passed via `action.bind(null, userId)` inside a Server Action?
      A: Even though Next.js encrypts bound arguments, any user who can access a bound reference or tamper with client inputs shouldn't dictate identity—always derive `userId` directly from `verifySession()` on the server!
    - Q: How can a Server Component accidentally leak a database secret to the browser?
      A: By passing an entire `user` object (`<ProfileCard user={userDoc} />`) to a `"use client"` component—Next.js serializes every prop of a Client Component into the public HTML/RSC payload!
    - Q: What does `X-Frame-Options: DENY` (or CSP `frame-ancestors 'none'`) prevent?
      A: **Clickjacking**—prevents malicious third-party sites from embedding your app inside a transparent `<iframe>`.

11. Mistakes to avoid:
    - Assuming Server Actions are internal-only and skipping auth/validation inside them.
    - Rendering `<a href={userInput}>` or `dangerouslySetInnerHTML` without URL/HTML sanitization.

12. One-line answer:
    "Treat every Server Action as a public POST endpoint (verify session, ownership, and input inside it), enforce `server-only` + minimal DTOs to prevent secret leaks, sanitize URLs/HTML against XSS, and configure security headers in `next.config.js` or `proxy.js`."
*/
