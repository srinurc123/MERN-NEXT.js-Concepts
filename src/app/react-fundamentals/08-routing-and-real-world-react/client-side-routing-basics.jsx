"use client";

// ============================================================
// A. CONCEPT NAME: Client-Side Routing Basics (SPA vs Full Reload)
// ============================================================

/*
B. WHAT IS IT?
In a traditional website, clicking `<a href="/about">` makes the browser throw away
the page and download everything again from the server.
In a React SPA (React Router) or Next.js App Router, **Client-Side Routing**
updates the browser URL (History API) and swaps only the page component WITHOUT
a full page reload—keeping navbar state, smooth transitions, and fast navigation!

C. WHY DO WE NEED IT?
Instant navigation between `/`, `/products/42`, and `/checkout` without losing
in-memory app state or reloading JavaScript bundles.

D. REAL-LIFE EXAMPLE
Flipping channels on a smart TV (`<Link>`) vs unplugging the TV and rebooting it
every time you switch channels (`<a>` full reload).

E. SYNTAX
// React Router: <Link to="/products/42">View</Link> + useParams() + useNavigate()
// Next.js App Router: <Link href="/products/42">View</Link> + useParams() + useRouter()
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useState } from "react";

// Minimal Runnable SPA Router Simulation (shows how Link, dynamic params, & 404 work!)
export function MiniSpaRouterDemo() {
  const [path, setPath] = useState("/");

  function navigate(to) {
    setPath(to);
  }

  // Dynamic route matching: `/users/:id`
  const userMatch = path.match(/^\/users\/([^/]+)$/);

  return (
    <div>
      <nav>
        <button onClick={() => navigate("/")}>Home</button>
        <button onClick={() => navigate("/users/42")}>User 42</button>
        <button onClick={() => navigate("/settings")}>Settings</button>
      </nav>

      <main>
        {path === "/" && <h2>Home Page</h2>}
        {userMatch && <h2>User Profile ID: {userMatch[1]}</h2>}
        {path === "/settings" && <h2>Account Settings</h2>}
        {path !== "/" && !userMatch && path !== "/settings" && <h2>404 - Not Found</h2>}
      </main>
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. Clicking `"User 42"` updates `path` to `"/users/42"` (in real routers, via
   `window.history.pushState` + `<Link>`).
2. The router matches `/users/:id`, extracts `"42"` (`useParams()`), and renders
   only `<main>` without reloading `<nav>` or the whole document!

H. COMMON MISTAKES
- Mistake 1: Using `<a href="/dashboard">` for internal links in React/Next.js—triggers
  a slow full-page reload and wipes React state! Always use `<Link>`.
- Mistake 2: Putting data fetching logic only once on mount without watching route
  param `[id]` in `useEffect` -> navigating `/users/1` -> `/users/2` still shows user 1!

I. WHEN SHOULD I USE IT?
In every multi-page React app (using React Router in Vite/SPA or built-in Next.js
file-based routing + `next/link` + `useRouter`).

J. IMPORTANT INTERVIEW POINTS
1. `<Link>` vs `<a>`: `<Link>` prevents full browser reload and swaps views via JS
   History API; `<a>` triggers a full HTTP page refresh (use `<a>` for external URLs).
2. How do you navigate programmatically after form login?
   `navigate("/dashboard")` (React Router `useNavigate()`) or `router.push("/dashboard")` (Next.js `useRouter()`).
3. What is a dynamic route? A parameterized path like `/products/:id` (or Next.js
   `app/products/[id]/page.jsx`) read via `useParams()`.

K. QUICK REVISION
- Use `<Link>` for internal navigation; use `<a>` for external sites.
- Client-side routing uses the History API to swap components without full reload.
- Always include dynamic route params (`[id]`) in `useEffect` dependencies.

L. PRACTICE QUESTIONS
1. Why did navigating from `/posts/1` to `/posts/2` keep showing Post 1?
   (Answer: `useEffect(..., [])` missed `[postId]` in dependencies!)
2. When SHOULD you still use a normal `<a href="..." target="_blank" rel="noreferrer">`?
   (External links!)
*/
