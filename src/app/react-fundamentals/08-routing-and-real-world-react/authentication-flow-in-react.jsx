"use client";

// ============================================================
// A. CONCEPT NAME: Authentication Flow & Protected Routes in React
// ============================================================

/*
B. WHAT IS IT?
An authentication flow manages:
1. Knowing whether the user is `loading`, `authenticated` (`user` object), or `guest` (`null`).
2. Wrapping private pages in a `<ProtectedRoute>` guard that redirects guests to `/login`.
3. Securely storing auth tokens (prefer `HttpOnly` cookies over `localStorage` when possible).

C. WHY DO WE NEED IT?
Users shouldn't see a flash of private `/dashboard` UI before being redirected,
and unauthenticated visitors must be sent cleanly to `/login`.

D. REAL-LIFE EXAMPLE
An airport security gate (`<ProtectedRoute>`): first wait while the scanner checks
your boarding pass (`isCheckingAuth`), then either let you into the lounge (`children`)
or send you back to the ticket counter (`/login`).

E. SYNTAX
function ProtectedRoute({ user, isCheckingAuth, children }) {
  if (isCheckingAuth) return <p>Checking session...</p>;
  if (!user) return <RedirectToLogin />;
  return children;
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useState } from "react";

function ProtectedRoute({ user, isCheckingAuth, onRedirectLogin, children }) {
  if (isCheckingAuth) return <p>Verifying session...</p>;
  if (!user) {
    return (
      <div>
        <p>Access denied. Please sign in.</p>
        <button onClick={onRedirectLogin}>Go to Login</button>
      </div>
    );
  }
  return children;
}

export function AuthFlowDemo() {
  const [user, setUser] = useState(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  React.useEffect(() => {
    const id = setTimeout(() => setIsCheckingAuth(false), 150);
    return () => clearTimeout(id);
  }, []);

  return (
    <div>
      {!user ? (
        <button onClick={() => setUser({ name: "Asha", role: "user" })}>
          Simulate Login
        </button>
      ) : (
        <button onClick={() => setUser(null)}>Logout</button>
      )}

      <ProtectedRoute
        user={user}
        isCheckingAuth={isCheckingAuth}
        onRedirectLogin={() => console.log("Redirect -> /login")}
      >
        <h3>Private Dashboard for {user?.name}</h3>
      </ProtectedRoute>
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. Before login, `user` is `null` -> `<ProtectedRoute>` blocks `<Private Dashboard>`
   and renders the login prompt / redirect.
2. Clicking "Simulate Login" sets `user` -> `<ProtectedRoute>` renders `children`.
3. Clicking "Logout" resets `user` to `null` -> immediately hides protected UI.

H. COMMON MISTAKES
- Mistake 1: Redirecting before `isCheckingAuth` finishes! When the page refreshes,
  `user` starts as `null` for 200ms while `/api/me` runs—if you don't wait for
  `isCheckingAuth === false`, logged-in users get kicked back to `/login` on refresh!
- Mistake 2: Thinking `<ProtectedRoute>` in React secures your backend! Anyone can
  call your API directly—ALWAYS verify auth/JWT/session on the backend server too!

I. WHEN SHOULD I USE IT?
In every app with login, user dashboards, role-based admin pages, or checkout.

J. IMPORTANT INTERVIEW POINTS
1. Why is `isCheckingAuth` (loading state) critical in `<ProtectedRoute>`? Prevents
   redirecting logged-in users on page refresh before session check completes.
2. Where should auth tokens be stored: `localStorage` vs `HttpOnly` Cookie?
   `HttpOnly` Cookies are safer against XSS attacks (JS cannot read them); `localStorage`
   is vulnerable if any XSS script runs on the page.

K. QUICK REVISION
- Handle 3 auth states: `checking`, `authenticated`, `unauthenticated`.
- Frontend `<ProtectedRoute>` is for UX; backend middleware is for real security.
- Prefer `HttpOnly` cookies for session tokens over `localStorage`.

L. PRACTICE QUESTIONS
1. Add a `requiredRole="admin"` prop to `ProtectedRoute` that shows `"403 Forbidden"`
   if `user.role !== requiredRole`.
2. Why does refreshing a page kick logged-in users to `/login` if `isCheckingAuth` starts `false`?
*/
