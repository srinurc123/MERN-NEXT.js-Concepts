"use client";

// ============================================================
// A. CONCEPT NAME: React Portals (`createPortal`)
// ============================================================

/*
B. WHAT IS IT?
`createPortal(children, domNode)` (from `"react-dom"`) renders a component's JSX
into a DIFFERENT DOM node outside its parent (such as `document.body`), while
keeping it inside the SAME React component tree for props, Context, and events!

C. WHY DO WE NEED IT?
Modals, tooltips, and toast notifications nested inside a card with
`overflow: hidden` or lower `z-index` get clipped or hidden behind sidebars!
Portals teleport their DOM output straight to `document.body` so they always sit on top.

D. REAL-LIFE EXAMPLE
A pop-up speakerphone connected to your desk (`React tree` / `Context`), whose
speaker sits in the ceiling of the main hall (`document.body`) so everyone hears it clearly.

E. SYNTAX
import { createPortal } from "react-dom";
return createPortal(<div className="modal">...</div>, document.body);
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export function ModalPortal({ isOpen, onClose, children }) {
  const [mounted, setMounted] = useState(false);

  // Guard for SSR/Next.js: `document.body` only exists after mounting in browser!
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 bg-black/50 flex items-center justify-center"
      onClick={onClose}
    >
      <div className="bg-white p-6 rounded" onClick={(e) => e.stopPropagation()}>
        {children}
        <button onClick={onClose}>Close</button>
      </div>
    </div>,
    document.body
  );
}

export function CardWithModal() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ overflow: "hidden", position: "relative", zIndex: 1 }}>
      <button onClick={() => setOpen(true)}>Open Modal</button>
      {/* Even inside `overflow: hidden`, ModalPortal renders cleanly at document.body! */}
      <ModalPortal isOpen={open} onClose={() => setOpen(false)}>
        <p>Rendered via Portal at document.body!</p>
      </ModalPortal>
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. `mounted` becomes `true` after client mount (`document.body` is guaranteed ready).
2. `createPortal(<div ...>, document.body)` inserts the modal HTML directly inside
   `<body>`, escaping the parent's `overflow: hidden` and `z-index: 1`.
3. React Context and even event bubbling STILL flow through the React tree to `CardWithModal`!

H. COMMON MISTAKES
- Mistake 1: Calling `createPortal(..., document.body)` directly during Server-Side
  Rendering (Next.js) without checking `mounted` / `typeof document !== "undefined"` -> crashes!
- Mistake 2: Forgetting that React events inside a Portal STILL bubble up to the
  React parent (`CardWithModal`), NOT the DOM parent (`document.body`)!

I. WHEN SHOULD I USE IT?
Modals, dialogs, dropdown menus, tooltips, and toast notifications.

J. IMPORTANT INTERVIEW POINTS
1. What is a React Portal and why use it? Renders children into an outside DOM node
   (`document.body`) to avoid CSS `overflow: hidden` / `z-index` clipping while preserving
   React Context and event bubbling.
2. How does event bubbling behave inside a Portal? Events bubble through the
   **React component tree**, not the physical HTML DOM tree!

K. QUICK REVISION
- `createPortal(jsx, domNode)` escapes CSS `overflow` / `z-index` traps.
- Context and React event bubbling continue working normally.
- Guard `document.body` with a client `mounted` check in Next.js/SSR apps.

L. PRACTICE QUESTIONS
1. If `<div onClick={logParent}><ModalPortal /></div>` renders into `document.body`
   and you click inside `ModalPortal`, does `logParent` fire? (Answer: Yes, unless `e.stopPropagation()` is called!)
2. Why do we wait until `useEffect(() => setMounted(true), [])` before calling `createPortal` in Next.js?
*/
