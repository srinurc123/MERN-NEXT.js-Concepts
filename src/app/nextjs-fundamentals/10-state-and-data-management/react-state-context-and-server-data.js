// ============================================================
// 1. CONCEPT NAME: React State, Context, Server State & Passing Server Data to Client
// ============================================================

/*
2. WHAT IS IT?
Understanding where different kinds of state live in a Next.js App Router app:
1. **Server Data / Server State**: Fetched in Server Components (or cached via `"use cache"` / React Query).
2. **URL State**: Search, filters, active tab, pagination (`searchParams`).
3. **Local Client State**: `useState` / `useReducer` inside `"use client"` widgets.
4. **Shared Client State (Context / Zustand)**: Theme, shopping cart, toast queue—
   initialized via a `"use client"` `<Providers>` wrapper in `layout.js`!

3. WHY DO WE NEED IT?
Putting `<CartContext.Provider>` directly inside `app/layout.js` crashes because
`createContext` does not exist in Server Components! You wrap a small Client
Provider around `{children}` and pass initial server data as props.

4. WHAT PROBLEM DOES IT SOLVE?
Bridges Server-fetched initial state cleanly with interactive Client state/Context.

5. SIMPLE REAL-LIFE ANALOGY
Server Components hand over a pre-filled starter tray (`initialCart`) to a Client
Context Manager (`CartProvider`), who then lets the user add/remove items interactively!

6. SYNTAX
// layout.js (Server) -> <Providers initialUser={user}>{children}</Providers>
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
"use client";
import React, { createContext, useContext, useState } from "react";

const CartContext = createContext(null);

// Example 1: Client Context Provider Initialized with Server-Fetched Data (`initialCount`)
export function CartProvider({ initialItems = [], children }) {
  const [items, setItems] = useState(initialItems);

  function addItem(title) {
    setItems((prev) => [...prev, { id: Date.now(), title }]);
  }

  return (
    <CartContext.Provider value={{ items, addItem }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}

// Example 2: How `app/layout.js` (Server) Wires It Without Making Pages Client Components
/*
// app/layout.js (Server Component):
import { CartProvider } from "@/components/CartProvider";

export default async function RootLayout({ children }) {
  const initialItems = [{ id: 1, title: "Starter Book" }]; // Loaded on server!
  return (
    <html lang="en">
      <body>
        <CartProvider initialItems={initialItems}>
          {children} // Child page.js files STILL stay Server Components!
        </CartProvider>
      </body>
    </html>
  );
}
*/

/*
8. STEP-BY-STEP CODE EXPLANATION
- `CartProvider` has `"use client"` so `createContext` and `useState` work.
- `RootLayout` stays a Server Component, fetches `initialItems`, and passes it to
  `CartProvider` wrapping `{children}`.
- Any nested Client Component can call `useCart()`, while child `page.js` files
  remain Server Components!

9. EXPECTED OUTPUT
Cart starts pre-populated on SSR with `initialItems` (no empty flash!) and updates
interactively on the client.

10. REAL-WORLD USAGE
Theme providers, shopping carts, toast managers, Zustand stores hydrated with initial user data.

11. COMMON MISTAKES
- Mistake 1: Calling `createContext()` directly inside a Server Component (`layout.js`) -> runtime error!
- Mistake 2: Marking `app/layout.js` `"use client"` just to render `<CartContext.Provider>` ->
  extract a separate `<Providers>` Client Component file instead!

12. INTERVIEW POINTS
1. How do you use React Context in Next.js App Router without turning your whole
   app into Client Components? Create a `"use client"` `<Providers>` component and
   wrap `{children}` inside Server `app/layout.js`.
2. How do you pass initial server data to a Client Component or Context? Fetch in
   the Server Component and pass serializable props (`initialItems={...}`).

13. QUICK REVISION
- Keep `createContext` inside a dedicated `"use client"` `Providers` file.
- Wrap `{children}` in `app/layout.js` so pages stay Server Components.
- Pass initial server data via serializable props (avoids client loading flash).

14. PRACTICE EXERCISES
1. Add a `removeItem(id)` function to `CartProvider`.
2. Explain the 4 places state can live in Next.js (Server, URL, Local Client, Global Client).
*/
