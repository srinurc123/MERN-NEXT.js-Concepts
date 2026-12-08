/*
===============================================================================
  FILE: 12-server-actions.js
  TOPICS: Server Actions ("use server"), Form Handling, useActionState (React 19), useFormStatus
  TARGET VERSIONS: Next.js 16.4.6 (App Router) & React 19.3.0
  QUESTIONS:
   23. Server Actions and form handling
   24. Build a form with validation using useActionState and useFormStatus
===============================================================================
*/

// ============================================================================
// QUESTION 23: Server Actions and form handling (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests understanding of Server Functions / Server Actions (`"use server"`),
   how React `<form action={myAction}>` eliminates manual `onSubmit` + `fetch("/api/...")`
   boilerplate, progressive enhancement, and critical security rules (Server Actions are public HTTP POST endpoints!).

3. What problem it solves:
   Lets forms and buttons call async server-side mutations directly with automatic
   serialization, `revalidatePath`/`updateTag` cache updates, and zero manual API route wiring.

4. Explanation in simple English:
   - A **Server Action** is an `async` function marked with `"use server"`—either:
     1) At the **top of a file** (`app/actions.js` — every exported function becomes a Server Action), OR
     2) **Inline inside a Server Component** (`async function create(formData) { "use server"; ... }`).
   - Pass the action to `<form action={createTodo}>`: Next.js automatically sends an HTTP `POST`
     with `FormData` to the server, executes the function securely, and updates the UI!
   - **Security Rule #1**: Every Server Action is exposed as a callable `POST` endpoint!
     ALWAYS verify authentication (`getSession()`), authorization, and input validation inside EVERY Server Action!

5. Code: Dedicated `app/actions/todos.js` + Server Component `<form>` + Wrong vs Right Security

Folder structure:
  app/
  ├── actions/
  │   └── todos.js          # "use server" module
  └── todos/
      └── page.js           # Server Component rendering <form action={...}>

// app/actions/todos.js
"use server";

import { revalidatePath } from "next/cache";

export async function addTodoAction(formData) {
  // RIGHT WAY: Always validate & sanitize FormData on the server (never trust client!)
  const title = String(formData.get("title") || "").trim();
  if (!title) return;

  // WRONG WAY: Skipping auth/ownership checks inside a Server Action!
  // Attackers can invoke any exported `"use server"` action directly via curl/DevTools!
  // const session = await requireUser(); // Always verify user & ownership first!

  // Save to database...
  console.log("Saved todo on server:", title);

  // Refresh the `/todos` Server Component UI immediately
  revalidatePath("/todos");
}

// app/todos/page.js (Server Component — works even before JS finishes loading!)
import { addTodoAction } from "@/app/actions/todos";

export default function TodosPage() {
  return (
    <main>
      <h1>Todos (Server Action)</h1>
      <form action={addTodoAction}>
        <input name="title" required placeholder="Add a todo..." />
        <button type="submit">Add</button>
      </form>
    </main>
  );
}

6. How it works / flow:
   - **Build time**: Next.js assigns an encrypted action ID to `addTodoAction` and strips the server code out of the client bundle!
   - **Browser**: Submitting `<form action={addTodoAction}>` serializes `FormData` and sends a `POST` request with `Next-Action` header to the current route.
   - **Server**: Runs `addTodoAction`, runs `revalidatePath("/todos")`, re-renders the updated `/todos` RSC payload, and returns it in the SAME HTTP response (only 1 round-trip!).

7. Edge cases and gotchas:
   - **Cannot declare `"use server"` inside a `"use client"` file!** Client files must import Server Actions from a separate `"use server"` file.
   - **Passing extra arguments without hidden `<input>`**: Use `.bind(null, itemId)` (`const deleteItem = deleteAction.bind(null, item.id)`) so `item.id` isn't tampered with as easily (though STILL verify user ownership on the server!).
   - **Calling Server Actions on `onClick`**: Works with `startTransition(() => toggleLike(id))` (doesn't require a `<form>`).

8. Performance, SEO and security notes:
   - **Security**: Server Actions have built-in CSRF protection (Origin vs Host header checks + non-GET `POST` + encrypted action IDs), **but you MUST still check Auth + Permissions + Zod/input validation inside every action**!
   - **Payload size**: Default Server Action body limit is **1 MB** (configurable in `next.config.js` `experimental.serverActions.bodySizeLimit`).

9. Sample usage:
   - Submit the form on `/todos`: `addTodoAction` logs `"Saved todo on server: ..."` in your server terminal and refreshes `/todos` with zero client JS required!

10. Common follow-up questions:
    - Q: Why can't you define `"use server"` inside a `"use client"` component?
      A: Because `"use client"` files compile into the browser bundle; Next.js requires Server Actions imported by Client Components to live in dedicated `"use server"` files so server code never leaks to the browser.
    - Q: Are Server Actions secure from CSRF attacks?
      A: Next.js protects against CSRF by allowing only `POST` requests and comparing `Origin` against `Host` / `X-Forwarded-Host` headers—yet authentication & authorization checks inside the action are still mandatory!
    - Q: Why do Server Actions return updated UI in 1 round-trip?
      A: When you call `revalidatePath` or `updateTag` inside a Server Action, Next.js returns the re-rendered RSC tree in the *same* `POST` response!

11. Mistakes to avoid:
    - Skipping auth/validation inside a Server Action because "the delete button is hidden in the UI for non-admins."
    - Writing `"use server"` inside a `"use client"` file.

12. One-line answer:
    "Server Actions are `"use server"` async functions executed securely on the server via `POST` from `<form action={...}>` or `startTransition`, returning updated UI in one round-trip—and must always enforce auth and input validation on the server."
*/


// ============================================================================
// QUESTION 24: Build a form with validation using useActionState and useFormStatus (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests React 19 + Next.js 15/16 form hooks (`useActionState` from `"react"`, replacing
   older `useFormState` from `"react-dom"`, plus `useFormStatus` from `"react-dom"`),
   preserving user input on validation failure, and disabling Submit while pending.

3. What problem it solves:
   Displays server-side field validation errors inline, prevents double-submissions
   while the Server Action is running (`pending`), and preserves typed values on error!

4. Explanation in simple English:
   - **Basic version**: uses `useActionState(actionFn, initialState)` to get `[state, formAction, isPending]`
     and displays `state.message`.
   - **Improved version**:
     1) **Important `useFormStatus` Rule**: `useFormStatus()` MUST be called inside a **CHILD** component
        rendered *inside* `<form>` (calling `useFormStatus()` in the same component that renders `<form>` always returns `pending: false`!).
     2) Server Action validates `name`, `email`, `password`, returns `{ success, fieldErrors, values }`
        so user input isn't wiped when an error occurs (`defaultValue={state.values?.email}`)!
     3) Uses React 19's `useActionState` (`"react"`) + `useFormStatus` (`"react-dom"`).
*/

// 5a. Basic Form with `useActionState`
/*
// app/contact/actions.js
"use server";
export async function submitContact(prevState, formData) {
  const email = String(formData.get("email") || "").trim();
  if (!email.includes("@")) return { error: "Please enter a valid email." };
  return { success: true, error: null };
}

// app/contact/BasicContactForm.js
"use client";
import { useActionState } from "react";
import { submitContact } from "./actions";

export default function BasicContactForm() {
  const [state, formAction, isPending] = useActionState(submitContact, { success: false, error: null });
  return (
    <form action={formAction}>
      <input name="email" type="email" placeholder="Email" />
      <button type="submit" disabled={isPending}>{isPending ? "Sending..." : "Send"}</button>
      {state.error && <p style={{ color: "crimson" }}>{state.error}</p>}
      {state.success && <p style={{ color: "green" }}>Sent!</p>}
    </form>
  );
}
*/

// 5b. Improved Validated Signup Form (`useActionState` + child `SubmitButton` using `useFormStatus`)

// Folder structure:
//   app/
//   └── signup/
//       ├── actions.js         # Server Action returning structured fieldErrors + preserved values
//       ├── SubmitButton.js    # Child Client Component calling useFormStatus()
//       └── SignupForm.js      # Client Component using useActionState()

// app/signup/actions.js
"use server";

export async function signupAction(_prevState, formData) {
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");

  const fieldErrors = {};
  if (name.length < 2) fieldErrors.name = "Name must be at least 2 characters.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fieldErrors.email = "Enter a valid email.";
  if (password.length < 8) fieldErrors.password = "Password must be at least 8 characters.";

  // Preserve non-sensitive typed values so user doesn't have to re-type on error!
  if (Object.keys(fieldErrors).length > 0) {
    return {
      success: false,
      message: "Please fix the errors below.",
      fieldErrors,
      values: { name, email }, // Never echo `password` back in serialized state!
    };
  }

  // Simulated user creation delay
  await new Promise((r) => setTimeout(r, 400));
  return {
    success: true,
    message: `Account created for ${name}!`,
    fieldErrors: {},
    values: { name: "", email: "" },
  };
}

// app/signup/SubmitButton.js
"use client";
import { useFormStatus } from "react-dom";

// MUST be a child inside <form> so useFormStatus() reads the parent <form>'s pending state!
export function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-disabled={pending}>
      {pending ? "Creating Account..." : "Create Account"}
    </button>
  );
}

// app/signup/SignupForm.js
"use client";
import { useActionState } from "react"; // Note: In React 19 / Next 15+, imported from "react" (not useFormState from "react-dom")!
// In real project: import { signupAction } from "./actions";
// import { SubmitButton } from "./SubmitButton";

const INITIAL_STATE = {
  success: false,
  message: "",
  fieldErrors: {},
  values: { name: "", email: "" },
};

export default function SignupForm() {
  const [state, formAction] = useActionState(signupAction, INITIAL_STATE);

  return (
    <form action={formAction} noValidate style={{ display: "grid", gap: 10, maxWidth: 360 }}>
      <div>
        <label htmlFor="name">Name</label>
        <input
          id="name"
          name="name"
          defaultValue={state.values?.name || ""}
          aria-invalid={Boolean(state.fieldErrors?.name)}
        />
        {state.fieldErrors?.name && <p role="alert" style={{ color: "crimson" }}>{state.fieldErrors.name}</p>}
      </div>

      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          defaultValue={state.values?.email || ""}
          aria-invalid={Boolean(state.fieldErrors?.email)}
        />
        {state.fieldErrors?.email && <p role="alert" style={{ color: "crimson" }}>{state.fieldErrors.email}</p>}
      </div>

      <div>
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          aria-invalid={Boolean(state.fieldErrors?.password)}
        />
        {state.fieldErrors?.password && <p role="alert" style={{ color: "crimson" }}>{state.fieldErrors.password}</p>}
      </div>

      <SubmitButton />

      {state.message && (
        <p role="status" style={{ color: state.success ? "green" : "crimson" }}>
          {state.message}
        </p>
      )}
    </form>
  );
}

/*
6. How it works / flow:
   - User submits `<form action={formAction}>` -> `SubmitButton` immediately sees `useFormStatus().pending === true` and disables itself.
   - Server runs `signupAction(prevState, formData)` -> validates -> returns `{ success: false, fieldErrors, values }`.
   - React updates `state` in `useActionState`, sets `pending = false`, preserves `name`/`email` via `defaultValue`, and displays `fieldErrors`.

7. Edge cases and gotchas:
   - **Calling `useFormStatus()` in `SignupForm` directly**: Always returns `pending: false` because `useFormStatus` only tracks an **ancestor** `<form>`, not a `<form>` rendered inside the same component!
   - **React 19 form reset behavior**: Uncontrolled inputs reset automatically after a `<form action>` succeeds! Returning `values` with `defaultValue` keeps inputs populated when validation fails!
   - **Version note**: React 18 / Next 14 used `useFormState` from `"react-dom"`; React 19 / Next 15+ renamed it to `useActionState` from `"react"` (and added `isPending` as the 3rd tuple item!).

8. Performance, SEO and security notes:
   - Never return `password` inside `state.values` on validation failure—always omit sensitive fields!

9. Sample usage:
   - Render `<SignupForm />` inside `app/signup/page.js`. Submit invalid fields to see inline `fieldErrors` + preserved `name`/`email`, and disabled button during submission.

10. Common follow-up questions:
    - Q: Why did `const { pending } = useFormStatus()` stay `false` when placed in the same component as `<form>`?
      A: `useFormStatus` reads status from the nearest **parent** `<form>` above it in the React tree—extract `<SubmitButton />` as a child component inside `<form>` (or use the 3rd return value `[state, action, isPending]` from `useActionState`)!
    - Q: What changed between `useFormState` and `useActionState`?
      A: `useActionState` (React 19, `"react"`) replaced `useFormState` (`"react-dom"`), adding `isPending` directly as the 3rd element in `[state, formAction, isPending]`.
    - Q: How do you clear errors when the user starts typing?
      A: Either validate client-side on `onChange`/`onBlur` alongside Server Action validation, or reset local UI error state on input change.

11. Mistakes to avoid:
    - Putting `useFormStatus()` in the component that renders `<form>` instead of a child `<SubmitButton />`.
    - Echoing `password` back inside `state.values` when returning validation errors.

12. One-line answer:
    "Use `useActionState` (from `'react'`) to bind a Server Action and receive returned validation `state` + `isPending`, and call `useFormStatus()` inside a child `<SubmitButton />` inside `<form>` to disable double-submits."
*/
