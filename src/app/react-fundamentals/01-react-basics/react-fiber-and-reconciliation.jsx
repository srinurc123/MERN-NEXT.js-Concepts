"use client";

// ============================================================
// A. CONCEPT NAME: React vs JavaScript, Reconciliation & React Fiber Basics
// ============================================================

/*
B. WHAT IS IT?
1. **React vs JavaScript**: JavaScript is the core programming language (variables,
   arrays, Promises). React is a JavaScript UI library built on top of JS to
   manage components, state, and DOM updates declaratively.
2. **Reconciliation**: How React compares the old Virtual DOM tree with the new
   Virtual DOM tree after state changes and finds the smallest set of real DOM updates.
3. **React Fiber (1-year high-level view)**: React's modern reconciliation engine
   (since React 16) that breaks rendering work into small units ("fibers") so React
   can pause low-priority updates (like filtering a huge list) to keep high-priority
   updates (like typing in an input) smooth and responsive!

C. WHY DO WE NEED IT?
Before Fiber, rendering a massive tree ran synchronously from start to finish and
could stutter typing/animations. Fiber enables prioritized, interruptible rendering.

D. REAL-LIFE EXAMPLE
A smart restaurant chef (Fiber): even if preparing a 50-plate catering order
(low-priority background list), they can pause briefly to hand a waiting customer
a water bottle (`onChange` typing) so the UI never feels frozen!

E. SYNTAX
// React uses element `type` and `key` during reconciliation:
// Same type (`<div>` -> `<div>`) = update props in place!
// Different type (`<div>` -> `<span>`) = destroy old subtree & mount fresh!
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useState, useTransition } from "react";

// Example 1: Key Reset Behavior During Reconciliation
export function ProfileEditor({ userId }) {
  // Giving `key={userId}` tells Reconciliation: "New user = fresh state!"
  return <DraftNote key={userId} userId={userId} />;
}

function DraftNote({ userId }) {
  const [text, setText] = useState("");
  return (
    <input
      value={text}
      onChange={(e) => setText(e.target.value)}
      placeholder={`Note for user ${userId}`}
    />
  );
}

// Example 2: Keeping Typing Smooth While Filtering (Powered by Fiber!)
export function SmoothFilterDemo({ items = [] }) {
  const [query, setQuery] = useState("");
  const [filtered, setFiltered] = useState(items);
  const [isPending, startTransition] = useTransition();

  function handleSearch(e) {
    const val = e.target.value;
    setQuery(val); // Urgent: update input immediately!
    startTransition(() => {
      // Non-urgent: Fiber can interrupt this if user types another letter
      setFiltered(items.filter((x) => x.toLowerCase().includes(val.toLowerCase())));
    });
  }

  return (
    <div>
      <input value={query} onChange={handleSearch} placeholder="Search..." />
      {isPending && <span> Updating...</span>}
      <p>Results: {filtered.length}</p>
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. Changing `userId` on `<DraftNote key={userId} />` causes React Reconciliation to
   unmount the old `DraftNote` and mount a brand-new one with empty `text = ""`.
2. `useTransition` marks `setFiltered` as low-priority so Fiber keeps typing snappy.

H. COMMON MISTAKES
- Mistake: Returning different root element types conditionally (`isOpen ? <div /> : <span />`)
  when you wanted to keep state—changing tag type wipes child component state!

I. WHEN SHOULD I USE IT?
- Use `key={id}` on a component when you intentionally want to reset its internal state.
- Learn JS fundamentals first—React syntax is 90% standard JavaScript!

J. IMPORTANT INTERVIEW POINTS
1. Virtual DOM vs Real DOM: Virtual DOM is a lightweight JS object tree in memory;
   Real DOM is the browser's rendered HTML tree (slower to mutate directly).
2. What is React Fiber in simple words? React's reconciliation architecture that
   splits rendering into small interruptible units to prioritize urgent UI updates.

K. QUICK REVISION
- React is a UI library written IN JavaScript.
- Reconciliation diffs old vs new Virtual DOM by element type and `key`.
- Fiber lets React prioritize urgent updates (typing/clicks) over heavy background renders.

L. PRACTICE QUESTIONS
1. What happens to `<Counter />` state when its parent switches it from `<div className="a"><Counter /></div>` to `<section className="a"><Counter /></section>`?
2. How does adding `key={productId}` reset a form component without writing `useEffect`?
*/
