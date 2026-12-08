/*
===============================================================================
  FILE: 14-authentication.js
  TOPICS: Sessions vs JWT, Auth.js (NextAuth v5), Data Access Layer (DAL) Auth Pattern
  TARGET VERSIONS: Next.js 16.4.6 (App Router) & React 19.3.0
  QUESTIONS:
   27. Authentication approaches: sessions vs JWT, Auth.js basics
   28. Protecting routes, Server Components and actions, and where to check auth (data access layer pattern)
===============================================================================
*/

// ============================================================================
// QUESTION 27: Authentication approaches: sessions vs JWT, Auth.js basics (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests security trade-offs between stateful DB/Redis sessions vs stateless JWTs,
   why HTTP-only cookies beat `localStorage` in Next.js SSR, and how Auth.js integrates
   OAuth/Credentials cleanly in the App Router.

3. What problem it solves:
   Keeps users logged in securely across SSR pages, Client Components, Route Handlers,
   and Server Actions while supporting instant logout/revocation when needed.

4. Explanation in simple English:
   - **Stateful Database/Redis Sessions**:
     Cookie holds only an opaque random `sessionId`. Server looks up `sessionId` in Redis/DB.
     *Pros*: **Instant revocation/logout** (delete row in DB -> kicked out immediately!), tiny cookie!
     *Cons*: Requires a fast DB/Redis lookup per request.
   - **Stateless JWT (JSON Web Token)**:
     Signed token (`header.payload.signature`) stored in an `httpOnly` cookie. Server verifies signature with secret—no DB lookup needed!
     *Pros*: Zero DB lookup; scales across microservices easily.
     *Cons*: **Cannot easily revoke before expiry** (use short 15-min access JWT + revocable DB refresh token!).
   - **Auth.js (NextAuth v5)**:
     Drop-in auth library for Next.js (`auth.ts` / `auth.js`) supporting Google/GitHub OAuth, Credentials,
     JWT or DB sessions, exporting `{ auth, signIn, signOut, handlers }` for App Router!

5. Code: Auth.js v5 (`next-auth@beta` / v5) Setup + Route Handler + Server Component Session Read

Folder structure:
  src/
  ├── auth.js                                  # Central Auth.js config
  └── app/
      ├── api/auth/[...nextauth]/route.js      # OAuth callback & session endpoints
      └── profile/page.js                      # Reading session on the server via `auth()`

// src/auth.js (Auth.js v5 example)
import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [GitHub],
  session: { strategy: "jwt" }, // "jwt" (stateless cookie) or "database" (with an adapter)
  callbacks: {
    // Include `role` & `id` in JWT and expose safely to `session`
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role || "user";
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      return session;
    },
  },
});

// src/app/api/auth/[...nextauth]/route.js
import { handlers } from "@/auth";
export const { GET, POST } = handlers;

// src/app/profile/page.js (Server Component)
import { auth, signOut } from "@/auth";
import { redirect } from "next/navigation";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) redirect("/api/auth/signin");

  return (
    <main>
      <h1>Hello, {session.user.name} ({session.user.role})</h1>
      <form action={async () => { "use server"; await signOut(); }}>
        <button type="submit">Sign Out</button>
      </form>
    </main>
  );
}

6. How it works / flow:
   - User clicks Sign In -> Auth.js handles OAuth redirect at `/api/auth/callback/github` -> signs an **`httpOnly`, `sameSite="lax"`, `secure`** cookie.
   - Subsequent requests: `await auth()` reads and verifies the encrypted cookie on the server—zero token exposure to `document.cookie` or XSS scripts!

7. Edge cases and gotchas:
   - **JWT stored in `localStorage` vs `httpOnly` Cookie**: Server Components CANNOT read `localStorage`! Always store auth tokens in `httpOnly` cookies so SSR works AND XSS scripts cannot steal tokens!
   - **Stale JWT roles**: If an admin demotes a user from `"admin"` to `"user"` in the DB while using pure stateless JWT, the user stays `"admin"` until the JWT expires (use short expiry + refresh, or DB sessions!).

8. Performance, SEO and security notes:
   - Never put sensitive fields (`passwordHash`, SSN) inside a JWT payload—JWTs are Base64-encoded (readable by anyone!), only *signed* (or encrypted as JWE in Auth.js).
   - Set `AUTH_SECRET` in `.env` (`npx auth secret`).

9. Sample usage:
   - Visit `/profile`: unauthenticated redirects to GitHub sign-in; after login, Server Component renders user's name and role securely.

10. Common follow-up questions:
    - Q: Why does Next.js SSR require cookies instead of `localStorage` for authentication?
      A: `localStorage` exists ONLY in the browser, so Server Components and `proxy.js` cannot see it during SSR—meaning SSR pages wouldn't know who is logged in!
    - Q: How do you achieve instant logout / "Log out of all devices" with JWTs?
      A: Keep JWT access tokens short-lived (5–15 min) paired with a DB-stored refresh token (or store a `tokenVersion` integer in Redis/DB checked on sensitive actions).
    - Q: What is the difference between a signed JWS and Auth.js's encrypted JWE cookie?
      A: Signed JWT (JWS) prevents tampering but anyone can decode its payload; Auth.js encrypts cookies by default (JWE) so clients cannot even read raw token claims!

11. Mistakes to avoid:
    - Storing JWTs in `localStorage` in a Next.js App Router app (breaks SSR + vulnerable to XSS!).
    - Putting unencrypted secrets inside a plain JWT payload.

12. One-line answer:
    "Store auth in `httpOnly` cookies (never `localStorage`) so SSR and Server Actions can read it: use DB/Redis sessions when instant revocation matters, short-lived JWTs for stateless speed, or Auth.js to wire OAuth and encrypted cookies seamlessly."
*/


// ============================================================================
// QUESTION 28: Protecting routes, Server Components and actions, and where to check auth (data access layer pattern) (Hard)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests Next.js's official **Data Access Layer (DAL)** security architecture—why checking
   auth ONLY in `proxy.js`/`middleware.js` or `layout.js` is NOT enough, and how React `cache()`
   + `"server-only"` + DTOs protect every route, Server Component, Server Action, and Route Handler!

3. What problem it solves:
   Prevents authorization bypasses when a route is accessed directly, via RSC payloads,
   from a Client Component calling a Server Action, or through a skipped parent layout.

4. Explanation in simple English:
   - **Why `layout.js` alone is unsafe**: During client navigation, `layout.js` stays mounted and does NOT re-run; also layouts and pages render in parallel!
   - **Why `proxy.js` alone is unsafe**: `proxy.js` is only a lightweight network-boundary gate (optimistic check).
   - **The Data Access Layer (DAL) Pattern (Official Next.js Best Practice)**:
     1) Create a `src/lib/dal.js` module with `import "server-only";`.
     2) Write `verifySession()` wrapped in React `cache()` so calling it 5 times across `layout.js`, `page.js`, and nested components hits the cookie/DB **only once per request**!
     3) Every data-fetching function (`getUserProfileDTO()`, `getInvoice(id)`) AND every **Server Action** & **Route Handler** calls `verifySession()` + ownership/role checks *right before touching the database*!
     4) Return **DTOs** (plain safe objects picking only public fields—never return raw DB user objects with `passwordHash`!).

5. Code: Complete DAL (`src/lib/dal.js`) + Protected Page + Protected Server Action

Folder structure:
  src/
  ├── lib/
  │   └── dal.js                  # "server-only" + cached verifySession() + safe DTOs
  └── app/
      └── invoices/
          ├── actions.js          # Server Action checks verifySession() + ownership!
          └── [id]/page.js        # Server Page calls DAL getInvoiceDTO(id)

// src/lib/dal.js
import "server-only"; // Build fails if accidentally imported into any "use client" file!
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// Deduplicated ONCE per server request via React `cache()`!
export const verifySession = cache(async () => {
  const token = (await cookies()).get("session")?.value;
  // In real app: cryptographically verify JWT or look up Redis/DB session!
  if (!token) {
    redirect("/login");
  }
  // Simulated verified session
  return { isAuth: true, userId: "user_1", role: "member" };
});

// Safe DTO function: enforces BOTH authentication AND resource ownership!
export async function getInvoiceDTO(invoiceId) {
  const session = await verifySession();

  // Simulated DB fetch
  const invoice = { id: invoiceId, ownerId: "user_1", amount: 250, internalAuditNote: "SECRET_COST" };

  // Authorization check (IDOR prevention!)
  if (invoice.ownerId !== session.userId && session.role !== "admin") {
    throw new Error("Forbidden: you do not own this invoice");
  }

  // Return ONLY safe fields (DTO) — strip internal fields!
  return {
    id: invoice.id,
    amount: invoice.amount,
  };
}

// src/app/invoices/actions.js
"use server";
import { verifySession } from "@/lib/dal";
import { revalidatePath } from "next/cache";

export async function markInvoicePaidAction(invoiceId) {
  // WRONG WAY: Skipping auth inside a Server Action because "the page already checked auth"!
  // RIGHT WAY: Re-verify session & ownership right inside the Server Action!
  const session = await verifySession();
  if (session.role !== "admin") {
    return { ok: false, error: "Forbidden: Admin role required" };
  }
  // Update DB with `{ id: invoiceId }`...
  revalidatePath(`/invoices/${invoiceId}`);
  return { ok: true };
}

// src/app/invoices/[id]/page.js
import { getInvoiceDTO } from "@/lib/dal";

export default async function InvoicePage({ params }) {
  const { id } = await params;
  // Zero manual auth boilerplate here — DAL guarantees auth + ownership + safe DTO!
  const invoice = await getInvoiceDTO(id);
  return (
    <main>
      <h1>Invoice #{invoice.id}</h1>
      <p>Amount: ${invoice.amount}</p>
    </main>
  );
}

6. How it works / flow:
   - Request hits `/invoices/inv_1` -> `InvoicePage` calls `getInvoiceDTO("inv_1")` -> `verifySession()` runs once (cached for the request!) -> verifies `ownerId === session.userId` -> returns safe `{ id, amount }` DTO.
   - Any attacker calling `markInvoicePaidAction` directly via `POST` hits `verifySession()` + `role !== "admin"` and gets rejected immediately!

7. Edge cases and gotchas:
   - **IDOR (Insecure Direct Object Reference)**: Checking `if (!session)` WITHOUT checking `invoice.ownerId === session.userId` lets User A read User B's invoice simply by guessing `/invoices/inv_2`!
   - **DTO Serialization Leak**: Passing a full DB model `{ ...user }` into a Client Component serializes `passwordHash`, `resetToken`, or `stripeSecret` into the page's RSC script tags! Always map to an explicit safe DTO!
   - **`experimental.taintObjectReference` / `taintUniqueValue`**: React 19 + Next.js also support tainting sensitive objects so React throws if someone tries passing a raw secret object to a Client Component.

8. Performance, SEO and security notes:
   - Wrapping `verifySession` in React `cache()` means calling `verifySession()` inside 10 nested Server Components and DAL helpers executes **only 1** cookie/DB verification per HTTP request!
   - Combining `proxy.js` (fast early redirect) + DAL (`verifySession` + ownership + DTOs) achieves true defense-in-depth.

9. Sample usage:
   - Visit `/invoices/1` logged out -> `verifySession()` redirects to `/login`. Logged in as `user_1` -> renders `"Invoice #1 - Amount: $250"` without exposing `internalAuditNote`.

10. Common follow-up questions:
    - Q: Why shouldn't you check authentication ONLY in `app/dashboard/layout.js`?
      A: Because Next.js does not re-run `layout.js` on soft navigation between child pages, and layouts/pages can execute concurrently—so a child `page.js` could still fetch/render unauthorized data!
    - Q: What does `import "server-only"` actually do?
      A: It's a tiny marker package that triggers a compile-time error if any `"use client"` component tries to import that server module—preventing accidental leaks of DB clients or auth secrets into client bundles!
    - Q: Why wrap `verifySession()` in `React.cache()`?
      A: So every DAL function, `generateMetadata`, and Server Component can safely call `await verifySession()` independently without querying the session DB multiple times per request.

11. Mistakes to avoid:
    - Putting auth checks ONLY in `middleware.js`/`proxy.js` or `layout.js`.
    - Returning full database rows directly into Client Component props instead of DTOs.
    - Checking `if (!session)` without checking **resource ownership** (`ownerId === session.userId`).

12. One-line answer:
    "Check auth right next to your data using a `"server-only"` Data Access Layer (`verifySession` wrapped in `React.cache()`), enforce ownership/role checks in every DAL helper, Server Action, and Route Handler, and return explicit safe DTOs."
*/
