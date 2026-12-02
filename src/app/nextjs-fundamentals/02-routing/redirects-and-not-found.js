// ============================================================
// 1. CONCEPT NAME: Redirects and `notFound()` in Next.js
// ============================================================

/*
2. WHAT IS IT?
Ways to send users to another URL or render 404 cleanly:
- `redirect("/login")`: Server-side temporary redirect (307) in Server Components,
  Server Actions, or Route Handlers.
- `permanentRedirect("/new-url")`: Permanent redirect (308, SEO-friendly).
- `notFound()`: Stops rendering and shows nearest `not-found.js` with HTTP 404.
- `next.config.ts` `redirects()`: Static/wildcard URL redirects before rendering.

3. WHY DO WE NEED IT?
Unauthenticated users visiting `/dashboard` must redirect to `/login`; deleted or
missing `/products/999` items should show a true HTTP 404 (great for SEO!).

4. WHAT PROBLEM DOES IT SOLVE?
Prevents flashing unauthorized pages or returning soft 200 OK on missing records.

5. SIMPLE REAL-LIFE ANALOGY
- `redirect`: A receptionist sending you straight to Room B before you sit down.
- `notFound()`: Showing a "404 File Missing" notice when an ID doesn't exist.

6. SYNTAX
import { redirect, notFound } from "next/navigation";
if (!session) redirect("/login");
if (!product) notFound();
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import React from "react";
import { notFound, redirect } from "next/navigation";

// Example 1: Server-Side Guard + `notFound()` in a Server Component Page
export default async function OrderDetailPage({ params }) {
  const { id } = await params;
  const isAuthenticated = true; // Placeholder for `await getSession()`

  if (!isAuthenticated) {
    redirect("/login"); // Never put inside try/catch!
  }

  const order = id === "101" ? { id: "101", total: 1200 } : null;
  if (!order) {
    notFound(); // Renders nearest not-found.js with 404 status
  }

  return <h1>Order #{order.id} — ₹{order.total}</h1>;
}

// Example 2: Permanent Redirect Config (`next.config.js` reference)
export const sampleNextRedirectsConfig = {
  async redirects() {
    return [
      { source: "/old-blog/:slug", destination: "/blog/:slug", permanent: true },
    ];
  },
};

/*
8. STEP-BY-STEP CODE EXPLANATION
- `redirect()` and `notFound()` work by throwing special internal Next.js control-flow errors!
- That's why TypeScript/JS doesn't even need `return redirect(...)` after them.

9. EXPECTED OUTPUT
- `/orders/101` -> renders `<h1>Order #101 — ₹1200</h1>`.
- `/orders/999` -> triggers `not-found.js` with HTTP 404.

10. REAL-WORLD USAGE
Auth guards, post-Server-Action navigation, migrating legacy SEO URLs.

11. COMMON MISTAKES
- Mistake: Calling `redirect("/dashboard")` INSIDE a `try { ... } catch (err) { ... }` block!
  Because `redirect()` works by throwing an internal `NEXT_REDIRECT` error, your
  `catch` block will accidentally swallow the redirect! Always call `redirect()` AFTER `try/catch`!

12. INTERVIEW POINTS
1. Why should `redirect()` NOT be called inside a `try/catch` block? It throws an
   internal control-flow error (`NEXT_REDIRECT`) that `catch` would intercept!
2. `redirect()` vs `permanentRedirect()`: `307` temporary vs `308` permanent (cached by search engines).

13. QUICK REVISION
- `redirect()` and `notFound()` come from `"next/navigation"`.
- Never place `redirect()` or `notFound()` inside `try { ... } catch`!
- Use `next.config` `redirects()` for static SEO URL migrations.

14. PRACTICE EXERCISES
1. Fix this bug: `try { await save(); redirect("/ok"); } catch (e) { return { error: "Failed" }; }`.
2. When do you use `permanentRedirect` instead of `redirect`?
*/
