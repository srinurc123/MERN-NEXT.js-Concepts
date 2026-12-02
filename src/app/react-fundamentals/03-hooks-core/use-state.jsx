"use client";

// ============================================================
// A. CONCEPT NAME: useState Hook
// ============================================================

/*
B. WHAT IS IT?
`useState(initialValue)` is the React Hook for adding component memory (state).
It returns a pair: `[currentValue, setterFunction]`. Calling the setter updates
the state and tells React to re-render the component with the new value.

C. WHY DO WE NEED IT?
Normal local variables (`let count = 0`) reset back to `0` on every render and
changing them never updates the UI. `useState` preserves values across renders
and triggers UI updates when changed.

D. REAL-LIFE EXAMPLE
A digital scoreboard at a stadium: reading the board shows `score`, and pressing
the "+1" button (`setScore(prev => prev + 1)`) updates the board for everyone.

E. SYNTAX
const [count, setCount] = useState(0);
setCount(5);                  // Set to fixed value
setCount((prev) => prev + 1); // Functional update (safe when depending on previous state!)
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useState } from "react";

// Example 1 (Beginner): Functional Updater `prev => prev + 1` & Lazy Initializer
export function CounterWithStep() {
  // Lazy initializer `() => ...` runs ONLY once on mount (great for localStorage!)
  const [count, setCount] = useState(() => 0);

  function addThreeSafely() {
    // Calling `setCount(count + 1)` 3 times only adds 1 (stale snapshot!).
    // Functional updater queues each step on the latest value -> adds 3!
    setCount((prev) => prev + 1);
    setCount((prev) => prev + 1);
    setCount((prev) => prev + 1);
  }

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount((c) => c + 1)}>+1</button>
      <button onClick={addThreeSafely}>+3</button>
    </div>
  );
}

// Example 2 (Real-World): Updating Objects and Arrays Immutably in State
export function ProfileTagsEditor() {
  const [profile, setProfile] = useState({ name: "Riya", role: "Dev" });
  const [tags, setTags] = useState(["react", "js"]);

  function promoteToSenior() {
    // Spread creates a NEW object instead of mutating `profile.role` directly
    setProfile((prev) => ({ ...prev, role: "Senior Dev" }));
  }

  function removeTag(tagToRemove) {
    // `.filter()` returns a NEW array without mutating `tags`
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  }

  return (
    <div>
      <p>{profile.name} - {profile.role}</p>
      <button onClick={promoteToSenior}>Promote</button>
      {tags.map((tag) => (
        <button key={tag} onClick={() => removeTag(tag)}>{tag} ×</button>
      ))}
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. On mount, `useState(() => 0)` initializes `count = 0`.
2. Clicking `+3` queues 3 updater callbacks; React runs them in order (`0->1->2->3`)
   and renders once with `count = 3`.
3. `promoteToSenior` returns `{ ...prev, role: "Senior Dev" }`—a new reference so
   React detects the change and re-renders.

H. COMMON MISTAKES
- Mistake 1: Reading `count` right after `setCount(count + 1)` and expecting the
  new value! State updates take effect on the NEXT render, not synchronously.
- Mistake 2: `useState(expensiveFn())` instead of `useState(() => expensiveFn())`
  (passing `expensiveFn()` calls it on EVERY re-render even though React ignores the result!).
- Mistake 3: Mutating state (`profile.role = "Admin"; setProfile(profile);`).

I. WHEN SHOULD I USE IT?
For simple/independent local UI state (toggles, counters, input values, modals).

J. IMPORTANT INTERVIEW POINTS
1. Why is `setState` asynchronous (scheduled for next render)? For batching updates
   and keeping UI consistent during a single event handler.
2. When MUST you use `setState(prev => ...)`? Whenever the next state depends on
   the previous state (especially inside loops, multiple calls, or `setInterval`).
3. What is lazy initialization? Passing a function `useState(() => ...)` so heavy
   initial setup (like `JSON.parse(localStorage...)`) only runs once on mount.

K. QUICK REVISION
- `useState` triggers re-renders on state change (`Object.is` comparison).
- Use `prev => ...` when computing new state from old state.
- Always update objects/arrays immutably with spread, `.map()`, or `.filter()`.

L. PRACTICE QUESTIONS
1. What happens if you call `setCount(count + 1)` twice in one click when `count` is 0? (Result: `1`!)
2. Why does `useState(() => JSON.parse(localStorage.getItem("cart") || "[]"))` perform better?
*/
