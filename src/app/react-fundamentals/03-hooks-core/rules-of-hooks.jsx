"use client";

// ============================================================
// A. CONCEPT NAME: Rules of Hooks
// ============================================================

/*
B. WHAT IS IT?
React Hooks (`useState`, `useEffect`, `useRef`, etc.) follow two strict rules:
1. Call Hooks ONLY at the TOP LEVEL of your function (never inside `if`, `for`,
   nested functions, or after an early `return`).
2. Call Hooks ONLY inside React function components or custom hooks (`use*`).

C. WHY DO WE NEED IT?
Internally, React stores hooks in an ordered list (linked list/array) per component
and matches `hook #1`, `hook #2`, `hook #3` strictly by CALL ORDER across renders!
If an `if` skips hook #2 on one render, hook #3 gets hook #2's state—corrupting everything!

D. REAL-LIFE EXAMPLE
A roll-call sheet with numbered seats (#1 Name, #2 Email, #3 Theme): if student #2
skips class one day and everyone shifts up one seat, student #3 gets student #2's
test score!

E. SYNTAX
function Profile({ isGuest }) {
  const [name, setName] = useState("Asha"); // Always called first!
  useEffect(() => {                         // Put the `if` INSIDE the hook!
    if (isGuest) return;
    console.log("Fetch profile");
  }, [isGuest]);

  if (isGuest) return <p>Guest</p>;        // Early return AFTER all hooks!
  return <p>{name}</p>;
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useEffect, useState } from "react";

// Correct Pattern: Hooks at Top Level, Conditions INSIDE Hooks or Early Return AFTER Hooks
export function UserBanner({ isLoggedIn }) {
  const [count, setCount] = useState(0); // Hook #1 always runs
  // Derived directly during render (no useEffect needed for derived state!)
  const greeting = isLoggedIn ? "Welcome back, Member!" : "Please sign in";

  useEffect(() => {
    // Conditional logic goes INSIDE the hook, NOT wrapping the hook!
    if (!isLoggedIn) return;
    document.title = `Member Visits: ${count}`;
  }, [isLoggedIn, count]);

  // Early return MUST come AFTER all hook calls!
  if (!isLoggedIn) {
    return <p>{greeting}</p>;
  }

  return (
    <div>
      <p>{greeting} (Visits: {count})</p>
      <button onClick={() => setCount((c) => c + 1)}>+1</button>
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. Every render of `UserBanner` calls `useState` (#1), `useState` (#2), and `useEffect` (#3)
   in the exact same order regardless of `isLoggedIn`.
2. When `isLoggedIn` is `false`, `useEffect` exits early inside its callback, and the
   early `return <p>Please sign in</p>` runs safely after all hooks.

H. COMMON MISTAKES
- Mistake 1: Early return BEFORE a hook:
    if (!user) return null;
    const [editMode, setEditMode] = useState(false); // BUG! Throws "Rendered fewer hooks than expected"!
- Mistake 2: Calling `useEffect` inside `if (isOpen) { useEffect(...); }`.
- Mistake 3: Calling a hook inside an `onClick` handler (`onClick={() => useState(0)}`).

I. WHEN SHOULD I USE IT?
Always—ESLint's `eslint-plugin-react-hooks` (`rules-of-hooks`) enforces this automatically!

J. IMPORTANT INTERVIEW POINTS
1. WHY can't hooks be called conditionally in React? Because React relies on the
   exact call order of hooks between renders to match state slots—hooks don't have names!
2. Where CAN you call hooks? Only in React functional components (`PascalCase`) and
   custom hooks (`useCamelCase`).

K. QUICK REVISION
- Always call hooks at the very top level in the same order every render.
- Put `if` conditions INSIDE `useEffect`, and put early `return`s AFTER all hooks.
- Never call hooks inside loops, conditions, or event handlers.

L. PRACTICE QUESTIONS
1. Fix this broken component:
   `function Modal({ open }) { if (!open) return null; const [text, setText] = useState(""); return <p>{text}</p>; }`
2. How does React know which `useState` belongs to `name` vs `age` on a re-render?
*/
