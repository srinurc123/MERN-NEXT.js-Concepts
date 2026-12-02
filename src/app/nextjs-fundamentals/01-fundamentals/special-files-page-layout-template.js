// ============================================================
// 1. CONCEPT NAME: Special Files — `page.js`, `layout.js`, and `template.js`
// ============================================================

/*
2. WHAT IS IT?
Inside any `app/` route folder, Next.js recognizes special filenames:
- `page.js`: Unique UI for that specific route URL (makes the route reachable).
- `layout.js`: Shared UI wrapper (Navbar, Sidebar) around child pages/layouts.
  **Layouts PRESERVE state and DO NOT re-mount** when navigating between sibling pages!
- `template.js`: Looks identical to `layout.js` (`({ children }) => ...`), EXCEPT
  it **creates a fresh instance and resets state** on every navigation!

3. WHY DO WE NEED IT?
- `layout.js` keeps your Sidebar scroll position and search bar state intact when
  switching from `/dashboard/analytics` to `/dashboard/settings`.
- `template.js` resets state cleanly when you WANT fresh mount effects (e.g., per-page
  entry animations or per-page analytics tracking).

4. WHAT PROBLEM DOES IT SOLVE?
Eliminates re-rendering shared shells on every route switch while giving an opt-in
reset hook (`template.js`) when needed.

5. SIMPLE REAL-LIFE ANALOGY
- `layout.js`: A permanent picture frame—you swap photos (`page.js`) inside it,
  and the frame stays mounted untouched.
- `template.js`: A disposable wrapper—each new photo gets a brand-new wrapper!

6. SYNTAX
// app/dashboard/layout.js
export default function DashboardLayout({ children }) {
  return <div className="flex"><aside>Menu</aside><main>{children}</main></div>;
}
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import React from "react";

// Example 1: Nested Layout (`app/dashboard/layout.js`)
export function DashboardLayout({ children }) {
  return (
    <div className="dashboard-shell">
      <aside>Dashboard Sidebar (stays mounted across /dashboard/* pages)</aside>
      <section>{children}</section>
    </div>
  );
}

// Example 2: Template (`app/dashboard/template.js`) vs Page (`app/dashboard/page.js`)
export function AnimatedPageTemplate({ children }) {
  // Re-mounts on every navigation between `/dashboard` and `/dashboard/orders`,
  // so CSS animations or `useEffect` page-view trackers run every time!
  return <div className="fade-in-on-mount">{children}</div>;
}

export default function DashboardHomePage() {
  return <h1>Dashboard Overview</h1>;
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- Next.js wraps `page.js` inside `template.js` (if present), which sits inside `layout.js`.
- Navigating `/dashboard` -> `/dashboard/users` keeps `DashboardLayout` mounted
  with all its React state intact, while `AnimatedPageTemplate` and the page re-mount.

9. EXPECTED OUTPUT
Renders `<DashboardLayout><AnimatedPageTemplate><DashboardHomePage /></AnimatedPageTemplate></DashboardLayout>`.

10. REAL-WORLD USAGE
- `layout.js`: Root shell, dashboard sidebars, docs navigation (95% of cases).
- `template.js`: Page transition animations, resetting form/feedback state per route.

11. COMMON MISTAKES
- Mistake: Trying to read the current child's URL props inside `layout.js`—layouts
  don't receive child `searchParams` (use `usePathname()` inside a small Client Component inside the layout!).

12. INTERVIEW POINTS
1. `layout.js` vs `template.js`: `layout.js` persists across child route navigations
   and preserves state; `template.js` re-mounts on every navigation and resets state/effects.
2. What order do special route files nest inside a segment?
   `Layout` -> `Template` -> `Error` -> `Loading` -> `NotFound` -> `Page`.

13. QUICK REVISION
- `page.js` makes a route segment publicly accessible.
- `layout.js` shares UI and preserves state across sibling navigations.
- `template.js` re-mounts fresh on every navigation.

14. PRACTICE EXERCISES
1. Explain what happens to a counter `useState` inside `DashboardLayout` vs `AnimatedPageTemplate`
   when navigating from `/dashboard` to `/dashboard/settings`.
2. Why can't `app/layout.js` omit `<html>` and `<body>`?
*/
