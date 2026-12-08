"use client";

/*
===============================================================================
  FILE: 09-useref-usememo-usecallback.jsx
  TOPICS: useRef (DOM & Mutable Values), useMemo, useCallback, Referential Equality
  QUESTIONS:
   17. useRef and its use cases
   18. useMemo vs useCallback
===============================================================================
*/

import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";

// ============================================================================
// QUESTION 17: useRef and its use cases (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests the difference between `useRef` and `useState` (mutable box that does NOT
   trigger re-renders), plus its two main jobs: DOM access and persisting mutable values
   (timer IDs, previous values, abort controllers) across renders.

3. What problem it solves:
   Focusing inputs programmatically, measuring DOM dimensions, storing `setInterval` IDs,
   and tracking previous props/state without causing extra re-render cycles.

4. Explanation in simple English:
   - `const ref = useRef(initialValue)` returns a persistent object `{ current: initialValue }`.
   - Changing `ref.current = newValue` does **NOT** trigger a re-render (unlike `useState`).
   - Two main use cases:
     1) **DOM element reference**: `<input ref={inputRef} />` lets you call `inputRef.current.focus()`.
     2) **Mutable instance box**: storing timer IDs, WebSocket instances, or a previous render's value.
   - Note: In React 19, `ref` can be passed directly as a regular prop to custom function components
     without needing `React.forwardRef`!
*/

// 5. Code: DOM Focus + Previous Value Tracker + Wrong vs Right note

function UseRefDemo() {
  const [text, setText] = useState("React");
  const [prevText, setPrevText] = useState("(none)");
  const inputRef = useRef(null);
  const latestSavedRef = useRef("React");
  const renderCountRef = useRef(0);

  // Update mutable ref inside effect (React 19 compiler warns if reading/writing ref.current during render!)
  useEffect(() => {
    renderCountRef.current += 1;
    // Capture previous value AFTER render commits via effect
    setPrevText(latestSavedRef.current);
    latestSavedRef.current = text;
  }, [text]);

  function focusAndSelect() {
    inputRef.current?.focus();
    inputRef.current?.select();
  }

  return (
    <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 16 }}>
      <h3>Q17 Demo: useRef (DOM Focus &amp; Persistent Ref Box)</h3>
      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
        <input
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type something..."
        />
        <button type="button" onClick={focusAndSelect}>
          Focus &amp; Select Input
        </button>
      </div>
      <p style={{ margin: 0, fontSize: 13 }}>
        Current: <strong>{text}</strong> | Previous committed: <strong>{prevText}</strong>
      </p>
    </section>
  );
}

/*
6. How it works / flow:
   - Mount: React attaches `inputRef.current` to the real `<input>` DOM node after commit.
   - Click "Focus & Select": calls native DOM `.focus()` and `.select()` directly without re-rendering.
   - Typing: `useEffect` updates `latestSavedRef.current` without triggering another loop.

7. Edge cases and gotchas:
   - Reading `inputRef.current` during the **initial render** returns `null` (DOM isn't mounted yet—only access it in event handlers or `useEffect`).
   - React 19 Compiler rule: do NOT read or write `ref.current` during render to compute JSX; mutate refs only inside event handlers or `useEffect`.
   - Using `useRef` when the UI actually depends on the value—since changing `ref.current` doesn't re-render, the screen stays stale!

8. Performance notes:
   - Zero re-render overhead when updating `ref.current`; ideal for high-frequency values like scroll coordinates or animation frame IDs.

9. Sample usage:
   - Render `<UseRefDemo />`. Click "Focus & Select Input" to highlight the text immediately.

10. Common follow-up questions:
    - Q: Why not use a plain `let myVar = 0` outside or inside the component instead of `useRef`?
      A: A `let` inside the component resets to `0` on every render; a `let` outside the component is shared globally across ALL instances of that component! `useRef` is per-instance AND persists across renders.
    - Q: What changed with `ref` in React 19?
      A: Function components accept `ref` directly as a normal prop—`forwardRef` is no longer needed for new code.
    - Q: What is a callback ref (`ref={el => ...}`)?
      A: A function React calls with the DOM element when mounted (and `null` when unmounted), useful when measuring conditionally rendered nodes.

11. Mistakes to avoid:
    - Expecting the UI to re-render when changing `ref.current`.
    - Using `document.getElementById(...)` inside React instead of `useRef`.

12. One-line answer:
    "`useRef` creates a mutable `{ current }` container that persists across renders without causing re-renders—used for accessing DOM nodes directly and storing mutable values like timer IDs."
*/


// ============================================================================
// QUESTION 18: useMemo vs useCallback (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests whether you know the exact difference (caching a VALUE vs caching a FUNCTION),
   referential equality, and why using them everywhere without measurement actually hurts.

3. What problem it solves:
   1) `useMemo`: avoids re-running expensive calculations (filtering/sorting thousands of rows)
      on unrelated re-renders, and keeps derived object/array references stable.
   2) `useCallback`: keeps a function's reference identical across renders so `React.memo`
      children or `useEffect` dependencies don't needlessly re-run.

4. Explanation in simple English:
   - `useMemo(() => computeValue(a, b), [a, b])` calls your function and caches its **RETURN VALUE**.
   - `useCallback((x) => doSomething(a, x), [a])` caches the **FUNCTION ITSELF** without calling it!
   - Fact: `useCallback(fn, deps)` is literally shorthand for `useMemo(() => fn, deps)`!
   - Both only re-compute when a dependency in `[deps]` changes.
*/

// 5. Code: Memoized Expensive Filter (`useMemo`) + Memoized Child Handler (`useCallback` + `React.memo`)

const MemoActionButton = memo(function MemoActionButton({ onSelect, label }) {
  return (
    <button type="button" onClick={onSelect}>
      {label}
    </button>
  );
});

const SAMPLE_PRODUCTS = Array.from({ length: 200 }, (_, i) => ({
  id: i + 1,
  name: `Product ${i + 1} ${i % 2 === 0 ? "Pro" : "Lite"}`,
  price: (i + 1) * 5,
}));

function MemoVsCallbackDemo() {
  const [query, setQuery] = useState("");
  const [darkHighlight, setDarkHighlight] = useState(false);
  const [selectedMsg, setSelectedMsg] = useState("");

  // useMemo caches the computed filtered array until `query` changes (ignores `darkHighlight` toggles!)
  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SAMPLE_PRODUCTS.slice(0, 5);
    return SAMPLE_PRODUCTS.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 5);
  }, [query]);

  // useCallback keeps the same function reference so <MemoActionButton /> skips re-render when `query` changes
  const handleQuickPick = useCallback(() => {
    setSelectedMsg("Picked featured item via stable callback!");
  }, []);

  return (
    <section
      style={{
        border: "1px solid #ddd",
        padding: 12,
        background: darkHighlight ? "#e2e8f0" : "#ffffff",
      }}
    >
      <h3>Q18 Demo: useMemo vs useCallback</h3>
      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search 200 products (e.g. Pro)..."
        />
        <button type="button" onClick={() => setDarkHighlight((d) => !d)}>
          Toggle Unrelated UI State
        </button>
        <MemoActionButton onSelect={handleQuickPick} label="Stable Action" />
      </div>

      <ul>
        {filteredProducts.map((p) => (
          <li key={p.id}>
            {p.name} — ${p.price}
          </li>
        ))}
      </ul>
      {selectedMsg && <p style={{ margin: 0, color: "#0f766e" }}>{selectedMsg}</p>}
    </section>
  );
}

/*
6. How it works / flow:
   - First render: `useMemo` computes `filteredProducts`; `useCallback` stores `handleQuickPick`.
   - Click "Toggle Unrelated UI State": `darkHighlight` flips -> `query` didn't change -> `useMemo` returns the cached array instantly, and `MemoActionButton` receives the exact same `onSelect` reference (`memo` skips re-render!).

7. Edge cases and gotchas:
   - Passing `useCallback` to a child that is NOT wrapped in `React.memo` does NOTHING for child re-renders—parent re-renders still re-render non-memoized children!
   - Missing dependencies inside `useCallback` creates stale closures (reading old `query` or `count`).

8. Performance notes:
   - Don't wrap trivial math (`a + b`) or simple inline handlers in `useMemo`/`useCallback`—the memoization allocation & dependency comparison costs more than just running it!
   - React 19's **React Compiler** (`babel-plugin-react-compiler`, installed in this project!) automatically memoizes values and callbacks at build time when enabled.

9. Sample usage:
   - Render `<MemoVsCallbackDemo />`. Search `"Pro"` and toggle unrelated state to observe instant cached filtering.

10. Common follow-up questions:
    - Q: Why is `useCallback(fn, deps)` useless without `React.memo` or `useEffect`?
      A: Because creating a tiny arrow function in JS is super fast; stabilizing its reference only matters if a child checks `prevProps.fn === nextProps.fn` (`React.memo`) or an effect has `[fn]` in its deps.
    - Q: Does `useMemo` guarantee the cached value stays in memory forever?
      A: React treats `useMemo` as a performance optimization (not a semantic guarantee)—don't put side effects inside `useMemo`.
    - Q: How do you decide when to use `useMemo`?
      A: Profile first, or use it when computing large datasets (>1,000 items), creating stable context `value` objects, or passing objects into `React.memo` / `useEffect`.

11. Mistakes to avoid:
    - Overusing `useMemo`/`useCallback` on every single variable and button in a small component.
    - Putting side effects (`fetch`, `setState`) inside `useMemo` instead of `useEffect`.

12. One-line answer:
    "`useMemo` caches the return value of an expensive calculation between renders, while `useCallback` caches the function reference itself—mainly to preserve referential equality for `React.memo` children or `useEffect` dependencies."
*/

export default function RefMemoCallbackApp() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto" }}>
      <h2>09 - useRef, useMemo &amp; useCallback</h2>
      <UseRefDemo />
      <MemoVsCallbackDemo />
    </main>
  );
}
