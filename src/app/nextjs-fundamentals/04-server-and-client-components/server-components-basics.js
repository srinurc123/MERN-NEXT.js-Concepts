// ============================================================
// 1. CONCEPT NAME: Server Components Basics
// ============================================================

/*
2. WHAT IS IT?
In the Next.js App Router, **every component is a React Server Component (RSC)
by default** (no directive needed!).
Server Components execute ONLY on the server:
- Can be `async` and directly `await` databases, `fs`, or private APIs.
- Can safely use `process.env.DB_SECRET` (never shipped to the browser!).
- Send **ZERO component JavaScript** to the client bundle!

3. WHY DO WE NEED IT?
Smaller browser JS bundles, faster page loads, direct secure backend access,
and zero client-side loading waterfalls for initial data!

4. WHAT PROBLEM DOES IT SOLVE?
Removes the need to expose an extra `/api` endpoint + `useEffect` just to render
initial page data.

5. SIMPLE REAL-LIFE ANALOGY
A restaurant kitchen (`Server`) preparing the full plate and sending out the
ready food (`HTML`)—the customer doesn't need to carry the stove and recipe book
(`JS bundle`) home!

6. SYNTAX
// No "use client" needed! Server Component by default:
export default async function UsersPage() {
  const users = await fetchUsersFromDb();
  return <ul>{users.map((u) => <li key={u.id}>{u.name}</li>)}</ul>;
}
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import React from "react";

// Example 1: Async Server Component Fetching Data Directly
export default async function ServerUsersList() {
  // Runs strictly on server—safe to use server-only env vars or DB calls!
  const users = [
    { id: 1, name: "Asha" },
    { id: 2, name: "Vikram" },
  ];

  return (
    <section>
      <h2>Team Members (Rendered on Server)</h2>
      <ul>
        {users.map((u) => (
          <li key={u.id}>{u.name}</li>
        ))}
      </ul>
    </section>
  );
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- `async function ServerUsersList()` runs on the Node.js server.
- Only the rendered HTML/RSC payload goes to the browser; helper libraries used
  inside it (like Markdown parsers or DB clients) stay 100% off the client JS bundle!

9. EXPECTED OUTPUT
Renders the `<h2>` and `<ul>` cleanly with zero React hooks or client JS required.

10. REAL-WORLD USAGE
Layouts, pages, headers/footers, data fetching views, SEO content, reading DB/files.

11. COMMON MISTAKES
- Mistake: Trying to use `useState`, `useEffect`, `onClick`, or `window` inside a
  Server Component -> throws a clear Next.js error telling you to add `"use client"`!

12. INTERVIEW POINTS
1. What are the main benefits of React Server Components? Smaller client JS bundle,
   direct secure access to DB/secrets, better SEO/FCP, no client fetch waterfalls.
2. Can a Server Component be `async`? Yes! (Client Components CANNOT be `async`!)

13. QUICK REVISION
- All App Router components are Server Components by default.
- Server Components can be `async`, read DBs/files/secrets, and add 0 KB to client JS.
- Cannot use `useState`, `useEffect`, `onClick`, or browser `window`/`localStorage`.

14. PRACTICE EXERCISES
1. List 3 things you CAN do in a Server Component that you CANNOT do in a Client Component.
2. Explain why importing a 200KB date/markdown library in a Server Component doesn't slow down mobile JS download.
*/
