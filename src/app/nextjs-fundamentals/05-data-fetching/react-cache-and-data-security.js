// ============================================================
// 1. CONCEPT NAME: `React.cache()` Deduplication & Server Data Security (DTOs)
// ============================================================

/*
2. WHAT IS IT?
Two essential Next.js data-layer patterns for 1-year developers:
1. **`React.cache(fn)`** (`import { cache } from "react"`): Memoizes non-`fetch` async
   functions (DB queries, MongoDB lookups, `getCurrentUser()`) for the duration of a
   SINGLE server request—so calling `getCurrentUser()` in `layout.js`, `page.js`, and
   `generateMetadata()` only queries the database ONCE per request!
2. **DTO (Data Transfer Object) Sanitization**: Never pass raw database user objects
   (which may contain `passwordHash`, tokens, or private notes) from Server Components
   as props to `"use client"` components—always strip sensitive fields first!

3. WHY DO WE NEED IT?
Next.js auto-deduplicates identical `GET fetch()` calls during a render, NOT direct
database driver calls (`db.collection("users").findOne(...)`)! `React.cache()` brings
that same per-request deduplication to DB queries.

4. SIMPLE REAL-LIFE ANALOGY
- `React.cache()`: Checking your badge at the front desk ONCE per visit and passing the
  verified pass along instead of calling HR 4 times during one meeting.
- DTO sanitization: Handing a delivery driver ONLY `{ name, address }` instead of photocopying
  the customer's whole bank & passport file.

5. SYNTAX
import { cache } from "react";

export const getCurrentUser = cache(async (userId) => {
  const user = await db.users.findOne({ _id: userId });
  if (!user) return null;
  return { id: String(user._id), name: user.name, role: user.role }; // Safe DTO!
});
*/

// ============================================================
// 6. PRACTICAL EXAMPLE
// ============================================================
import { cache } from "react";

// Simulated Data Access Layer (DAL) helper wrapped in React.cache()
export const getSafeUserDto = cache(async (userId) => {
  // Simulates DB row containing sensitive private fields
  const rawDbUser = {
    _id: userId,
    name: "Asha",
    email: "asha@example.com",
    passwordHash: "$2b$10$SECRET_HASH",
    resetToken: "tok_999",
  };

  // Return ONLY safe fields serialized cleanly before passing to Client Components!
  return {
    id: String(rawDbUser._id),
    name: rawDbUser.name,
    role: "member",
  };
});

/*
7. COMMON MISTAKES & INTERVIEW POINTS
- Mistake 1: Passing the entire DB document `<ProfileClient user={dbUser} />`—Next.js
  serializes ALL Client Component props into browser HTML/RSC payloads, leaking secrets!
- Mistake 2: Confusing `React.cache()` (single-request deduplication only) with `"use cache"`
  (cross-request persistent caching across different visitors)!
- Tip: Never pass `React.cache` a mutable un-cloned result if consumers mutate it; keep DTOs pure.
*/
