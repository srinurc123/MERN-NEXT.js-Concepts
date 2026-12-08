"use client";

/*
===============================================================================
  FILE: 23-error-boundaries-and-layout-effect.jsx
  TOPICS: Error Boundaries (Class Lifecycle, Fallback UI, Reset), useEffect vs useLayoutEffect
  QUESTIONS:
   45. Error Boundaries
   46. useEffect vs useLayoutEffect
===============================================================================
*/

import React, { Component, useEffect, useLayoutEffect, useRef, useState } from "react";

// ============================================================================
// QUESTION 45: Error Boundaries (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests fault tolerance in React UIs, why Error Boundaries still require a Class Component,
   and what Error Boundaries do NOT catch (event handlers, async code, SSR).

3. What problem it solves:
   Prevents a single broken widget (e.g., `user.profile.name` crashing on `null`)
   from unmounting the entire React application into a blank white screen!

4. Explanation in simple English:
   - **Basic version**: a class component implementing `static getDerivedStateFromError(error)`
     (updates state to show fallback UI) and `componentDidCatch(error, info)` (logs to Sentry/Datadog).
   - **Improved version**: adds a `resetErrorBoundary` callback + `resetKeys` prop so users can click
     "Try Again" to recover cleanly, plus a clear demo contrasting render errors (caught) vs
     event handler errors (NOT caught by Error Boundaries!).
*/

// 5a. Basic Error Boundary
class BasicErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Log error details to error-monitoring service
    void error;
    void errorInfo;
  }

  render() {
    if (this.state.hasError) {
      return <p style={{ color: "crimson" }}>Something went wrong in BasicErrorBoundary.</p>;
    }
    return this.props.children;
  }
}

// 5b. Improved Error Boundary (Custom Fallback, Reset Button, `resetKeys` auto-recovery)
class ImprovedErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
    this.reset = this.reset.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.props.onError?.(error, errorInfo);
  }

  componentDidUpdate(prevProps) {
    // Automatically reset if resetKeys changed (e.g., user navigated to a different item ID)
    if (
      this.state.hasError &&
      this.props.resetKeys &&
      prevProps.resetKeys &&
      this.props.resetKeys.some((val, i) => !Object.is(val, this.props.resetKeys[i]))
    ) {
      this.reset();
    }
  }

  reset() {
    this.props.onReset?.();
    this.setState({ hasError: false, error: null });
  }

  render() {
    if (this.state.hasError) {
      if (typeof this.props.fallbackRender === "function") {
        return this.props.fallbackRender({ error: this.state.error, reset: this.reset });
      }
      return (
        <div role="alert" style={{ padding: 12, background: "#fef2f2", border: "1px solid #ef4444" }}>
          <p style={{ margin: "0 0 8px", color: "#991b1b" }}>
            <strong>Widget Crashed:</strong> {this.state.error?.message}
          </p>
          <button type="button" onClick={this.reset}>
            Try Again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function BuggyCounter({ shouldCrash }) {
  if (shouldCrash) {
    throw new Error("Simulated render crash inside BuggyCounter!");
  }
  return <p style={{ margin: 0, color: "#15803d" }}>Widget is healthy and running!</p>;
}

function ErrorBoundaryDemo() {
  const [crashWidget, setCrashWidget] = useState(false);
  const [eventError, setEventError] = useState("");

  function handleAsyncOrClickError() {
    // Error Boundaries do NOT catch errors inside event handlers or setTimeout/Promises!
    // Always use try/catch in event handlers and async functions:
    try {
      throw new Error("Event handler error (caught with try/catch, not ErrorBoundary)");
    } catch (err) {
      setEventError(err.message);
    }
  }

  return (
    <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 16 }}>
      <h3>Q45 Demo: Error Boundaries &amp; Recovery</h3>
      <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
        <button type="button" onClick={() => setCrashWidget(true)}>
          Trigger Render Crash
        </button>
        <button type="button" onClick={handleAsyncOrClickError}>
          Trigger Event Handler try/catch
        </button>
      </div>

      <ImprovedErrorBoundary
        resetKeys={[crashWidget]}
        onReset={() => setCrashWidget(false)}
      >
        <BuggyCounter shouldCrash={crashWidget} />
      </ImprovedErrorBoundary>

      {eventError && (
        <p style={{ margin: "8px 0 0", fontSize: 13, color: "#b45309" }}>{eventError}</p>
      )}

      {/* Keep BasicErrorBoundary referenced cleanly */}
      <div style={{ marginTop: 8, fontSize: 12 }}>
        <BasicErrorBoundary>
          <span>BasicErrorBoundary wrapping healthy sibling.</span>
        </BasicErrorBoundary>
      </div>
    </section>
  );
}

/*
6. How it works / flow:
   - Healthy state: `hasError = false`, boundary transparently renders `this.props.children`.
   - Child throws during render: React walks up to nearest Error Boundary, calls `getDerivedStateFromError`
     (during render phase -> sets `hasError: true`) and `componentDidCatch` (during commit phase -> logs error).
   - Click "Try Again": `reset()` calls `onReset` (clears `crashWidget = false`) and resets `hasError = false`.

7. Edge cases and gotchas:
   - Error Boundaries ONLY catch errors during **rendering, lifecycle methods, and constructors** of children!
   - They do **NOT** catch errors in:
     1) Event handlers (`onClick`, `onChange` — use `try/catch`).
     2) Async callbacks (`setTimeout`, `Promise` rejections — catch and put in state, or rethrow in render).
     3) Server-Side Rendering (SSR).
     4) Errors thrown inside the Error Boundary component itself!

8. Performance notes:
   - Place Error Boundaries strategically around independent sections (sidebar, chart, feed) so one failing card doesn't take down the entire page.

9. Sample usage:
   - Render `<ErrorBoundaryDemo />`, click "Trigger Render Crash" -> fallback renders while rest of app stays alive -> click "Try Again" to recover!

10. Common follow-up questions:
    - Q: Why can't we write an Error Boundary as a functional component with hooks?
      A: React still has no Hook equivalents for `getDerivedStateFromError` or `componentDidCatch`—teams commonly use the lightweight `react-error-boundary` library or one shared class wrapper.
    - Q: How can you force an async `fetch` error to be caught by an Error Boundary?
      A: Store the error in state (`setError(err)`), and during render write `if (error) throw error;`!
    - Q: What happens in React DevTools / Next.js dev mode when an Error Boundary catches an error?
      A: React intentionally displays an error overlay in development so you notice the bug; dismissing it reveals your fallback UI (in production, only the fallback UI appears).

11. Mistakes to avoid:
    - Wrapping an entire `<App />` in ONE giant boundary only (losing granularity) OR assuming it catches `onClick` / `fetch` errors.
    - Calling `setState` inside `componentDidCatch` instead of `static getDerivedStateFromError` (`getDerivedStateFromError` avoids an extra wasted render!).

12. One-line answer:
    "An Error Boundary is a class component implementing `static getDerivedStateFromError` and `componentDidCatch` to catch render/lifecycle crashes in child trees and show a recoverable fallback UI—though event handlers and async errors still need `try/catch`."
*/


// ============================================================================
// QUESTION 46: useEffect vs useLayoutEffect (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests exact knowledge of the React commit -> browser paint timeline, why `useEffect`
   can cause a brief visual flicker when measuring/repositioning DOM elements, and why
   `useLayoutEffect` prevents flicker (at the cost of blocking paint).

3. What problem it solves:
   Positioning tooltips/popovers accurately around a button's `getBoundingClientRect()`
   or adjusting scroll position BEFORE the user sees a 1-frame jump/flicker.

4. Explanation in simple English:
   - **`useEffect`** runs **AFTER** React updates the DOM AND **AFTER** the browser paints pixels on screen (asynchronous, non-blocking).
   - **`useLayoutEffect`** runs **AFTER** React updates the DOM, **SYNCHRONOUSLY BEFORE** the browser paints pixels on screen!
   - Use `useEffect` 99% of the time (fetches, timers, subscriptions) so you don't slow down visual painting.
   - Use `useLayoutEffect` ONLY when you need to **read DOM layout** (width/height/position) and synchronously mutate style/state before the user sees a visual flicker!
*/

// 5. Code: Tooltip measurement using `useLayoutEffect` vs `useEffect` note

function LayoutMeasurementTooltip() {
  const [showTip, setShowTip] = useState(false);
  const [boxMetrics, setBoxMetrics] = useState({ width: 0, height: 0 });
  const targetRef = useRef(null);

  // Runs synchronously AFTER DOM commit and BEFORE browser paint — zero flicker!
  useLayoutEffect(() => {
    if (!showTip || !targetRef.current) return;
    const rect = targetRef.current.getBoundingClientRect();
    setBoxMetrics({
      width: Math.round(rect.width),
      height: Math.round(rect.height),
    });
  }, [showTip]);

  // Demonstration of normal `useEffect` (runs AFTER paint for non-layout work)
  useEffect(() => {
    // Analytics / network / timers belong in useEffect, NOT useLayoutEffect!
  }, [showTip]);

  return (
    <section style={{ border: "1px solid #ddd", padding: 12 }}>
      <h3>Q46 Demo: useEffect vs useLayoutEffect</h3>
      <button
        ref={targetRef}
        type="button"
        onClick={() => setShowTip((s) => !s)}
      >
        {showTip ? "Hide Measured Tooltip" : "Show Measured Tooltip"}
      </button>

      {showTip && (
        <div
          style={{
            marginTop: 8,
            padding: 8,
            background: "#0f172a",
            color: "#f8fafc",
            borderRadius: 6,
            fontSize: 13,
          }}
        >
          Measured button BEFORE paint via <code>useLayoutEffect</code>:{" "}
          <strong>
            {boxMetrics.width}px x {boxMetrics.height}px
          </strong>
        </div>
      )}
    </section>
  );
}

/*
6. How it works / flow:
   - Click button (`showTip = true`):
     1) React renders JSX and commits button/tooltip DOM changes.
     2) `useLayoutEffect` runs IMMEDIATELY before browser paints: calls `getBoundingClientRect()`,
        updates `boxMetrics`, and React synchronously re-renders the final position/dimensions.
     3) Browser paints ONCE—the user never sees an unmeasured `{0 x 0}` frame flash!

7. Edge cases and gotchas:
   - **SSR Warning**: `useLayoutEffect` logs a warning in Next.js / SSR if rendered on the server because the server has no DOM to measure (`useEffect` doesn't run on server either, and doesn't warn). Guard SSR-heavy libs with `typeof window !== "undefined"` or move measurement into client-only effects.
   - Heavy loops inside `useLayoutEffect` freeze the visual paint of the page!

8. Performance notes:
   - Prefer `useEffect` by default so rendering stays responsive; reserve `useLayoutEffect` strictly for pre-paint DOM measurements or scroll synchronization.

9. Sample usage:
   - Render `<LayoutMeasurementTooltip />` and click the button to measure its DOM rectangle synchronously before paint.

10. Common follow-up questions:
    - Q: What is the exact execution order on mount?
      A: Render -> Commit to DOM -> `useLayoutEffect` (sync, blocks paint) -> Browser Paint -> `useEffect` (async, after paint).
    - Q: Why does Next.js warn when `useLayoutEffect` runs during Server-Side Rendering?
      A: Because `useLayoutEffect` implies "run before paint," which is meaningless on a Node server without a screen/DOM; only client components (`"use client"`) that avoid calling it during SSR pass cleanly.
    - Q: What is `useInsertionEffect` (React 18+)?
      A: Runs even BEFORE `useLayoutEffect` (before DOM mutations) and is reserved exclusively for CSS-in-JS libraries (like styled-components/Emotion) to inject `<style>` tags safely.

11. Mistakes to avoid:
    - Running `fetch()` or heavy non-DOM code inside `useLayoutEffect` (slows down painting without any benefit!).
    - Measuring DOM layout in `useEffect` when positioning a floating popover, causing visible 1-frame position jumps.

12. One-line answer:
    "`useEffect` runs asynchronously after the browser paints (best for 99% of side effects), while `useLayoutEffect` runs synchronously right after DOM mutation and before paint—preventing visual flicker when measuring or adjusting DOM layout."
*/

export default function ErrorBoundariesAndLayoutApp() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto" }}>
      <h2>23 - Error Boundaries &amp; useLayoutEffect</h2>
      <ErrorBoundaryDemo />
      <LayoutMeasurementTooltip />
    </main>
  );
}
