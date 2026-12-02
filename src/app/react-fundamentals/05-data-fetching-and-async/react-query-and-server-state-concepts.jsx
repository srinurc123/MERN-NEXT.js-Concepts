"use client";

// ============================================================
// A. CONCEPT NAME: Server State & Why Libraries Like TanStack Query / SWR Exist
// ============================================================

/*
B. WHAT IS IT?
- Client State: UI state owned by the browser (`isModalOpen`, `darkMode`, `searchInput`).
- Server State: Remote data owned by your backend database (`users`, `orders`, `posts`).
Libraries like **TanStack Query (React Query)** or **SWR** manage server state
for you instead of writing raw `useEffect` + `useState` everywhere.

C. WHY DO WE NEED IT?
Raw `useEffect` fetching has no caching, no automatic retries, no request
deduplication (if 2 components ask for `/api/user`, it fetches twice!), and goes
stale when you switch tabs or mutate data.

D. REAL-LIFE EXAMPLE
Instead of driving to the grocery store every time you want milk (`useEffect` on
every mount), a smart fridge (`React Query`) keeps a cached bottle (`staleTime`),
shares it across the whole kitchen, and quietly restocks in the background.

E. SYNTAX
// Conceptual TanStack Query usage (no extra install needed to understand!):
// const { data, isLoading, error } = useQuery({
//   queryKey: ["user", userId],
//   queryFn: () => fetch(`/api/users/${userId}`).then((r) => r.json()),
// });
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useEffect, useState } from "react";

// Mini In-Memory Cache Demo showing WHY caching/deduplication matters!
const simpleCache = new Map();

export function CachedUserBadge({ userId }) {
  const [user, setUser] = useState(() => simpleCache.get(userId) ?? null);
  const [loading, setLoading] = useState(!simpleCache.has(userId));

  useEffect(() => {
    if (simpleCache.has(userId)) {
      setUser(simpleCache.get(userId));
      setLoading(false);
      return;
    }

    let ignore = false;
    setLoading(true);
    fetch(`/api/users/${userId}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        simpleCache.set(userId, data); // Cache for next mount!
        if (!ignore) setUser(data);
      })
      .catch((err) => console.error("User fetch failed:", err))
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => { ignore = true; };
  }, [userId]);

  if (loading) return <span>Loading...</span>;
  return <span>{user?.name}</span>;
}

/*
G. STEP-BY-STEP EXECUTION
1. First time `CachedUserBadge` mounts for `userId = 1`, `simpleCache` misses -> fetches and caches.
2. When navigating back to `userId = 1`, `simpleCache.has(1)` is true -> instant render!
3. Real libraries like TanStack Query add background refetching, mutations + cache
   invalidation (`queryClient.invalidateQueries`), retries, and pagination out of the box.

H. COMMON MISTAKES
- Mistake: Storing API responses inside Redux/Context manually with `useEffect`
  boilerplate instead of using Server Components (in Next.js) or TanStack Query / SWR.

I. WHEN SHOULD I USE IT?
- Small apps / learning: `useEffect` + custom `useFetch` hook is completely fine.
- Production React apps with many endpoints, caching, and mutations: TanStack Query or SWR.
- Next.js App Router: Fetch initial data directly in **Server Components** when possible!

J. IMPORTANT INTERVIEW POINTS
1. Difference between Client State and Server State?
   Client state is synchronous and owned locally; Server state is asynchronous,
   shared, and can become stale on the backend.
2. What problems does React Query / SWR solve over raw `useEffect`?
   Caching, request deduplication, automatic retries, stale-while-revalidate, and
   loading/error state management.

K. QUICK REVISION
- Distinguish Client State (`useState`/Zustand) vs Server State (React Query/SWR/Next RSC).
- Raw `useEffect` doesn't cache, deduplicate, or auto-refresh stale API data.
- Production apps prefer Next.js Server Components or TanStack Query/SWR for API data.

L. PRACTICE QUESTIONS
1. If `<Header>` and `<Profile>` both call `useUser()` at the same time, what does
   TanStack Query do? (Deduplicates into ONE network request!)
2. What is cache invalidation after a `POST /todos` mutation?
*/
