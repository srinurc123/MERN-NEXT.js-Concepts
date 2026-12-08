/*
===============================================================================
  FILE: 10-error-handling.js
  TOPICS: error.js, global-error.js, not-found.js, Errors in Server Actions & Route Handlers
  TARGET VERSIONS: Next.js 16.4.6 (App Router) & React 19.3.0
  QUESTIONS:
   19. error.js, global-error.js and not-found.js
   20. Handling errors in Server Actions and Route Handlers
===============================================================================
*/

// ============================================================================
// QUESTION 19: error.js, global-error.js and not-found.js (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests fault isolation in App Router, knowing why `error.js` doesn't catch
   root-layout crashes (`global-error.js` does!), why `reset()` works with `router.refresh()`,
   and expected errors (`notFound()`) vs unexpected runtime exceptions (`error.js`).

3. What problem it solves:
   Prevents an unhandled exception in one nested widget/route from crashing the whole app,
   provides clean recovery UX, and serves proper 404 pages when resources don't exist.

4. Explanation in simple English:
   - **`error.js`** (`"use client"` required!): catches unexpected runtime errors thrown inside
     `page.js` and nested child routes. Receives `{ error, reset }`.
     *Note*: In production, Next.js strips raw error messages on Server Components and replaces them
     with a generic message + `error.digest` hash (so DB/SQL details never leak to users!).
   - **`global-error.js`** (`"use client"` required!): catches errors thrown inside the **Root `app/layout.js`**!
     Because it replaces the root layout when active, `global-error.js` MUST define its own `<html>` and `<body>` tags!
   - **`not-found.js`**: renders when `notFound()` is called or no URL route matches. Works as a Server Component!

5. Code: `app/global-error.js` + `app/posts/[slug]/error.js` + `app/posts/[slug]/not-found.js` + `page.js`

Folder structure:
  app/
  ├── global-error.js           # Catches Root app/layout.js crashes (must include <html> & <body>!)
  ├── layout.js
  └── posts/
      └── [slug]/
          ├── error.js          # Segment error boundary ("use client")
          ├── not-found.js      # Segment 404 UI
          └── page.js

// app/global-error.js
"use client";
export default function GlobalError({ error, reset }) {
  return (
    <html lang="en">
      <body>
        <h2>Critical Application Error ({error.digest || "unknown"})</h2>
        <button type="button" onClick={() => reset()}>Reload</button>
      </body>
    </html>
  );
}

// app/posts/[slug]/error.js
// WRONG WAY: Calling only `reset()` when the error came from a failed Server Component fetch ->
// `reset()` re-renders client tree without re-running the Server Component unless paired with `router.refresh()`!
// RIGHT WAY: Wrap `startTransition(() => { router.refresh(); reset(); })` to recover Server Component errors too!
"use client";
import { startTransition, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function PostError({ error, reset }) {
  const router = useRouter();
  useEffect(() => {
    console.error("Logged error digest:", error.digest);
  }, [error]);

  return (
    <div role="alert">
      <h2>Could not load this post.</h2>
      <button
        type="button"
        onClick={() => {
          startTransition(() => {
            router.refresh();
            reset();
          });
        }}
      >
        Retry
      </button>
    </div>
  );
}

// app/posts/[slug]/not-found.js
import Link from "next/link";
export default function PostNotFound() {
  return (
    <div>
      <h2>Post not found (404)</h2>
      <Link href="/posts">Browse all posts</Link>
    </div>
  );
}

// app/posts/[slug]/page.js
import { notFound } from "next/navigation";
export default async function PostPage({ params }) {
  const { slug } = await params;
  if (slug === "missing") notFound(); // Renders app/posts/[slug]/not-found.js
  return <h1>Post: {slug}</h1>;
}

6. How it works / flow:
   - `notFound()` throws an internal Next.js `NEXT_HTTP_ERROR_FALLBACK;404` marker caught by Next's NotFound boundary—it does NOT trigger `error.js`!
   - An unexpected `throw new Error("DB down")` bubbles up to the nearest `error.js` boundary while keeping outer `layout.js` intact.
   - In production, `error.digest` lets you match the user's visible error reference to server logs without exposing stack traces.

7. Edge cases and gotchas:
   - **`global-error.js` only activates in production (`npm run build && npm run start`)**: In `next dev`, Next.js shows the dev error overlay instead of `global-error.js`!
   - **Errors inside `app/posts/layout.js`**: Caught by `app/error.js`, NOT `app/posts/error.js`!
   - **Calling `reset()` alone on Server Component errors**: Only re-renders client state—combine with `router.refresh()` inside `startTransition` to re-execute the failing Server Component!

8. Performance, SEO and security notes:
   - **Security**: Never disable Next.js's production `error.digest` redaction—raw SQL/MongoDB error messages can reveal table/collection names and schema details to attackers.
   - **SEO**: `notFound()` emits proper HTTP 404 status & `noindex` meta tag so deleted pages drop cleanly from Google index.

9. Sample usage:
   - Visit `/posts/missing` -> renders `PostNotFound` (404). Throw an error in `PostPage` -> renders `PostError` with Retry button.

10. Common follow-up questions:
    - Q: Why doesn't `error.js` catch `notFound()` or `redirect()`?
      A: Next.js intentionally handles `notFound()` and `redirect()` via special internal error boundaries/markers *before* `error.js` so expected 404s and redirects aren't treated as crashes!
    - Q: How do you catch an error thrown inside a `layout.js`?
      A: Place `error.js` in the **parent** route folder (or `app/global-error.js` if it's the root `app/layout.js`).
    - Q: What is `error.digest`?
      A: An automatically generated hash of a server-side error used to correlate redacted client error UIs with full stack traces in server logs.

11. Mistakes to avoid:
    - Omitting `<html>` and `<body>` inside `app/global-error.js`.
    - Expecting `app/dashboard/error.js` to catch errors from `app/dashboard/layout.js`.

12. One-line answer:
    "`error.js` (`'use client'`) catches unexpected runtime errors in child segments, `global-error.js` (with `<html>`/`<body>`) catches root layout errors in production, and `not-found.js` handles expected 404s triggered by `notFound()`."
*/


// ============================================================================
// QUESTION 20: Handling errors in Server Actions and Route Handlers (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests Next.js's official distinction between **expected validation/domain errors**
   (return `{ error }` state—do NOT throw!) vs **unexpected crashes** (throw -> `error.js`
   or return `500`), plus the `redirect()` inside `try/catch` trap!

3. What problem it solves:
   Gives users clear inline form errors (`"Email already taken"`) instead of blowing up
   the whole page into `error.js`, and returns consistent JSON HTTP status codes in APIs.

4. Explanation in simple English:
   - **In Server Actions (`"use server"`)**:
     - **Expected errors** (validation errors, invalid password, duplicate email, unauthorized):
       **RETURN** a plain object `{ ok: false, fieldErrors: {...}, message: "..." }` so `useActionState` displays it cleanly inline without triggering `error.js`!
     - **Unexpected errors** (DB crashed): let them throw (caught by `error.js`) or catch & return `{ ok: false, message: "Something went wrong" }`.
     - **CRITICAL TRAP**: Never call `redirect()` inside a `try/catch` block! `redirect()` throws `NEXT_REDIRECT`, which your `catch` block would swallow!
   - **In Route Handlers (`route.js`)**:
     - Parse JSON safely (`try { await request.json() } catch { return 400 }`).
     - Return explicit HTTP status codes (`400`, `401`, `403`, `404`, `409`, `500`) via `NextResponse.json({ error: "..." }, { status })`.

5. Code: Server Action (`return` expected errors + `redirect` outside `try/catch`) & Route Handler error wrapper

Folder structure:
  app/
  ├── actions/createPost.js     # Server Action error handling
  └── api/posts/route.js        # Route Handler error handling

// app/actions/createPost.js
"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function createPostAction(prevState, formData) {
  const title = String(formData.get("title") || "").trim();

  // 1. Expected validation error -> RETURN state (do NOT throw!)
  if (title.length < 3) {
    return { ok: false, message: "Title must be at least 3 characters." };
  }

  let createdId = null;
  try {
    // Simulated DB insert
    if (title === "crash") throw new Error("Simulated DB failure");
    createdId = "post_123";
  } catch (err) {
    // Unexpected DB error logged safely on server; generic message returned to client
    console.error("createPostAction failed:", err);
    return { ok: false, message: "Unable to save post right now. Please try again." };
  }

  revalidatePath("/posts");
  // WRONG WAY: Putting `redirect(...)` INSIDE the `try { ... } catch` above!
  // RIGHT WAY: Call `redirect()` OUTSIDE `try/catch` so `NEXT_REDIRECT` isn't caught!
  redirect(`/posts/${createdId}`);
}

// app/api/posts/route.js
import { NextResponse } from "next/server";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body?.title || typeof body.title !== "string") {
    return NextResponse.json({ error: "Field 'title' is required" }, { status: 400 });
  }

  try {
    // Simulated save
    return NextResponse.json({ data: { id: "post_123", title: body.title.trim() } }, { status: 201 });
  } catch (err) {
    console.error("POST /api/posts error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

6. How it works / flow:
   - Client submits form with `"hi"` -> Server Action returns `{ ok: false, message: "Title must be..." }` -> `useActionState` updates UI inline without leaving the page or triggering `error.js`.
   - Client sends valid `"Next.js 16 Guide"` -> DB saves -> `redirect("/posts/post_123")` throws `NEXT_REDIRECT` cleanly outside `try/catch` -> Next.js redirects browser!

7. Edge cases and gotchas:
   - **`isRedirectError(err)`**: If you ever MUST use `redirect()` inside a helper called inside `try/catch`, import `unstable_rethrow` (or check `if (err?.digest?.startsWith("NEXT_REDIRECT")) throw err;`) so Next.js control-flow errors aren't swallowed!
   - **Returning `Error` instances from Server Actions**: You CANNOT return `new Error("...")` from a Server Action (not plain-object serializable)—always return plain objects `{ ok: false, message: "..." }`!

8. Performance, SEO and security notes:
   - Never return `err.stack` or raw DB errors in `NextResponse.json` or Server Action return values (`500` responses should be generic).

9. Sample usage:
   - Wire `createPostAction` to `useActionState` in a form and test `"hi"` (returns inline error) vs `"crash"` (returns safe DB failure message) vs `"Valid Title"` (redirects).

10. Common follow-up questions:
    - Q: Why does Next.js recommend **returning** validation errors from Server Actions instead of throwing?
      A: Throwing triggers the nearest `error.js` boundary, wiping the user's form inputs! Returning `{ fieldErrors, message }` keeps the form mounted and displays inline feedback.
    - Q: What happens if you call `redirect("/home")` or `notFound()` inside a `try/catch` block?
      A: Both work by throwing special internal errors (`NEXT_REDIRECT` / `NEXT_HTTP_ERROR_FALLBACK`), so your `catch` block catches them and cancels the redirect/404 unless rethrown (`unstable_rethrow(err)`)!
    - Q: Can `route.js` and `error.js` work together?
      A: No—`error.js` is only for UI React rendering; `route.js` APIs must handle errors with `try/catch` and return `NextResponse.json(..., { status })`.

11. Mistakes to avoid:
    - Calling `redirect()` or `notFound()` inside `try { ... } catch` without rethrowing.
    - Throwing validation errors in Server Actions when you meant to show inline form errors.

12. One-line answer:
    "Return expected validation errors as plain serializable objects from Server Actions (keeping `redirect()` outside `try/catch`), and catch exceptions in Route Handlers to return explicit `NextResponse.json(..., { status })` codes without leaking internal stacks."
*/
