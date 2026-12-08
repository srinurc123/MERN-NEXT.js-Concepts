/*
===============================================================================
  FILE: 22-database-integration.js
  TOPICS: Database Connection Caching in Next.js Dev (Hot Reload Issue), ORM/ODM (Prisma & Mongoose) in Server Components & Server Actions
  TARGET VERSIONS: Next.js 16.4.6 (App Router) & React 19.3.0
  QUESTIONS:
   43. Connecting to a database from Next.js, with connection caching in dev (hot reload issue)
   44. Using an ORM/ODM (Prisma or Mongoose) with Server Components and Server Actions
===============================================================================
*/

// ============================================================================
// QUESTION 43: Connecting to a database from Next.js, with connection caching in dev (hot reload issue) (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests a classic Next.js production/dev pitfall: in `next dev`, Hot Module Replacement (HMR)
   re-evaluates module files on code edits, creating dozens of brand-new database connection
   pools until Postgres/MongoDB hits `too many connections`!

3. What problem it solves:
   Shares ONE single cached DB pool/client across hot reloads in development AND across
   warm invocations in serverless environments without exhausting DB connection limits.

4. Explanation in simple English:
   - In `next dev`, saving a file clears the module cache and re-runs top-level code (`new PrismaClient()` or `mongoose.connect()`), leaving old pools open!
   - **The Fix (`globalThis` Singleton Cache)**:
     Attach the DB client (or connection **Promise**!) onto Node's **`globalThis`** object
     when `process.env.NODE_ENV !== "production"`! Because `globalThis` survives HMR module reloads,
     Next.js reuses the existing pool instead of opening a new one on every save!
   - Also: for `mongoose.connect()`, cache the **pending Promise BEFORE `await`** so two concurrent
     Server Components rendering simultaneously don't trigger two parallel connects!

5. Code: `globalThis` Connection Caching for Mongoose AND Prisma + Wrong vs Right

Folder structure:
  src/
  └── lib/
      ├── db-mongoose.js    # Mongoose singleton with globalThis cache
      └── db-prisma.js      # PrismaClient singleton with globalThis cache

// WRONG WAY: Calling `new PrismaClient()` or `mongoose.connect(uri)` directly at module top level without globalThis!
// Every file save in `next dev` spawns another connection pool -> crashes DB with Max Connections Exceeded!

// RIGHT WAY 1: src/lib/db-mongoose.js
import "server-only";
import mongoose from "mongoose";

const cached = globalThis.__mongooseConn || (globalThis.__mongooseConn = { conn: null, promise: null });

export async function connectMongo() {
  if (cached.conn) return cached.conn;

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not defined");

  if (!cached.promise) {
    // Store the Promise BEFORE awaiting so concurrent cold-start renders share 1 handshake!
    cached.promise = mongoose.connect(uri, {
      maxPoolSize: 10, // Keep low in serverless environments!
      bufferCommands: false,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    // Reset failed promise so subsequent requests can retry!
    cached.promise = null;
    throw err;
  }
  return cached.conn;
}

// RIGHT WAY 2: src/lib/db-prisma.js
// import "server-only";
// import { PrismaClient } from "@prisma/client";
//
// const globalForPrisma = globalThis;
// export const prisma = globalForPrisma.__prisma || new PrismaClient();
// if (process.env.NODE_ENV !== "production") globalForPrisma.__prisma = prisma;

6. How it works / flow:
   - **1st request in `next dev`**: `globalThis.__mongooseConn.promise` is `null` -> calls `mongoose.connect()` once -> stores resolved connection in `cached.conn`.
   - **Code edit -> HMR reload**: Module re-runs, sees `globalThis.__mongooseConn.conn` already exists -> reuses the existing connection immediately (`0` new sockets)!

7. Edge cases and gotchas:
   - **Resetting `cached.promise = null` on failure**: If the initial connect failed temporarily (DB booting) and you didn't reset `cached.promise = null` in `catch`, the app stays stuck rejecting forever!
   - **`OverwriteModelError` in Mongoose during HMR**: Always define models as `mongoose.models.Post || mongoose.model("Post", postSchema)`!
   - **Serverless connection exhaustion**: On Vercel/Lambda, 50 concurrent lambdas each opening `maxPoolSize: 20` = 1,000 DB connections—use low `maxPoolSize` (5–10) or connection poolers (Prisma Accelerate / PgBouncer / Atlas Serverless).

8. Performance, SEO and security notes:
   - Mark DB connector files with `import "server-only"` so they can never slip into a Client Component bundle.
   - Keep `MONGODB_URI` / `DATABASE_URL` strictly out of `NEXT_PUBLIC_*` env vars.

9. Sample usage:
   - Import `connectMongo()` inside Server Components, Server Actions, and Route Handlers (`await connectMongo();`).

10. Common follow-up questions:
    - Q: Why only attach to `globalThis` when `process.env.NODE_ENV !== "production"` (or why is it harmless in production)?
      A: In production (`next start`), modules are loaded once per worker without HMR reloads, though keeping `globalThis` cache in serverless warm containers is also fine!
    - Q: Why did we reset `cached.promise = null` inside the `catch` block?
      A: So a transient network blip on startup doesn't permanently cache a rejected Promise for all future requests!
    - Q: What happens in Next.js if you forget `mongoose.models.User || mongoose.model("User", userSchema)`?
      A: HMR re-runs `mongoose.model("User", ...)` and throws `OverwriteModelError: Cannot overwrite 'User' model once compiled`!

11. Mistakes to avoid:
    - Calling `await mongoose.disconnect()` / `prisma.$disconnect()` at the end of a Server Component or API route (destroys the shared pool for concurrent requests!).
    - Caching `conn` only *after* `await` instead of caching the pending `promise` before `await`.

12. One-line answer:
    "Cache the database client or connection `Promise` on `globalThis` (guarded with `server-only` and `mongoose.models.X || ...`) so Next.js dev HMR reloads and warm serverless invocations reuse one pool instead of exhausting DB connections."
*/


// ============================================================================
// QUESTION 44: Using an ORM/ODM (Prisma or Mongoose) with Server Components and Server Actions (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests end-to-end full-stack data flow in Next.js App Router: querying with Prisma/Mongoose
   in Server Components (including `lean()` / serializing `_id` & `Date`!), mutating in
   Server Actions, and refreshing UI cleanly with `updateTag` / `revalidatePath`.

3. What problem it solves:
   Replaces separate REST API + client `useEffect` fetching with direct, type-safe
   server queries and form mutations in the same full-stack flow.

4. Explanation in simple English:
   - **In Server Components (`page.js`)**:
     - Connect/import ORM (`await connectMongo()` or `prisma`), query data (`Post.find().lean()` or `prisma.post.findMany()`),
       and serialize non-plain fields (`_id.toString()` for Mongoose `ObjectId` if passing into Client Components!).
   - **In Server Actions (`actions.js` `"use server"`)**:
     - Verify auth (`verifySession()`), validate input (`title`), write via ORM/ODM, then call `revalidatePath` / `updateTag`!
   - **Important Gotcha**:
     Raw Mongoose Documents (without `.lean()`) have prototype methods and `ObjectId` objects—passing
     them directly as props to a `"use client"` component triggers React's *"Only plain objects can be passed to Client Components"* error!

5. Code: Complete Notes Feature using Mongoose (plus Prisma equivalent note) in Server Component + Server Action

Folder structure:
  src/
  ├── models/
  │   └── Note.js            # Mongoose Schema + HMR-safe Model export
  └── app/
      └── notes/
          ├── actions.js     # Server Action creating note + revalidatePath
          ├── page.js        # Async Server Component listing notes
          └── NoteItem.js    # Client Component receiving serialized plain DTO props

// src/models/Note.js
import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    userId: { type: String, required: true, index: true },
  },
  { timestamps: true }
);

// Guard against OverwriteModelError in Next.js dev HMR!
export const Note = mongoose.models.Note || mongoose.model("Note", noteSchema);

// src/app/notes/actions.js
"use server";
import { revalidatePath } from "next/cache";
import { connectMongo } from "@/lib/db-mongoose";
import { Note } from "@/models/Note";

export async function createNoteAction(formData) {
  const title = String(formData.get("title") || "").trim();
  if (title.length < 2) return;

  await connectMongo();
  // In real app: get userId from verified server session (`await verifySession()`), never from formData!
  await Note.create({ title, userId: "user_1" });
  revalidatePath("/notes");
}

// src/app/notes/page.js (Async Server Component)
import { connectMongo } from "@/lib/db-mongoose";
import { Note } from "@/models/Note";
import { createNoteAction } from "./actions";
import NoteItem from "./NoteItem";

export default async function NotesPage() {
  await connectMongo();
  // WRONG WAY: `const notes = await Note.find();` -> passing raw Mongoose Docs to <NoteItem /> throws serialization error!
  // RIGHT WAY: Use `.lean()` and serialize `_id` / `Date` into plain strings for Client Components!
  const rawNotes = await Note.find({ userId: "user_1" }).sort({ createdAt: -1 }).limit(20).lean();
  const notes = rawNotes.map((n) => ({
    id: n._id.toString(),
    title: n.title,
    createdAt: n.createdAt.toISOString(),
  }));

  // Prisma equivalent:
  // const notes = await prisma.note.findMany({ where: { userId: "user_1" }, orderBy: { createdAt: "desc" }, take: 20 });

  return (
    <main>
      <h1>My Notes</h1>
      <form action={createNoteAction}>
        <input name="title" required placeholder="New note..." />
        <button type="submit">Save</button>
      </form>
      <ul>
        {notes.map((note) => (
          <NoteItem key={note.id} note={note} />
        ))}
      </ul>
    </main>
  );
}

// src/app/notes/NoteItem.js ("use client")
"use client";
export default function NoteItem({ note }) {
  return <li>{note.title} <small>({note.createdAt.slice(0, 10)})</small></li>;
}

6. How it works / flow:
   - Visit `/notes`: `NotesPage` ensures pooled DB connection (`connectMongo()`), fetches plain objects via `.lean()`, maps `_id` -> string `id`, and passes clean DTOs to `<NoteItem />`.
   - Submit form: `createNoteAction` runs on server, writes to MongoDB, calls `revalidatePath("/notes")`, and returns fresh rendered notes list in one round-trip!

7. Edge cases and gotchas:
   - **Cannot run Mongoose or standard TCP Prisma on Edge Runtime**: Always keep Server Components/Actions using Prisma/Mongoose on the default **Node.js runtime** (never set `export const runtime = "edge"` unless using HTTP/Driverless adapters like Prisma Accelerate / Neon HTTP!).
   - **`ObjectId` serialization crash**: Even with `.lean()`, Mongoose leaves `_id` as a BSON `ObjectId` instance—always call `.toString()` before passing to a Client Component!

8. Performance, SEO and security notes:
   - `.lean()` + `.select("title createdAt")` avoids hydrating heavy Mongoose Documents and reduces memory/DB bandwidth.
   - Always derive `userId` from verified session on the server (`verifySession()`), never from a hidden form field!

9. Sample usage:
   - Configure `MONGODB_URI`, visit `/notes`, submit `"Buy milk"` -> persists in MongoDB and updates list immediately!

10. Common follow-up questions:
    - Q: Why did passing `await Note.find().lean()` straight to `<NoteItem note={n} />` STILL throw `Warning: Only plain objects can be passed to Client Components`?
      A: Because `_id` in `.lean()` is still a BSON `ObjectId` class instance with a `.toJSON` / `Buffer` prototype—convert `_id: n._id.toString()`!
    - Q: How do you reuse a DB query across `generateMetadata` and `NotesPage` without hitting MongoDB/Postgres twice?
      A: Wrap the ORM query in React's `cache()` (`export const getNotes = cache(async (userId) => ...)`).
    - Q: Can Prisma or Mongoose run inside Next.js `middleware.js` on the Edge runtime?
      A: No—standard Mongoose and TCP Prisma Client require Node.js sockets (Note: Next.js 16 `proxy.js` runs on Node.js, though DB queries still shouldn't live inside `proxy.js` for latency reasons!).

11. Mistakes to avoid:
    - Passing raw Mongoose Document instances (without `.lean()` and `_id.toString()`) into `"use client"` components.
    - Calling `Note.create(...)` using `userId: formData.get("userId")` instead of server-verified session ID.

12. One-line answer:
    "Connect via a `globalThis`-cached singleton in Server Components and Server Actions, fetch lean/selected plain DTOs (converting `ObjectId`s to strings) for Client Components, and call `revalidatePath`/`updateTag` after mutations."
*/
