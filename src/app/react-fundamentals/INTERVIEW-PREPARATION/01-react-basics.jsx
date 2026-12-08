"use client";

/*
===============================================================================
  FILE: 01-react-basics.jsx
  TOPICS: React Fundamentals, Virtual DOM, Reconciliation, Fiber, JSX
  QUESTIONS:
    1. What is React, the Virtual DOM, and how reconciliation works
    2. What is JSX and how is it different from HTML
===============================================================================
*/

import React, { useState } from "react";

// ============================================================================
// QUESTION 1: What is React, the Virtual DOM, and how reconciliation works (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests whether you truly understand React's core mental model (declarative UI,
   Virtual DOM tree diffing, Fiber scheduling) instead of repeating buzzwords.

3. What problem it solves:
   Manually mutating the browser DOM (`document.createElement`, `.innerHTML`)
   becomes error-prone and slow when UI state grows. React lets you describe WHAT
   the UI should look like for a given state, and updates only what changed.

4. Explanation in simple English:
   - React is a declarative JavaScript library for building component-based UIs.
   - Instead of touching the heavy browser DOM directly on every change, React builds
     a lightweight JavaScript object tree representing the UI called the **Virtual DOM**.
   - When state or props change:
     1) **Render phase**: React calls your component function and builds a new Virtual DOM tree.
     2) **Reconciliation (Diffing)**: React compares the new tree with the previous tree
        using two O(n) heuristics:
        - Different element types (`<div>` -> `<span>`) tear down the old subtree and mount a new one.
        - Same element type updates only the changed attributes/props; lists use `key` props
          to match moved, inserted, or deleted siblings accurately.
     3) **Commit phase**: React batches and applies only the minimal changes to the real DOM.
*/

// 5. Code: Demo showing targeted DOM updates + Wrong vs Right key/type reconciliation

// WRONG WAY: Changing wrapper element type conditionally destroys child state (`count` resets!)
function WrongReconciliationDemo({ useSpan }) {
  return useSpan ? (
    <span>
      <CounterBadge label="Unstable Wrapper" />
    </span>
  ) : (
    <div>
      <CounterBadge label="Unstable Wrapper" />
    </div>
  );
}

// RIGHT WAY: Keep the same element type (or wrap consistently) so React updates props in place
function RightReconciliationDemo({ highlight }) {
  return (
    <div style={{ padding: 8, background: highlight ? "#fef3c7" : "#f3f4f6" }}>
      <CounterBadge label="Stable Wrapper (state preserved!)" />
    </div>
  );
}

function CounterBadge({ label }) {
  // Local state lives on React's Fiber node for this component position
  const [clicks, setClicks] = useState(0);
  return (
    <button type="button" onClick={() => setClicks((c) => c + 1)}>
      {label}: clicked {clicks} times
    </button>
  );
}

function VirtualDomDemo() {
  // Toggle highlight (keeps div -> preserves CounterBadge state)
  const [highlight, setHighlight] = useState(false);
  // Toggle wrapper type (div <-> span -> unmounts & resets CounterBadge state)
  const [useSpan, setUseSpan] = useState(false);

  return (
    <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 16 }}>
      <h3>Q1 Demo: Reconciliation &amp; Element Type Identity</h3>
      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
        <button type="button" onClick={() => setHighlight((h) => !h)}>
          Toggle Highlight (Same Type)
        </button>
        <button type="button" onClick={() => setUseSpan((s) => !s)}>
          Switch div/span (Different Type)
        </button>
      </div>
      <RightReconciliationDemo highlight={highlight} />
      <div style={{ marginTop: 8 }}>
        <WrongReconciliationDemo useSpan={useSpan} />
      </div>
    </section>
  );
}

/*
6. How it works / flow:
   - First render: React executes `VirtualDomDemo`, builds the Fiber tree, and creates the real DOM nodes.
   - On "Toggle Highlight": React diffs `div` vs `div` (same type), updates only `style.background`,
     and keeps `CounterBadge`'s Fiber node and `clicks` state intact.
   - On "Switch div/span": React sees `div` !== `span`, unmounts the old subtree (destroying `clicks`),
     and mounts a fresh `span` + `CounterBadge` starting back at `0`.

7. Edge cases and gotchas:
   - Virtual DOM is NOT always faster than hand-tuned vanilla DOM code; its advantage is predictable,
     fast-enough declarative updates across complex UIs.
   - Defining a child component INSIDE another component (`function Parent() { function Child() {} }`)
     creates a brand-new function reference every render, forcing React to unmount & remount `Child`!

8. Performance notes:
   - Full tree diffing is theoretically O(n^3), so React uses heuristic diffing in **O(n)** time
     (same-level comparison + `key` matching).
   - React Fiber (React 16+) makes reconciliation interruptible so high-priority user input stays responsive.

9. Sample usage:
   - Render `<VirtualDomDemo />`. Click both badges a few times, then click "Toggle Highlight"
     (the Right badge keeps its count) vs "Switch div/span" (the Wrong badge resets to 0).

10. Common follow-up questions:
    - Q: What is React Fiber?
      A: Fiber is React's reconciliation engine (since React 16) that represents each element as a
         linked-list Fiber node, enabling pause/resume scheduling and Concurrent features.
    - Q: What happens during the Render Phase vs Commit Phase?
      A: The Render Phase computes Virtual DOM changes (pure, can be paused/aborted); the Commit Phase
         applies mutations to the real DOM synchronously and runs effects.
    - Q: Why shouldn't you define components inside other components?
      A: Each render creates a new component identity (`OldFn !== NewFn`), causing full unmount/remount and lost state.

11. Mistakes to avoid:
    - Saying "Virtual DOM is always faster than the real DOM" (it still updates the real DOM at the end).
    - Confusing reconciliation (diffing) with Shadow DOM (a browser Web Components encapsulation feature).

12. One-line answer:
    "React is a declarative UI library that keeps a lightweight Virtual DOM tree, diffs changes via O(n) reconciliation when state updates, and commits only the minimal mutations to the real DOM."
*/


// ============================================================================
// QUESTION 2: What is JSX and how is it different from HTML (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Checks if you know JSX is syntactic sugar over JavaScript (`jsx()` / `React.createElement`),
   explaining why JSX has rules like `className`, single root element, and `{expressions}`.

3. What problem it solves:
   Lets developers write readable HTML-like markup directly alongside JavaScript logic
   without maintaining separate template files or manually nesting verbose `createElement` calls.

4. Explanation in simple English:
   - **JSX (JavaScript XML)** is a syntax extension for JavaScript, NOT HTML.
   - Browsers cannot run JSX directly—a compiler (Babel, SWC, TypeScript) transforms JSX into
     JavaScript function calls (`jsx("button", { className: "btn", children: "Save" })`), which
     return plain JS objects (React elements).
   - Key differences from HTML:
     1) **JS keywords**: `class` -> `className`, `for` -> `htmlFor`.
     2) **camelCase attributes**: `onclick` -> `onClick`, `tabindex` -> `tabIndex`.
     3) **`style` takes an object**: `style={{ color: "teal", fontSize: 16 }}`, not a CSS string.
     4) **Expressions only inside `{}`**: ternary/map work, statements like `if`/`for` do not.
     5) **Single root & self-closing tags**: must return one root (or Fragment `<>...</>`) and close `<img />`, `<input />`.
*/

// 5. Code: JSX vs React.createElement equivalence + Wrong vs Right JSX patterns

function JsxVsCreateElementDemo() {
  const [isActive, setIsActive] = useState(true);
  const items = ["JSX compiles to JS", "Expressions inside {}", "className & htmlFor"];

  // Manual React.createElement (what JSX compiles into under the hood)
  const manualElement = React.createElement(
    "p",
    { style: { color: "#4b5563", fontSize: 14 } },
    "Built with React.createElement (no JSX syntax needed!)"
  );

  // WRONG WAY (commented because it wouldn't compile or would break at runtime):
  // - <div class="box" style="color: red"><input></div>  // `class`, string `style`, unclosed `<input>`
  // - <div>{if (isActive) { return "Yes"; }}</div>        // `if` statement is invalid inside `{}`

  // RIGHT WAY: camelCase props, object style, Fragment, ternary expression, self-closing input
  return (
    <section style={{ border: "1px solid #ddd", padding: 12 }}>
      <h3>Q2 Demo: JSX Rules vs HTML</h3>
      <label htmlFor="jsx-sample-input" className="demo-label">
        Accessible Label (`htmlFor` + `className`):{" "}
      </label>
      <input id="jsx-sample-input" type="text" defaultValue="Self-closing tag!" />

      <div style={{ marginTop: 8 }}>
        Status: <strong>{isActive ? "Active" : "Paused"}</strong>{" "}
        <button type="button" onClick={() => setIsActive((prev) => !prev)}>
          Toggle
        </button>
      </div>

      <ul>
        {items.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>

      {/* Rendering a raw React.createElement object directly alongside JSX */}
      {manualElement}
    </section>
  );
}

/*
6. How it works / flow:
   - At build time, Babel/SWC compiles `<section style={...}>...</section>` into `_jsx("section", { ... })`.
   - At runtime, executing `_jsx(...)` returns a plain immutable JS object `{ $$typeof: Symbol(react.transitional.element), type: "section", props: ... }`.
   - React also auto-escapes text values inside `{userInput}` before inserting into the DOM, preventing XSS injection.

7. Edge cases and gotchas:
   - Rendering `0 && <Banner />` prints `"0"` on screen because `0` is falsy yet rendered as text by JSX!
     (`true`, `false`, `null`, `undefined` render nothing, whereas `0` and `NaN` render!).
   - In React 17+, the new JSX transform imports `react/jsx-runtime` automatically, so `import React from "react"`
     is no longer required just to use JSX.

8. Performance notes:
   - JSX compiles to lightweight object creation with virtually zero runtime parsing overhead (unlike runtime HTML template compilers).

9. Sample usage:
   - Render `<JsxVsCreateElementDemo />`. Clicking "Toggle" flips `"Active"` <-> `"Paused"`, and the `manualElement` renders just like JSX.

10. Common follow-up questions:
    - Q: What does JSX compile to before React 17 vs React 17+?
      A: Before React 17: `React.createElement(...)` (requiring `React` in scope). React 17+: `_jsx(...)` from `react/jsx-runtime` automatically.
    - Q: Why are lowercase tags (`<div>`) treated differently from capitalized tags (`<Card />`)?
      A: Lowercase compiles to a string `"div"` (host DOM element); capitalized compiles to a variable reference `Card` (custom React component).
    - Q: Does JSX protect against XSS attacks?
      A: Yes, JSX escapes embedded string values by default unless you explicitly use `dangerouslySetInnerHTML`.

11. Mistakes to avoid:
    - Writing `class=` or `for=` instead of `className=` and `htmlFor=`.
    - Trying to put `if/else` or `for` statements directly inside `{}` instead of ternaries or `.map()`.
    - Naming a custom React component starting with a lowercase letter (`function card() {}` -> `<card />` renders an unknown HTML `<card>` tag!).

12. One-line answer:
    "JSX is a JavaScript syntax extension compiled into `jsx()` / `React.createElement()` calls; unlike HTML, it uses JS property names like `className`, accepts JS expressions inside `{}`, and passes `style` as an object."
*/

// Self-contained runnable export for App.jsx
export default function ReactBasicsApp() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto" }}>
      <h2>01 - React Basics &amp; JSX</h2>
      <VirtualDomDemo />
      <JsxVsCreateElementDemo />
    </main>
  );
}
