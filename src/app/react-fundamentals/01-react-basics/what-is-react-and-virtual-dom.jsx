"use client";

// ============================================================
// A. CONCEPT NAME: What is React & How the Virtual DOM Works
// ============================================================

/*
B. WHAT IS IT?
React is a JavaScript library for building user interfaces (UIs) out of small,
reusable pieces called **components**.
- Declarative UI: You describe WHAT the UI should look like for a given state,
  and React figures out HOW to update the browser DOM.
- Virtual DOM: A lightweight JavaScript object copy of the real browser DOM.
  When state changes, React compares the new Virtual DOM with the previous one
  (diffing) and updates ONLY the changed parts in the real DOM.

C. WHY DO WE NEED IT?
Updating the real browser DOM manually (`document.createElement`, `innerHTML`) on
every user click gets messy fast and causes bugs when apps grow. React keeps UI
automatically in sync with your data/state.

D. REAL-LIFE EXAMPLE
Instead of demolishing and rebuilding an entire house every time you repaint one
door (full page reload), React checks the blueprint (Virtual DOM), sees only the
front door changed color, and repaints ONLY that door.

E. SYNTAX
function WelcomeBanner({ name }) {
  return <h1>Hello, {name}!</h1>; // Declarative UI description (JSX)
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useState } from "react";

// Example 1 (Beginner): Declarative React Component
export function GreetingBanner({ userName = "Developer" }) {
  return (
    <div className="p-4 border rounded">
      <h2>Welcome to React, {userName}!</h2>
      <p>UI updates automatically whenever props or state change.</p>
    </div>
  );
}

// Example 2 (Real-World): State-Driven UI (No manual `document.querySelector`!)
export function NotificationBell() {
  const [unreadCount, setUnreadCount] = useState(3);

  return (
    <button onClick={() => setUnreadCount(0)}>
      {unreadCount > 0 ? `You have ${unreadCount} unread alerts` : "All caught up!"}
    </button>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. Initially `unreadCount` is `3` -> React renders `"You have 3 unread alerts"`.
2. User clicks the button -> `setUnreadCount(0)` schedules a re-render.
3. React runs `NotificationBell()` again -> Virtual DOM compares old vs new text.
4. Only the text inside `<button>` updates in the real DOM!

H. COMMON MISTAKES
- Mistake: Mixing `document.getElementById(...).innerText = ...` inside React
  components instead of using state. That fights React's Virtual DOM!
- Mistake: Thinking the Virtual DOM is "faster than vanilla JS in every micro-case."
  In truth, React is fast ENOUGH while making complex UIs maintainable.

I. WHEN SHOULD I USE IT?
Whenever building interactive dashboards, SPAs, or Next.js web apps with dynamic
state, forms, and reusable UI components.

J. IMPORTANT INTERVIEW POINTS
1. Is React a framework or a library? A UI **library** (Next.js is a full-stack
   framework built on top of React).
2. What is Reconciliation? The process where React compares the previous and new
   Virtual DOM trees (using element types and `key`s) to make minimal DOM updates.
3. Why does React use a Virtual DOM? So developers can write simple declarative
   code ("re-render on state change") without slow full-DOM replacements.

K. QUICK REVISION
- React builds UIs from reusable components using declarative state.
- Virtual DOM + diffing updates only what actually changed in the real DOM.
- Never manipulate React-managed DOM nodes manually with `document.querySelector`.

L. PRACTICE QUESTIONS
1. Why is React called "declarative" instead of "imperative"?
2. What helps React match list items efficiently during Virtual DOM diffing? (Answer: `key`)
*/
