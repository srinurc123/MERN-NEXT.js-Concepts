"use client";

// ============================================================
// A. CONCEPT NAME: Rendering, Re-rendering, and Batching
// ============================================================

/*
B. WHAT IS IT?
- Initial Render: The first time React runs your component and puts its HTML into the DOM.
- Re-render: React calling your component function AGAIN to compute the updated UI.
What triggers a re-render?
1. The component's own state changes (`setState` / `dispatch`).
2. Its parent component re-renders (which re-renders children by default).
3. A Context value it subscribes to (`useContext`) changes.

C. WHY DO WE NEED IT?
Most React performance bugs and "state didn't update!" confusions come from not
understanding when React re-renders and how it batches state updates.

D. REAL-LIFE EXAMPLE
Taking an order at a drive-thru: you say "fries, burger, AND drink" (3 `setState`
calls), and the kitchen prepares ONE combined order (1 batched re-render) instead
of running 3 separate trips!

E. SYNTAX
setCount((prev) => prev + 1); // Triggers a re-render (batched with other updates)
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useState } from "react";

// Example 1 (Beginner): Automatic Batching of Multiple State Updates
export function BatchedCounter() {
  const [count, setCount] = useState(0);
  const [status, setStatus] = useState("idle");

  function handleStep() {
    // React 18+ batches BOTH updates into ONE single re-render!
    setCount((prev) => prev + 1);
    setStatus("updated");
  }

  return (
    <div>
      <p>Count: {count} ({status})</p>
      <button onClick={handleStep}>Step</button>
    </div>
  );
}

// Example 2 (Real-World): Why Mutating State Directly Fails to Re-render
export function TodoCounterBugDemo() {
  const [items, setItems] = useState(["Learn JSX"]);

  function addBad() {
    items.push("Mutated!"); // Same array reference in memory!
    setItems(items);        // React checks `Object.is(prev, next)` -> true -> SKIPS re-render!
  }

  function addGood() {
    // New array reference -> `Object.is` is false -> React re-renders cleanly!
    setItems((prev) => [...prev, `Task ${prev.length + 1}`]);
  }

  return (
    <div>
      <p>Tasks: {items.length}</p>
      <button onClick={addGood}>Add Task</button>
      <button onClick={addBad}>Broken Add</button>
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. Clicking `Step` queues `setCount` and `setStatus` -> React batches them and runs
   `BatchedCounter()` ONCE with updated values.
2. In `addBad()`, `items.push(...)` mutates the existing array, so `Object.is(items, items)`
   is `true` and React assumes nothing changed!
3. In `addGood()`, `[...prev, ...]` creates a brand-new array, triggering a re-render.

H. COMMON MISTAKES
- Mistake 1: Mutating state directly (`user.name = "A"`, `arr.push(x)`). Always create
  a new object/array!
- Mistake 2: Calling `setCount(count + 1)` directly in the component body (not inside
  an event or `useEffect`) -> causes an **infinite re-render loop**!

I. WHEN SHOULD I USE IT?
Keep state immutable and remember: re-renders are normal and fast in React—only
optimize when a component actually feels slow.

J. IMPORTANT INTERVIEW POINTS
1. What triggers a React component to re-render? Own state change, parent re-render,
   or subscribed Context change. (Note: changing a `useRef` does NOT trigger a re-render!)
2. How does React decide whether `setState` should trigger a re-render? It compares
   previous and next state using `Object.is(prev, next)`.
3. What is Automatic Batching in React 18+? Grouping multiple state updates (even
   inside `setTimeout`, Promises, and native events) into a single re-render.

K. QUICK REVISION
- Re-renders happen on state change, parent re-render, or Context change.
- React compares state by reference (`Object.is`), so never mutate state in place.
- React 18+ batches multiple `setState` calls into one render automatically.

L. PRACTICE QUESTIONS
1. If `<Parent>` re-renders because its state changed, does `<Child name="static" />`
   also re-render by default? (Answer: Yes, unless wrapped in `React.memo`!)
2. Why does `setUsers(users)` after `users.sort()` fail to update the UI?
*/
