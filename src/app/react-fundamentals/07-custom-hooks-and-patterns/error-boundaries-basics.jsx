"use client";

// ============================================================
// A. CONCEPT NAME: Error Boundaries Basics
// ============================================================

/*
B. WHAT IS IT?
In React, `try / catch` does NOT catch errors thrown while rendering child JSX!
An **Error Boundary** is a safety-net wrapper component that catches unexpected
render errors anywhere in its child tree and shows a friendly fallback UI
("Something went wrong") instead of crashing the whole app to a blank white screen.
(Note: Error Boundaries are one of the ONLY places in React that still use a small
class component or the popular `react-error-boundary` package.)

C. WHY DO WE NEED IT?
If one widget (e.g. a third-party chart) crashes on unexpected `null` data,
Error Boundaries isolate the crash to JUST that widget instead of breaking the
entire page!

D. REAL-LIFE EXAMPLE
Circuit breakers in a house: if the kitchen toaster shorts out, only the kitchen
breaker trips—the bedroom lights and fridge keep running!

E. SYNTAX
<ErrorBoundary fallback={<p>Widget failed to load.</p>}>
  <RiskyChart />
</ErrorBoundary>
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React from "react";

// Standard minimal ErrorBoundary class (still required in React 19 unless using Next.js `error.js` or `react-error-boundary`)
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  // Updates state so the next render shows the fallback UI
  static getDerivedStateFromError() {
    return { hasError: true };
  }

  // Optional: send error details to Sentry / logging service
  componentDidCatch(error, info) {
    console.error("Caught by ErrorBoundary:", error.message, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? <p>Something went wrong. Please refresh.</p>;
    }
    return this.props.children;
  }
}

function RiskyUserCard({ user }) {
  // If `user` is unexpectedly null, accessing `user.name` throws during render!
  return <div>{user.name.toUpperCase()}</div>;
}

export function SafeDashboardSection() {
  const [simulateCrash, setSimulateCrash] = React.useState(false);
  return (
    <div>
      <button onClick={() => setSimulateCrash((c) => !c)}>
        {simulateCrash ? "Reset User" : "Simulate Render Crash"}
      </button>
      <ErrorBoundary key={String(simulateCrash)} fallback={<p>Could not display user card.</p>}>
        <RiskyUserCard user={simulateCrash ? null : { name: "Asha" }} />
      </ErrorBoundary>
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. If `RiskyUserCard` throws during render, React catches it at the nearest
   `<ErrorBoundary>` above it.
2. `getDerivedStateFromError` sets `hasError: true` -> fallback UI renders.
3. Sibling sections outside `<ErrorBoundary>` continue working normally!

H. COMMON MISTAKES
- Mistake: Expecting Error Boundaries to catch EVERYTHING!
  Error Boundaries do NOT catch:
  1. Event handler errors (`onClick={() => { throw ... }}` -> use `try/catch` there!).
  2. Async errors (`setTimeout`, `fetch` -> use `try/catch` inside `async` functions!).
  3. Errors thrown inside the Error Boundary itself.

I. WHEN SHOULD I USE IT?
Wrap independent page sections (widgets, charts, modals) and the root app shell.
(In Next.js App Router, adding an `error.tsx` / `error.js` file in a route folder
automatically creates an Error Boundary for that route!)

J. IMPORTANT INTERVIEW POINTS
1. Why can't `try/catch` around `<RiskyChild />` catch render errors? Because JSX
   `<RiskyChild />` only creates an element descriptor object; React calls the
   function later during reconciliation!
2. Name 2 things Error Boundaries do NOT catch: Event handlers (`onClick`) and
   async code (`setTimeout` / Promises)—handle those with standard `try/catch`.

K. QUICK REVISION
- Error Boundaries catch render/lifecycle errors in child components and show a fallback UI.
- They do NOT catch errors in `onClick` handlers or async `fetch`/`setTimeout` calls.
- In production, either use `react-error-boundary`, Next.js `error.js`, or this tiny class wrapper.

L. PRACTICE QUESTIONS
1. Add a "Try Again" button to `ErrorBoundary` that resets `{ hasError: false }`.
2. If an error happens inside `onClick`, does `<ErrorBoundary>` catch it? (No—use `try/catch`!)
*/
