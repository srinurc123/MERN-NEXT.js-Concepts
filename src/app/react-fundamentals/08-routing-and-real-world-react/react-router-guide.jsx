"use client";

// ============================================================
// A. CONCEPT NAME: React Router Guide (`BrowserRouter`, `Routes`, `Link`, Hooks)
// ============================================================

/*
B. WHAT IS IT?
In standalone React apps (Vite/CRA), **React Router** (`react-router-dom`) handles
multi-page navigation without full browser reloads:
- `<BrowserRouter>`: Wraps the app and syncs React with the browser URL.
- `<Routes>` & `<Route>`: Maps URL paths (`/users/:id`) to components.
- `<Link to="...">` / `<NavLink>`: Navigates without page refresh.
- Hooks: `useNavigate()` (programmatic redirect), `useParams()` (URL params like
  `:id`), `useLocation()` (current `pathname`, `search`, `state`).
- Nested Routes: Parent layout renders `<Outlet />` where child routes appear.

C. WHY DO WE NEED IT?
Essential for any SPA React interview (even if Next.js uses file-based routing,
React-only roles almost always test React Router!).

D. REAL-LIFE EXAMPLE
A building directory (`<Routes>`) inside an office lobby (`<BrowserRouter>`):
`<Link>` walks you straight to Room 42 (`/users/42`), `useParams()` reads `42`
off the door, and `<Outlet />` is the shared frame inside the dashboard wing.

E. SYNTAX
// Standard `react-router-dom` (v6/v7) setup:
// <BrowserRouter>
//   <Routes>
//     <Route path="/" element={<Home />} />
//     <Route path="/users/:id" element={<UserDetail />} />
//     <Route element={<ProtectedRoute />}>
//       <Route path="/dashboard" element={<DashboardLayout />}>
//         <Route index element={<Overview />} />
//         <Route path="settings" element={<Settings />} />
//       </Route>
//     </Route>
//     <Route path="*" element={<NotFound />} />
//   </Routes>
// </BrowserRouter>
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React from "react";

// Example 1: Practical React Router Components Reference (without requiring `react-router-dom` install in Next.js)
/*
import { Link, Outlet, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";

function Navbar() {
  return (
    <nav>
      <Link to="/">Home</Link>
      <Link to="/products/42">Product 42</Link>
      <Link to="/dashboard">Dashboard</Link>
    </nav>
  );
}

function ProductDetail() {
  const { id } = useParams();         // Reads `:id` -> "42"
  const navigate = useNavigate();     // Programmatic navigation
  const location = useLocation();     // { pathname, search, state }

  return (
    <div>
      <h2>Product #{id}</h2>
      <p>Current path: {location.pathname}</p>
      <button onClick={() => navigate("/cart")}>Go to Cart</button>
    </div>
  );
}

function DashboardLayout() {
  return (
    <div>
      <aside>Sidebar</aside>
      <main><Outlet /></main> // Nested child routes render right here!
    </div>
  );
}

function ProtectedRoute({ user }) {
  const location = useLocation();
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <Outlet />;
}
*/

// Example 2: Lightweight Concept Summary Component
export function ReactRouterCheatSheet() {
  const items = [
    ["BrowserRouter", "Root wrapper connecting app to History API"],
    ["Routes / Route", "Matches URL path to JSX element (supports `*` for 404)"],
    ["Link / NavLink", "Client-side navigation (NavLink adds active styling)"],
    ["useParams()", "Reads dynamic segments like `/users/:id`"],
    ["useNavigate()", "Programmatic redirect after login or form submit"],
    ["useLocation()", "Reads current pathname, query string, and route state"],
    ["Outlet", "Placeholder in parent layout where nested child route renders"],
  ];

  return (
    <ul>
      {items.map(([api, desc]) => (
        <li key={api}><strong>{api}</strong>: {desc}</li>
      ))}
    </ul>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. `<BrowserRouter>` listens to URL changes via the browser History API.
2. `<Routes>` picks the best matching `<Route>` (`path="/users/:id"` or `*` fallback).
3. `useParams()` extracts `{ id }`; `<Outlet />` renders matched nested routes;
   `<Navigate to="/login" replace />` redirects unauthorized users without adding
   a broken entry to browser history!

H. COMMON MISTAKES
- Mistake 1: Using `<a href="/about">` instead of `<Link to="/about">` (causes full page reload!).
- Mistake 2: Calling `navigate("/login")` directly during render instead of returning
  `<Navigate to="/login" replace />` or calling `navigate` inside `useEffect`/event handler.
- Mistake 3: Forgetting `replace` on login redirect (pressing browser Back button sends user back to protected page loop!).

I. WHEN SHOULD I USE IT?
In React SPA projects (Vite + React). In Next.js projects, use Next.js App Router
(`app/` folders, `next/link`, `useRouter`, `useParams`, `usePathname`) instead!

J. IMPORTANT INTERVIEW POINTS
1. What is `<Outlet />` in React Router? A placeholder inside a parent layout
   route where nested child routes render.
2. `navigate("/login")` vs `navigate("/login", { replace: true })`: `replace: true`
   replaces the current history entry so hitting the Back button won't loop back.
3. How do you redirect back to where the user came from after login? Pass
   `state={{ from: location }}` on `<Navigate>`, then read `location.state?.from?.pathname || "/"`.

K. QUICK REVISION
- Wrap app in `<BrowserRouter>`, match with `<Routes>` / `<Route>`, link with `<Link>`.
- Read dynamic `:id` via `useParams()`; navigate programmatically via `useNavigate()`.
- Render nested routes with `<Outlet />`; guard private routes with `<Navigate replace />`.

L. PRACTICE QUESTIONS
1. How do you define a 404 catch-all route in React Router? (`<Route path="*" element={<NotFound />} />`)
2. Why pass `replace` when redirecting an unauthenticated user to `/login`?
*/
