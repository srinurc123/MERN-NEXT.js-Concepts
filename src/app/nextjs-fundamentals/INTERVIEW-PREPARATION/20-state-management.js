/*
===============================================================================
  FILE: 20-state-management.js
  TOPICS: Global Client State (Context / Redux / Zustand) in App Router, URL as State (searchParams, useSearchParams)
  TARGET VERSIONS: Next.js 16.4.6 (App Router) & React 19.3.0
  QUESTIONS:
   39. Using Context, Redux or Zustand in the App Router (provider pattern)
   40. URL as state: searchParams, useSearchParams, filters and pagination via URL
===============================================================================
*/

// ============================================================================
// QUESTION 39: Using Context, Redux or Zustand in the App Router (provider pattern) (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests safely integrating client-side state libraries into a server-first App Router
   architecture—avoiding SSR singleton cross-user data leaks in Redux/Zustand and keeping
   pages as Server Components using the `children` provider pattern!

3. What problem it solves:
   Shares client UI state (cart drawer, theme, multi-step wizard) cleanly across
   Client Components without turning `app/layout.js` into `"use client"` OR leaking
   User A's store state into User B's SSR render!

4. Explanation in simple English:
   - **Provider Pattern in App Router**:
     1) Keep `app/layout.js` as a **Server Component**!
     2) Create `app/Providers.js` marked `"use client"` containing `<ThemeContext.Provider>` or `<Provider store={store}>`.
     3) Render `<Providers>{children}</Providers>` inside `app/layout.js`! Because `page.js` passes through `{children}`, all pages stay Server Components!
   - **CRITICAL SSR Rule for Redux & Zustand**:
     - **WRONG WAY**: Defining `export const store = configureStore(...)` at module scope in SSR! On a Node.js server handling multiple users, a module-level global store can leak User A's state into User B's SSR HTML!
     - **RIGHT WAY**: Create the store **per-request inside a React `useRef` (or `useState`)** inside `"use client"` `StoreProvider.js`, and wrap `{children}` via Context!

5. Code: Safe Per-Request Store/Context Provider Pattern (Context + Zustand/Redux SSR-safe `useRef` pattern)

Folder structure:
  app/
  ├── layout.js          # Server Component (renders <Providers>{children}</Providers>)
  ├── Providers.js       # "use client" Context + SSR-safe per-request store ref!
  └── page.js            # Still a 100% Server Component!

// app/Providers.js
"use client";
import { createContext, useContext, useRef, useState } from "react";
// If using Redux Toolkit or Zustand with SSR initial data:
// import { Provider } from "react-redux";
// import { makeStore } from "@/lib/store";

const CartContext = createContext(null);

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside Providers");
  return ctx;
}

export default function Providers({ initialCount = 0, children }) {
  // For Redux/Zustand: instantiate store per component tree with useRef so server requests never share one global store!
  // const storeRef = useRef(null);
  // if (!storeRef.current) storeRef.current = makeStore(initialState);

  const [cartCount, setCartCount] = useState(initialCount);
  const storeRef = useRef({ createdAt: "per-tree" });
  void storeRef;

  return (
    <CartContext.Provider value={{ cartCount, addItem: () => setCartCount((c) => c + 1) }}>
      {children}
    </CartContext.Provider>
  );
}

// app/layout.js (Remains a Server Component!)
import Providers from "./Providers";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers initialCount={2}>{children}</Providers>
      </body>
    </html>
  );
}

6. How it works / flow:
   - **Server SSR**: `RootLayout` runs on server -> passes `initialCount` and server-rendered `{children}` to `Providers` -> `Providers` renders initial HTML with `cartCount = 2`.
   - **Browser**: `Providers` hydrates client state while keeping all child Server Components untouched!

7. Edge cases and gotchas:
   - **NEVER put `"use client"` in `app/layout.js`**: Extract `Providers.js` into its own file so `app/layout.js` can keep exporting `metadata` and calling server functions!
   - **Zustand `create()` without Context in SSR**: Fine for purely browser-only UI state (`isSidebarOpen`), risky if pre-populated with per-user SSR data during SSR—use Zustand + `createStore` inside a Context Provider if seeding per-request server data!
   - **Calling `useContext` / `useCart()` in a Server Component**: Throws an error—only `"use client"` leaf components can consume Context/Redux/Zustand hooks.

8. Performance, SEO and security notes:
   - Server data (fetched lists, user profiles) belongs in Server Components / URL `searchParams` / TanStack Query, NOT duplicated blindly into global Redux/Context stores!

9. Sample usage:
   - Wrap `{children}` with `<Providers>` in `app/layout.js`, then call `useCart()` inside any `"use client"` Add-to-Cart button or Navbar badge.

10. Common follow-up questions:
    - Q: Why is a module-level `export const store = configureStore(...)` dangerous in Next.js App Router?
      A: On a shared Node.js server, module-level variables persist across requests from *different users*—if User A's SSR render writes data into that global store, User B's SSR render could see User A's data! Creating the store per-tree with `useRef` inside a Client Provider isolates requests cleanly.
    - Q: Can Server Components read values from React Context?
      A: No! Context is a client-side React feature (`"use client"`); pass server data *into* Providers as props, or store shared server state in URL `searchParams` / cookies / `React.cache()`.
    - Q: How do you avoid hydration mismatches when persisting Zustand state to `localStorage`?
      A: Rehydrate `localStorage` inside `useEffect` (after mount) or delay client-only persisted UI until `mounted === true`.

11. Mistakes to avoid:
    - Putting `"use client"` directly on `app/layout.js` (prevents `export const metadata`).
    - Sharing a global mutable Redux/Zustand singleton populated on the server across different users' SSR requests.

12. One-line answer:
    "Keep `app/layout.js` as a Server Component wrapping `{children}` inside a dedicated `'use client'` `Providers` file, and instantiate Redux/Zustand stores per-request via `useRef` inside that Client Provider to prevent cross-user SSR state leaks."
*/


// ============================================================================
// QUESTION 40: URL as state: searchParams, useSearchParams, filters and pagination via URL (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests one of the cleanest Next.js App Router patterns: keeping search, filters,
   sorting, and pagination in the **URL query string** (`?q=react&category=ui&page=2`)
   instead of React `useState`—so Server Components re-fetch directly, links are
   shareable/bookmarkable, and Browser Back/Forward buttons work automatically!

3. What problem it solves:
   Eliminates lost filters on page refresh, broken Back-button navigation, and
   client-only filter waterfalls when the server can query filtered/paginated DB rows directly!

4. Explanation in simple English:
   - **On the Server (`app/products/page.js`)**:
     Read `const { q = "", page = "1" } = await searchParams;` (remember **`await searchParams`** in Next.js 15/16!)
     and fetch filtered, paginated data directly from DB/API!
   - **On the Client (`ProductFilters.js` `"use client"`)**:
     Use `useSearchParams()`, `usePathname()`, and `useRouter()` to update URL params cleanly:
     1) Clone `new URLSearchParams(searchParams.toString())`.
     2) Set/delete keys (`params.set("q", val)` or `params.delete("q")` if empty).
     3) **Reset `page` to `"1"`** whenever search or filter changes!
     4) Call `router.replace(`${pathname}?${params.toString()}`)` (or `router.push` for pagination so Back returns to Page 1!).
     5) **CRITICAL**: Wrap any Client Component using `useSearchParams()` inside `<Suspense>` so static prerendering builds cleanly!

5. Code: URL-Driven Server Page + Client Filter/Pagination Bar (`await searchParams` + `useSearchParams`)

Folder structure:
  app/
  └── catalog/
      ├── page.js              # Server Component reads `await searchParams`
      └── FilterControls.js    # Client Component updates URL via useSearchParams + useRouter

// app/catalog/page.js (Server Component)
import { Suspense } from "react";
import FilterControls from "./FilterControls";

const ALL_ITEMS = [
  { id: 1, title: "Next.js 16 Handbook", category: "books" },
  { id: 2, title: "React 19 Patterns", category: "books" },
  { id: 3, title: "Mechanical Keyboard", category: "gear" },
  { id: 4, title: "USB-C Dock", category: "gear" },
];

export default async function CatalogPage({ searchParams }) {
  // Next.js 15/16: `searchParams` is a Promise — must await!
  const resolved = await searchParams;
  const query = typeof resolved.q === "string" ? resolved.q.trim().toLowerCase() : "";
  const category = typeof resolved.category === "string" ? resolved.category : "all";
  const page = Math.max(1, Number(resolved.page) || 1);
  const pageSize = 2;

  const filtered = ALL_ITEMS.filter((item) => {
    const matchesCat = category === "all" || item.category === category;
    const matchesQ = !query || item.title.toLowerCase().includes(query);
    return matchesCat && matchesQ;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <main>
      <h1>Catalog</h1>
      {/* Suspense boundary required around components calling useSearchParams()! */}
      <Suspense fallback={<p>Loading filters...</p>}>
        <FilterControls totalPages={totalPages} currentPage={safePage} />
      </Suspense>
      <ul>
        {visible.map((item) => (
          <li key={item.id}>{item.title} ({item.category})</li>
        ))}
      </ul>
    </main>
  );
}

// app/catalog/FilterControls.js ("use client")
"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export default function FilterControls({ totalPages, currentPage }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const currentQ = searchParams.get("q") || "";
  const currentCat = searchParams.get("category") || "all";

  function updateParams(updates, { resetPage = true, replace = true } = {}) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, val] of Object.entries(updates)) {
      if (!val || val === "all") params.delete(key);
      else params.set(key, String(val));
    }
    if (resetPage) params.set("page", "1");

    const qs = params.toString();
    const targetUrl = qs ? `${pathname}?${qs}` : pathname;
    if (replace) router.replace(targetUrl, { scroll: false });
    else router.push(targetUrl);
  }

  return (
    <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
      <input
        defaultValue={currentQ}
        onChange={(e) => updateParams({ q: e.target.value })}
        placeholder="Search catalog..."
      />
      <select
        value={currentCat}
        onChange={(e) => updateParams({ category: e.target.value })}
      >
        <option value="all">All</option>
        <option value="books">Books</option>
        <option value="gear">Gear</option>
      </select>
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => updateParams({ page: currentPage - 1 }, { resetPage: false, replace: false })}
      >
        Prev
      </button>
      <span>Page {currentPage} / {totalPages}</span>
      <button
        type="button"
        disabled={currentPage >= totalPages}
        onClick={() => updateParams({ page: currentPage + 1 }, { resetPage: false, replace: false })}
      >
        Next
      </button>
    </div>
  );
}

6. How it works / flow:
   - User selects `"books"` -> `updateParams` sets `?category=books&page=1` and calls `router.replace(...)`.
   - Next.js re-runs `CatalogPage` on the server with new `searchParams`, filters `ALL_ITEMS` on the server, and streams updated `<ul>`!
   - Copying the URL `/catalog?category=books&page=1` and opening in a new tab renders the exact same filtered view via SSR!

7. Edge cases and gotchas:
   - **Missing `<Suspense>` around `useSearchParams()`**: Fails `next build` on static pages with `useSearchParams() should be wrapped in a suspense boundary`!
   - **`searchParams` triggers Dynamic rendering on `page.js`**: Reading `await searchParams` opts `page.js` into per-request dynamic rendering (which is expected for live search/filter!).
   - **Forgetting to reset `page=1` on filter change**: Being on Page 4 and typing a narrow search returning 2 results leaves you stuck on an empty Page 4 unless `resetPage: true`!
   - **Debounce typing**: In real search boxes, debounce `router.replace` by ~300ms so rapid typing doesn't fire 10 server requests per second!

8. Performance, SEO and security notes:
   - Use `router.replace(..., { scroll: false })` for typing/filtering so the browser doesn't jump to the top or clutter Back-button history with every keystroke; use `router.push` (or `<Link href="?page=2">`) for page changes!
   - Sanitize/clamp `page` and `category` on the server—users can type `?page=-99` or `?category=hack` in the URL bar!

9. Sample usage:
   - Visit `/catalog`, filter by `Books`, click `Next` -> URL updates to `/catalog?category=books&page=1` and Server Component renders filtered rows immediately!

10. Common follow-up questions:
    - Q: Why does `next build` require `<Suspense>` around a Client Component calling `useSearchParams()`?
      A: Static pages don't know URL query params at build time—`<Suspense>` lets Next.js statically prerender the surrounding page shell while deferring the `useSearchParams()` client subtree until request/hydration!
    - Q: Why use `router.replace` when typing filters vs `router.push` (or `<Link>`) for pagination?
      A: `replace` avoids filling browser history with 15 intermediate keystrokes (`r`, `re`, `rea`), while `push`/`<Link>` lets Back return from Page 2 to Page 1 cleanly!
    - Q: Why isn't `searchParams` passed to `layout.js`?
      A: Because `layout.js` persists across navigations and does not re-render when query parameters change!

11. Mistakes to avoid:
    - Mutating `searchParams` directly (`searchParams` from `useSearchParams()` is read-only—always clone via `new URLSearchParams(searchParams.toString())`).
    - Forgetting `<Suspense>` around components using `useSearchParams()`.

12. One-line answer:
    "Store filters, search, and pagination in the URL query string: read `await searchParams` in Server Components to fetch filtered data, and update the URL in Client Components (wrapped in `<Suspense>`) using `useSearchParams` + `useRouter`."
*/
