"use client";

// ============================================================
// A. CONCEPT NAME: useRef Hook
// ============================================================

/*
B. WHAT IS IT?
`useRef(initialValue)` returns a mutable box `{ current: initialValue }` that
persists across every re-render of the component.
Two main superpowers:
1. Holding a reference to a real DOM element (`<input ref={inputRef} />`).
2. Storing a mutable value (like `timerId` or `prevValue`) WITHOUT triggering a
   re-render when `.current` changes!

C. WHY DO WE NEED IT?
- Focusing an `<input>`, scrolling to an element, or playing/pausing `<video>`.
- Saving a timer ID or render count where `useState` would cause unwanted re-renders.

D. REAL-LIFE EXAMPLE
- `useState`: A public scoreboard—changing it triggers an announcement (`re-render`).
- `useRef`: A sticky note in your pocket—it remembers values between turns silently
  without interrupting anyone (`no re-render`).

E. SYNTAX
const inputRef = useRef(null);
<input ref={inputRef} />
inputRef.current?.focus();
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useEffect, useRef, useState } from "react";

// Example 1 (Beginner): Focusing an Input DOM Element on Button Click
export function FocusableSearchInput() {
  const inputRef = useRef(null);

  function handleFocusClick() {
    // `.current` points directly to the browser <input> DOM node after render
    inputRef.current?.focus();
  }

  return (
    <div>
      <input ref={inputRef} placeholder="Click button to focus me" />
      <button onClick={handleFocusClick}>Focus Input</button>
    </div>
  );
}

// Example 2 (Real-World): Storing a Timer ID & Tracking Previous Value Without Re-renders
export function Stopwatch() {
  const [seconds, setSeconds] = useState(0);
  const intervalRef = useRef(null); // Persists across renders; changing it won't re-render!
  const prevSecondsRef = useRef(0);

  useEffect(() => {
    prevSecondsRef.current = seconds;
  }, [seconds]);

  function start() {
    if (intervalRef.current !== null) return; // Already running
    intervalRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
  }

  function stop() {
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  }

  useEffect(() => () => clearInterval(intervalRef.current), []); // Unmount cleanup

  return (
    <div>
      <p>Now: {seconds}s | Previous: {prevSecondsRef.current}s</p>
      <button onClick={start}>Start</button>
      <button onClick={stop}>Stop</button>
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. After `<input ref={inputRef} />` mounts, React sets `inputRef.current = <input>`.
2. Clicking "Focus Input" calls `.focus()` directly on the DOM node.
3. In `Stopwatch`, `intervalRef.current` keeps the timer ID safe across re-renders
   so `stop()` can clear it reliably.

H. COMMON MISTAKES
- Mistake 1: Reading or writing `ref.current` during render to drive UI (UI won't
  update when `ref.current` changes! Use `useState` for anything shown in JSX).
- Mistake 2: Accessing `inputRef.current` directly in the component body before mount
  (it is still `null` until after render—access it inside `useEffect` or event handlers!).

I. WHEN SHOULD I USE IT?
- DOM access (`focus()`, `scrollIntoView()`, measuring size).
- Mutable values that shouldn't trigger re-renders (`setInterval` ID, `AbortController`,
  tracking previous value or `isFirstRender`).

J. IMPORTANT INTERVIEW POINTS
1. Key difference between `useState` and `useRef`:
   - `useState`: Triggers re-render on update; immutable updates.
   - `useRef`: Mutating `.current` does NOT trigger re-render; updates synchronously.
2. Why not use a plain `let timerId = null;` outside/inside the component?
   Inside resets to `null` every render; outside is shared across ALL instances of that component!
3. React 19 note: `ref` can now be passed directly as a regular prop to custom
   components without needing `forwardRef`!

K. QUICK REVISION
- `useRef` persists `{ current }` across renders without causing re-renders.
- Use it for DOM references (`focus`, `scroll`) and timer/controller IDs.
- Don't use `useRef` for values that need to visibly update the UI.

L. PRACTICE QUESTIONS
1. Why doesn't incrementing `countRef.current += 1` update `<p>{countRef.current}</p>` on screen?
2. What is `inputRef.current` during the very first render before JSX commits to the DOM? (`null`)
*/
