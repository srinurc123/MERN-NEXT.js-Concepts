"use client";

// ============================================================
// A. CONCEPT NAME: Components, Naming, and Client vs Server Note
// ============================================================

/*
B. WHAT IS IT?
A React component is a JavaScript function whose name starts with a CAPITAL
letter (`PascalCase`) and returns JSX UI. Apps are built by composing small
components inside bigger ones (`App` -> `Navbar` + `ProductList` -> `ProductCard`).

C. WHY DO WE NEED IT?
Breaking a huge 800-line page into small, single-purpose components makes UI
reusable, easy to test, and easy for teams to maintain.

D. REAL-LIFE EXAMPLE
A car is built from reusable parts (wheels, headlights, dashboard) rather than
molded from one giant block of metal. If a headlight breaks, you fix just that part.

E. SYNTAX
export function PrimaryButton({ label, onClick }) {
  return <button onClick={onClick}>{label}</button>;
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useState } from "react";

// Example 1 (Beginner): Reusable Small Component + Parent Composition
function Avatar({ name }) {
  const initial = name.charAt(0).toUpperCase();
  return <span className="avatar-circle">{initial}</span>;
}

export function ProfileRow({ user }) {
  return (
    <div className="flex items-center gap-2">
      <Avatar name={user.name} />
      <span>{user.name}</span>
    </div>
  );
}

// Example 2 (Real-World Next.js / React App Pattern): Interactive Client Component
// Note: In Next.js App Router, components are Server Components by default.
// Add `"use client";` at line 1 whenever a component uses hooks (`useState`, `useEffect`)
// or browser event handlers (`onClick`, `onChange`).
export function LikeCounter({ title }) {
  const [likes, setLikes] = useState(0);

  return (
    <div>
      <h3>{title}</h3>
      <button onClick={() => setLikes((c) => c + 1)}>Likes: {likes}</button>
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. React sees `<Avatar name="Asha" />` (starts with capital `A`), so it calls `Avatar({ name: "Asha" })`.
2. If you wrote `<avatar />` (lowercase), React treats it as an HTML tag `<avatar>`, NOT your component!
3. Composing `<Avatar />` inside `ProfileRow` keeps each component small and focused.

H. COMMON MISTAKES
- Mistake 1: Naming a component `function navbar() {}` (lowercase!). React won't render it as a component.
- Mistake 2: Defining a component INSIDE another component:
    function Parent() {
      function Child() { return <input />; } // BUG: recreated on every render, loses input focus!
      return <Child />;
    }
  Always define components at the top level of the file!

I. WHEN SHOULD I USE IT?
Split out a new component whenever a UI block repeats (`ProductCard`), has its own
independent state (`Modal`, `SearchInput`), or grows past ~80–100 lines.

J. IMPORTANT INTERVIEW POINTS
1. Why MUST component names start with a capital letter? JSX treats lowercase tags as
   built-in HTML tags (`<div>`, `<span>`) and uppercase names as React component functions.
2. Why shouldn't you nest component definitions inside another component? Each parent
   re-render creates a brand-new `Child` function reference, forcing React to unmount &
   remount it (destroying state and input focus!).

K. QUICK REVISION
- Components are `PascalCase` JS functions returning JSX.
- Always define components at module top level—never nested inside another component.
- In Next.js App Router, add `"use client";` at the top when using hooks or events.

L. PRACTICE QUESTIONS
1. Why does defining `function InnerInput() {}` inside `Parent()` reset the input on every keystroke?
2. When does a Next.js component need `"use client";` at line 1?
*/
