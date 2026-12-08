/*
===============================================================================
  FILE: 03-layouts-and-navigation.js
  TOPICS: Nested Layouts vs Templates, Shared UI, Link, useRouter, usePathname, redirect, Prefetching
  TARGET VERSIONS: Next.js 16.4.6 (App Router) & React 19.3.0
  QUESTIONS:
    5. Nested layouts, templates and shared UI
    6. Link, useRouter, usePathname, redirect and prefetching
===============================================================================
*/

// ============================================================================
// QUESTION 5: Nested layouts, templates and shared UI (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests understanding of how Next.js preserves layout state across navigations,
   the difference between `layout.js` and `template.js`, and why `layout.js` does NOT
   re-mount when switching sibling routes.

3. What problem it solves:
   Keeps persistent UI (sidebars, audio players, search inputs) alive without flickering
   across route changes (`layout.js`), while giving you an opt-in fresh-mount boundary
   (`template.js`) when you need animations or per-page `useEffect` tracking on every navigation.

4. Explanation in simple English:
   - **`layout.js`**: Wraps child segments and **persists across navigations**. Its React state,
     scroll position, and `useEffect(..., [])` stay intact when navigating from `/shop/a` to `/shop/b`.
   - **`template.js`**: Looks identical (`export default function Template({ children })`),
     EXCEPT Next.js creates a **brand-new component instance** on EVERY navigation!
     - Child state resets, DOM re-mounts, CSS enter animations re-trigger, and `useEffect(..., [])` re-runs!
   - **Nesting**: `app/layout.js` wraps `app/shop/layout.js` which wraps `app/shop/page.js`.
   - *Important*: A `layout.js` **cannot** pass props directly down to `{children}` (page) and **does not receive `searchParams`** (because layouts don't re-render when query strings change!).

5. Code: Nested `layout.js` (persistent state) vs `template.js` (remounts on navigation)

Folder structure:
  app/
  ├── layout.js                  # Root Layout (<html>, <body>)
  └── shop/
      ├── layout.js              # Persistent Shop Sidebar (keeps search input text!)
      ├── template.js            # Remounts on every /shop/* navigation (re-runs animation/tracking!)
      ├── page.js                # /shop
      └── [id]/page.js           # /shop/1, /shop/2

// app/shop/layout.js (Server Component wrapping a small Client search widget)
import Link from "next/link";
import SidebarSearch from "./SidebarSearch";

export default function ShopLayout({ children }) {
  return (
    <div style={{ display: "flex", gap: 16 }}>
      <aside>
        <SidebarSearch />
        <nav style={{ display: "grid", gap: 4 }}>
          <Link href="/shop/1">Product 1</Link>
          <Link href="/shop/2">Product 2</Link>
        </nav>
      </aside>
      <main>{children}</main>
    </div>
  );
}

// app/shop/SidebarSearch.js
"use client";
import { useState } from "react";
export default function SidebarSearch() {
  // Typed text SURVIVES navigating between /shop/1 and /shop/2 because it lives inside layout.js!
  const [query, setQuery] = useState("");
  return <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Persistent filter..." />;
}

// app/shop/template.js (Re-mounts a fresh DOM wrapper & re-runs useEffect on EVERY route switch!)
"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function ShopTemplate({ children }) {
  const pathname = usePathname();
  useEffect(() => {
    // Fires reliably on EVERY visit across /shop/1 -> /shop/2!
    console.log("Page view tracked by template:", pathname);
  }, [pathname]);

  return <div className="fade-in-on-route-change">{children}</div>;
}

6. How it works / flow:
   - Navigate `/shop/1` -> `/shop/2`:
     - `ShopLayout` & `SidebarSearch` stay **mounted** (zero state reset!).
     - `ShopTemplate` gets a new key internally from Next.js, unmounts the old instance, and mounts a fresh `ShopTemplate` + `/shop/2` page.

7. Edge cases and gotchas:
   - **WRONG assumption: reading `searchParams` inside `layout.js`**: Layouts do NOT receive `searchParams` as props (because layouts don't re-render on `?page=2` client transitions!). Read `searchParams` in `page.js` or use `useSearchParams()` in a Client Component inside the layout!
   - **Dynamic `params` inside `layout.js`**: A `layout.js` CAN receive `await params` for segments at or above its own level (e.g., `app/shop/[category]/layout.js` receives `category`), NOT child dynamic params below it!
   - **Active link highlighting in a Server `layout.js`**: Because `layout.js` is a Server Component and doesn't re-render on client navigation, extract the nav links into a small `"use client"` component using `usePathname()`.

8. Performance, SEO and security notes:
   - Persistent layouts perform **partial rendering**: navigating `/shop/1 -> /shop/2` only fetches and swaps the inner `page.js` RSC payload, keeping the outer shell cached and instant!
   - Note: Because `layout.js` stays mounted across sibling routes, don't put per-page auth checks ONLY inside a shared `layout.js`! (Next.js recommends checking auth inside each `page.js` / Data Access Layer.)

9. Sample usage:
   - Type `"shoes"` inside `SidebarSearch`, click `Product 1` -> `Product 2`: the `"shoes"` text stays untouched in `layout.js`, while `template.js` logs each page view cleanly.

10. Common follow-up questions:
    - Q: Why shouldn't you rely ONLY on a parent `layout.js` for page-level authentication checks?
      A: During client-side navigation between child routes, `layout.js` does NOT re-render/re-execute on the server—and Next.js renders layouts and pages concurrently! Always verify auth in your Data Access Layer / each protected `page.js` + `proxy.js`.
    - Q: When should you use `template.js` over `layout.js`?
      A: Use `template.js` when you want state reset, CSS entry animations, or per-route feedback/effects on every navigation; use `layout.js` everywhere else.
    - Q: Can a `layout.js` share state with `page.js`?
      A: Not via `{children}` props directly; instead wrap `{children}` in a Client Context Provider inside `layout.js` or store state in URL `searchParams`.

11. Mistakes to avoid:
    - Expecting `useEffect(..., [])` inside `layout.js` to re-run on every child route change.
    - Relying on `layout.js` alone to gate security for child routes.

12. One-line answer:
    "Nested `layout.js` files persist state and UI across child route changes (enabling partial rendering), whereas `template.js` creates a fresh instance that resets state and re-runs effects on every navigation."
*/


// ============================================================================
// QUESTION 6: Link, useRouter, usePathname, redirect and prefetching (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests client vs server navigation APIs, knowing why `<Link>` beats `<a>` and
   `router.push`, how automatic prefetching works in production vs dev, and the difference
   between `redirect()` and `permanentRedirect()`.

3. What problem it solves:
   Provides instant SPA-like client transitions without full browser reloads while
   keeping Server Component rendering and clean HTTP redirects.

4. Explanation in simple English:
   - **`<Link href="/about">`** (`next/link`): primary way to navigate! Prefetches the route in the
     background when visible in the viewport (in **production** builds!), updates URL, and swaps
     ONLY changed segments without full page reload.
   - **`useRouter()`** (`next/navigation` — Client Components ONLY): imperative navigation after
     an action (`router.push("/dashboard")`, `router.replace("/login")`, `router.back()`, `router.refresh()` to re-fetch Server Components without losing client state!).
   - **`usePathname()`** (`next/navigation` — Client Components ONLY): returns current pathname (`"/blog/1"`), ideal for active nav links.
   - **`redirect("/login")`** (`next/navigation` — Server Components, Server Actions, Route Handlers):
     throws a special Next.js control-flow error to redirect! (`redirect` = 307/303 temporary; `permanentRedirect` = 308 permanent).
   - **Prefetching**: Enabled by default on `<Link>` (`prefetch={true/null}`) in production (`next start`);
     pass `prefetch={false}` on huge lists of 500 links or logout links!

5. Code: Client NavBar (`Link` + `usePathname` + `useRouter`) + Server `redirect`

Folder structure:
  app/
  ├── components/
  │   └── NavBar.js         # Client Component: Link, usePathname, useRouter
  └── profile/
      └── page.js           # Server Component: redirect()

// app/components/NavBar.js
"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function NavBar() {
  const pathname = usePathname();
  const router = useRouter();

  const links = [
    { href: "/", label: "Home" },
    { href: "/dashboard", label: "Dashboard" },
    { href: "/archive", label: "Archive (No Prefetch)", noPrefetch: true },
  ];

  return (
    <nav style={{ display: "flex", gap: 12, alignItems: "center" }}>
      {links.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            // Disable prefetch on rarely-clicked heavy routes if needed
            prefetch={item.noPrefetch ? false : undefined}
            aria-current={isActive ? "page" : undefined}
            style={{ fontWeight: isActive ? "bold" : "normal" }}
          >
            {item.label}
          </Link>
        );
      })}
      {/* Use router.refresh() to re-run Server Components for the current route while keeping Client state! */}
      <button type="button" onClick={() => router.refresh()}>
        Refresh Server Data
      </button>
    </nav>
  );
}

// app/profile/page.js (Server Component)
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function ProfilePage() {
  const cookieStore = await cookies(); // Async in Next.js 15/16!
  const session = cookieStore.get("session")?.value;

  // WRONG WAY: Calling `redirect("/login")` inside a `try { ... } catch (err) { ... }` block!
  // `redirect()` works by throwing a special Next.js error (`NEXT_REDIRECT`); catching it swallows the redirect!
  // RIGHT WAY: Call `redirect()` OUTSIDE try/catch (or rethrow non-app errors)!
  if (!session) {
    redirect("/login");
  }

  return <h1>Welcome back!</h1>;
}

6. How it works / flow:
   - **Prefetching**: In production, `<Link>` uses `IntersectionObserver` to prefetch static routes completely (or up to the first `loading.js` boundary for dynamic routes, and partial shells with `partialPrefetching` in Next 16) when the link enters the viewport!
   - **Soft Navigation**: Clicking `<Link>` checks the client-side Router Cache, merges any streamed RSC segments, and updates browser history without reloading CSS/JS.
   - **`redirect()`**: Throws a `NEXT_REDIRECT` exception caught by Next.js's server/action handler to return an HTTP 307 (or 303 after Server Action POST).

7. Edge cases and gotchas:
   - **`redirect()` inside `try / catch`**: The #1 Server Action/Component bug! Always call `redirect()` *after* `try/catch`!
   - **`prefetch` doesn't run in `next dev`**: Only testable in `npm run build && npm run start`!
   - **`<Link href="/api/logout">` or dangerous GET endpoints**: Prefetching can accidentally trigger a `GET` endpoint before the user even clicks! Use `<button>` + `POST`/Server Action for mutations, or `prefetch={false}`.

8. Performance, SEO and security notes:
   - `<Link>` produces real `<a href="...">` HTML tags (crawlable by Googlebot!) and gives instant perceived navigation via prefetching.
   - Prefer `<Link>` over `onClick={() => router.push(...)}` for accessibility (middle-click open-in-new-tab, hover preview, screen readers) and SEO.

9. Sample usage:
   - Build and start (`npm run build && npm run start`), open DevTools Network tab, and watch `<Link>` prefetch `/dashboard` automatically as it enters the viewport.

10. Common follow-up questions:
    - Q: What does `router.refresh()` do vs `window.location.reload()`?
      A: `router.refresh()` re-fetches RSC payloads from the server for the current route and seamlessly merges updates WITHOUT wiping React client state or browser scroll; `window.location.reload()` nukes everything with a hard reload.
    - Q: How much of a dynamic route does `<Link>` prefetch by default?
      A: Without `loading.js`, static routes are fully prefetched; dynamic routes prefetch down to the nearest `loading.js` boundary (or static shell in Partial Prefetching) unless `prefetch={true}` is explicitly set.
    - Q: What is the difference between `redirect()` and `permanentRedirect()`?
      A: `redirect()` sends HTTP 307 (or 303 in Server Actions) for temporary redirects like auth gates; `permanentRedirect()` sends HTTP 308 (browsers & SEO crawlers cache it permanently!).

11. Mistakes to avoid:
    - Putting `redirect()` inside a `try/catch` block where `catch` handles it as an error.
    - Using `<a>` tags for internal navigation (triggers slow full-page reloads) or using `<div onClick={() => router.push(...)}>` instead of `<Link>` (hurts SEO & accessibility).

12. One-line answer:
    "Use `<Link>` (from `next/link`) for declarative, SEO-friendly, auto-prefetched SPA transitions; `useRouter`/`usePathname` (from `next/navigation`) for client-side imperative control; and `redirect()` on the server outside `try/catch` blocks."
*/
