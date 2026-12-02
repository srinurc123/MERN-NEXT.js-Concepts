"use client";

// ============================================================
// A. CONCEPT NAME: Writing Custom Hooks
// ============================================================

/*
B. WHAT IS IT?
A Custom Hook is a normal JavaScript function whose name starts with `"use"`
(like `useToggle`, `useDebounce`, `useLocalStorage`) and calls built-in React
hooks (`useState`, `useEffect`, `useRef`) to reuse stateful LOGIC across components.

C. WHY DO WE NEED IT?
Without custom hooks, you'd copy-paste the same `useEffect` + `setTimeout`
debounce or `localStorage` sync into 10 different components.

D. REAL-LIFE EXAMPLE
A reusable power-strip (`useToggle`, `useDebounce`) instead of rewiring the exact
same electrical circuit inside every room from scratch.

E. SYNTAX
function useToggle(initial = false) {
  const [value, setValue] = useState(initial);
  const toggle = useCallback(() => setValue((v) => !v), []);
  return [value, toggle];
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useCallback, useEffect, useState } from "react";

// Example 1 (Beginner): `useToggle` Custom Hook
export function useToggle(initialValue = false) {
  const [isOn, setIsOn] = useState(initialValue);
  const toggle = useCallback(() => setIsOn((prev) => !prev), []);
  return { isOn, toggle, setIsOn };
}

// Example 2 (Real-World): `useDebounce` Custom Hook
export function useDebounce(value, delayMs = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
}

export function SettingsDrawerDemo() {
  const { isOn: isOpen, toggle } = useToggle(false);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  return (
    <div>
      <button onClick={toggle}>{isOpen ? "Close" : "Open"} Settings</button>
      {isOpen && (
        <div>
          <input value={search} onChange={(e) => setSearch(e.target.value)} />
          <p>Debounced filter: {debouncedSearch}</p>
        </div>
      )}
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. Calling `useToggle(false)` inside `SettingsDrawerDemo` gives THAT component its
   own independent `isOn` state—calling `useToggle` in another component creates
   a completely separate state!
2. `useDebounce(search, 300)` returns `debouncedSearch` cleanly in 1 line.

H. COMMON MISTAKES
- Mistake 1: Thinking two components calling `useToggle()` share the same state!
  Custom hooks share **logic**, NOT state—each caller gets its own state slot.
- Mistake 2: Forgetting the `"use"` prefix (`function fetchHelper()` calling `useState`)—
  ESLint won't check Rules of Hooks unless the name starts with `use`!

I. WHEN SHOULD I USE IT?
Whenever 2+ components share the same stateful hook pattern (`useDebounce`,
`useFetch`, `useLocalStorage`, `useMediaQuery`, `useOutsideClick`).

J. IMPORTANT INTERVIEW POINTS
1. Do custom hooks share state between components? NO—only reusable hook logic!
2. Why MUST custom hook names start with `use`? So React's linter (`rules-of-hooks`)
   can verify hook rules automatically.

K. QUICK REVISION
- Custom hooks start with `use` and compose built-in hooks (`useState`, `useEffect`).
- They share stateful logic, NOT shared state (use Context/Zustand for shared state).
- Keep their return values simple (`[val, setVal]` or `{ data, isLoading, error }`).

L. PRACTICE QUESTIONS
1. Write a `usePrevious(value)` custom hook using `useRef` + `useEffect`.
2. If Component A and Component B both call `useCounter()`, does incrementing in A
   change B's count? (Answer: No!)
*/
