"use client";

// ============================================================
// 1. CONCEPT NAME: Server Action Validation, Errors (`useActionState`) & Revalidation
// ============================================================

/*
2. WHAT IS IT?
Real forms need validation errors ("Email required"), a loading state while
submitting (`isPending`), and refreshing cached UI (`revalidatePath` / `updateTag`).
In React 19 + Next.js 16, `useActionState(actionFn, initialState)` connects a
Client Component form cleanly to a Server Action!

3. WHY DO WE NEED IT?
Without `useActionState`, you wouldn't know if the Server Action is currently
submitting (`isPending`) or what validation error object (`state.error`) it returned!

4. WHAT PROBLEM DOES IT SOLVE?
Replaces manual `useState(loading)` + `useState(error)` + `fetch()` boilerplate
with a clean React 19 hook wired directly to Server Actions.

5. SIMPLE REAL-LIFE ANALOGY
Submitting a paper form (`formAction`) and getting back either a red correction
note (`state.error`) or a green stamp (`state.success`) while the button says "Saving..." (`isPending`).

6. SYNTAX
const [state, formAction, isPending] = useActionState(serverAction, { error: null });
<form action={formAction}>...</form>
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import React, { useActionState } from "react";

// Example 1: Server Action Signature (lives in `app/actions.js` with `"use server"`)
/*
"use server";
import { revalidatePath, updateTag } from "next/cache";

export async function updateProfileAction(prevState, formData) {
  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 2) {
    return { ok: false, error: "Name must be at least 2 characters" };
  }
  // await db.users.update({ name });
  updateTag("profile");      // Next 16 immediate read-your-own-write invalidation
  revalidatePath("/profile");
  return { ok: true, error: null, message: "Profile updated!" };
}
*/

// Example 2: Client Form Consuming the Action with `useActionState`
async function mockProfileAction(_prevState, formData) {
  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 2) return { ok: false, error: "Name must be at least 2 characters" };
  return { ok: true, error: null, message: `Saved ${name}!` };
}

export function ProfileSettingsForm() {
  const [state, formAction, isPending] = useActionState(mockProfileAction, {
    ok: false,
    error: null,
    message: "",
  });

  return (
    <form action={formAction}>
      <input name="name" placeholder="Your name" />
      <button type="submit" disabled={isPending}>
        {isPending ? "Saving..." : "Save Profile"}
      </button>
      {state.error && <p role="alert">{state.error}</p>}
      {state.ok && <p>{state.message}</p>}
    </form>
  );
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- When using `useActionState(fn, init)`, the action function receives `(prevState, formData)`
  instead of just `(formData)`!
- `isPending` automatically becomes `true` while the Server Action is running—
  preventing double-click submissions cleanly!
- Returning `{ error: "..." }` displays validation errors without crashing into `error.js`.

9. EXPECTED OUTPUT
Submitting `"A"` shows `"Name must be at least 2 characters"`; submitting `"Asha"`
shows `"Saved Asha!"`.

10. REAL-WORLD USAGE
Signup/profile/settings forms, creating/editing records with inline server validation.

11. COMMON MISTAKES
- Mistake 1: Forgetting the 1st `prevState` parameter when wiring an action to
  `useActionState`: `async function action(formData)` -> `formData` is actually
  `prevState`! Always write `async function action(prevState, formData)`!
- Mistake 2: Using `throw new Error("Invalid email")` for expected validation errors—
  throwing triggers `error.js` instead of showing a clean inline form message! Return `{ error }`!

12. INTERVIEW POINTS
1. How do you show validation errors and pending state with Server Actions in Next.js 16 / React 19?
   Use `useActionState(action, initialState)` which returns `[state, formAction, isPending]`!
   (Note: `useFormStatus()` is also used in child `<SubmitButton />` components.)
2. Should expected form validation errors throw an Error or return an object?
   **Return** `{ error: "..." }` as state so the form stays mounted and displays it inline!

13. QUICK REVISION
- `useActionState` gives `[state, formAction, isPending]`.
- Action signature with `useActionState` is `(prevState, formData)`.
- Return validation errors as data; call `revalidatePath` / `updateTag` after DB writes.

14. PRACTICE EXERCISES
1. Add an `email` validation check returning field-specific errors `{ errors: { name, email } }`.
2. Explain why returning `{ error }` is better UX than `throw new Error(...)` for form validation.
*/
