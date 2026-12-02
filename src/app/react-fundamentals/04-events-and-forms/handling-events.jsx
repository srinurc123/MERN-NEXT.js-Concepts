"use client";

// ============================================================
// A. CONCEPT NAME: Handling Events in React
// ============================================================

/*
B. WHAT IS IT?
React attaches event handlers using camelCase props (`onClick`, `onChange`,
`onSubmit`, `onKeyDown`) and passes a cross-browser `SyntheticEvent` wrapper (`e`)
with familiar properties like `e.target.value`, `e.preventDefault()`, and `e.key`.

C. WHY DO WE NEED IT?
Events connect user actions (clicks, typing, submitting forms) to state updates.

D. REAL-LIFE EXAMPLE
Wiring a doorbell button (`onClick={ringBell}`): you hand over the function to call
WHEN pressed—you don't ring the bell yourself while installing the wire (`ringBell()`).

E. SYNTAX
<button onClick={handleClick}>Save</button>
<button onClick={() => handleDelete(item.id)}>Delete</button>
<input onChange={(e) => setText(e.target.value)} />
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useState } from "react";

// Example 1 & 2: Passing Arguments Safely + Keyboard & Input Events
export function QuickNotes() {
  const [notes, setNotes] = useState([
    { id: 1, text: "Buy milk" },
    { id: 2, text: "Practice React" },
  ]);
  const [draft, setDraft] = useState("");

  function handleAddNote() {
    if (!draft.trim()) return;
    setNotes((prev) => [...prev, { id: Date.now(), text: draft.trim() }]);
    setDraft("");
  }

  function handleDelete(idToRemove) {
    setNotes((prev) => prev.filter((item) => item.id !== idToRemove));
  }

  return (
    <div>
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleAddNote();
        }}
        placeholder="Type note and press Enter"
      />
      <button onClick={handleAddNote}>Add</button>

      <ul>
        {notes.map((note) => {
          const item = typeof note === "string" ? { id: note, text: note } : note;
          return (
            <li key={item.id}>
              {item.text}
              {/* Wrap in `() =>` so handleDelete only runs ON CLICK, not during render! */}
              <button onClick={() => handleDelete(item.id)}>Delete</button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. Typing fires `onChange`, reading `e.target.value` and updating `draft`.
2. Pressing Enter triggers `onKeyDown`, checks `e.key === "Enter"`, and calls `handleAddNote()`.
3. Clicking Delete runs `() => handleDelete(idx)` and removes that item immutably.

H. COMMON MISTAKES
- Mistake: Calling the handler immediately during render:
    <button onClick={handleDelete(idx)}>Delete</button> // BUG! Calls immediately & causes infinite loop!
  Fix: Pass a function reference `onClick={handleAdd}` or arrow wrapper `onClick={() => handleDelete(idx)}`.

I. WHEN SHOULD I USE IT?
In every interactive UI element (`button`, `input`, `select`, `form`).

J. IMPORTANT INTERVIEW POINTS
1. What is a React `SyntheticEvent`? A lightweight wrapper around the browser's
   native event so events behave consistently across Chrome, Safari, and Firefox.
2. Why does `<button onClick={fn()}>` crash with "Too many re-renders" if `fn` calls `setState`?
   Because `fn()` executes immediately during render -> triggers `setState` -> re-renders -> runs `fn()` again!

K. QUICK REVISION
- Use camelCase (`onClick`, `onChange`, `onSubmit`).
- Pass a function (`onClick={fn}` or `onClick={() => fn(id)}`), NEVER invoke `fn()` directly in JSX.
- Read typed input text from `e.target.value`.

L. PRACTICE QUESTIONS
1. What happens when you write `<button onClick={setCount(count + 1)}>+1</button>`?
2. How do you detect when the user presses the `"Escape"` key inside an input? (`onKeyDown` + `e.key === "Escape"`)
*/
