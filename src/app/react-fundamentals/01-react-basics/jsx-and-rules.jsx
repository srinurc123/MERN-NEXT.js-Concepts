// ============================================================
// A. CONCEPT NAME: JSX and Its Rules
// ============================================================

/*
B. WHAT IS IT?
JSX (JavaScript XML) is a syntax extension that lets you write HTML-like tags
directly inside JavaScript files. Build tools (Babel / SWC / Next.js) compile
JSX into `React.createElement(...)` / `jsx(...)` function calls.

C. WHY DO WE NEED IT?
Writing `React.createElement("div", { className: "card" }, ...)` by hand is hard
to read. JSX lets markup and component logic live cleanly together.

D. REAL-LIFE EXAMPLE
JSX is like a shorthand form: you write readable `<Button color="blue" />`, and
the compiler translates it into plain JavaScript objects for React.

E. SYNTAX
const element = (
  <>
    <h1 className="title">Hello {user.name}</h1>
    <img src="/logo.png" alt="Logo" />
  </>
);
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React from "react";

// Example 1 (Beginner): JSX Rules in Action (Fragment, Expressions, camelCase)
export function UserBadge() {
  const username = "Asha";
  const points = 120;

  return (
    // Rule 1: Return ONE root element (use Fragment `<>...</>` to avoid extra <div>!)
    <>
      {/* Rule 2: Use `className` (not `class`) and `htmlFor` (not `for`) */}
      <label htmlFor="badge-input" className="font-bold">
        Member: {username}
      </label>

      {/* Rule 3: Every tag MUST be closed (even <input />, <img />, <br />) */}
      <input id="badge-input" defaultValue={username} />

      {/* Rule 4: `{}` runs any JS EXPRESSION (not statements like `if` or `for`) */}
      <p>Status: {points >= 100 ? "Gold" : "Silver"}</p>
    </>
  );
}

// Example 2 (Real-World): Inline Styles Object & Boolean Attributes
export function StatusPill({ isOnline, count }) {
  // Inline `style` takes a JS object with camelCase CSS keys (`backgroundColor`)
  const pillStyle = {
    backgroundColor: isOnline ? "#dcfce7" : "#fee2e2",
    padding: "4px 10px",
    borderRadius: "999px",
  };

  return (
    <span style={pillStyle} aria-live="polite">
      {isOnline ? "Online" : "Offline"} ({count})
    </span>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. The compiler transforms `<h1 className="title">Hi</h1>` into a plain JS element
   object `{ type: "h1", props: { className: "title", children: "Hi" } }`.
2. Inside `{ ... }`, React evaluates expressions (`points >= 100 ? "Gold" : "Silver"`).
3. Fragment `<>...</>` groups siblings without adding an unwanted `<div>` to HTML.

H. COMMON MISTAKES
- Mistake 1: Putting `if (x) { ... }` directly inside `{ ... }` (JSX curly braces only
  accept expressions like ternaries `? :`, `&&`, or `.map()`—not `if`/`for` statements!).
- Mistake 2: Using HTML `class="..."` or unclosed `<img src="...">` -> syntax/warning error.
- Mistake 3: Returning two sibling tags without a wrapper `<div>` or `<>...</>`.

I. WHEN SHOULD I USE IT?
In every React component file (`.jsx` / `.tsx`).

J. IMPORTANT INTERVIEW POINTS
1. Does the browser understand JSX directly? No—it's compiled to `jsx()` / `React.createElement()` calls.
2. Why `className` instead of `class`? `class` is a reserved JavaScript keyword.
3. Why use `<>...</>` (Fragment) instead of `<div>`? Keeps DOM cleaner and avoids
   breaking CSS Flexbox/Grid layouts or `<table>` rows.

K. QUICK REVISION
- Return one root element (use `<>...</>` when no wrapper `<div>` is needed).
- `{}` holds JavaScript expressions only (no `if`/`for` statements).
- Close all tags (`<input />`), use `className`, `htmlFor`, and `style={{ camelCase }}`.

L. PRACTICE QUESTIONS
1. Why does `<div style="color: red">` fail in React? How do you write it properly?
2. What happens if you need a `key` on a Fragment inside `.map()`?
   (Answer: Use `<React.Fragment key={item.id}>` because short `<>` cannot take attributes!)
*/

