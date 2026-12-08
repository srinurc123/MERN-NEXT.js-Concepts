"use client";

/*
===============================================================================
  FILE: 20-react-patterns.jsx
  TOPICS: Class Lifecycles vs Hooks, Higher-Order Components (HOC), Render Props, Custom Hooks
  QUESTIONS:
   39. Class lifecycle methods vs hooks equivalents
   40. Higher-Order Components vs Render Props vs Custom Hooks
===============================================================================
*/

import React, { Component, useEffect, useState } from "react";

// ============================================================================
// QUESTION 39: Class lifecycle methods vs hooks equivalents (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests mapping legacy class lifecycle concepts (`componentDidMount`, `componentDidUpdate`,
   `componentWillUnmount`, `shouldComponentUpdate`) accurately to Hooks (`useEffect`, `React.memo`).

3. What problem it solves:
   Helps migrate legacy React codebases to hooks cleanly and understand *when*
   setup, updates, and cleanups execute during a component's lifetime.

4. Explanation in simple English:
   - **`componentDidMount` (runs once after mount)** -> `useEffect(() => { ... }, [])`
   - **`componentDidUpdate` (runs on specific prop/state change)** -> `useEffect(() => { ... }, [dep])`
     (note: `useEffect` with `[dep]` also runs on mount, unless skipped with a `isMountedRef` flag).
   - **`componentWillUnmount` (cleanup before removal)** -> `return () => { ... }` returned from `useEffect`.
   - **`shouldComponentUpdate` / `PureComponent`** -> `React.memo(Comp, areEqual)`.
   - **No Hook equivalent yet**: `getDerivedStateFromError` / `componentDidCatch` (Error Boundaries still require classes!).
*/

// 5. Code: Side-by-side Class Lifecycle vs Hooks Equivalent

class LifecycleClassDemo extends Component {
  constructor(props) {
    super(props);
    this.state = { ticks: 0 };
  }

  componentDidMount() {
    // Runs ONCE after first mount
    this.timer = setInterval(() => {
      this.setState((prev) => ({ ticks: prev.ticks + 1 }));
    }, 1000);
  }

  componentDidUpdate(prevProps) {
    // Runs on updates; must manually compare prevProps vs this.props!
    if (prevProps.label !== this.props.label) {
      // Side effect triggered when `label` prop changed
    }
  }

  componentWillUnmount() {
    // Cleanup when removed from DOM
    clearInterval(this.timer);
  }

  render() {
    return (
      <p style={{ margin: "4px 0" }}>
        Class ({this.props.label}): <strong>{this.state.ticks}s</strong>
      </p>
    );
  }
}

function LifecycleHooksDemo({ label }) {
  const [ticks, setTicks] = useState(0);

  // Combines componentDidMount + componentWillUnmount in ONE cohesive place!
  useEffect(() => {
    const id = setInterval(() => {
      setTicks((t) => t + 1);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Equivalent of componentDidUpdate for `label` (plus initial mount)
  useEffect(() => {
    // Runs whenever `label` changes
    void label;
  }, [label]);

  return (
    <p style={{ margin: "4px 0" }}>
      Hooks ({label}): <strong>{ticks}s</strong>
    </p>
  );
}

function LifecycleComparisonDemo() {
  const [mounted, setMounted] = useState(true);
  const [label, setLabel] = useState("Timer A");

  return (
    <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 16 }}>
      <h3>Q39 Demo: Class Lifecycle vs Hooks Equivalents</h3>
      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
        <button type="button" onClick={() => setMounted((m) => !m)}>
          {mounted ? "Unmount Both (Triggers Cleanup)" : "Mount Both"}
        </button>
        <button type="button" onClick={() => setLabel((l) => (l === "Timer A" ? "Timer B" : "Timer A"))}>
          Change Label Prop
        </button>
      </div>
      {mounted ? (
        <>
          <LifecycleClassDemo label={label} />
          <LifecycleHooksDemo label={label} />
        </>
      ) : (
        <p style={{ color: "#64748b" }}>Both unmounted and intervals cleared.</p>
      )}
    </section>
  );
}

/*
6. How it works / flow:
   - Mount: both start a 1-second interval.
   - Unmount: `componentWillUnmount` (class) and `useEffect` return cleanup (hooks) both call `clearInterval`.

7. Edge cases and gotchas:
   - `componentDidUpdate` does NOT run on the very first mount, whereas `useEffect(..., [dep])` DOES run on mount too!
     If you strictly want update-only behavior, track `isFirstRender = useRef(true)`.
   - `componentWillMount`, `componentWillReceiveProps`, and `componentWillUpdate` were deprecated/unsafe due to Concurrent rendering!

8. Performance notes:
   - Grouping each independent concern into its own `useEffect` is cleaner than stuffing 5 unrelated timers/subscriptions into a single `componentDidMount` and `componentWillUnmount`.

9. Sample usage:
   - Render `<LifecycleComparisonDemo />` and toggle mount/unmount.

10. Common follow-up questions:
    - Q: Why did React drop `componentWillMount`?
      A: In Concurrent rendering, the render phase can be paused/restarted before commit, so side effects in pre-commit lifecycles could fire multiple times or leak!
    - Q: How do you mimic `componentDidUpdate` ONLY (skipping the initial mount)?
      A: Use `const isFirst = useRef(true); useEffect(() => { if (isFirst.current) { isFirst.current = false; return; } ... }, [dep]);`.
    - Q: What lifecycle methods have NO Hook equivalent?
      A: `getDerivedStateFromError`, `componentDidCatch`, and `getSnapshotBeforeUpdate`.

11. Mistakes to avoid:
    - Saying `useEffect(() => {}, [])` is *identical* to `componentDidMount` (`componentDidMount` runs synchronously before paint/layout in some cases like `useLayoutEffect`, whereas `useEffect` runs asynchronously after paint!).
    - Forgetting that `useEffect(..., [dep])` runs on initial mount as well as updates.

12. One-line answer:
    "`useEffect(..., [])` with a cleanup return replaces `componentDidMount` + `componentWillUnmount`, `useEffect(..., [dep])` covers `componentDidUpdate`, and `React.memo` replaces `PureComponent`/`shouldComponentUpdate`—except Error Boundaries, which still require classes."
*/


// ============================================================================
// QUESTION 40: Higher-Order Components vs Render Props vs Custom Hooks (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests architectural awareness of React's 3 logic-reuse patterns across eras,
   why Custom Hooks replaced HOCs and Render Props for most state reuse, and when
   Render Props are still useful (like headless UI libraries).

3. What problem it solves:
   Sharing cross-cutting behavior (mouse tracking, auth guards, window size, toggles)
   across multiple components without duplicating code.

4. Explanation in simple English:
   - **Higher-Order Component (HOC)**: A function `withMouse(Component)` that takes a component
     and returns an enhanced wrapper component injecting extra props.
     *Drawback*: prop-name collisions, extra wrapper nodes in DevTools ("Wrapper Hell"), ref forwarding boilerplate.
   - **Render Props**: A component `<MouseTracker render={(pos) => ...} />` (or `children` function)
     that passes internal state to a function prop you supply.
     *Drawback*: nested callback pyramids ("Callback Hell") when composing 3+ behaviors.
   - **Custom Hooks**: `const pos = useMousePosition()`—plain function returning values directly.
     *Advantage*: flat code, zero wrapper nodes, zero prop collisions, easy composition!
*/

// 5. Code: Implementing the EXACT SAME toggle/coordinates behavior in all 3 patterns!

// Pattern 1: Higher-Order Component (HOC)
function withCounter(WrappedComponent) {
  return function WithCounterWrapper(props) {
    const [count, setCount] = useState(0);
    return (
      <WrappedComponent
        {...props}
        count={count}
        increment={() => setCount((c) => c + 1)}
      />
    );
  };
}

function PlainBadge({ label, count, increment }) {
  return (
    <button type="button" onClick={increment}>
      HOC ({label}): {count}
    </button>
  );
}
const EnhancedBadge = withCounter(PlainBadge);

// Pattern 2: Render Props
function CounterProvider({ children }) {
  const [count, setCount] = useState(0);
  return children({ count, increment: () => setCount((c) => c + 1) });
}

// Pattern 3: Custom Hook (Modern Best Practice)
function useCounter(initial = 0) {
  const [count, setCount] = useState(initial);
  const increment = () => setCount((c) => c + 1);
  return { count, increment };
}

function PatternsComparisonDemo() {
  const hookCounter = useCounter(0);

  return (
    <section style={{ border: "1px solid #ddd", padding: 12 }}>
      <h3>Q40 Demo: HOC vs Render Props vs Custom Hook</h3>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {/* 1. HOC */}
        <EnhancedBadge label="withCounter" />

        {/* 2. Render Props */}
        <CounterProvider>
          {({ count, increment }) => (
            <button type="button" onClick={increment}>
              Render Prop: {count}
            </button>
          )}
        </CounterProvider>

        {/* 3. Custom Hook (cleanest!) */}
        <button type="button" onClick={hookCounter.increment}>
          Custom Hook: {hookCounter.count}
        </button>
      </div>
    </section>
  );
}

/*
6. How it works / flow:
   - HOC wraps `PlainBadge` inside `WithCounterWrapper`, injecting `count` and `increment` props.
   - Render Props invokes `children({ count, increment })` inside `CounterProvider` to let the caller control markup.
   - Custom Hook calls `useCounter(0)` directly inside `PatternsComparisonDemo` with zero wrapper components!

7. Edge cases and gotchas:
   - **HOC**: If `withA` and `withB` both inject a prop named `data`, one silently overwrites the other! Also static methods on `WrappedComponent` aren't copied automatically.
   - **Render Props**: Passing an inline `children={(...) => ...}` creates a new function every render, which can break `PureComponent`/`React.memo` on the provider unless memoized.
   - **Custom Hooks**: Must obey the Rules of Hooks (cannot be called conditionally or in class components).

8. Performance notes:
   - Custom Hooks create ZERO extra React tree nodes or Fibers compared to HOC/Render Prop wrappers.

9. Sample usage:
   - Render `<PatternsComparisonDemo />` and click all 3 buttons to see identical state behavior across the 3 patterns.

10. Common follow-up questions:
    - Q: When are **Render Props** STILL useful even with Hooks?
      A: When a component needs to render UI structure/virtualization and delegate row rendering to the caller (e.g., `<List renderItem={(item) => <Row item={item} />} />` or headless libraries!).
    - Q: Can class components consume Custom Hooks?
      A: Not directly—if a legacy class needs a custom hook, wrap it in a small function HOC or Render Prop component!
    - Q: When are HOCs still seen in modern codebases?
      A: Wrapping components with `React.memo(...)`, or legacy auth/error-boundary wrappers (`withErrorBoundary`).

11. Mistakes to avoid:
    - Calling an HOC `withSomething(Comp)` INSIDE another component's `render` body (recreates a brand-new component type on every render, wiping state!).
    - Reaching for HOCs or Render Props for simple stateful logic where a Custom Hook is cleaner.

12. One-line answer:
    "HOCs wrap components to inject props and Render Props pass state to a child function—both add tree nesting and composition friction—so Custom Hooks are the modern default for sharing stateful logic cleanly without wrapper components."
*/

export default function ReactPatternsApp() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto" }}>
      <h2>20 - React Patterns &amp; Lifecycles</h2>
      <LifecycleComparisonDemo />
      <PatternsComparisonDemo />
    </main>
  );
}
