// ============================================================
// 1. CONCEPT NAME: Authentication vs Authorization & Session Basics in Next.js
// ============================================================

/*
2. WHAT IS IT?
- **Authentication (AuthN)**: Verifying WHO the user is ("Login with email/password -> valid session").
- **Authorization (AuthZ)**: Checking WHAT that user is allowed to do ("Is this
  user an `admin`, or the owner of Order #42?").
- **Sessions in Next.js**: Storing a signed token or opaque session ID inside an
  **`HttpOnly` cookie** so the server identifies the user on every request.

3. WHY DO WE NEED IT?
Hiding a "Delete" button in Client UI does NOT stop someone from calling your
Server Action or Route Handler directly! Every protected page and mutation must
verify both Authentication and Authorization on the server.

4. WHAT PROBLEM DOES IT SOLVE?
Protects private user data and admin operations from unauthorized access.

5. SIMPLE REAL-LIFE ANALOGY
- Authentication: Airport passport check ("Who are you?").
- Authorization: Boarding pass check ("Your ticket is Economy, not First Class Lounge!").

6. SYNTAX
// Verify session on the server in Server Components / Server Actions / Route Handlers:
const session = await getSession();
if (!session) redirect("/login");
if (session.role !== "admin") return <p>403 Forbidden</p>;
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import React from "react";
import { cookies } from "next/headers";

// Example 1: Server-Side Data Access Layer (DAL) Session Helper
export async function getCurrentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("session_token")?.value;
  if (!token) return null;

  // In real apps: verify signed JWT or look up session ID in database!
  return { userId: "u1", name: "Asha", role: "member" };
}

// Example 2: Server Component Checking Both AuthN and AuthZ
export async function AdminPanelServerCheck() {
  const session = await getCurrentSession();

  if (!session) {
    return <p>Please log in first (401 Unauthenticated).</p>;
  }
  if (session.role !== "admin") {
    return <p>Access denied: Admins only (403 Forbidden).</p>;
  }
  return <h2>Welcome Admin, {session.name}</h2>;
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- `getCurrentSession()` reads the cookie on the server (`await cookies()`).
- `AdminPanelServerCheck` verifies `session` exists (Authentication) AND checks
  `session.role === "admin"` (Authorization) before rendering admin UI.

9. EXPECTED OUTPUT
If `session.role` is `"member"`, renders `"Access denied: Admins only (403 Forbidden)."`.

10. REAL-WORLD USAGE
Centralize session verification in a `lib/auth.js` helper called inside Server
Components, Server Actions, and Route Handlers.

11. COMMON MISTAKES
- Mistake 1: Checking `if (user)` ONLY in a `"use client"` wrapper (`useEffect`
  redirect)—the server already sent the page HTML, and APIs remain unprotected!
- Mistake 2: Relying ONLY on `proxy.js` / `middleware.js` without checking `getCurrentSession()`
  inside Server Actions and Route Handlers!

12. INTERVIEW POINTS
1. Authentication vs Authorization: Confirming identity (`401`) vs checking permissions (`403`).
2. Why isn't client-side route protection enough? Client JS can be bypassed, and
   Server Components/Actions/APIs are directly reachable over HTTP.

13. QUICK REVISION
- AuthN = who you are (`401`); AuthZ = what you can do (`403`).
- Verify sessions on the server right before fetching or mutating data.
- Centralize session checks in one server helper (`getCurrentSession`).

14. PRACTICE EXERCISES
1. What HTTP status code represents Unauthenticated vs Unauthorized/Forbidden? (`401` vs `403`)
2. Explain why a `"use client"` auth check alone is insecure.
*/
