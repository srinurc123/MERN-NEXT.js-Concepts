// ============================================================
// 1. CONCEPT NAME: Server Actions vs Route Handlers & Security Rules
// ============================================================

/*
2. WHAT IS IT?
Knowing when to choose a **Server Action** vs an **API Route Handler (`route.js`)**,
and understanding the #1 security rule for Server Actions:
**Server Actions are publicly callable HTTP `POST` endpoints!** Anyone can inspect
network requests and invoke them directly with `curl`—not just your React form!

3. WHY DO WE NEED IT?
Junior developers often forget auth/authorization checks inside Server Actions
assuming "only my `<AdminButton />` calls it!"—a critical security vulnerability!

4. WHAT PROBLEM DOES IT SOLVE?
Prevents unauthorized mutations and clarifies API architecture choices.

5. SIMPLE REAL-LIFE ANALOGY
Even if a "Delete Account" button is hidden on your dashboard UI, the backend
door (`"use server"` action) MUST still check your ID badge (`auth()`) and
ownership (`post.userId === session.userId`) before deleting anything!

6. SYNTAX
"use server";
export async function deletePost(postId) {
  const session = await getSession(); // 1. Always verify authentication!
  if (!session) throw new Error("Unauthorized");
  // 2. Always verify authorization (ownership/role) & validate inputs!
}
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1: Secure Server Action Template
export async function secureDeletePostExample(postId, getSession, db) {
  // Step 1: Authentication check (never trust hidden UI or client props like `userId`!)
  const session = await getSession();
  if (!session?.userId) {
    return { ok: false, error: "Unauthorized" };
  }

  // Step 2: Validate input
  if (typeof postId !== "string" || !postId) {
    return { ok: false, error: "Invalid post ID" };
  }

  // Step 3: Authorization / Ownership check
  const post = await db.findPostById(postId);
  if (!post || post.authorId !== session.userId) {
    return { ok: false, error: "Forbidden" };
  }

  await db.deletePost(postId);
  return { ok: true };
}

// Example 2: Decision Comparison (Server Action vs Route Handler)
export const actionVsRouteGuide = {
  useServerActionFor: [
    "Form submissions and UI mutations inside your Next.js app",
    "Mutations needing immediate UI revalidation (updateTag / revalidatePath)",
    "Progressive enhancement forms",
  ],
  useRouteHandlerFor: [
    "External webhooks (Stripe, GitHub, Razorpay)",
    "Public REST APIs for mobile apps or third-party clients",
    "Custom HTTP GET endpoints, file downloads, or non-POST methods",
  ],
};

/*
8. STEP-BY-STEP CODE EXPLANATION
- `secureDeletePostExample` never accepts `currentUserId` from client form inputs;
  it reads `session` from server cookies, validates `postId`, and checks ownership (`post.authorId === session.userId`).

9. EXPECTED OUTPUT
Unauthorized or non-owner calls are rejected safely before touching the database.

10. REAL-WORLD USAGE
Every `"use server"` mutation (`createOrder`, `deleteItem`, `updateRole`) MUST
include auth + validation + ownership checks.

11. COMMON MISTAKES
- Mistake 1: Passing `<input type="hidden" name="userId" value={user.id} />` and
  trusting `formData.get("userId")` on the server—an attacker can edit hidden inputs
  in DevTools! Always read `userId` from the verified server session cookie!
- Mistake 2: Using a Server Action for `GET` data fetching (Server Actions are `POST`
  only and run sequentially—use Server Components or `GET` Route Handlers for reads!).

12. INTERVIEW POINTS
1. Server Actions vs Route Handlers:
   - Server Actions: `POST`-only RPC functions for Next.js UI mutations/forms;
     auto-integrate with `revalidatePath`/`updateTag` and `useActionState`.
   - Route Handlers: Standard HTTP endpoints (`GET`/`POST`/etc.) for webhooks,
     external clients, and custom HTTP responses.
2. What security checks MUST every Server Action perform? Authentication (`session`),
   Authorization (ownership/role), and Input Validation—because Server Actions are
   reachable via direct `POST` requests!

13. QUICK REVISION
- Server Actions = `POST` endpoints—always verify auth, role/ownership, and input!
- Never trust `userId` or `price` sent from hidden client form fields.
- Use Server Components/Route Handlers for `GET` reads; Server Actions for UI mutations.

14. PRACTICE EXERCISES
1. Spot the security hole: `export async function updateEmail(userId, newEmail) { "use server"; await db.update(userId, newEmail); }`
2. Explain why webhooks (like Stripe) must use a `route.js` Route Handler instead of a Server Action.
*/
