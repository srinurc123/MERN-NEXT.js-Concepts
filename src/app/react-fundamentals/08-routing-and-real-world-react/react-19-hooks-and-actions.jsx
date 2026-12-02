"use client";

// ============================================================
// A. CONCEPT NAME: React 19 Essentials (ref as Prop, useActionState, useFormStatus, useOptimistic)
// ============================================================

/*
B. WHAT IS IT?
Practical React 19 improvements you should know at a 1-year level (while still
understanding legacy React 18 codebases):
1. **`ref` as a regular prop**: Function components can now accept `({ ref, ...props })`
   directly without wrapping in `forwardRef(...)`!
2. **`useActionState(actionFn, initialState)`**: Manages async `<form action={...}>`
   submissions cleanly—returning `[state, formAction, isPending]` automatically!
3. **`useFormStatus()`** (from `"react-dom"`): Lets a nested `<SubmitButton />` know
   whether its parent `<form>` is currently submitting (`pending`), without prop drilling.
4. **`useOptimistic(state, updateFn)`**: Shows an instant optimistic UI update while an
   async action runs, automatically reverting if the action finishes/fails.

C. WHY DO WE NEED IT?
Previously, every form needed boilerplate `isLoading`, `error`, `try/catch/finally`, and
`forwardRef` wrappers. React 19 Actions streamline async forms and pending states cleanly.

D. SYNTAX
// 1. React 19 `ref` prop (vs legacy `forwardRef`):
function TextInput({ ref, label }) {
  return <label>{label}<input ref={ref} /></label>;
}

// 2. React 19 Form Action:
// const [state, formAction, isPending] = useActionState(saveNoteAction, { error: null });
// <form action={formAction}>
//   <input name="note" />
//   <SubmitBtn />
// </form>
*/

// ============================================================
// F. PRACTICAL EXAMPLES
// ============================================================
import React, { useActionState, useOptimistic, useState } from "react";
import { useFormStatus } from "react-dom";

function SubmitButton({ idleText = "Save" }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending}>
      {pending ? "Submitting..." : idleText}
    </button>
  );
}

// Example 1: `useActionState` + `useFormStatus`
async function submitCommentAction(_prevState, formData) {
  const text = String(formData.get("comment") ?? "").trim();
  if (text.length < 3) return { ok: false, error: "Comment must be 3+ chars" };
  await new Promise((r) => setTimeout(r, 200));
  return { ok: true, error: null, lastSaved: text };
}

export function React19FormActionDemo() {
  const [state, formAction, isPending] = useActionState(submitCommentAction, {
    ok: false,
    error: null,
  });

  return (
    <form action={formAction}>
      <input name="comment" placeholder="Write a comment..." />
      <SubmitButton idleText="Post" />
      {isPending && <span> Saving...</span>}
      {state.error && <p role="alert">{state.error}</p>}
      {state.ok && <p>Saved: {state.lastSaved}</p>}
    </form>
  );
}

// Example 2: `useOptimistic` instant Like counter
export function OptimisticLikeButton({ initialLikes = 10 }) {
  const [likes, setLikes] = useState(initialLikes);
  const [optimisticLikes, addOptimisticLike] = useOptimistic(
    likes,
    (current, delta) => current + delta
  );

  async function handleLikeAction() {
    addOptimisticLike(1); // Shows immediately!
    await new Promise((r) => setTimeout(r, 200));
    setLikes((c) => c + 1);
  }

  return (
    <form action={handleLikeAction}>
      <button type="submit">Like ({optimisticLikes})</button>
    </form>
  );
}

/*
G. COMMON MISTAKES & INTERVIEW POINTS
- Calling `useFormStatus()` directly inside the SAME component that renders `<form>`:
  `useFormStatus()` ONLY tracks a `<form>` ABOVE it in the component tree, so put it in a
  child `<SubmitButton />` component!
- Forgetting that `useActionState` passes `(prevState, formData)` as the 1st and 2nd args!
*/
