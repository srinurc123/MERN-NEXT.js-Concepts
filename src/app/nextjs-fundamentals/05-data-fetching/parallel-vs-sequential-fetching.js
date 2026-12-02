// ============================================================
// 1. CONCEPT NAME: Parallel vs Sequential Data Fetching in Next.js
// ============================================================

/*
2. WHAT IS IT?
- **Sequential Fetching**: `await`ing one request after another (`const a = await ...; const b = await ...;`).
  Necessary ONLY when Request B needs data from Request A (e.g. `user.id`).
- **Parallel Fetching**: Starting independent requests together (`Promise.all([a, b])`)
  so total load time equals the SLOWEST single request instead of the SUM of all!

3. WHY DO WE NEED IT?
In Server Components, back-to-back `await` calls create accidental waterfalls
that double or triple page response time.

4. WHAT PROBLEM DOES IT SOLVE?
Eliminates unnecessary server-side request waterfalls.

5. SIMPLE REAL-LIFE ANALOGY
Sequential: Wait for soup to be cooked AND served before ordering salad.
Parallel: Order soup and salad together (`Promise.all`) so both cook at once!

6. SYNTAX
// Parallel:
const [user, notifications] = await Promise.all([getUser(id), getNotifications(id)]);
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import React from "react";

async function fakeFetch(name, ms) {
  await new Promise((r) => setTimeout(r, ms));
  return `${name} (${ms}ms)`;
}

// Example 1: Parallel Fetching in a Server Component (`Promise.all`)
export async function ParallelDashboard({ userId = "u1" }) {
  // Both start at the EXACT same time!
  const [profile, stats] = await Promise.all([
    fakeFetch(`Profile-${userId}`, 20),
    fakeFetch(`Stats-${userId}`, 20),
  ]);

  return (
    <div>
      <p>{profile}</p>
      <p>{stats}</p>
    </div>
  );
}

// Example 2: Intentional Sequential Fetching (When Step 2 Depends on Step 1)
export async function SequentialAuthorPosts({ slug = "nextjs-16" }) {
  // Step 1: Must get post first to know `post.authorId`
  const post = { id: 1, title: slug, authorId: "author-9" };
  // Step 2: Now fetch author using `post.authorId`
  const author = await fakeFetch(`Author-${post.authorId}`, 15);

  return <p>{post.title} by {author}</p>;
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- In `ParallelDashboard`, starting both `fakeFetch` calls inside `Promise.all`
  takes ~20ms total instead of ~40ms.
- In `SequentialAuthorPosts`, Step 2 genuinely depends on `post.authorId`, so
  sequential `await` (or wrapping the slow part in `<Suspense>`) is required.

9. EXPECTED OUTPUT
`ParallelDashboard` renders both results in ~20ms instead of ~40ms.

10. REAL-WORLD USAGE
Use `Promise.all` (or `Promise.allSettled` if one widget is optional!) in pages
and Route Handlers whenever fetching independent resources.

11. COMMON MISTAKES
- Mistake: Writing `const a = await getA(); const b = await getB();` when `getB`
  doesn't need `a`—easy 2x slowdown!
- Mistake: Using `Promise.all` when one optional widget failing shouldn't crash
  the whole page—use `Promise.allSettled` or wrap each section in its own `<Suspense>`!

12. INTERVIEW POINTS
1. How do you avoid data-fetching waterfalls in Next.js Server Components?
   Initiate independent requests in parallel using `Promise.all()`, or split into
   separate child Server Components wrapped in independent `<Suspense>` boundaries!

13. QUICK REVISION
- Independent fetches -> `Promise.all(...)` (or sibling `<Suspense>` components).
- Dependent fetches -> sequential `await`.
- Use `Promise.allSettled` if optional sections can fail gracefully.

14. PRACTICE EXERCISES
1. Rewrite a page with 3 independent `await` calls into `Promise.all` + `<Suspense>`.
2. Explain when sequential fetching is unavoidable.
*/
