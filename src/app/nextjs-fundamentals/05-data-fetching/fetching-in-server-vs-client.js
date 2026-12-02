// ============================================================
// 1. CONCEPT NAME: Data Fetching in Server vs Client Components
// ============================================================

/*
2. WHAT IS IT?
In Next.js App Router, you can fetch data in two places:
1. **Server Components (Preferred default)**: Make the component `async` and
   `await fetch(...)` or query a database directly on the server.
2. **Client Components**: Fetch inside `useEffect` (or TanStack Query / SWR) or
   pass a Server Component promise via React 19's `use(promise)` hook!

3. WHY DO WE NEED IT?
Fetching in Server Components eliminates client loading waterfalls, hides API
secrets, keeps heavy fetching logic off the browser bundle, and works great for SEO!

4. WHAT PROBLEM DOES IT SOLVE?
Instead of: HTML loads -> JS downloads -> `useEffect` fires -> spinner -> data appears,
Server Components fetch on the server and ship ready HTML immediately!

5. SIMPLE REAL-LIFE ANALOGY
Server fetching = waiter brings your food right when you sit down.
Client fetching = sitting down, reading an empty menu, calling the kitchen yourself,
and waiting!

6. SYNTAX
// Server Component:
export default async function PostsPage() {
  const res = await fetch("https://api.example.com/posts");
  const posts = await res.json();
  return <ul>{posts.map((p) => <li key={p.id}>{p.title}</li>)}</ul>;
}
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import React from "react";

// Example 1: Async Server Component Fetching + Request Memoization
export async function ServerPostsList() {
  // Note: Next.js automatically deduplicates identical GET `fetch(url)` calls
  // within the SAME render pass (Request Memoization)!
  const posts = [
    { id: 1, title: "Server Components Guide" },
    { id: 2, title: "Streaming with Suspense" },
  ];

  return (
    <ul>
      {posts.map((post) => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  );
}

// Example 2: Passing a Promise from Server Component -> Client Component (`React.use()`)
/*
// Server page.js:
import { Suspense } from "react";
import { ClientPosts } from "./ClientPosts";
export default function Page() {
  const postsPromise = fetch("https://api.example.com/posts").then((r) => r.json()); // Do NOT await here!
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <ClientPosts postsPromise={postsPromise} />
    </Suspense>
  );
}

// ClientPosts.js ("use client"):
"use client";
import { use } from "react"; // React 19 `use()` unwraps the Promise cleanly!
export function ClientPosts({ postsPromise }) {
  const posts = use(postsPromise);
  return <ul>{posts.map((p) => <li key={p.id}>{p.title}</li>)}</ul>;
}
*/

/*
8. STEP-BY-STEP CODE EXPLANATION
- Server Component runs `await` directly on the server without `useEffect` or `useState`.
- In React 19 + Next.js 16, you can also start a fetch on the server (without `await`)
  and pass the Promise down to a Client Component using `React.use(promise)` inside `<Suspense>`!

9. EXPECTED OUTPUT
Server-rendered list arrives in initial HTML with zero client `useEffect` waterfall.

10. REAL-WORLD USAGE
- Server Components: Initial page data, SEO content, private DB queries.
- Client Components: Polling, infinite scroll, live autocomplete, user-triggered filters.

11. COMMON MISTAKES
- Mistake: Creating an internal API `/api/posts` route ONLY to `fetch("http://localhost:3000/api/posts")`
  from a Server Component! Just call your database/data function directly in the Server Component!

12. INTERVIEW POINTS
1. Server-side fetching vs Client-side fetching: Server fetching runs before/during
   HTML streaming (better SEO, no waterfall, secrets safe); Client fetching runs
   after hydration in browser (good for live user-triggered updates/polling).
2. What is Request Memoization in Next.js? Identical `GET` `fetch()` calls during
   one render pass (e.g., `generateMetadata` and `page.js` fetching the same URL)
   are automatically deduplicated into 1 network call!

13. QUICK REVISION
- Fetch initial data in `async` Server Components whenever possible.
- Never fetch your own Route Handler from a Server Component—call the data function directly.
- Identical `GET` fetches in one render pass are memoized automatically.

14. PRACTICE EXERCISES
1. Explain why calling `getUser()` in both `layout.js` and `page.js` with `fetch` makes only 1 HTTP call.
2. When IS client-side fetching (`useEffect` or TanStack Query) the better choice?
*/
