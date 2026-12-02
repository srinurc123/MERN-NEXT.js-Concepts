// ============================================================
// 1. CONCEPT NAME: Revalidation (`revalidatePath`, `revalidateTag`, `updateTag`)
// ============================================================

/*
2. WHAT IS IT?
**Revalidation** updates cached data so users see fresh changes without a full
redeploy:
1. **Time-based Revalidation**: Auto-refreshes after a duration (`cacheLife("hours")`
   in Next 16, or `next: { revalidate: 60 }` on `fetch`).
2. **On-Demand Revalidation** (triggered manually inside a Server Action or Route
   Handler right after creating/updating data):
   - `revalidatePath("/blog")`: Invalidates cache for a specific URL path.
   - `cacheTag("posts")` + `revalidateTag("posts", "max")`: Invalidates all cached
     functions tagged `"posts"` using stale-while-revalidate!
   - `updateTag("posts")` (Next.js 16 Server Actions): Immediately expires cache for
     "read-your-own-writes" so the user sees their edit instantly!

3. WHY DO WE NEED IT?
When an admin edits a product price or publishes a new blog post, waiting 1 hour
for a time-based cache to expire is too slow—on-demand revalidation updates it immediately!

4. WHAT PROBLEM DOES IT SOLVE?
Gives instant freshness after mutations while keeping fast cached reads everywhere else.

5. SIMPLE REAL-LIFE ANALOGY
- Time-based: Replacing the lobby notice board every morning at 8 AM.
- On-demand (`revalidateTag` / `revalidatePath`): Running up to replace the notice
  immediately the second a new announcement is posted!

6. SYNTAX
import { cacheTag, revalidateTag, updateTag, revalidatePath } from "next/cache";
// Tag data:       cacheTag("products");
// Revalidate tag: revalidateTag("products", "max"); // or updateTag("products") in Server Action
// Revalidate URL: revalidatePath("/products");
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1: Tagging Cached Data & Revalidating On Demand (Next.js 16)
/*
import { cacheLife, cacheTag, revalidatePath, revalidateTag, updateTag } from "next/cache";

// 1. Cached read tagged with "posts"
export async function getPosts() {
  "use cache";
  cacheTag("posts");
  cacheLife("hours");
  return [{ id: 1, title: "Hello Next 16" }];
}

// 2. Server Action creating a post -> immediately updates cache!
export async function createPostAction(formData) {
  "use server";
  const title = formData.get("title");
  // await db.posts.insert({ title });

  updateTag("posts");       // Immediate read-your-own-write expiry in Server Actions!
  // Or in Route Handlers / background stale-while-revalidate:
  // revalidateTag("posts", "max");
  // Or by URL route:
  // revalidatePath("/blog");
}
*/

export const revalidationCheatSheet = {
  timeBased: "cacheLife('minutes') or fetch(..., { next: { revalidate: 60 } })",
  byPath: "revalidatePath('/products') — purges specific route cache",
  byTagSWR: "revalidateTag('products', 'max') — stale-while-revalidate across routes",
  byTagImmediate: "updateTag('products') — Server Actions only, immediate fresh read",
};

/*
8. STEP-BY-STEP CODE EXPLANATION
- `cacheTag("posts")` attaches a label `"posts"` to cached data.
- When `createPostAction` inserts a new post, `updateTag("posts")` (or `revalidateTag` /
  `revalidatePath`) purges that cached entry so the next render fetches fresh posts!

9. EXPECTED OUTPUT
New post appears right away instead of showing stale cached posts for an hour.

10. REAL-WORLD USAGE
CMS webhooks (`POST /api/revalidate` calling `revalidateTag`), Server Actions
creating/editing products, comments, or profiles.

11. COMMON MISTAKES
- Mistake 1: Calling `revalidateTag("posts")` with 1 argument in Next.js 16—1-arg
  `revalidateTag` is deprecated across all of Next.js 16! Pass a `cacheLife` profile
  as 2nd argument (`revalidateTag("posts", "max")`, or `{ expire: 0 }` in Route Handlers)
  or use `updateTag("posts")` inside Server Actions!
- Mistake 2: Calling `revalidatePath` during render instead of inside a Server
  Action or Route Handler (throws error!).

12. INTERVIEW POINTS
1. `revalidatePath` vs `revalidateTag`: `revalidatePath` purges a specific URL
   route; `revalidateTag` purges every cached fetch/function sharing that tag across ANY route!
2. `revalidateTag` vs `updateTag` (Next.js 16): `revalidateTag` uses stale-while-revalidate
   (works in Route Handlers & Server Actions); `updateTag` expires immediately for
   read-your-own-writes (Server Actions only).

13. QUICK REVISION
- Time-based (`cacheLife` / `revalidate: N`) refreshes on schedule.
- On-demand (`revalidatePath`, `revalidateTag`, `updateTag`) refreshes right after mutations.
- Only call revalidation functions inside Server Actions or Route Handlers.

14. PRACTICE EXERCISES
1. Write a webhook Route Handler `POST /api/revalidate` that checks a secret header
   and calls `revalidateTag("blog", "max")`.
2. Explain when `updateTag` is better than `revalidateTag`.
*/
