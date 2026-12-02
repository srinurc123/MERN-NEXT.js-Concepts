// ============================================================
// A. CONCEPT NAME: Conditional Rendering (and the `0 &&` Trap)
// ============================================================

/*
B. WHAT IS IT?
Conditional rendering means showing different JSX (or nothing at all by returning
`null`) depending on state or props—using standard JavaScript:
1. Early `return` (`if (loading) return <Spinner />;`)
2. Ternary operator (`isLoggedIn ? <Dashboard /> : <Login />`)
3. Logical AND (`hasError && <ErrorBanner />`)

C. WHY DO WE NEED IT?
Real screens change dynamically: loading spinners, empty states, error banners,
admin-only buttons, and login vs logged-in views.

D. REAL-LIFE EXAMPLE
A traffic light: if red -> show "Stop"; if green -> show "Go"; if maintenance ->
show "Out of Service".

E. SYNTAX
if (isLoading) return <p>Loading...</p>;
return (
  <div>
    {isAdmin ? <AdminPanel /> : <UserPanel />}
    {errorMessage && <p className="error">{errorMessage}</p>}
  </div>
);
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React from "react";

// Example 1 (Beginner): Early Return + Ternary
export function AuthStatus({ isLoading, user }) {
  // Pattern 1: Early return keeps the main JSX flat and clean!
  if (isLoading) {
    return <p>Checking session...</p>;
  }

  // Pattern 2: Ternary for A-or-B UI
  return (
    <div>
      {user ? <p>Signed in as {user.name}</p> : <button>Sign In</button>}
    </div>
  );
}

// Example 2 (Real-World & Interview Trap): The `0 && <Component />` Bug!
export function InboxSummary({ unreadMessages }) {
  const count = unreadMessages.length;

  return (
    <div>
      {/* BUG if count === 0: `0 && <p>...</p>` evaluates to `0`, and React RENDERS "0" on screen! */}
      {/* SAFE: Always turn the left side into a strict boolean! */}
      {count > 0 && <p>You have {count} new messages</p>}
      {Boolean(count) && <span>Badge active</span>}
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. `AuthStatus` returns early if `isLoading` is `true`—nothing below runs.
2. In `InboxSummary`, React renders strings and numbers (`0`!), whereas it ignores
   `false`, `null`, `undefined`, and `true`.
3. Writing `count > 0 && ...` evaluates to `false` when `count === 0`, so React renders nothing!

H. COMMON MISTAKES
- Mistake 1: `{items.length && <List items={items} />}` -> prints `"0"` on screen when empty!
  Fix: `{items.length > 0 && <List items={items} />}` or ternary `items.length ? <List /> : null`.
- Mistake 2: Deeply nested ternaries (`a ? b : c ? d : e`) -> hard to read! Use
  early returns or a lookup object instead.

I. WHEN SHOULD I USE IT?
- Early `if` return: Loading, error, or unauthorized full-screen states.
- Ternary `? :`: Choosing between two inline UI blocks.
- `condition && <JSX />`: Optional UI where `condition` is guaranteed boolean.

J. IMPORTANT INTERVIEW POINTS
1. Which values does React render vs skip in JSX?
   - Skips (renders nothing): `false`, `true`, `null`, `undefined`.
   - RENDERS on screen: `0`, `NaN`, and non-empty strings! (Huge interview trap!)
2. What happens if a component returns `null`? Nothing is rendered in the DOM,
   though the component still runs its hooks cleanly.

K. QUICK REVISION
- Use early returns for loading/error states.
- Use `? :` for either/or UI; use strict booleans with `&&`.
- Never write `{count && <Comp />}` when `count` can be `0`—write `{count > 0 && <Comp />}`.

L. PRACTICE QUESTIONS
1. What renders on screen for `{"" && <p>Hi</p>}` vs `{0 && <p>Hi</p>}`? (`""` renders empty; `0` renders `"0"`!)
2. Rewrite `{items.length && <Items />}` safely in two different ways.
*/
