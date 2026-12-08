"use client";

/*
===============================================================================
  FILE: 08-events-and-conditional-rendering.jsx
  TOPICS: Conditional Rendering (`&&` Gotcha, Ternary, Early Return), Synthetic Events, Lifting State Up
  QUESTIONS:
   15. Conditional rendering techniques (&&, ternary, early return)
   16. Event handling, synthetic events, and lifting state up
===============================================================================
*/

import React, { useState } from "react";

// ============================================================================
// QUESTION 15: Conditional rendering techniques (&&, ternary, early return) (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests clean JSX readability AND catches the classic `count && <Comp />` bug
   where React renders `"0"` on screen instead of nothing!

3. What problem it solves:
   Showing loading spinners, empty states, admin-only controls, or error banners
   cleanly without messy deeply nested JSX.

4. Explanation in simple English:
   - **Early Return**: Check error/loading/empty states at the TOP of the component and `return` early—keeps the happy-path JSX flat and clean!
   - **Ternary (`condition ? <A /> : <B />`)**: Best for choosing between TWO branches (either A or B).
   - **Logical AND (`condition && <A />`)**: Best for "show A or show nothing".
     **CRITICAL GOTCHA**: If the left side is the number `0` (e.g., `items.length && <List />`),
     JSX renders `0` on screen! Always coerce to a boolean: `items.length > 0 && <List />` or `Boolean(count) && ...`.
   - **Object / Map lookup**: Cleanest way to switch between 3+ statuses (`loading`, `error`, `ready`) instead of chained ternaries.
*/

// 5. Code: Early Return + Object Lookup + Wrong (`0 &&`) vs Right (`> 0 &&`)

function StatusPanel({ status, unreadCount }) {
  // Early return keeps main render clean when unauthorized or loading
  if (status === "loading") {
    return <p>Loading status...</p>;
  }

  // Object lookup avoids unreadable nested ternaries for multiple states
  const statusBadges = {
    online: "🟢 Online",
    away: "🟡 Away",
    offline: "⚫ Offline",
  };

  return (
    <div style={{ padding: 8, background: "#f8fafc", marginTop: 8 }}>
      <p>Connection: {statusBadges[status] || "Unknown"}</p>

      {/* WRONG WAY: When unreadCount is 0, `0 && <span>...</span>` evaluates to `0` and prints "0"! */}
      <p style={{ color: "#b91c1c" }}>
        Wrong (`unreadCount && ...`): {unreadCount && <span>({unreadCount} unread)</span>}
      </p>

      {/* RIGHT WAY: Explicitly convert to boolean with `> 0` */}
      <p style={{ color: "#15803d" }}>
        Right (`unreadCount &gt; 0 &amp;&amp; ...`):{" "}
        {unreadCount > 0 ? <span>({unreadCount} unread)</span> : <span>All caught up!</span>}
      </p>
    </div>
  );
}

function ConditionalRenderingDemo() {
  const [status, setStatus] = useState("online");
  const [unreadCount, setUnreadCount] = useState(0);

  return (
    <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 16 }}>
      <h3>Q15 Demo: Conditional Rendering &amp; the `0 &&` Trap</h3>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {["loading", "online", "away", "offline"].map((s) => (
          <button key={s} type="button" onClick={() => setStatus(s)}>
            {s}
          </button>
        ))}
        <button type="button" onClick={() => setUnreadCount((c) => (c === 0 ? 3 : 0))}>
          Toggle Unread ({unreadCount})
        </button>
      </div>
      <StatusPanel status={status} unreadCount={unreadCount} />
    </section>
  );
}

/*
6. How it works / flow:
   - `unreadCount = 0`: `0 && <span/>` short-circuits to `0`, which React renders as text `"0"`.
   - `status = "loading"`: Early return exits immediately before rendering `statusBadges` or unread UI.

7. Edge cases and gotchas:
   - `"" && <Banner />` renders empty string (invisible), `false/null/undefined` render nothing, ONLY `0` and `NaN` render visible text!
   - Beware of chaining ternaries 3+ levels deep (`a ? x : b ? y : c ? z : w`)—extract a helper function or lookup object.

8. Performance notes:
   - Unrendered branches (`false && <HeavyChild />`) are NOT mounted at all, saving both render and effect cost—though unmounting destroys local child state (use CSS `hidden` if you need to preserve state).

9. Sample usage:
   - Render `<ConditionalRenderingDemo />`. Notice `"0"` appears on the Wrong line when `unreadCount` is `0`!

10. Common follow-up questions:
    - Q: What values does React ignore vs render in JSX?
      A: React ignores `false`, `true`, `null`, and `undefined`. It RENDERS strings, numbers (including `0` and `NaN`), and arrays.
    - Q: Should you hide a modal/tab with conditional rendering (`isOpen && <Modal />`) or CSS (`display: none`)?
      A: Conditional rendering unmounts cleanly (resets state, stops effects); CSS `display: none` keeps DOM and child state alive across toggles.
    - Q: Why must Hooks still be called BEFORE any early `return`?
      A: Calling `useState`/`useEffect` after an early `return` breaks the Rules of Hooks because hook count would differ across renders!

11. Mistakes to avoid:
    - Writing `items.length && <ItemList />` (prints `0` when list is empty).
    - Putting an early `return` ABOVE a `useState` or `useEffect` call.

12. One-line answer:
    "Use early returns for guard states, ternaries for if/else UI, object maps for multi-state views, and always coerce numbers with `count > 0 && ...` so `0` isn't printed on screen."
*/


// ============================================================================
// QUESTION 16: Event handling, synthetic events, and lifting state up (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests how React wraps native browser events (`SyntheticEvent`), event delegation,
   stopping propagation (`e.stopPropagation()`), and sharing state between siblings by lifting it up.

3. What problem it solves:
   Consistent cross-browser event behavior with low memory overhead (single root delegation),
   and keeping two sibling components (like a Celsius & Fahrenheit input, or SearchBar & ResultsList)
   synchronized through one single source of truth.

4. Explanation in simple English:
   - **SyntheticEvent**: React wraps the native DOM event in a cross-browser `SyntheticEvent` object
     (with `.target`, `.currentTarget`, `.preventDefault()`, `.stopPropagation()`).
   - **Event Delegation**: React attaches ONE listener at the root container (`createRoot`), NOT
     on every individual `<button>`, saving memory on large lists.
   - **Lifting State Up**: When two sibling components need to stay in sync, remove state from
     both children, place it in their closest common parent, and pass `value` + `onChange` props down.
*/

// 5. Code: Lifting State Up (Synced Temperature Inputs) + Synthetic Event Bubbling Demo

function TemperatureInput({ scaleLabel, value, onValueChange }) {
  return (
    <label style={{ display: "block", marginBottom: 6 }}>
      {scaleLabel}:{" "}
      <input
        type="number"
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
      />
    </label>
  );
}

function LiftingAndEventsDemo() {
  // Lifted state: single source of truth stored in Celsius
  const [celsius, setCelsius] = useState("25");
  const [lastClickLog, setLastClickLog] = useState("Click card or inner button");

  const parsedC = parseFloat(celsius);
  const fahrenheit = Number.isNaN(parsedC)
    ? ""
    : String(Math.round(((parsedC * 9) / 5 + 32) * 10) / 10);

  function handleFahrenheitChange(nextF) {
    const numF = parseFloat(nextF);
    if (nextF === "") {
      setCelsius("");
    } else if (!Number.isNaN(numF)) {
      setCelsius(String(Math.round((((numF - 32) * 5) / 9) * 10) / 10));
    }
  }

  return (
    <section style={{ border: "1px solid #ddd", padding: 12 }}>
      <h3>Q16 Demo: Lifting State Up &amp; Synthetic Events</h3>

      {/* Two sibling inputs stay synchronized via parent state */}
      <TemperatureInput
        scaleLabel="Celsius (°C)"
        value={celsius}
        onValueChange={setCelsius}
      />
      <TemperatureInput
        scaleLabel="Fahrenheit (°F)"
        value={fahrenheit}
        onValueChange={handleFahrenheitChange}
      />

      {/* SyntheticEvent propagation & stopPropagation demo */}
      <div
        onClick={() => setLastClickLog("Parent card clicked (bubbled!)")}
        style={{ marginTop: 10, padding: 10, background: "#f1f5f9", cursor: "pointer" }}
      >
        <span>Card Container (has onClick) — </span>
        <button
          type="button"
          onClick={(e) => {
            // Prevents parent card's onClick from also firing
            e.stopPropagation();
            setLastClickLog(`Inner button clicked (stopPropagation prevented bubble! native type: ${e.nativeEvent.type})`);
          }}
        >
          Inner Button
        </button>
        <p style={{ margin: "6px 0 0", fontSize: 13 }}>{lastClickLog}</p>
      </div>
    </section>
  );
}

/*
6. How it works / flow:
   - Typing in Celsius calls `setCelsius` -> parent re-renders -> derives `fahrenheit` and updates Fahrenheit sibling.
   - Clicking "Inner Button": root event listener dispatches React `SyntheticEvent` down/up React's tree;
     `e.stopPropagation()` halts bubbling before reaching the Card Container's `onClick`.

7. Edge cases and gotchas:
   - Event Pooling (`e.persist()`) was REMOVED in React 17+—reading `e.target.value` inside an async callback works fine now, though capturing `const val = e.target.value` upfront is still clean practice.
   - `e.target` is the element that WAS clicked (could be a child `<span>` inside `<button>`); `e.currentTarget` is the element the `onClick` handler is attached to!

8. Performance notes:
   - Single-root delegation means 10,000 list buttons don't attach 10,000 native DOM event listeners.

9. Sample usage:
   - Render `<LiftingAndEventsDemo />`. Edit Celsius/Fahrenheit to see them sync; click the Card vs Inner Button to see bubbling vs `stopPropagation`.

10. Common follow-up questions:
    - Q: What is the difference between `e.target` and `e.currentTarget`?
      A: `e.target` is the deepest DOM element that originated the event; `e.currentTarget` is the element whose React handler is currently executing.
    - Q: How do you attach a capture-phase event handler in React?
      A: Append `Capture` to the prop name, e.g., `onClickCapture={...}`.
    - Q: When does lifting state up become painful, and what replaces it?
      A: Lifting to a distant ancestor causes props drilling and broad re-renders—solve with Composition (`children`), Context API, or Zustand/Redux.

11. Mistakes to avoid:
    - Calling `return false` inside a React event handler expecting it to prevent default (unlike legacy HTML/jQuery, you MUST call `e.preventDefault()`!).
    - Duplicating both `celsius` and `fahrenheit` in two separate `useState` hooks instead of deriving one from the other.

12. One-line answer:
    "React wraps browser events into cross-browser `SyntheticEvent`s delegated at the root container, and lifting state up moves shared state to the closest common parent so sibling components stay synchronized from a single source of truth."
*/

export default function EventsAndConditionalApp() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto" }}>
      <h2>08 - Events &amp; Conditional Rendering</h2>
      <ConditionalRenderingDemo />
      <LiftingAndEventsDemo />
    </main>
  );
}
