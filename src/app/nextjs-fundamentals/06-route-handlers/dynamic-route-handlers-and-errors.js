// ============================================================
// 1. CONCEPT NAME: Dynamic Route Handlers (`[id]/route.js`), Errors & vs Server Actions
// ============================================================

/*
2. WHAT IS IT?
Dynamic API routes like `app/api/items/[id]/route.js` receive `{ params }` as
the 2nd argument (`GET(request, { params })`). In Next.js 15/16, `params` is a
Promise -> `const { id } = await params;`!

3. WHY DO WE NEED IT?
Lets you handle `GET /api/items/42`, `PATCH /api/items/42`, and `DELETE /api/items/42`
cleanly with proper `404` and `500` error handling.

4. WHAT PROBLEM DOES IT SOLVE?
Supports item-level REST endpoints cleanly in App Router.

5. SIMPLE REAL-LIFE ANALOGY
A service desk with a slot number (`[id]`): "Look up Ticket #42, update it, or close it."

6. SYNTAX
// app/api/items/[id]/route.js (Next.js 15/16):
export async function GET(request, { params }) {
  const { id } = await params;
  return NextResponse.json({ id });
}
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import { NextResponse } from "next/server";

const items = new Map([
  ["1", { id: "1", title: "Learn Route Handlers" }],
]);

// GET /api/items/[id]
export async function GET(_request, { params }) {
  const { id } = await params;
  const item = items.get(id);
  if (!item) {
    return NextResponse.json({ error: "Item not found" }, { status: 404 });
  }
  return NextResponse.json(item, { status: 200 });
}

// PATCH /api/items/[id]
export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const existing = items.get(id);
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const body = await request.json();
    const updated = { ...existing, title: body.title?.trim() || existing.title };
    items.set(id, updated);
    return NextResponse.json(updated, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

// DELETE /api/items/[id]
export async function DELETE(_request, { params }) {
  const { id } = await params;
  if (!items.delete(id)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ deleted: true, id }, { status: 200 });
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- `{ params }` is passed as the 2nd argument to `GET`, `PATCH`, `DELETE`.
- `await params` extracts `{ id }` safely in Next.js 15/16.
- Missing items return `404` JSON instead of `200 null` or crashing!

9. EXPECTED OUTPUT
`GET /api/items/1` -> `200 { id: "1", title: "Learn Route Handlers" }`.
`GET /api/items/99` -> `404 { error: "Item not found" }`.

10. REAL-WORLD USAGE
- **Use Route Handlers (`route.js`)** for: webhooks, third-party/mobile APIs,
  file downloads, or custom HTTP `GET` endpoints.
- **Use Server Actions (`"use server"`)** for: React `<form>` mutations and UI actions
  inside your own Next.js app!

11. COMMON MISTAKES
- Mistake: Forgetting `await params` in `GET(req, { params })` in Next.js 15/16!

12. INTERVIEW POINTS
1. **Route Handler vs Server Action**:
   - Route Handler (`route.js`): Public HTTP URL (`/api/...`), supports `GET`/`POST`/etc.,
     ideal for webhooks & external clients.
   - Server Action (`"use server"`): Function invoked from Next.js forms/buttons,
     POST-only under the hood, integrates directly with React `useActionState`,
     `updateTag`/`revalidatePath`, and progressive enhancement.

13. QUICK REVISION
- `GET(req, { params })` -> always `await params` in Next 15/16.
- Return clear `400` / `404` / `500` JSON responses.
- Route Handlers for external HTTP/webhooks; Server Actions for Next.js UI mutations.

14. PRACTICE EXERCISES
1. Add `PUT /api/items/[id]` requiring all fields (`title`) to replace the item.
2. Decide between Route Handler vs Server Action for: (a) Stripe webhook, (b) Create-comment form.
*/
