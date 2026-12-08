"use client";

/*
===============================================================================
  FILE: 03-usestate.jsx
  TOPICS: useState Internals, Automatic Batching, Functional Updates, Lazy Init
  QUESTIONS:
    5. How useState works, including batching and functional updates
    6. Build a counter with increment, decrement and reset
===============================================================================
*/

import React, { useState } from "react";

// ============================================================================
// QUESTION 5: How useState works, including batching and functional updates (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests whether you understand state snapshots per render, why calling `setCount(count + 1)`
   three times only increments by 1, React 18+ Automatic Batching, and lazy initialization.

3. What problem it solves:
   Prevents stale-state bugs when multiple state updates happen in one event handler
   or async callback, and avoids wasteful multiple re-renders per interaction.

4. Explanation in simple English:
   - Calling `const [count, setCount] = useState(0)` gives you:
     1) `count`: a **snapshot** value frozen for THIS render.
     2) `setCount`: a function that schedules the next render with a new value.
   - **Why `setCount(count + 1)` x3 fails**: during one render, `count` stays `0` on all three lines,
     so you schedule `0 + 1`, `0 + 1`, `0 + 1` -> final value is `1`!
   - **Functional updates (`setCount(prev => prev + 1)`)**: React queues each updater function and
     passes the latest pending value to the next one -> `0 -> 1 -> 2 -> 3`!
   - **Batching**: React 18+ groups ALL `setState` calls inside event handlers, `setTimeout`,
     `Promise.then`, and native events into **ONE single re-render** (Automatic Batching).
*/

// 5. Code: Wrong Way vs Right Way + Lazy Initialization + Batching Demo

function BatchingAndUpdaterDemo() {
  const [count, setCount] = useState(0);
  // Lazy initializer `() => compute()` runs ONLY on the first mount, NOT on every re-render
  const [initialStamp] = useState(() => new Date().toLocaleTimeString());

  // WRONG WAY: Uses stale snapshot `count` three times -> only adds +1!
  function handleWrongAddThree() {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
  }

  // RIGHT WAY: Functional updater receives the latest queued state -> adds +3 in ONE batched re-render!
  function handleRightAddThree() {
    setCount((prev) => prev + 1);
    setCount((prev) => prev + 1);
    setCount((prev) => prev + 1);
  }

  // React 18+ batches updates even inside async callbacks like setTimeout
  function handleAsyncBatch() {
    setTimeout(() => {
      setCount((prev) => prev + 1);
      setCount((prev) => prev + 1);
    }, 50);
  }

  return (
    <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 16 }}>
      <h3>Q5 Demo: Batching &amp; Functional Updates</h3>
      <p>
        Count: <strong>{count}</strong> (Mounted at {initialStamp})
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" onClick={handleWrongAddThree}>
          Wrong +3 (Actually +1)
        </button>
        <button type="button" onClick={handleRightAddThree}>
          Right +3 (Functional)
        </button>
        <button type="button" onClick={handleAsyncBatch}>
          Async +2 (Batched)
        </button>
      </div>
    </section>
  );
}

/*
6. How it works / flow:
   - First render: React allocates a state hook cell on the component's Fiber node and runs `useState`'s
     lazy initializer once (`initialStamp`).
   - On click (`handleRightAddThree`): React enqueues 3 updater functions `[c => c+1, c => c+1, c => c+1]`
     and schedules ONE re-render after the handler finishes.
   - Next render: React runs the queue sequentially (`0 -> 1 -> 2 -> 3`) and renders once with `count = 3`.

7. Edge cases and gotchas:
   - Calling `setState` with the SAME reference/value (`Object.is(prev, next) === true`) bails out
     and skips re-rendering—which is why mutating an array with `arr.push(x); setArr(arr);` does NOTHING!
   - Passing `useState(heavyFn())` WITH parentheses runs `heavyFn()` on EVERY render; pass `useState(heavyFn)`
     or `useState(() => heavyFn())` instead!

8. Performance notes:
   - Automatic Batching reduces render cycles when updating multiple states at once.
   - Lazy initializer saves expensive synchronous startup work (like `JSON.parse(localStorage.getItem(...))`).

9. Sample usage:
   - Render `<BatchingAndUpdaterDemo />`. Click "Wrong +3" (increments by 1) vs "Right +3" (increments by 3).

10. Common follow-up questions:
    - Q: Why can't `useState` be called inside an `if` statement?
      A: React identifies each `useState` by its **call order** in a linked list on the Fiber node; conditional hooks shift that order and corrupt state!
    - Q: How do you force React to flush a state update synchronously (e.g., to measure DOM right away)?
      A: Wrap the update in `flushSync(() => setCount(...))` from `react-dom` (use sparingly).
    - Q: What changed with batching in React 18 vs React 17?
      A: React 17 only batched inside React event handlers; React 18+ batches inside `setTimeout`, Promises, and native event listeners too.

11. Mistakes to avoid:
    - Logging `console.log(count)` immediately after `setCount(count + 1)` and expecting the new value (it logs the old render's snapshot!).
    - Mutating objects/arrays in place instead of creating new copies (`[...prev, item]`).

12. One-line answer:
    "`useState` stores state on the component's Fiber node as per-render snapshots, React 18+ batches multiple updates into one re-render, and functional updaters (`prev => prev + 1`) ensure sequential updates always read the latest queued value."
*/


// ============================================================================
// QUESTION 6: Build a counter with increment, decrement and reset (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   The classic warm-up machine-coding test to verify clean state updates,
   boundary guards (min/max), custom step values, and accessible UI controls.

3. What problem it solves:
   Shopping cart quantity pickers, pagination steppers, and numeric form controls
   with safe bounds and reset capability.

4. Explanation in simple English:
   - **Basic version**: keeps a single `count` state starting at `0`, with `+`, `-`, and `Reset` buttons.
   - **Improved version**: accepts configurable `initialCount`, `min`, `max`, and `defaultStep`;
     lets the user customize the step size; disables `-` at `min` and `+` at `max`;
     uses `Math.min`/`Math.max` clamping inside functional updates; and uses `aria-live="polite"`.
*/

// 5a. Basic Counter version
function BasicCounter() {
  const [count, setCount] = useState(0);

  return (
    <div style={{ padding: 8, border: "1px solid #cbd5e1", marginBottom: 12 }}>
      <h4>Basic Counter: {count}</h4>
      <div style={{ display: "flex", gap: 8 }}>
        <button type="button" onClick={() => setCount((c) => c - 1)}>
          Decrement
        </button>
        <button type="button" onClick={() => setCount((c) => c + 1)}>
          Increment
        </button>
        <button type="button" onClick={() => setCount(0)}>
          Reset
        </button>
      </div>
    </div>
  );
}

// 5b. Improved Counter version (custom step, min/max clamping, disabled states, accessible)
function ImprovedCounter({ initialCount = 0, min = 0, max = 20, defaultStep = 1 }) {
  const [count, setCount] = useState(initialCount);
  const [step, setStep] = useState(defaultStep);

  function increment() {
    // Clamp to max so rapid clicks never exceed upper bound
    setCount((prev) => Math.min(max, prev + step));
  }

  function decrement() {
    // Clamp to min so rapid clicks never go below lower bound
    setCount((prev) => Math.max(min, prev - step));
  }

  function reset() {
    setCount(initialCount);
    setStep(defaultStep);
  }

  function handleStepChange(e) {
    // Ensure step is always at least 1 even if user clears the input
    const parsed = Number(e.target.value);
    setStep(Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : 1);
  }

  return (
    <div style={{ padding: 12, border: "1px solid #cbd5e1" }}>
      <h4>Improved Counter (Min: {min}, Max: {max})</h4>
      {/* aria-live announces updated numbers to screen readers */}
      <p aria-live="polite" style={{ fontSize: 18 }}>
        Value: <strong>{count}</strong>
      </p>

      <div style={{ marginBottom: 8 }}>
        <label htmlFor="counter-step-input">Step: </label>
        <input
          id="counter-step-input"
          type="number"
          min={1}
          max={max}
          value={step}
          onChange={handleStepChange}
          style={{ width: 64 }}
        />
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <button
          type="button"
          onClick={decrement}
          disabled={count <= min}
          aria-label={`Decrement by ${step}`}
        >
          -{step}
        </button>
        <button
          type="button"
          onClick={increment}
          disabled={count >= max}
          aria-label={`Increment by ${step}`}
        >
          +{step}
        </button>
        <button
          type="button"
          onClick={reset}
          disabled={count === initialCount && step === defaultStep}
        >
          Reset
        </button>
      </div>
    </div>
  );
}

/*
6. How it works / flow:
   - First render: `count = initialCount (0)` and `step = defaultStep (1)`; `-` and `Reset` start disabled.
   - Click `+1`: `increment` runs `setCount(prev => Math.min(20, prev + 1))`, UI re-renders with `1`.
   - At `count = 20`: `+` button becomes `disabled`, preventing invalid overshoot.

7. Edge cases and gotchas:
   - User types `0`, negative, or empties `<input type="number">` -> `handleStepChange` safely falls back to `1`.
   - Rapid double-clicking near `min` or `max` -> clamping inside functional updater prevents out-of-bounds values.
   - Always set `type="button"` so buttons inside a `<form>` don't accidentally submit the form!

8. Performance notes:
   - Tiny O(1) state updates; no heavy computations or memoization needed.

9. Sample usage:
   - `<ImprovedCounter initialCount={0} min={0} max={20} defaultStep={2} />`
   - Clicking `+2` increments `0 -> 2 -> 4 ... -> 20` and disables `+2` at `20`.

10. Common follow-up questions:
    - Q: How would you persist the counter across page reloads?
      A: Initialize with `useState(() => Number(localStorage.getItem("count")) || 0)` and sync via `useEffect`.
    - Q: How would you support Undo / Redo history?
      A: Store `{ past: [], present: 0, future: [] }` in `useReducer` (or two history stacks).
    - Q: What if `initialCount` prop changes later from a parent?
      A: Reset state by giving the component a changing `key` from the parent (`<ImprovedCounter key={resetKey} />`).

11. Mistakes to avoid:
    - Calling `onClick={setCount(count + 1)}` instead of passing a callback `onClick={() => ...}` (causes infinite re-render crash!).
    - Allowing `count` to go negative when building a cart quantity counter with `min = 0`.

12. One-line answer:
    "Use `useState` with functional updaters (`c => c + step`), clamp with `Math.min`/`Math.max` for bounds, guard step inputs against `NaN`/zero, and disable buttons at limits."
*/

export default function UseStateApp() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto" }}>
      <h2>03 - useState</h2>
      <BatchingAndUpdaterDemo />
      <section style={{ border: "1px solid #ddd", padding: 12 }}>
        <h3>Q6 Demo: Basic &amp; Improved Counter</h3>
        <BasicCounter />
        <ImprovedCounter initialCount={0} min={0} max={20} defaultStep={2} />
      </section>
    </main>
  );
}
