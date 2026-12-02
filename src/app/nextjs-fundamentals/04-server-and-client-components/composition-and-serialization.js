// ============================================================
// 1. CONCEPT NAME: Component Composition & Props Serialization Boundaries
// ============================================================

/*
2. WHAT IS IT?
Two essential rules when mixing Server and Client Components:
1. **Serialization Rule**: Props passed from a Server Component to a Client
   Component MUST be **serializable** across the network (strings, numbers, booleans,
   plain objects/arrays, Dates, Maps, Sets)—you CANNOT pass functions (except Server Actions!),
   class instances, Symbols, WeakMaps, or `URL` objects directly as props!
2. **Composition Pattern (`children`)**: A Client Component CANNOT `import` a
   Server Component directly (importing it turns it into a Client Component!).
   INSTEAD, pass the Server Component via `children` (or JSX prop) from a Server Parent!

3. WHY DO WE NEED IT?
Lets you put a Server-rendered `<UserList />` INSIDE a `"use client"` `<Tabs />`
or `<Modal />` without converting `<UserList />` into a Client Component!

4. WHAT PROBLEM DOES IT SOLVE?
Avoids turning half your app into `"use client"` just because an outer wrapper
needs `useState` (like a Sidebar toggle or Theme provider).

5. SIMPLE REAL-LIFE ANALOGY
A sealed envelope (`children`): a Client Component (`Modal`) can hold and show
whatever Server-rendered letter (`<ServerProfile />`) the Server Parent places inside
it—without ever opening or rewriting the letter itself!

6. SYNTAX
// ServerParent.js (Server Component):
<ClientModalWrapper>
  <ServerUserDetails /> // Stays a Server Component!
</ClientModalWrapper>
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import React from "react";

// Example 1: Passing Serializable Props Safely (Server -> Client)
export function ServerToClientPropsExample() {
  const user = { id: 1, name: "Asha", roles: ["editor"] }; // Plain JSON-serializable object!
  // WRONG: passing `formatName={() => ...}` or `new URL(...)` to a Client Component throws!
  return { user };
}

// Example 2: Passing a Server Component as `children` into a Client Wrapper
/*
// 1. ClientSidebarToggle.js ("use client"):
"use client";
import { useState } from "react";
export function ClientSidebarToggle({ children }) {
  const [open, setOpen] = useState(true);
  return (
    <div>
      <button onClick={() => setOpen((o) => !o)}>Toggle</button>
      {open && <aside>{children}</aside>} // Renders Server Component untouched!
    </div>
  );
}

// 2. app/dashboard/layout.js (Server Component):
import { ClientSidebarToggle } from "./ClientSidebarToggle";
import { ServerNavLinks } from "./ServerNavLinks"; // Stays 100% Server Component!

export default function Layout({ children }) {
  return (
    <div>
      <ClientSidebarToggle>
        <ServerNavLinks />
      </ClientSidebarToggle>
      <main>{children}</main>
    </div>
  );
}
*/

/*
8. STEP-BY-STEP CODE EXPLANATION
- `Layout` (Server) renders `<ServerNavLinks />` on the server and passes the
  resulting JSX element as `children` into `ClientSidebarToggle`.
- `ClientSidebarToggle` toggles visibility using `useState` without ever importing
  `ServerNavLinks`!

9. EXPECTED OUTPUT
`ServerNavLinks` runs on the server (0 client JS), while `ClientSidebarToggle`
handles show/hide interactively in the browser.

10. REAL-WORLD USAGE
Theme/Auth Providers in `app/layout.js` (`<Providers>{children}</Providers>`),
interactive Modals/Drawers wrapping server-fetched content.

11. COMMON MISTAKES
- Mistake 1: Passing a callback function `onFormat={(x) => x}` from a Server Component
  to a Client Component -> Error: "Functions cannot be passed directly to Client Components
  unless you explicitly expose it by marking it with `'use server'`."
- Mistake 2: `import ServerComp from "./ServerComp"` inside a `"use client"` file—
  silently forces `ServerComp` to bundle as client code (and crashes if it uses `fs`/DB!).

12. INTERVIEW POINTS
1. How can a Client Component render a Server Component inside it? Pass the Server
   Component from a Server Parent as `children` (or a JSX prop)!
2. Why can't you pass a regular function or class instance from a Server Component
   to a Client Component? Props cross the network boundary as serialized JSON/RSC payload.

13. QUICK REVISION
- Server -> Client props must be serializable (except `"use server"` actions).
- Never `import` a Server Component inside a `"use client"` file—pass it as `children`!
- `<ClientProvider>{children}</ClientProvider>` in `app/layout.js` keeps pages Server Components!

14. PRACTICE EXERCISES
1. Explain why `<ThemeProvider>{children}</ThemeProvider>` in `app/layout.js` does
   NOT turn all child `page.js` files into Client Components.
2. Fix a Server Component passing `onClick={() => console.log("hi")}` to `<ClientButton />`.
*/
