// ============================================================
// 1. CONCEPT NAME: Server Actions Basics (`"use server"`, Forms & `FormData`)
// ============================================================

/*
2. WHAT IS IT?
**Server Actions** are asynchronous server-side functions marked with `"use server"`
that React `<form action={...}>` or buttons can invoke directly—without you
manually writing `fetch("/api/...")` or creating a `route.js` file!

3. WHY DO WE NEED IT?
In React + Next.js, submitting a simple form traditionally required:
1. `onSubmit` + `e.preventDefault()` + `useState`
2. `fetch("/api/create", { method: "POST", body: ... })`
3. Creating `app/api/create/route.js`
Server Actions collapse all of that into one type-safe server function + `<form action={fn}>`!

4. WHAT PROBLEM DOES IT SOLVE?
Eliminates manual `fetch()` boilerplate for form submissions and mutations, and
even works with progressive enhancement!

5. SIMPLE REAL-LIFE ANALOGY
Instead of mailing a letter (`fetch("/api/...")`) to the post office (`route.js`),
`<form action={createPost}>` drops your form straight into the server's inbox!

6. SYNTAX
// app/actions.js:
"use server";
export async function createNote(formData) {
  const title = formData.get("title");
  // save to DB + revalidatePath("/notes")
}
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import React from "react";

// Example 1 & 2: Inline Server Action inside a Server Component (`app/notes/page.js`)
export default function NotesFormPage() {
  async function addNoteAction(formData) {
    "use server"; // MUST be at top of async function (or top of a separate actions.js file!)
    const title = String(formData.get("title") ?? "").trim();
    if (!title) return;
    // Save `title` to database on the server, then call `revalidatePath("/notes")`
    console.log("Saved note on server:", title);
  }

  return (
    <form action={addNoteAction}>
      <input name="title" placeholder="Write a quick note..." required />
      <button type="submit">Save Note</button>
    </form>
  );
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- `"use server";` tells Next.js this async function ALWAYS executes on the server
  (never bundled into client JS!).
- When the form submits, Next.js automatically sends a `POST` request with `FormData`
  to the server, runs `addNoteAction(formData)`, and updates the page!
- Every `<input>` needs a `name="..."` attribute so `formData.get("title")` can read it.

9. EXPECTED OUTPUT
Submitting `"Buy milk"` prints `"Saved note on server: Buy milk"` in the **terminal**
(server console), NOT the browser console!

10. REAL-WORLD USAGE
Creating posts, updating profile settings, toggling likes/bookmarks, deleting items.

11. COMMON MISTAKES
- Mistake 1: Defining `"use server"` inside a `"use client"` file -> **NOT allowed!**
  Put Server Actions in a separate `"use server"` file (e.g. `app/actions.js`) and
  import them into Client Components!
- Mistake 2: Forgetting `name="title"` on `<input>` -> `formData.get("title")` returns `null`!
- Mistake 3: Writing a non-`async` Server Action -> Server Actions MUST be `async`!

12. INTERVIEW POINTS
1. What is `"use server"` and where can it be placed? Marks a Server Function/Action;
   placed at the top of an `async` function body inside a Server Component, or at
   the top of a separate file (`actions.js`) so Client Components can import it.
2. What HTTP method do Server Actions use under the hood? Always `POST`.

13. QUICK REVISION
- Server Actions = `async` functions with `"use server"` for mutations/forms.
- Read form fields with `formData.get("inputName")`.
- Never define `"use server"` inside a `"use client"` file—import from `actions.js`.

14. PRACTICE EXERCISES
1. Move `addNoteAction` into a separate `app/actions.js` file with `"use server";` at line 1.
2. Why don't we need `e.preventDefault()` when using `<form action={addNoteAction}>`?
*/
