// ============================================================
// 1. CONCEPT NAME: Route Handler CRUD (`POST`, `PUT`, `PATCH`, `DELETE`), Query Params & Validation
// ============================================================

/*
2. WHAT IS IT?
Handling full REST operations inside `route.js`:
- Reading JSON request body: `const body = await request.json()`
- Reading URL query params: `request.nextUrl.searchParams.get("q")` (or `new URL(request.url)`)
- Returning proper HTTP status codes (`200`, `201`, `400`, `404`, `500`)
- Basic request payload validation before mutating data.

3. WHY DO WE NEED IT?
Backends must validate inputs cleanly and return accurate status codes instead
of crashing with 500 on malformed client requests.

4. WHAT PROBLEM DOES IT SOLVE?
Gives clean, structured JSON APIs using standard Web `Request`/`Response`.

5. SIMPLE REAL-LIFE ANALOGY
An API counter checking a form: read the query slip (`searchParams`), read the
envelope (`await request.json()`), reject missing fields (`400 Bad Request`), or
save and hand back a `201 Created` receipt!

6. SYNTAX
export async function POST(request) {
  const body = await request.json();
  return NextResponse.json(body, { status: 201 });
}
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import { NextResponse } from "next/server";

const itemsStore = [{ id: "1", name: "Mechanical Keyboard", stock: 12 }];

// GET /api/items?q=keyboard
export async function GET(request) {
  const query = (request.nextUrl?.searchParams.get("q") ?? "").toLowerCase();
  const filtered = query
    ? itemsStore.filter((item) => item.name.toLowerCase().includes(query))
    : itemsStore;
  return NextResponse.json({ items: filtered }, { status: 200 });
}

// POST /api/items
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body?.name?.trim() || typeof body.stock !== "number") {
    return NextResponse.json(
      { error: "Valid 'name' (string) and 'stock' (number) are required" },
      { status: 400 }
    );
  }

  const created = { id: String(itemsStore.length + 1), name: body.name.trim(), stock: body.stock };
  itemsStore.push(created);
  return NextResponse.json(created, { status: 201 });
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- `GET` reads `?q=` from `request.nextUrl.searchParams` and returns matching items (`200`).
- `POST` wraps `await request.json()` in `try/catch` (invalid JSON returns `400` instead of `500`!).
- Validates fields explicitly before creating the item and returning `201 Created`.

9. EXPECTED OUTPUT
- `POST` with `{}` -> `400` `{ "error": "Valid 'name'..." }`
- `POST` with `{ "name": "Mouse", "stock": 5 }` -> `201` `{ "id": "2", "name": "Mouse", "stock": 5 }`

10. REAL-WORLD USAGE
REST APIs consumed by mobile apps, external clients, or client-side widgets.

11. COMMON MISTAKES
- Mistake 1: Calling `request.json()` twice on the same `request` (throws `Body already read`!).
- Mistake 2: Using `export const GET` instead of `export async function GET`, or
  forgetting `try/catch` around `await request.json()`.

12. INTERVIEW POINTS
1. How do you read query params and JSON body in an App Router `route.js`?
   `request.nextUrl.searchParams.get("key")` and `await request.json()`.
2. Why validate `request.json()` inside `try/catch`? Empty or malformed JSON bodies
   throw a `SyntaxError` that would otherwise return `500` instead of `400`.

13. QUICK REVISION
- `await request.json()` reads JSON body once inside `try/catch`.
- Validate required fields and return `400` before touching data.
- Return `201` for `POST` creation, `200` for `GET`/`PATCH`/`PUT`/`DELETE`.

14. PRACTICE EXERCISES
1. Add `PATCH` and `DELETE` handlers to update stock or remove an item.
2. Explain the difference between `PUT` and `PATCH` in a REST API.
*/
