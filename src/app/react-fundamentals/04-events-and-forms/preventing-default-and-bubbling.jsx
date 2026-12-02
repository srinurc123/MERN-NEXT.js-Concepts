"use client";

// ============================================================
// A. CONCEPT NAME: e.preventDefault() and e.stopPropagation() in React
// ============================================================

/*
B. WHAT IS IT?
- `e.preventDefault()`: Cancels the browser's default action (e.g., stops `<form>`
  from refreshing the page or `<a>` from navigating).
- `e.stopPropagation()`: Stops a React event from bubbling up to parent JSX
  components' event handlers (like clicking a Delete button inside a clickable Card).

C. WHY DO WE NEED IT?
Without `preventDefault()`, React forms wipe out your state by reloading the page.
Without `stopPropagation()`, nested clickable elements trigger unwanted parent actions.

D. REAL-LIFE EXAMPLE
- `preventDefault()`: Cancelling an automatic mail dispatch so you handle it digitally.
- `stopPropagation()`: Pressing the "Mute" button on a TV remote inside a hotel room
  without also ringing the front desk (`parent` click handler).

E. SYNTAX
<form onSubmit={(e) => { e.preventDefault(); saveForm(); }}>
<div onClick={openCard}>
  <button onClick={(e) => { e.stopPropagation(); deleteCard(); }}>Delete</button>
</div>
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useState } from "react";

// Example 1 & 2: Clickable Card with Nested Delete Button + Modal Backdrop
export function InteractiveCardsAndModal() {
  const [selectedId, setSelectedId] = useState(null);
  const [cards, setCards] = useState([
    { id: 1, title: "Order #101" },
    { id: 2, title: "Order #102" },
  ]);

  function handleDelete(e, id) {
    e.stopPropagation(); // Prevents `onClick={() => setSelectedId(card.id)}` on parent div!
    setCards((prev) => prev.filter((c) => c.id !== id));
  }

  return (
    <div>
      {cards.map((card) => (
        <div
          key={card.id}
          onClick={() => setSelectedId(card.id)}
          className="border p-3 mb-2 cursor-pointer"
        >
          <span>{card.title}</span>
          <button onClick={(e) => handleDelete(e, card.id)}>Delete</button>
        </div>
      ))}

      {/* Classic Modal Backdrop Pattern: clicking dark backdrop closes modal,
          clicking inside modal content stops propagation so modal stays open! */}
      {selectedId && (
        <div className="backdrop" onClick={() => setSelectedId(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <p>Viewing Card #{selectedId}</p>
            <button onClick={() => setSelectedId(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. Clicking "Delete" runs `handleDelete(e, card.id)` -> `e.stopPropagation()` stops
   the click from bubbling up to `<div onClick={() => setSelectedId(card.id)}>`.
2. Clicking inside `.modal-box` stops propagation so the `.backdrop` click handler
   does NOT close the modal; clicking outside `.modal-box` bubbles to `.backdrop` and closes it.

H. COMMON MISTAKES
- Mistake: Returning `false` from a React handler (`onSubmit={() => false}`) expecting
  it to prevent default—in React, you MUST call `e.preventDefault()` explicitly!

I. WHEN SHOULD I USE IT?
- `e.preventDefault()`: Form `onSubmit`, custom link clicks, custom drag-and-drop.
- `e.stopPropagation()`: Nested buttons inside clickable cards/rows, modal content boxes.

J. IMPORTANT INTERVIEW POINTS
1. Does `return false` stop form submission in React? No—must call `e.preventDefault()`.
2. How does the modal "click outside to close" pattern work with bubbling?
   Backdrop has `onClick={onClose}`, modal box has `onClick={(e) => e.stopPropagation()}`.

K. QUICK REVISION
- `e.preventDefault()` stops browser defaults (page reload on form submit).
- `e.stopPropagation()` stops parent React click handlers from firing.
- Always call `e.preventDefault()` explicitly—never rely on `return false`.

L. PRACTICE QUESTIONS
1. What happens in `InteractiveCardsAndModal` if you remove `e.stopPropagation()` from `handleDelete`?
   (Answer: Deleting card #1 also opens the modal for deleted card #1!)
2. Why does clicking inside `.modal-box` NOT close the modal above?
*/
