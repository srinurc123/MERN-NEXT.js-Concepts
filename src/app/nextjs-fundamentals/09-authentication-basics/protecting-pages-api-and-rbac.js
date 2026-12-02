// ============================================================
// 1. CONCEPT NAME: Protecting Pages, API Route Handlers & Server-Side RBAC
// ============================================================

/*
2. WHAT IS IT?
**Defense in Depth** in Next.js:
1. **Protected Pages (Server Components)**: Check `session` on the server and call
   `redirect("/login")` BEFORE fetching/rendering private data.
2. **Protected Route Handlers (`route.js`)**: Check `session` and return `401`
   or `403` JSON BEFORE reading/mutating DB records.
3. **Role-Based Access Control (RBAC)**: Verify `session.role` (e.g. `"admin"` vs
   `"member"`) on the server—never rely solely on hiding UI buttons in the client!

3. WHY DO WE NEED IT?
Client-side `useEffect` redirects flash private content briefly and leave APIs/Server
Actions wide open to direct HTTP requests.

4. WHAT PROBLEM DOES IT SOLVE?
Ensures private pages, API endpoints, and admin actions are genuinely secure.

5. SIMPLE REAL-LIFE ANALOGY
Putting a lock on BOTH the building gate (`proxy.js`) AND the actual vault door
(Server Component / Route Handler / Server Action)!

6. SYNTAX
// Protected Route Handler:
export async function DELETE(req, { params }) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  // Safe to proceed!
}
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import React from "react";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { getCurrentSession } from "./auth-concepts-and-sessions";

// Example 1: Protected Server Component Page (`app/dashboard/page.js`)
export default async function ProtectedDashboardPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login"); // Redirects on server before any private HTML renders!
  }

  return (
    <main>
      <h1>Dashboard</h1>
      <p>Signed in as {session.name} (Role: {session.role})</p>
    </main>
  );
}

// Example 2: Protected Admin API Route Handler (`app/api/admin/users/route.js`)
export async function DELETE() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  if (session.role !== "admin") {
    return NextResponse.json({ error: "Admin role required" }, { status: 403 });
  }

  return NextResponse.json({ deleted: true }, { status: 200 });
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- `ProtectedDashboardPage` runs `getCurrentSession()` on the server and redirects
  unauthenticated visitors before touching private data.
- `DELETE` returns `401` if unauthenticated, `403` if logged in without `"admin"` role.

9. EXPECTED OUTPUT
Unauthenticated visitor to `/dashboard` redirects to `/login`; non-admin `DELETE`
gets `403 Admin role required`.

10. REAL-WORLD USAGE
Dashboards, user settings, billing pages, admin CRUD APIs.

11. COMMON MISTAKES
- Mistake: Checking auth ONLY in `app/dashboard/layout.js` expecting child pages
  to be protected! Layouts in Next.js do NOT always re-run on soft navigation and
  child pages render in parallel—ALWAYS check `getCurrentSession()` inside the
  page/data layer itself (React cache/memoization makes repeated checks free!).

12. INTERVIEW POINTS
1. Why shouldn't you put your ONLY auth check inside `layout.js`?
   On partial client navigations, layouts don't re-render, and sibling pages/parallel
   routes execute independently—always verify auth at the page and data/API boundary!
2. Limitations of client-side route protection: Flashes UI, can be bypassed by disabling
   JS or calling APIs directly with `curl`/Postman.

13. QUICK REVISION
- Verify auth on the server inside pages, Route Handlers, and Server Actions.
- Don't rely on `layout.js` or client `useEffect` alone for security.
- Return `401` (not logged in) vs `403` (missing role/permission).

14. PRACTICE EXERCISES
1. Write a reusable `requireRole("admin")` server helper throwing/returning 403.
2. Explain why `proxy.js` (Middleware) + per-route server checks work best together.
*/
