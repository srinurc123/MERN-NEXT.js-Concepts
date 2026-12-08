/*
===============================================================================
  FILE: 11-route-handlers.js
  TOPICS: App Router Route Handlers (GET, POST, PUT, DELETE), Web Request/Response, Full CRUD REST API
  TARGET VERSIONS: Next.js 16.4.6 (App Router) & React 19.3.0
  QUESTIONS:
   21. Route Handlers (GET, POST, PUT, DELETE) in the App Router
   22. Build a CRUD REST API with Route Handlers
===============================================================================
*/

// ============================================================================
// QUESTION 21: Route Handlers (GET, POST, PUT, DELETE) in the App Router (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests building backend HTTP endpoints in the App Router (`route.js`), using Web
   Standard `Request`/`Response` (`NextRequest`/`NextResponse`), async `params` in
   dynamic API routes, and Next.js 15/16 `GET` caching defaults!

3. What problem it solves:
   Replaces `pages/api/*.js` (and often removes the need for a separate Express server)
   for REST endpoints, webhooks, OAuth callbacks, and public JSON APIs.

4. Explanation in simple English:
   - Create a **`route.js`** file inside `app/api/.../` and export async HTTP method functions:
     `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD`, `OPTIONS`.
   - Each handler receives `(request, context)` where:
     - `request` is `NextRequest` (extends Web `Request`: `await request.json()`, `request.nextUrl.searchParams`, `request.cookies`, `request.headers`).
     - `context.params` is a **Promise** in Next.js 15/16 (`const { id } = await context.params`)!
   - **Caching Version Note**:
     - *Next.js 14*: `GET` Route Handlers with no dynamic APIs were cached statically by default!
     - *Next.js 15 & 16*: **`GET` Route Handlers are uncached (dynamic) by default!** Opt in with `export const dynamic = "force-static"` (or `"use cache"` helper when `cacheComponents: true`).

5. Code: Dynamic Route Handler `app/api/items/[id]/route.js` + Wrong vs Right `params` & caching

Folder structure:
  app/
  └── api/
      └── items/
          ├── route.js        # GET /api/items, POST /api/items
          └── [id]/
              └── route.js    # GET, PUT, DELETE /api/items/:id

// app/api/items/[id]/route.js
import { NextResponse } from "next/server";

// WRONG WAY (Next.js 15/16): `const { id } = params;` synchronously without `await` -> `id` is `undefined`!
// RIGHT WAY (Next.js 15/16): `const { id } = await params;`

export async function GET(request, { params }) {
  const { id } = await params; // Async params in Next 15/16!
  const format = request.nextUrl.searchParams.get("format") || "json";
  return NextResponse.json({ id, format, method: "GET" });
}

export async function PUT(request, { params }) {
  const { id } = await params;
  const body = await request.json();
  return NextResponse.json({ id, replacedWith: body, method: "PUT" });
}

export async function DELETE(_request, { params }) {
  const { id } = await params;
  return NextResponse.json({ deletedId: id, method: "DELETE" }, { status: 200 });
}

6. How it works / flow:
   - Client/browser sends `PUT /api/items/42` -> Next.js matches `app/api/items/[id]/route.js` -> invokes exported `PUT(request, { params })` -> returns standard Web `Response` / `NextResponse.json(...)`.
   - Unsupported method (e.g., `PATCH /api/items/42` when `PATCH` isn't exported) automatically returns **`405 Method Not Allowed`**!

7. Edge cases and gotchas:
   - **`route.js` and `page.js` conflict**: Never place `route.js` and `page.js` in the exact same folder (`app/users/page.js` + `app/users/route.js` throws a build error—put APIs under `app/api/`!).
   - **`GET` static caching in Next 14 vs 15/16**: In Next 14, `GET /api/time` returning `new Date()` cached at build time unless `dynamic = "force-dynamic"` or reading `request`; in Next 15/16, `GET` runs dynamically per request by default!
   - **Empty body on `await request.json()`**: Sending `POST` with empty body throws `SyntaxError`—wrap `await request.json()` in `try/catch`!

8. Performance, SEO and security notes:
   - Export `export const dynamic = "force-static"` on public read-only `GET` config/manifest endpoints so CDN serves them statically.
   - Avoid calling your own Route Handlers from Server Components—call the underlying DB/service module directly to skip extra HTTP overhead!

9. Sample usage:
   - `curl http://localhost:3000/api/items/42?format=short` -> `{"id":"42","format":"short","method":"GET"}`.

10. Common follow-up questions:
    - Q: When should you use a **Route Handler** (`route.js`) vs a **Server Action** (`"use server"`)?
      A: Use **Server Actions** for Next.js UI form submissions and mutations; use **Route Handlers** for webhooks (Stripe/Clerk), mobile/third-party REST clients, file downloads/streaming responses, or custom `GET` endpoints!
    - Q: How do you read/set cookies inside a Route Handler?
      A: Read via `(await cookies()).get("token")` (or `request.cookies.get(...)`) and set via `response.cookies.set("token", val, { httpOnly: true, secure: true })`.
    - Q: What happens if a client sends a `PATCH` request to a `route.js` that only exports `GET` and `POST`?
      A: Next.js automatically responds with `405 Method Not Allowed`.

11. Mistakes to avoid:
    - Putting `page.js` and `route.js` in the same folder.
    - Reading `params.id` without `await` in Next.js 15/16.

12. One-line answer:
    "Route Handlers (`app/**/route.js`) export async Web-standard `GET`, `POST`, `PUT`, `PATCH`, and `DELETE` functions receiving `(request, { params })`—with `GET` uncached by default and `params` awaited in Next.js 15/16."
*/


// ============================================================================
// QUESTION 22: Build a CRUD REST API with Route Handlers (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests practical full-stack API skills in Next.js: clean validation, HTTP status codes
   (`200`, `201`, `400`, `404`), shared in-memory/DB store across `/api/todos` and
   `/api/todos/[id]`, and `PUT` vs `PATCH` handling.

3. What problem it solves:
   Provides a clean, copy-paste-ready REST backend inside `create-next-app` without
   external libraries or separate Express servers.

4. Explanation in simple English:
   - **Basic version**: `app/api/todos/route.js` handling `GET` (list) and `POST` (create).
   - **Improved version**: Full REST CRUD across TWO route files sharing one store module (`app/api/todos/_store.js` — note `_store.js` or `lib/todosStore.js` so it isn't routed!):
     1) `GET /api/todos` (supports `?completed=true|false` filter).
     2) `POST /api/todos` (validates `title`, returns `201 Created`).
     3) `GET /api/todos/[id]` (`404` if missing).
     4) `PUT /api/todos/[id]` (validates full/partial update, returns updated record or `404`).
     5) `DELETE /api/todos/[id]` (deletes or returns `404`).
*/

// 5a. Basic Route Handler (`app/api/basic-todos/route.js`)
/*
// app/api/basic-todos/route.js
import { NextResponse } from "next/server";

const basicTodos = [{ id: "1", title: "Learn Route Handlers", done: false }];

export async function GET() {
  return NextResponse.json({ todos: basicTodos });
}

export async function POST(request) {
  const { title } = await request.json();
  if (!title) return NextResponse.json({ error: "Title required" }, { status: 400 });
  const item = { id: String(Date.now()), title, done: false };
  basicTodos.push(item);
  return NextResponse.json({ todo: item }, { status: 201 });
}
*/

// 5b. Improved Full CRUD REST API (Shared store + Collection route + Item [id] route)

// Folder structure:
//   src/
//   ├── lib/
//   │   └── todosStore.js            # Shared in-memory store (replace with Prisma/Mongo in prod)
//   └── app/
//       └── api/
//           └── todos/
//               ├── route.js         # GET all, POST create
//               └── [id]/
//                   └── route.js     # GET one, PUT/PATCH update, DELETE one

// src/lib/todosStore.js
// Cache on globalThis so Next.js dev HMR doesn't wipe in-memory array on file edits!
const globalStore = globalThis.__todosStore || [
  { id: "1", title: "Read Next.js 16 Docs", completed: true },
  { id: "2", title: "Build Route Handlers CRUD", completed: false },
];
if (process.env.NODE_ENV !== "production") globalThis.__todosStore = globalStore;

export const todosStore = {
  list(completedFilter) {
    if (completedFilter === "true") return globalStore.filter((t) => t.completed);
    if (completedFilter === "false") return globalStore.filter((t) => !t.completed);
    return globalStore;
  },
  findById(id) {
    return globalStore.find((t) => t.id === id) || null;
  },
  create(title) {
    const item = { id: crypto.randomUUID(), title, completed: false };
    globalStore.push(item);
    return item;
  },
  update(id, fields) {
    const idx = globalStore.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    globalStore[idx] = { ...globalStore[idx], ...fields };
    return globalStore[idx];
  },
  remove(id) {
    const idx = globalStore.findIndex((t) => t.id === id);
    if (idx === -1) return false;
    globalStore.splice(idx, 1);
    return true;
  },
};

// src/app/api/todos/route.js
// import { NextResponse } from "next/server";
// import { todosStore } from "@/lib/todosStore";
//
// export async function GET(request) {
//   const completed = request.nextUrl.searchParams.get("completed");
//   return NextResponse.json({ data: todosStore.list(completed) });
// }
//
// export async function POST(request) {
//   let body;
//   try {
//     body = await request.json();
//   } catch {
//     return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
//   }
//   const title = typeof body?.title === "string" ? body.title.trim() : "";
//   if (title.length < 2) {
//     return NextResponse.json({ error: "title must be at least 2 characters" }, { status: 400 });
//   }
//   const created = todosStore.create(title);
//   return NextResponse.json({ data: created }, { status: 201 });
// }

// src/app/api/todos/[id]/route.js
// import { NextResponse } from "next/server";
// import { todosStore } from "@/lib/todosStore";
//
// export async function GET(_request, { params }) {
//   const { id } = await params;
//   const todo = todosStore.findById(id);
//   if (!todo) return NextResponse.json({ error: "Todo not found" }, { status: 404 });
//   return NextResponse.json({ data: todo });
// }
//
// export async function PUT(request, { params }) {
//   const { id } = await params;
//   let body;
//   try {
//     body = await request.json();
//   } catch {
//     return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
//   }
//   if (typeof body?.title !== "string" || typeof body?.completed !== "boolean") {
//     return NextResponse.json({ error: "PUT requires string title and boolean completed" }, { status: 400 });
//   }
//   const updated = todosStore.update(id, { title: body.title.trim(), completed: body.completed });
//   if (!updated) return NextResponse.json({ error: "Todo not found" }, { status: 404 });
//   return NextResponse.json({ data: updated });
// }
//
// export async function DELETE(_request, { params }) {
//   const { id } = await params;
//   const removed = todosStore.remove(id);
//   if (!removed) return NextResponse.json({ error: "Todo not found" }, { status: 404 });
//   return NextResponse.json({ deletedId: id });
// }

/*
6. How it works / flow:
   - `POST /api/todos` parses JSON safely, trims & validates `title`, appends to `todosStore`, and returns `201` with created object.
   - `GET /api/todos/1`, `PUT /api/todos/1`, and `DELETE /api/todos/1` await `params` (`id = "1"`), return `404` if missing, or `200` on success.

7. Edge cases and gotchas:
   - **In-memory array in Serverless/Production**: On Vercel/serverless, separate Lambda invocations do NOT share RAM—use a real database (Postgres/MongoDB) in production! (In local dev, `globalThis` preserves the mock array across HMR.)
   - **Malformed JSON**: Calling `await request.json()` on empty or broken body throws `SyntaxError` unless wrapped in `try/catch`.

8. Performance, SEO and security notes:
   - Always whitelist updated fields (`{ title, completed }`)—never spread `...body` directly into your DB update!
   - Add auth (`getSession()`) and rate limiting in production Route Handlers.

9. Sample usage:
   - `curl -X POST http://localhost:3000/api/todos -H "Content-Type: application/json" -d '{"title":"Master Next 16"}'` -> `201`.
   - `curl http://localhost:3000/api/todos?completed=false` -> returns incomplete todos.
   - `curl -X DELETE http://localhost:3000/api/todos/1` -> `{"deletedId":"1"}`.

10. Common follow-up questions:
    - Q: Why add `PUT` vs `PATCH`?
      A: `PUT` replaces the full resource (requiring all fields like `title` + `completed`), whereas `PATCH` updates only the fields provided in the request body.
    - Q: How do you enable CORS on a Route Handler for an external frontend?
      A: Return `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, and `Access-Control-Allow-Headers` headers on responses and export an `OPTIONS` handler returning `204`.
    - Q: Why did our mock store attach to `globalThis.__todosStore` in dev?
      A: Because Next.js dev mode reloads route modules on edits—without `globalThis`, module-level arrays reset on every save!

11. Mistakes to avoid:
    - Passing raw `...body` into `.update()` (allows modifying `id` or hidden fields).
    - Returning `200 OK` instead of `201 Created` on `POST` or `404` when an ID doesn't exist.

12. One-line answer:
    "Implement REST CRUD across `app/api/<resource>/route.js` (`GET`, `POST`) and `app/api/<resource>/[id]/route.js` (`GET`, `PUT`/`PATCH`, `DELETE`), awaiting `params`, validating JSON inputs safely, whitelisting fields, and returning proper HTTP status codes."
*/
