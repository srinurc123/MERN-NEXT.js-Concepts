/*
===============================================================================
  FILE: 05-server-vs-client-components.js
  TOPICS: Server vs Client Components, "use client" Boundary, Composition (`children` Pattern)
  TARGET VERSIONS: Next.js 16.4.6 (App Router) & React 19.3.0
  QUESTIONS:
    9. Server Components vs Client Components and "use client"
   10. Composition patterns: passing Server Components as children to Client Components
===============================================================================
*/

// ============================================================================
// QUESTION 9: Server Components vs Client Components and "use client" (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests the single most important concept in the Next.js App Router: the Server/Client
   module boundary, when `"use client"` is actually required, and the misconception that
   Client Components don't SSR.

3. What problem it solves:
   Keeps heavy server logic, DB SDKs, and secrets off the browser bundle while reserving
   client JavaScript strictly for interactive UI islands (`useState`, `onClick`, browser APIs).

4. Explanation in simple English:
   - **Server Components (default in `app/`)**:
     - Run ONLY on the server (during build or request).
     - Can be `async`, access DBs/filesystem/env secrets directly, and add **0 KB** of component JS to the client bundle!
     - Cannot use `useState`, `useEffect`, `onClick`, or `window`/`localStorage`.
   - **Client Components (`"use client"` at line 1 of the file)**:
     - Opt into browser interactivity (`useState`, `useEffect`, `onClick`, `onChange`, `window`).
     - **Important**: Client Components STILL pre-render initial HTML on the server during SSR, AND then **hydrate** in the browser!
   - **The `"use client"` Boundary Rule**:
     Putting `"use client"` at the top of `Sidebar.js` makes EVERY module that `Sidebar.js` **imports** become part of the Client bundle too! So keep `"use client"` as small and deep in the tree (leaf nodes) as possible!

5. Code: Wrong Way ("use client" at top of Page) vs Right Way (Server Page + Small Client Button)

Folder structure:
  app/
  └── products/
      ├── page.js          # Server Component (fetches data, 0 KB client JS!)
      └── LikeButton.js    # Client Component ("use client" leaf!)

// WRONG WAY: Adding `"use client"` to `app/products/page.js` just for ONE interactive Like button!
// - Forces `products` fetching into `useEffect` (client waterfall + worse SEO)
// - Ships markdown/date/formatting libraries into the client bundle unnecessarily!

// RIGHT WAY 1: app/products/page.js (Server Component)
import LikeButton from "./LikeButton";

export default async function ProductsPage() {
  // Runs strictly on server; `process.env.API_SECRET` stays safe on server
  const product = { id: "p1", name: "Mechanical Keyboard", initialLikes: 42 };

  return (
    <main>
      <h1>{product.name}</h1>
      {/* Pass ONLY serializable props (strings, numbers, plain objects) across the boundary! */}
      <LikeButton productId={product.id} initialLikes={product.initialLikes} />
    </main>
  );
}

// RIGHT WAY 2: app/products/LikeButton.js (Tiny Client Leaf)
"use client";
import { useState } from "react";

export default function LikeButton({ productId, initialLikes }) {
  const [likes, setLikes] = useState(initialLikes);
  return (
    <button type="button" onClick={() => setLikes((n) => n + 1)}>
      ♥ {likes} (ID: {productId})
    </button>
  );
}

6. How it works / flow:
   - **Server**: `ProductsPage` executes on the server, sees `<LikeButton />` (a Client reference boundary), renders initial HTML for both `<h1>` and `<button>♥ 42</button>`, and emits an RSC payload pointing to `LikeButton`'s client JS chunk.
   - **Browser**: Paints `<h1>` + `<button>` immediately from HTML, downloads ONLY `LikeButton`'s tiny JS chunk, and hydrates `onClick`!

7. Edge cases and gotchas:
   - **Non-serializable props**: Passing a function `onSave={() => {}}`, `Date`? (Wait: React 19/Next serializes `Date`, `Map`, `Set`, `BigInt`, Promises, etc., EXCEPT **functions** and **class instances** cannot be passed from Server Component -> Client Component unless the function is a `"use server"` Server Action!).
   - **`import "server-only"`**: Install/import `server-only` at the top of DB/secret helper modules so if someone accidentally imports them inside a `"use client"` file, the build fails immediately instead of leaking secrets!

8. Performance, SEO and security notes:
   - Pushing `"use client"` down to leaf buttons/forms keeps client bundle sizes tiny and improves INP/LCP.
   - Never pass full database user records containing `passwordHash` as props into a Client Component—every prop passed across `"use client"` is serialized into the HTML/RSC payload visible in View Source!

9. Sample usage:
   - Drop `ProductsPage` + `LikeButton` into `app/products/`, visit `/products`, and verify HTML contains `"Mechanical Keyboard"` while clicking the button increments likes in the browser.

10. Common follow-up questions:
    - Q: Do `"use client"` components run ONLY in the browser?
      A: **No!** On initial page load, Next.js STILL pre-renders `"use client"` components on the server to generate initial HTML, then hydrates them in the browser (which is why accessing `window` directly during render crashes even in `"use client"`!).
    - Q: Why can't you pass an ordinary JS callback `formatDate={(d) => ...}` from a Server Component to a Client Component?
      A: Functions cannot be serialized over the network as JSON/RSC payload (unless marked `"use server"` as a Server Action reference!).
    - Q: How do you protect a server helper from accidentally being imported into a Client bundle?
      A: Add `import "server-only";` at the top of the file!

11. Mistakes to avoid:
    - Putting `"use client"` on `layout.js` or `page.js` when only a small child button/modal needs state.
    - Passing sensitive fields (`user.passwordHash`, internal tokens) in props to a Client Component.

12. One-line answer:
    "Server Components (default in `app/`) execute solely on the server with zero client JS and direct backend access, while `'use client'` marks interactive leaf boundaries that SSR initial HTML and hydrate hooks/events in the browser."
*/


// ============================================================================
// QUESTION 10: Composition patterns: passing Server Components as children to Client Components (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests mastering the `"use client"` import boundary! Many candidates think *"if a Client
   Modal/Wrapper wraps a Server Component, the Server Component turns into a Client Component"*—
   and don't realize the `children` slot composition pattern keeps the inner component 100% on the server!

3. What problem it solves:
   Lets an interactive Client wrapper (collapsible drawer, modal, theme provider, tab shell,
   animated accordion) wrap heavy server-fetched content WITHOUT forcing that content into
   the client JS bundle!

4. Explanation in simple English:
   - **Rule**: A Client Component **CANNOT `import`** a Server Component directly (`import ServerStats from "./ServerStats"` inside `"use client"` turns `ServerStats` into a Client Component—crashing if `ServerStats` uses DBs or `async`!).
   - **Solution (Composition via `children` / props)**:
     Let a **Server Parent** (`page.js`) import BOTH `<ClientWrapper>` and `<ServerStats />`,
     and pass `<ServerStats />` into `<ClientWrapper>` as **`children`** (or a named JSX prop like `sidebar={<ServerSidebar />}`)!
   - Because `ClientWrapper` only renders `{children}` without knowing *what* is inside, Next.js executes `ServerStats` on the server and slots its already-rendered RSC UI right into `ClientWrapper`!

5. Code: Wrong Way (Direct import inside Client) vs Right Way (`children` Composition)

Folder structure:
  app/
  └── analytics/
      ├── page.js              # Server Parent (wires both!)
      ├── CollapsiblePanel.js  # Client Wrapper ("use client")
      └── ServerMetrics.js     # Async Server Component (DB/server fetch!)

// WRONG WAY inside CollapsiblePanel.js ("use client"):
// import ServerMetrics from "./ServerMetrics"; // BREAKS! Pulls async Server Component into Client bundle!

// RIGHT WAY 1: app/analytics/CollapsiblePanel.js (Client Component accepting `{ children }`)
"use client";
import { useState } from "react";

export default function CollapsiblePanel({ title, children }) {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ border: "1px solid #cbd5e1", padding: 12 }}>
      <button type="button" onClick={() => setOpen((o) => !o)}>
        {open ? "Hide" : "Show"} {title}
      </button>
      {/* Renders already-evaluated Server Component output cleanly! */}
      {open && <div style={{ marginTop: 8 }}>{children}</div>}
    </div>
  );
}

// RIGHT WAY 2: app/analytics/ServerMetrics.js (Async Server Component — NO "use client"!)
export default async function ServerMetrics() {
  // Runs purely on the server!
  const metrics = await Promise.resolve({ activeUsers: 1280, conversion: "4.2%" });
  return (
    <ul>
      <li>Active Users: {metrics.activeUsers}</li>
      <li>Conversion: {metrics.conversion}</li>
    </ul>
  );
}

// RIGHT WAY 3: app/analytics/page.js (Server Parent composes them together)
import CollapsiblePanel from "./CollapsiblePanel";
import ServerMetrics from "./ServerMetrics";

export default function AnalyticsPage() {
  return (
    <main>
      <h1>Analytics</h1>
      <CollapsiblePanel title="Live Server Metrics">
        <ServerMetrics />
      </CollapsiblePanel>
    </main>
  );
}

6. How it works / flow:
   - **Server**: Next.js runs `AnalyticsPage` -> evaluates `<ServerMetrics />` on the server -> serializes the resulting JSX/RSC tree as the `children` prop passed to `<CollapsiblePanel>`.
   - **Browser**: `CollapsiblePanel` hydrates ONLY its own `open` state and `<button>`; toggling `open` hides/shows the already-rendered server metrics with zero `ServerMetrics` JS shipped to the client!

7. Edge cases and gotchas:
   - **Named slots work too**: You aren't limited to `children`—pass `<ClientLayout header={<ServerHeader />} sidebar={<ServerSidebar />}>`!
   - **Don't pass `ServerMetrics` as a component function reference** (`Component={ServerMetrics}`): pass the **rendered JSX element** (`<ServerMetrics />`)!

8. Performance, SEO and security notes:
   - This exact pattern is how you safely wrap your entire app in `<ThemeProvider>` or `<ReduxProvider>` inside `app/layout.js` WITHOUT turning all your Server pages into Client Components!

9. Sample usage:
   - Visit `/analytics`, toggle "Hide/Show Live Server Metrics"—`ServerMetrics` stays server-rendered while `CollapsiblePanel` toggles interactively in the browser.

10. Common follow-up questions:
    - Q: If I put `<Providers>{children}</Providers>` (`"use client"`) in `app/layout.js`, do all my `page.js` files become Client Components?
      A: **No!** Because `page.js` is passed as `{children}` from the Server `RootLayout`, `page.js` remains a 100% Server Component!
    - Q: Can a Server Component inside `{children}` read state from `CollapsiblePanel`?
      A: No—Server Components run on the server before client state exists; interactive parts needing that state should be smaller Client Components.
    - Q: Why can't `CollapsiblePanel` pass runtime props into `{children}` via `React.cloneElement` easily?
      A: Because `{children}` from a Server Component arrives as serialized RSC tree nodes, not an open mutable function; pass a separate Client child or Context if shared client state is needed.

11. Mistakes to avoid:
    - Importing an `async` Server Component directly inside a `"use client"` file.
    - Avoiding Context Providers in `app/layout.js` out of fear it will break Server Components (it won't when passed via `{children}`!).

12. One-line answer:
    "Because `"use client"` only marks an import boundary, a Server Component parent can pass rendered `<ServerComponent />` JSX as `children` (or props) into a Client Component wrapper—keeping the inner component 100% server-side."
*/
