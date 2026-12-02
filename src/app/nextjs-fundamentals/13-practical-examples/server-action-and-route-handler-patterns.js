// ============================================================
// 1. CONCEPT NAME: Practical Example — Server Action Form + API Route Handler
// ============================================================

/*
2. WHAT IS IT?
Side-by-side working patterns for the two core ways Next.js handles backend
mutations & data endpoints:
1. Form submission using a **Server Action** (`"use server"` + `useActionState`).
2. JSON REST endpoint using an **API Route Handler** (`route.js` `GET` + `POST`).

3. WHY DO WE NEED IT?
In 1-year Next.js interviews, you'll often be asked to implement either a form
with a Server Action OR a REST endpoint with `route.js`.

4. WHAT PROBLEM DOES IT SOLVE?
Gives clean copy-ready mental templates for both patterns.

5. SIMPLE REAL-LIFE ANALOGY
Server Action = Built-in house mailbox directly connected to the kitchen.
Route Handler = Public drive-thru window (`GET`/`POST /api/feedback`) usable by any app.

6. SYNTAX
// Server Action: <form action={formAction}>
// Route Handler: export async function POST(request) { ... }
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
"use client";
import React, { useActionState } from "react";

// Pattern A: Form with Server Action + `useActionState` (in real Next.js apps, keep server action in `app/actions.js`!)
async function submitFeedbackAction(_prevState, formData) {
  const message = String(formData.get("message") ?? "").trim();
  if (message.length < 5) {
    return { ok: false, error: "Feedback must be at least 5 characters." };
  }
  // On real server: await db.feedback.create({ message }); revalidatePath("/feedback");
  return { ok: true, error: null, savedMessage: message };
}

export function FeedbackFormWithActionState() {
  const [state, formAction, isPending] = useActionState(submitFeedbackAction, {
    ok: false,
    error: null,
    savedMessage: "",
  });

  return (
    <form action={formAction}>
      <textarea name="message" placeholder="Share feedback..." />
      <button type="submit" disabled={isPending}>
        {isPending ? "Submitting..." : "Send Feedback"}
      </button>
      {state.error && <p role="alert">{state.error}</p>}
      {state.ok && <p>Thank you! Saved: {state.savedMessage}</p>}
    </form>
  );
}

/*
// Pattern B: Separate Server-Only API Route Handler (`app/api/feedback/route.js` — never inside a `"use client"` file!)
import { NextResponse } from "next/server";
const feedbackList = [];
export async function POST(request) {
  const body = await request.json().catch(() => null);
  const msg = body?.message?.trim();
  if (!msg || msg.length < 5) {
    return NextResponse.json({ error: "Feedback must be >= 5 chars" }, { status: 400 });
  }
  const entry = { id: feedbackList.length + 1, message: msg };
  feedbackList.push(entry);
  return NextResponse.json(entry, { status: 201 });
}
*/

/*
8. STEP-BY-STEP CODE EXPLANATION
- Pattern A uses `useActionState` for pending & validation feedback seamlessly.
- Pattern B validates JSON input and returns `400` or `201` via `NextResponse.json`.

9. EXPECTED OUTPUT
Valid feedback displays confirmation; short feedback shows inline error or HTTP `400`.

10. REAL-WORLD USAGE
Use Pattern A for internal React forms; Pattern B for external/mobile/webhook APIs.

11. COMMON MISTAKES
- Putting `"use server"` inside a `"use client"` file (remember in real apps to keep
  the `"use server"` action in its own `app/actions.js` file and import it into Client!).

12. INTERVIEW POINTS
1. Walk through how `useActionState` + a Server Action handles validation and pending UI.

13. QUICK REVISION
- Keep `"use server"` actions in `actions.js` when imported by Client Components.
- Validate inputs on the server in BOTH Server Actions and Route Handlers.

14. PRACTICE EXERCISES
1. Add a `GET` handler alongside `feedbackPOST` returning `{ feedback: feedbackList }`.
2. Add a hidden or server-read timestamp when saving feedback.
*/
