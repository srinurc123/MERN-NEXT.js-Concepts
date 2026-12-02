"use client";

// ============================================================
// A. CONCEPT NAME: useContext Hook (Context API)
// ============================================================

/*
B. WHAT IS IT?
React Context lets you share data (theme, logged-in user, language) across a whole
component tree WITHOUT passing props manually through every intermediate layer
("prop drilling").
3 steps: `createContext()` -> `<MyContext.Provider value={...}>` -> `useContext(MyContext)`.

C. WHY DO WE NEED IT?
Passing `theme` or `currentUser` from `App -> Layout -> Sidebar -> Menu -> Avatar`
when `Layout`, `Sidebar`, and `Menu` don't even use it clutters every component.

D. REAL-LIFE EXAMPLE
Wi-Fi in an office building: instead of running a separate Ethernet cable from the
router through every room (`prop drilling`), the router broadcasts (`Provider`) and
only the devices that need Wi-Fi connect (`useContext`).

E. SYNTAX
const ThemeContext = createContext("light");
// Wrap tree: <ThemeContext.Provider value={theme}><App /></ThemeContext.Provider>
// Read anywhere inside: const theme = useContext(ThemeContext);
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

// 1. Create Context + Custom Hook wrapper (recommended real-world pattern!)
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState({ name: "Asha", role: "admin" });

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  // Memoize Provider value so unrelated Provider re-renders don't re-render every consumer!
  const value = useMemo(() => ({ user, logout }), [user, logout]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook gives clear error if used outside <AuthProvider>
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

// 2. Deeply nested child reads Auth directly—no prop drilling!
function UserNavbarMenu() {
  const { user, logout } = useAuth();
  if (!user) return <span>Guest</span>;
  return (
    <div>
      <span>Hi, {user.name}</span>
      <button onClick={logout}>Logout</button>
    </div>
  );
}

export function AppWithAuthContext() {
  return (
    <AuthProvider>
      <header>
        <UserNavbarMenu />
      </header>
    </AuthProvider>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. `AuthProvider` wraps the tree and supplies `{ user, logout }` as `value`.
2. `UserNavbarMenu` calls `useAuth()` -> `useContext(AuthContext)` walks up to the
   nearest `AuthContext.Provider` and reads `{ user, logout }`.
3. Clicking Logout updates `user` to `null` in `AuthProvider`, re-rendering every
   component that calls `useAuth()`.

H. COMMON MISTAKES
- Mistake 1: Passing a fresh inline object `<AuthContext.Provider value={{ user, logout }}>`
  when `AuthProvider` has unrelated state that re-renders often—wrapping `value` in
  `useMemo` prevents needless consumer re-renders!
- Mistake 2: Using Context for rapidly changing values (like text input keystrokes or
  scroll position)—every `useContext` consumer re-renders on every change!

I. WHEN SHOULD I USE IT?
For low-to-medium frequency global/subtree state: Auth user, Dark/Light theme,
i18n language, Toast notifications, or multi-step form context.

J. IMPORTANT INTERVIEW POINTS
1. What problem does Context solve? Prop drilling.
2. Performance caveat of Context: When `Provider`'s `value` changes, ALL components
   calling `useContext(ThatContext)` re-render (even if they only use half the value!).
   Fix: Split contexts (e.g., `StateContext` vs `DispatchContext`) or use Zustand/Redux.

K. QUICK REVISION
- 3 steps: `createContext`, `Provider` with `value`, `useContext` inside a custom hook.
- Great for Auth, Theme, and Locale; avoid for high-frequency state updates.
- Always check composition (`children`) first before creating a new Context.

L. PRACTICE QUESTIONS
1. Why is wrapping `useContext(AuthContext)` in `useAuth()` with an `if (!ctx) throw ...` helpful?
2. If `ThemeContext` updates, do components that do NOT call `useContext(ThemeContext)`
   inside `{children}` re-render? (Not if `children` is passed into `<ThemeProvider>{children}</ThemeProvider>`!)
*/
