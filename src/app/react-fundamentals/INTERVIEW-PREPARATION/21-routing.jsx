"use client";

/*
===============================================================================
  FILE: 21-routing.jsx
  TOPICS: React Router (Routes, Nested Routes, Outlet, useParams, useNavigate), Protected Routes
  QUESTIONS:
   41. React Router basics: routes, nested routes, useParams, useNavigate
   42. Build a protected/private route
===============================================================================
*/

import React, { useState } from "react";
import {
  BrowserRouter,
  Link,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";

// ============================================================================
// QUESTION 41: React Router basics: routes, nested routes, useParams, useNavigate (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests client-side SPA navigation without full page reloads, dynamic URL params
   (`:userId`), shared layout routes with `<Outlet />`, and programmatic navigation.

3. What problem it solves:
   Maps browser URLs to nested React views (e.g., `/dashboard/users/42`) so pages
   are bookmarkable, shareable, and support browser Back/Forward buttons cleanly.

4. Explanation in simple English:
   - **`<BrowserRouter>`**: listens to the browser's History API (`window.location`).
   - **`<Routes>` & `<Route>`**: picks the best-matching route for the current URL.
   - **Nested Routes & `<Outlet />`**: a parent `<Route element={<DashboardLayout />}>`
     renders shared navigation/sidebar, and `<Outlet />` acts as the placeholder slot
     where the matching child route renders!
   - **`useParams()`**: reads dynamic URL segments like `/users/:id` -> `{ id: "42" }`.
   - **`useNavigate()`**: navigates in JS after an action (e.g., `navigate("/dashboard")`
     after submitting a form, or `navigate(-1)` to go back).
*/

// 5. Code: Complete React Router App with Nested Routes, <Outlet />, useParams & useNavigate

function Navbar() {
  return (
    <nav style={{ display: "flex", gap: 12, padding: 8, background: "#f1f5f9", marginBottom: 12 }}>
      {/* Use <Link> instead of <a href> so SPA navigation doesn't reload the whole page! */}
      <Link to="/">Home</Link>
      <Link to="/dashboard">Dashboard</Link>
      <Link to="/dashboard/users/42">User #42</Link>
      <Link to="/login">Login</Link>
    </nav>
  );
}

function HomePage() {
  const navigate = useNavigate();
  return (
    <div>
      <h4>Home Page</h4>
      <button type="button" onClick={() => navigate("/dashboard/users/7")}>
        Go Programmatically to User #7
      </button>
    </div>
  );
}

function DashboardLayout() {
  return (
    <div style={{ border: "1px dashed #94a3b8", padding: 10 }}>
      <h4>Dashboard Layout (Shared Header)</h4>
      <div style={{ display: "flex", gap: 10, marginBottom: 8 }}>
        <Link to="/dashboard">Overview</Link>
        <Link to="/dashboard/users/42">Profile #42</Link>
      </div>
      {/* Child route renders right here inside <Outlet /> */}
      <Outlet />
    </div>
  );
}

function DashboardOverview() {
  return <p style={{ margin: 0 }}>Dashboard Overview Stats</p>;
}

function UserDetailPage() {
  // Extracts `:id` from `/dashboard/users/:id`
  const { id } = useParams();
  const navigate = useNavigate();

  return (
    <div>
      <p style={{ margin: "0 0 6px" }}>
        Viewing User Profile ID: <strong>{id}</strong>
      </p>
      <button type="button" onClick={() => navigate(-1)}>
        Go Back
      </button>
    </div>
  );
}

/*
6. How it works / flow:
   - Navigating to `/dashboard/users/42`: `<Routes>` matches parent `/dashboard` -> renders `<DashboardLayout />`,
     and matches child `users/:id` -> injects `<UserDetailPage />` into `<Outlet />`.
   - Inside `UserDetailPage`: `useParams()` returns `{ id: "42" }`.
   - Clicking "Go Back": `navigate(-1)` pops one entry from browser history.

7. Edge cases and gotchas:
   - Using `<a href="/dashboard">` instead of `<Link to="/dashboard">` triggers a full browser page reload and wipes all React state!
   - Missing catch-all `<Route path="*" element={<NotFound />} />` leaves users staring at a blank screen on unknown URLs.
   - Child route paths inside nested `<Route>` are **relative** (`users/:id`, NOT `/users/:id` unless matching absolute root).

8. Performance notes:
   - Pair `<Route>` elements with `React.lazy` + `<Suspense>` so each route page downloads only when visited.

9. Sample usage:
   - Requires `react-router-dom` (v6/v7). Drop `<RoutingAndAuthDemo />` into `App.jsx` and click nav links to test routes.

10. Common follow-up questions:
    - Q: What is the difference between `<Link>` and `<NavLink>`?
      A: `<NavLink>` automatically receives an `{ isActive }` render prop / active class when its `to` URL matches the current location—ideal for highlighting active navbar links!
    - Q: How do you read query strings like `?sort=price&page=2`?
      A: Use `const [searchParams, setSearchParams] = useSearchParams();` (`searchParams.get("sort")`).
    - Q: When should you pass `navigate("/home", { replace: true })`?
      A: After login or redirect, `replace: true` replaces the current history entry so pressing Back doesn't bounce the user back to `/login`!

11. Mistakes to avoid:
    - Using `<a href="...">` instead of `<Link to="...">` for internal SPA routes.
    - Forgetting `<Outlet />` inside a parent layout route (child routes never appear!).

12. One-line answer:
    "React Router maps URLs to components using `<Routes>` and `<Route>`, renders nested child routes inside parent layouts via `<Outlet />`, reads dynamic segments with `useParams()`, and redirects programmatically with `useNavigate()`."
*/


// ============================================================================
// QUESTION 42: Build a protected/private route (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests authentication gating in client-side routing, redirecting unauthenticated
   users with `<Navigate replace />`, and preserving `location` so login redirects
   the user back to the exact page they originally wanted!

3. What problem it solves:
   Protecting `/dashboard`, `/settings`, or `/checkout` from logged-out visitors,
   while giving a seamless "log in and jump right back to where you were" UX.

4. Explanation in simple English:
   - **Basic version**: wrapper component checks `isAuthenticated`; if false, returns `<Navigate to="/login" replace />`, else renders `<Outlet />` (or `children`).
   - **Improved version**:
     1) Handles **auth loading state** (`isCheckingAuth`) so it doesn't flash-redirect to `/login` before verifying the session token!
     2) Passes `state={{ from: location }}` to `<Navigate>` so `LoginPage` can send the user right back to `location.pathname` after login!
     3) Supports role-based access (`allowedRoles` -> shows 403 Unauthorized if logged in without permission).
*/

// 5a. Basic Protected Route wrapper
function BasicProtectedRoute({ isAuthenticated, children }) {
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children || <Outlet />;
}

// 5b. Improved Protected Route (Loading guard, Role check, Preserves original `from` URL)
function ProtectedRoute({ user, isCheckingAuth = false, allowedRoles, redirectTo = "/login" }) {
  const location = useLocation();

  // Wait for auth check before redirecting so logged-in users don't get bounced on refresh
  if (isCheckingAuth) {
    return <p aria-busy="true">Checking session...</p>;
  }

  if (!user) {
    // Save `location` in router state so LoginPage can redirect back after signing in
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div role="alert" style={{ color: "crimson", padding: 8 }}>
        403 Forbidden: Requires role [{allowedRoles.join(", ")}].
      </div>
    );
  }

  // Authorized: render nested protected route(s)
  return <Outlet />;
}

function LoginPage({ onLogin, currentUser, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  // Return to originally requested page (e.g. /dashboard/users/42), or fallback to /dashboard
  const returnPath = location.state?.from?.pathname || "/dashboard";

  if (currentUser) {
    return (
      <div>
        <p>Logged in as <strong>{currentUser.name}</strong> ({currentUser.role})</p>
        <button type="button" onClick={onLogout}>Log Out</button>
      </div>
    );
  }

  return (
    <div>
      <h4>Login Required</h4>
      <div style={{ display: "flex", gap: 8 }}>
        <button
          type="button"
          onClick={() => {
            onLogin({ name: "Aarav", role: "admin" });
            navigate(returnPath, { replace: true });
          }}
        >
          Sign In as Admin (redirects to {returnPath})
        </button>
        <button
          type="button"
          onClick={() => {
            onLogin({ name: "Guest", role: "viewer" });
            navigate(returnPath, { replace: true });
          }}
        >
          Sign In as Viewer
        </button>
      </div>
    </div>
  );
}

/*
6. How it works / flow:
   - Logged-out user visits `/dashboard/users/42`: `ProtectedRoute` sees `user === null` -> renders `<Navigate to="/login" state={{ from: location }} replace />`.
   - History entry is replaced cleanly (pressing Back doesn't loop back into protected route).
   - User clicks "Sign In as Admin": `onLogin` updates `user`, and `navigate(returnPath, { replace: true })` sends them straight to `/dashboard/users/42`!

7. Edge cases and gotchas:
   - Page refresh while token is still validating (`isCheckingAuth = true`): without the loading check, the app redirects to `/login` for 200ms before auth resolves!
   - **Security reminder**: Client-side Protected Routes are ONLY UX—never rely on React Router to hide sensitive data; the backend API MUST enforce JWT/session authorization!

8. Performance notes:
   - Grouping all protected routes under one parent `<Route element={<ProtectedRoute user={user} />}>` keeps routing DRY without wrapping every single page individually.

9. Sample usage:
   - Requires `react-router-dom`. Render `<RoutingAndAuthDemo />`, click `Dashboard` while logged out -> redirects to `/login`; click Sign In -> automatically jumps to `/dashboard`!

10. Common follow-up questions:
    - Q: Why pass `replace` on `<Navigate to="/login" replace />`?
      A: Without `replace`, `/dashboard` stays in browser history right before `/login`; hitting the Back button would revisit `/dashboard` and immediately redirect back to `/login` (trapping the user!).
    - Q: Does `<ProtectedRoute>` make the app secure by itself?
      A: No! Any user can inspect JS bundles in DevTools; real authorization must happen on the backend API.
    - Q: How do you protect routes in Next.js App Router instead of React Router?
      A: Check auth in `middleware.ts` (`NextResponse.redirect`) or inside async Server Components (`redirect("/login")` from `next/navigation`).

11. Mistakes to avoid:
    - Calling `navigate("/login")` directly during render instead of returning `<Navigate to="/login" replace />` (or navigating inside `useEffect`).
    - Forgetting `replace`, trapping the user in a Back-button redirect loop.

12. One-line answer:
    "Create a layout wrapper using `<Outlet />` that waits for auth loading, returns `<Navigate to=\"/login\" state={{ from: location }} replace />` when unauthenticated, and redirects back to `from` once signed in."
*/

export default function RoutingAndAuthDemo() {
  const [user, setUser] = useState(null);

  return (
    <BrowserRouter>
      <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto", border: "1px solid #ddd", padding: 12 }}>
        <h2>21 - React Router &amp; Protected Routes</h2>
        <p style={{ fontSize: 13, margin: "0 0 8px" }}>
          Auth status: <strong>{user ? `${user.name} (${user.role})` : "Logged out"}</strong>
          {user && (
            <button type="button" onClick={() => setUser(null)} style={{ marginLeft: 8 }}>
              Logout
            </button>
          )}
        </p>
        <Navbar />

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/login"
            element={
              <LoginPage
                currentUser={user}
                onLogin={setUser}
                onLogout={() => setUser(null)}
              />
            }
          />

          {/* Layout-level Protected Route protecting nested dashboard paths */}
          <Route element={<ProtectedRoute user={user} allowedRoles={["admin", "viewer"]} />}>
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<DashboardOverview />} />
              <Route path="users/:id" element={<UserDetailPage />} />
            </Route>
          </Route>

          {/* Example of BasicProtectedRoute usage */}
          <Route
            path="/basic-secret"
            element={
              <BasicProtectedRoute isAuthenticated={Boolean(user)}>
                <p>Secret Basic Content</p>
              </BasicProtectedRoute>
            }
          />

          <Route path="*" element={<p>404 - Page Not Found</p>} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
