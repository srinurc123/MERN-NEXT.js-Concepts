"use client";

/*
===============================================================================
  FILE: 11-context-api.jsx
  TOPICS: Context API, useContext, Provider Optimization, Dark/Light Theme Toggle
  QUESTIONS:
   21. Context API and useContext
   22. Build a dark/light theme toggle using context
===============================================================================
*/

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

// ============================================================================
// QUESTION 21: Context API and useContext (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests how Context eliminates props drilling, how `useContext` subscribes components,
   and the #1 performance trap: passing un-memoized `value={{ user, setUser }}` objects!

3. What problem it solves:
   Sharing cross-cutting global/tree-wide values (authenticated user, locale/i18n,
   theme, toast notifications) without threading props through every intermediate layer.

4. Explanation in simple English:
   - Three steps to use Context:
     1) **Create**: `const UserContext = createContext(null);`
     2) **Provide**: wrap a subtree in `<UserContext.Provider value={...}>` (in React 19, `<UserContext value={...}>` also works directly!).
     3) **Consume**: call `const value = useContext(UserContext)` in any nested child.
   - Whenever the Provider's `value` changes (by `Object.is`), **every** component calling
     `useContext(UserContext)` re-renders—even if it is wrapped in `React.memo`!
   - Therefore, memoize the Provider's `value` object with `useMemo` (or split state & dispatch into two contexts).
*/

// 5. Code: Wrong Way (un-memoized object re-renders consumers) vs Right Way (custom hook + useMemo)

const AuthContext = createContext(null);

function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}

function AuthProvider({ children }) {
  const [user, setUser] = useState({ name: "Priya", role: "Developer" });

  const toggleRole = useCallback(() => {
    setUser((prev) => ({
      ...prev,
      role: prev.role === "Developer" ? "Admin" : "Developer",
    }));
  }, []);

  // WRONG WAY: `value={{ user, toggleRole }}` creates a NEW object on every AuthProvider render,
  // forcing all consumers to re-render even when `user` didn't change!

  // RIGHT WAY: Memoize `value` so consumers only re-render when `user` actually changes
  const value = useMemo(() => ({ user, toggleRole }), [user, toggleRole]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function DeepProfileBadge() {
  const { user, toggleRole } = useAuth();
  return (
    <div style={{ padding: 8, background: "#f8fafc" }}>
      User: <strong>{user.name}</strong> ({user.role}){" "}
      <button type="button" onClick={toggleRole}>
        Switch Role
      </button>
    </div>
  );
}

function ContextApiDemo() {
  return (
    <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 16 }}>
      <h3>Q21 Demo: Context API + Custom Guard Hook</h3>
      <AuthProvider>
        {/* Intermediate wrapper receives NO props */}
        <div style={{ padding: 8, border: "1px dashed #94a3b8" }}>
          <DeepProfileBadge />
        </div>
      </AuthProvider>
    </section>
  );
}

/*
6. How it works / flow:
   - First render: `AuthProvider` computes memoized `value` and makes it available to its subtree.
   - `DeepProfileBadge` calls `useAuth()` -> `useContext(AuthContext)` finds the nearest ancestor `AuthContext.Provider`.
   - Click "Switch Role": `setUser` updates -> `useMemo` produces a new `value` -> `DeepProfileBadge` re-renders with `"Admin"`.

7. Edge cases and gotchas:
   - Calling `useContext(AuthContext)` OUTSIDE `<AuthProvider>` returns the `createContext(defaultValue)` (`null`), causing crashes unless guarded by a custom `useAuth()` helper throwing a helpful error.
   - Context is NOT meant for high-frequency state updates (like 60fps mouse coordinates or typing every character into a giant shared store).

8. Performance notes:
   - Split frequently changing state from stable dispatchers into two contexts (`StateContext` + `DispatchContext`) so action-only buttons never re-render when state changes!
   - Always pass `children` into `<Provider>{children}</Provider>` so re-rendering the Provider doesn't re-render non-consuming children!

9. Sample usage:
   - Render `<ContextApiDemo />` and click "Switch Role".

10. Common follow-up questions:
    - Q: Does `React.memo` prevent a child from re-rendering when its `useContext` value changes?
      A: No! `useContext` bypasses `React.memo` on purpose so consumers always see fresh context values.
    - Q: How do you avoid unnecessary re-renders when a single Context holds 10 unrelated fields?
      A: Split into smaller domain contexts (`UserContext`, `ThemeContext`, `NotificationContext`) or move to Zustand/Redux selectors.
    - Q: What is new with Context in React 19?
      A: You can render `<MyContext value={val}>` directly instead of `<MyContext.Provider value={val}>`, and read context conditionally with `use(MyContext)`.

11. Mistakes to avoid:
    - Passing an inline object `value={{ state, setState }}` directly to `<Provider>`.
    - Putting ALL application state into one giant Context, causing half the app to re-render on every click.

12. One-line answer:
    "Context API passes values down the component tree without props drilling via `createContext`, a `Provider`, and `useContext`—best for low-frequency global state with a `useMemo`-stabilized `value`."
*/


// ============================================================================
// QUESTION 22: Build a dark/light theme toggle using context (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests building a practical end-to-end Context Provider + custom hook (`useTheme`),
   clean CSS/style theming across multiple nested components, and optional persistence.

3. What problem it solves:
   App-wide Dark/Light mode accessible from any header button, card, or nested widget
   without passing `theme` props everywhere.

4. Explanation in simple English:
   - **Basic version**: `ThemeContext` holding `"light"` / `"dark"` and a `toggleTheme` function.
   - **Improved version**: wraps with `ThemeProvider` + `useTheme()` guard hook, memoizes context `value`,
     provides semantic theme tokens (`bg`, `text`, `cardBg`, `border`), sets `aria-pressed` on the toggle button,
     and avoids SSR `localStorage` errors cleanly.
*/

// 5a. Basic Theme Context Demo
const BasicThemeContext = createContext({ theme: "light", toggle: () => {} });

function BasicThemeHeader() {
  const { theme, toggle } = useContext(BasicThemeContext);
  return (
    <div
      style={{
        padding: 8,
        background: theme === "dark" ? "#1e293b" : "#f1f5f9",
        color: theme === "dark" ? "#f8fafc" : "#0f172a",
      }}
    >
      Basic Theme: <strong>{theme}</strong>{" "}
      <button type="button" onClick={toggle}>
        Toggle
      </button>
    </div>
  );
}

function BasicThemeToggleDemo() {
  const [theme, setTheme] = useState("light");
  const toggle = () => setTheme((t) => (t === "light" ? "dark" : "light"));

  return (
    <BasicThemeContext.Provider value={{ theme, toggle }}>
      <BasicThemeHeader />
    </BasicThemeContext.Provider>
  );
}

// 5b. Improved Theme Context System (Tokens, Custom Hook, Memoized Value, Accessible Toggle)
const ThemeContext = createContext(null);

const THEME_TOKENS = {
  light: {
    bg: "#ffffff",
    surface: "#f8fafc",
    text: "#0f172a",
    border: "#cbd5e1",
  },
  dark: {
    bg: "#0f172a",
    surface: "#1e293b",
    text: "#f8fafc",
    border: "#334155",
  },
};

function ThemeProvider({ children, initialTheme = "light" }) {
  const [theme, setTheme] = useState(initialTheme);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  }, []);

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === "dark",
      tokens: THEME_TOKENS[theme],
      toggleTheme,
    }),
    [theme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a <ThemeProvider>");
  }
  return context;
}

function ThemeNavbar() {
  const { theme, isDark, tokens, toggleTheme } = useTheme();
  return (
    <header
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 10,
        borderBottom: `1px solid ${tokens.border}`,
      }}
    >
      <strong>My App ({theme.toUpperCase()})</strong>
      <button
        type="button"
        onClick={toggleTheme}
        aria-pressed={isDark}
        aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
      >
        {isDark ? "☀️ Light Mode" : "🌙 Dark Mode"}
      </button>
    </header>
  );
}

function ThemeCardContent() {
  const { tokens } = useTheme();
  return (
    <div style={{ padding: 12, background: tokens.surface, marginTop: 10, borderRadius: 6 }}>
      <p style={{ margin: 0 }}>
        Nested card reads theme tokens automatically via <code>useTheme()</code>!
      </p>
    </div>
  );
}

function ThemedShell({ children }) {
  const { tokens } = useTheme();
  return (
    <div
      style={{
        background: tokens.bg,
        color: tokens.text,
        border: `1px solid ${tokens.border}`,
        padding: 12,
        transition: "background 0.2s ease, color 0.2s ease",
      }}
    >
      {children}
    </div>
  );
}

/*
6. How it works / flow:
   - Mount: `ThemeProvider` sets `theme = "light"`, builds memoized `{ theme, isDark, tokens, toggleTheme }`.
   - Consumers (`ThemeNavbar`, `ThemeCardContent`, `ThemedShell`) read `tokens` via `useTheme()`.
   - Click Toggle: `toggleTheme` flips `"light"` -> `"dark"` -> `useMemo` produces new `value` -> all themed consumers update simultaneously.

7. Edge cases and gotchas:
   - Missing `<ThemeProvider>` -> `useTheme()` throws a clear descriptive error instead of a cryptic `Cannot destructure property 'theme' of null`.
   - SSR (Next.js) flash of wrong theme -> if reading `localStorage` or `prefers-color-scheme`, read in `useEffect` or via a small blocking `<script>` / cookie so server and client hydration match.

8. Performance notes:
   - Memoizing `value` ensures `ThemeProvider` re-renders from unrelated parent updates won't trigger downstream consumer re-renders.
   - In large CSS-heavy apps, toggling a CSS class / `data-theme="dark"` attribute on `<html>` with CSS variables (`--bg`, `--text`) avoids re-rendering React components for style changes altogether!

9. Sample usage:
   - Wrap `<ThemeNavbar />` and `<ThemeCardContent />` inside `<ThemeProvider><ThemedShell>...</ThemedShell></ThemeProvider>` and click the theme button.

10. Common follow-up questions:
    - Q: How would you respect the user's OS dark mode preference (`prefers-color-scheme`)?
      A: Initialize from `window.matchMedia("(prefers-color-scheme: dark)").matches` (and optionally listen for `"change"` events).
    - Q: How can you style dark/light mode WITHOUT causing every React component using `useTheme()` to re-render?
      A: Set `document.documentElement.dataset.theme = theme` in `useEffect` and let CSS variables (`var(--bg-surface)`) style components!
    - Q: How would you persist the chosen theme?
      A: Save `localStorage.setItem("theme", theme)` on toggle/effect and read lazily in `useState`.

11. Mistakes to avoid:
    - Accessing `window.localStorage` unconditionally during SSR without `typeof window !== "undefined"` guard.
    - Forgetting `aria-pressed` or clear label on the toggle button.

12. One-line answer:
    "Wrap the app in a `ThemeProvider` storing `"light" | "dark"` state, expose a memoized `{ theme, toggleTheme, tokens }` object via `useContext` + a guarded `useTheme()` hook, and optionally sync CSS variables or `localStorage`."
*/

export default function ContextApiApp() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto" }}>
      <h2>11 - Context API &amp; Theme Toggle</h2>
      <ContextApiDemo />
      <section style={{ border: "1px solid #ddd", padding: 12 }}>
        <h3>Q22 Demo: Dark/Light Theme Toggle</h3>
        <div style={{ marginBottom: 12 }}>
          <BasicThemeToggleDemo />
        </div>
        <ThemeProvider>
          <ThemedShell>
            <ThemeNavbar />
            <ThemeCardContent />
          </ThemedShell>
        </ThemeProvider>
      </section>
    </main>
  );
}
