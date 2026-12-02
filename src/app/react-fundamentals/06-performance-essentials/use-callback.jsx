"use client";

// ============================================================
// A. CONCEPT NAME: useCallback Hook
// ============================================================

/*
B. WHAT IS IT?
In JavaScript, `() => {}` creates a BRAND-NEW function reference on every render.
`useCallback(fn, [deps])` keeps the EXACT SAME function reference across re-renders
until one of `[deps]` changes.

C. WHY DO WE NEED IT?
1. Pairing with `React.memo`: If a Parent passes `onDelete` to a `React.memo` Child,
   a new `onDelete` on every Parent render breaks `React.memo`. `useCallback` keeps
   `onDelete` identical so the memoized child skips re-rendering!
2. When a function is listed in a `useEffect` dependency array (`[fetchItems]`).

D. REAL-LIFE EXAMPLE
Giving a courier the exact same phone number (`useCallback`) every day instead of
printing a new SIM card on every render—so your assistant (`React.memo`) knows
nothing changed.

E. SYNTAX
const handleSave = useCallback((id) => {
  saveItem(id);
}, []);
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useCallback, useState } from "react";

const ExpensiveItemButton = React.memo(function ExpensiveItemButton({ item, onSelect }) {
  return <button onClick={() => onSelect(item.id)}>{item.name}</button>;
});

export function ItemSelector({ items }) {
  const [selectedId, setSelectedId] = useState(null);
  const [note, setNote] = useState("");

  // Same `handleSelect` function reference even when `note` changes on every keystroke!
  const handleSelect = useCallback((id) => {
    setSelectedId(id); // Note: `setSelectedId` is guaranteed stable by React (no dep needed)
  }, []);

  return (
    <div>
      <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Type note..." />
      <p>Selected: {selectedId ?? "None"}</p>
      {items.map((item) => (
        <ExpensiveItemButton key={item.id} item={item} onSelect={handleSelect} />
      ))}
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. User types in the `note` input -> `ItemSelector` re-renders.
2. Because `handleSelect` is wrapped in `useCallback(..., [])`, its reference is identical.
3. Each `<ExpensiveItemButton>` wrapped in `React.memo` sees identical `item` and
   identical `onSelect` -> skips re-rendering!

H. COMMON MISTAKES
- Mistake 1: Using `useCallback` on a regular `<button onClick={handleClick}>` (native
  DOM tags are NOT wrapped in `React.memo`, so `useCallback` does ZERO optimization there!).
- Mistake 2: Reading state inside `useCallback(..., [])` with empty `[]` -> creates
  a stale closure! Fix by using functional update `setCount(c => c + 1)` or adding `[count]`.

I. WHEN SHOULD I USE IT?
- Passing callbacks to `React.memo`-wrapped child components.
- Passing a helper function into a `useEffect` dependency array or returning callbacks
  from a reusable custom hook (`useToggle`).

J. IMPORTANT INTERVIEW POINTS
1. Does `useCallback` stop a child from re-rendering by itself? NO! It only helps if
   the child is wrapped in `React.memo` (or the function is a `useEffect` dependency).
2. Why don't we need to list `setState` or `dispatch` inside `[deps]`? React guarantees
   their identities are stable forever.

K. QUICK REVISION
- `useCallback` preserves a function's reference across re-renders.
- Only useful when paired with `React.memo` children, `useEffect` deps, or custom hooks.
- Use `prev => ...` inside `useCallback` to avoid unnecessary dependencies.

L. PRACTICE QUESTIONS
1. If `<Child />` is NOT wrapped in `React.memo`, does `useCallback` prevent `<Child />`
   from re-rendering when Parent re-renders? (Answer: No!)
2. Why does `useCallback(() => console.log(count), [])` always log `0`? (Stale closure!)
*/
