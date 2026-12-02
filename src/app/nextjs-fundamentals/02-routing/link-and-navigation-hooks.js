"use client";

// ============================================================
// 1. CONCEPT NAME: `next/link` and Navigation Hooks (`useRouter`, `usePathname`, `useSearchParams`, `useParams`)
// ============================================================

/*
2. WHAT IS IT?
Tools for navigating and reading URLs in App Router Client Components (`"use client"`):
- `<Link href="/about">`: Declarative client-side navigation (prefetches routes automatically!).
- `useRouter()` (from `"next/navigation"`): Programmatic navigation (`router.push()`, `router.replace()`, `router.back()`, `router.refresh()`).
- `usePathname()`: Returns current URL pathname (`"/products/42"`).
- `useSearchParams()`: Reads query string params (`searchParams.get("sort")`).
- `useParams()`: Reads dynamic route params (`{ id: "42" }`).

3. WHY DO WE NEED IT?
Enables instant SPA-like route transitions without full browser reloads, plus active
nav styling and programmatic redirects after login/form submits.

4. WHAT PROBLEM DOES IT SOLVE?
Replaces `<a href>` full page reloads and React Router hooks cleanly in Next.js.

5. SIMPLE REAL-LIFE ANALOGY
- `<Link>`: A marked doorway you click to walk into another room.
- `useRouter().push()`: An elevator operator moving you programmatically after checking your badge.

6. SYNTAX
import Link from "next/link";
import { useRouter, usePathname, useSearchParams, useParams } from "next/navigation";
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import React from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";

// Example 1: Active Navigation Bar with `<Link>` & `usePathname()`
export function MainNav() {
  const pathname = usePathname();
  const links = [
    { href: "/", label: "Home" },
    { href: "/products", label: "Products" },
  ];

  return (
    <nav>
      {links.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={isActive ? "font-bold underline" : ""}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

// Example 2: Programmatic Navigation + Reading Params & Query Strings
export function ProductToolbar() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const sort = searchParams.get("sort") ?? "newest";

  function handleSortChange(nextSort) {
    router.push(`/products/${params.id}?sort=${nextSort}`);
  }

  return (
    <div>
      <p>Product #{params.id} | Sort: {sort}</p>
      <button onClick={() => handleSortChange("price")}>Sort by Price</button>
      <button onClick={() => router.back()}>Go Back</button>
    </div>
  );
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- `<Link href="/products">` prefetches `/products` in the background and navigates client-side.
- `usePathname()` highlights the active link cleanly.
- `useParams()` + `useSearchParams()` read dynamic segment & `?sort=...` in Client Components.

9. EXPECTED OUTPUT
Clicking "Sort by Price" updates URL to `/products/<id>?sort=price` smoothly without reload.

10. REAL-WORLD USAGE
Navbars, pagination controls, filter dropdowns, post-login `router.replace("/dashboard")`.

11. COMMON MISTAKES
- Mistake 1: Importing `useRouter` from `"next/router"` (Pages Router!) instead of
  `"next/navigation"` (App Router!) -> throws runtime error!
- Mistake 2: Using `useSearchParams()` in a static page during `next build` WITHOUT
  wrapping that Client Component in `<Suspense fallback={...}>` -> build error!

12. INTERVIEW POINTS
1. **`<Link>` vs `useRouter()`**: Prefer `<Link>` for clickable links (better SEO,
   prefetching, accessibility); use `useRouter()` for programmatic redirects after
   events/API actions.
2. What does `router.refresh()` do? Re-fetches Server Components for the current
   route while preserving client React state!

13. QUICK REVISION
- Import navigation hooks from `"next/navigation"`, NOT `"next/router"`.
- Wrap Client Components using `useSearchParams()` in `<Suspense>` for static builds.
- Use `<Link>` for links; `router.push()` / `router.replace()` for programmatic redirects.

14. PRACTICE EXERCISES
1. Add a "Logout" button that calls `router.replace("/login")` and explain why `replace` is better than `push`.
2. Wrap `<ProductToolbar />` in `<Suspense>` to avoid Next.js build warnings.
*/
