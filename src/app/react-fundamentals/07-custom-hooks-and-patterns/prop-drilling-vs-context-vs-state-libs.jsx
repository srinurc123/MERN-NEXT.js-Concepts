"use client";

// ============================================================
// A. CONCEPT NAME: Prop Drilling vs Context vs State Libraries
// ============================================================

/*
B. WHAT IS IT?
Choosing the RIGHT place to keep state as a React app grows:
1. Local `useState` -> State used by one component.
2. Lifting State Up + Props -> Shared between 2–3 nearby components.
3. Component Composition (`children`) -> Avoids prop drilling through layout wrappers.
4. React Context (`useContext`) -> Low-frequency global/subtree data (Theme, Auth, Locale).
5. Zustand / Redux Toolkit -> Complex, frequently updating client state shared across
   many unrelated components (cart, notifications, multi-panel workspace).
6. TanStack Query / SWR -> Server/API data caching.

C. WHY DO WE NEED IT?
Using Redux for a single modal toggle is overkill; using prop drilling across
8 levels is painful; putting high-frequency state in Context causes needless re-renders.

D. REAL-LIFE EXAMPLE
- Local pocket (`useState`): Your house keys.
- Shared kitchen counter (Lifting State): Dinner plates for the family.
- Building intercom (Context): Fire alarm / Wi-Fi settings.
- Warehouse system (Zustand/Redux): Inventory shared across every department.

E. SYNTAX
// Composition (0 Context needed!):
<PageShell sidebar={<UserBadge name={user.name} />}>
  <DashboardContent />
</PageShell>
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { createContext, useContext, useState } from "react";

// Example 1: Prop Drilling (Painful) vs Composition (Clean!)
function SidebarShell({ widget }) {
  // SidebarShell doesn't need to know anything about `userName`!
  return <aside>{widget}</aside>;
}

function UserMiniCard({ userName }) {
  return <div>Signed in: {userName}</div>;
}

export function CompositionOverDrillingDemo() {
  const [userName] = useState("Karthik");
  return <SidebarShell widget={<UserMiniCard userName={userName} />} />;
}

// Example 2: Splitting Contexts so Writers Don't Re-render Readers Unnecessarily
const CartCountContext = createContext(0);
const CartActionsContext = createContext(() => {});

export function CartStateProvider({ children }) {
  const [count, setCount] = useState(0);
  // `setCount` never changes, so components only using `CartActionsContext` won't re-render!
  return (
    <CartActionsContext.Provider value={setCount}>
      <CartCountContext.Provider value={count}>{children}</CartCountContext.Provider>
    </CartActionsContext.Provider>
  );
}

export function AddToCartButton() {
  const setCount = useContext(CartActionsContext); // Does NOT re-render when `count` changes!
  return <button onClick={() => setCount((c) => c + 1)}>Add Item</button>;
}

/*
G. STEP-BY-STEP EXECUTION
1. `CompositionOverDrillingDemo` passes `<UserMiniCard />` straight to `SidebarShell`
   as a JSX prop—zero intermediate prop forwarding!
2. In `CartStateProvider`, separating `count` and `setCount` into two contexts means
   `AddToCartButton` doesn't re-render when `count` increments!

H. COMMON MISTAKES
- Mistake: Reaching for Redux or Context immediately for state used only by 2 siblings
  (lifting state up or `children` composition is simpler and faster!).

I. WHEN SHOULD I USE IT?
Follow the ladder: `useState` -> Lift State Up / `children` Composition -> Context
(Auth/Theme) -> Zustand/Redux Toolkit (complex global UI) + React Query (API state).

J. IMPORTANT INTERVIEW POINTS
1. What is Prop Drilling and name two ways to solve it without Redux?
   Passing props through components that don't use them; solve with **Component
   Composition (`children` / JSX slots)** or **React Context**.
2. When would you choose Zustand / Redux Toolkit over React Context?
   When many components read/write different slices of frequently changing global
   client state and you want selector-based re-render optimization + devtools.

K. QUICK REVISION
- Keep state as local as possible.
- Try `children` composition before creating a Context.
- Use Context for Auth/Theme; use Zustand/Redux for heavy global client state.

L. PRACTICE QUESTIONS
1. A `<Navbar>` needs `user.name` from `<App>` 4 levels above it, and the 3 layout
   components in between don't use `user`. What are your 2 cleanest solutions?
2. Why does splitting `StateContext` and `DispatchContext` reduce re-renders?
*/
