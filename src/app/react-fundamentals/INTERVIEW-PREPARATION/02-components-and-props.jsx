"use client";

/*
===============================================================================
  FILE: 02-components-and-props.jsx
  TOPICS: Functional vs Class Components, Props vs State, Props Drilling, Composition
  QUESTIONS:
    3. Functional vs class components
    4. Props vs state, and what is props drilling
===============================================================================
*/

import React, { Component, useState } from "react";

// ============================================================================
// QUESTION 3: Functional vs class components (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests understanding of React's evolution, how hooks replaced class boilerplate,
   closure vs `this` behavior, and the one remaining case where classes are still used (Error Boundaries).

3. What problem it solves:
   Explains why modern React standardizes on function components + hooks for cleaner
   logic reuse, while still being able to read or maintain legacy class codebases.

4. Explanation in simple English:
   - **Class Components** extend `React.Component`, store state in `this.state`, update with
     `this.setState(...)`, use lifecycle methods (`componentDidMount`, `componentDidUpdate`,
     `componentWillUnmount`), and require binding `this` on event handlers.
   - **Functional Components** are plain JavaScript functions that receive `props`,
     use Hooks (`useState`, `useEffect`) for state and side effects, have no `this` binding bugs,
     and easily share stateful logic via Custom Hooks.
   - Today, function components are the standard for everything except **Error Boundaries**
     (`getDerivedStateFromError` / `componentDidCatch` still require a class).
*/

// 5. Code: Side-by-side Class Component vs Functional Component implementing the same greeting/counter

// Class Component (legacy pattern, still needed to understand older codebases)
class ClassGreetingCounter extends Component {
  constructor(props) {
    super(props);
    // State is always a single object on `this.state`
    this.state = { count: 0 };
    // Must bind `this` (or use arrow class fields) so `this.setState` works in onClick
    this.handleIncrement = this.handleIncrement.bind(this);
  }

  handleIncrement() {
    // Functional `setState` uses previous state safely
    this.setState((prevState) => ({ count: prevState.count + 1 }));
  }

  render() {
    return (
      <div style={{ padding: 8, border: "1px solid #cbd5e1", marginBottom: 8 }}>
        <strong>Class Component ({this.props.title}):</strong> {this.state.count}{" "}
        <button type="button" onClick={this.handleIncrement}>
          +1
        </button>
      </div>
    );
  }
}

// Functional Component (modern standard: concise, no `this`, hooks-based)
function FunctionalGreetingCounter({ title }) {
  // Independent state slice via useState hook
  const [count, setCount] = useState(0);

  return (
    <div style={{ padding: 8, border: "1px solid #cbd5e1" }}>
      <strong>Functional Component ({title}):</strong> {count}{" "}
      <button type="button" onClick={() => setCount((c) => c + 1)}>
        +1
      </button>
    </div>
  );
}

/*
6. How it works / flow:
   - Class: React instantiates the class ONCE (`new ClassGreetingCounter(props)`), mutates `this.props` on re-renders,
     and calls `.render()`. Note: reading `this.props` inside an async timeout reads the LATEST props!
   - Functional: React calls the function fresh on EVERY render; each render has its own closure over `props` and `count`.

7. Edge cases and gotchas:
   - `this.setState({ a: 1 })` in classes **shallow-merges** into `this.state`, whereas `useState`
     setter **replaces** the state value (`setUser({ ...user, name: "A" })` is required for objects).
   - Unbound class methods (`onClick={this.handleClick}`) crash with `Cannot read properties of undefined (reading 'setState')`.

8. Performance notes:
   - Functional components are slightly lighter (no class instance creation) and work with React 19 Compiler
     auto-memoization and modern Concurrent features.

9. Sample usage:
   - Render both `<ClassGreetingCounter title="Legacy" />` and `<FunctionalGreetingCounter title="Modern" />`.
   - Both increment independently on click.

10. Common follow-up questions:
    - Q: Is there ANYTHING a class component can do that a function component still cannot?
      A: Yes—Error Boundaries (`static getDerivedStateFromError` and `componentDidCatch`) and `getSnapshotBeforeUpdate` still require a class component in React 19.
    - Q: Why did React introduce Hooks instead of sticking with classes?
      A: Classes made reusing stateful logic awkward (HOC/Render Props wrapper hell), split related logic across lifecycle methods, and confused developers with `this`.
    - Q: How do functional components capture values differently from classes during async callbacks?
      A: Functional components capture props/state of that specific render via closures; class components read mutable `this.props` / `this.state`.

11. Mistakes to avoid:
    - Saying "functional components are stateless" (that hasn't been true since Hooks arrived in React 16.8!).
    - Forgetting that `useState` replaces objects rather than shallow-merging like `this.setState`.

12. One-line answer:
    "Functional components are modern plain functions using Hooks with no `this` binding issues and easy logic reuse via custom hooks, while class components use `this.state` and lifecycle methods and are now mainly kept for legacy code and Error Boundaries."
*/


// ============================================================================
// QUESTION 4: Props vs state, and what is props drilling (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests core React data-flow rules (unidirectional data flow, read-only props vs
   mutable owned state) and how to solve props drilling cleanly.

3. What problem it solves:
   Helps decide where state should live, prevents accidental prop mutation bugs,
   and keeps deeply nested component trees clean via composition or Context.

4. Explanation in simple English:
   - **Props** (short for properties): inputs passed from a parent component into a child.
     They are **read-only** (immutable) inside the child—just like function arguments.
   - **State**: private data owned and managed INSIDE a component (`useState`). Changing state
     triggers a re-render of that component and its children.
   - **Props Drilling**: passing a prop down through multiple intermediate components (`App -> Layout -> Sidebar -> UserMenu`)
     that don't even use that prop themselves, just to deliver it to a deeply nested child.
   - **Fixes for Props Drilling**:
     1) **Component Composition (`children`)** — often simpler than Context!
     2) **Context API (`useContext`)** or a state store (Redux/Zustand) for truly global data.
*/

// 5. Code: Props vs State + Wrong Way (Props Drilling) vs Right Way (Composition)

// WRONG WAY: Layout and Sidebar don't need `userName`, yet must forward it manually
function DrillingLayout({ userName }) {
  return <DrillingSidebar userName={userName} />;
}
function DrillingSidebar({ userName }) {
  return <UserBadge userName={userName} />;
}

// RIGHT WAY (Composition): Parent builds `<UserBadge />` directly and passes it as `children`!
function CleanLayout({ children }) {
  return <div style={{ border: "1px dashed #94a3b8", padding: 8 }}>{children}</div>;
}
function CleanSidebar({ children }) {
  return <div>{children}</div>;
}

function UserBadge({ userName }) {
  // Props (`userName`) are read-only; attempting `userName = "X"` won't update parent
  return <span>Signed in as: <strong>{userName}</strong></span>;
}

function PropsVsStateDemo() {
  // State: owned by PropsVsStateDemo and can change over time
  const [userName, setUserName] = useState("Aarav");

  return (
    <section style={{ border: "1px solid #ddd", padding: 12, marginTop: 16 }}>
      <h3>Q4 Demo: Props vs State &amp; Fixing Props Drilling</h3>
      <div style={{ marginBottom: 8 }}>
        <label>
          Edit State (`userName`):{" "}
          <input
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="Enter name"
          />
        </label>
      </div>

      {/* Props Drilling: intermediate components carry `userName` */}
      <div style={{ marginBottom: 8 }}>
        <small>Props Drilling: </small>
        <DrillingLayout userName={userName} />
      </div>

      {/* Composition fix: intermediate components never touch `userName` */}
      <div>
        <small>Composition Fix (`children`): </small>
        <CleanLayout>
          <CleanSidebar>
            <UserBadge userName={userName} />
          </CleanSidebar>
        </CleanLayout>
      </div>
    </section>
  );
}

/*
6. How it works / flow:
   - First render: `PropsVsStateDemo` initializes `userName = "Aarav"` (state) and passes it as a prop to `<UserBadge />`.
   - On typing: `setUserName` updates state -> `PropsVsStateDemo` re-renders -> updated `userName` prop flows downward.
   - With composition, `CleanLayout` and `CleanSidebar` stay decoupled from `userName`.

7. Edge cases and gotchas:
   - Passing a prop into `useState(props.initialName)` only reads it on the FIRST mount; later parent prop updates won't sync automatically!
   - Reaching for Context/Redux immediately when simple `children` composition solves 90% of drilling cleanly.

8. Performance notes:
   - State updates trigger re-renders from the owning component downward, so keep state as close as possible to where it is used (colocation).
   - Passing `<UserBadge />` via `children` from a memoized or non-re-rendering parent can even avoid unnecessary intermediate re-renders.

9. Sample usage:
   - Render `<PropsVsStateDemo />`. Type in the input box and see both `<UserBadge />` instances update live from parent state.

10. Common follow-up questions:
    - Q: Can a child modify a parent's props directly?
      A: No, props are strictly read-only. To notify a parent, the parent passes a callback prop (e.g. `onChange`) that updates the parent's state.
    - Q: When is Props Drilling actually okay?
      A: Passing 1–2 levels deep is completely normal and explicit—don't over-engineer Context for shallow trees!
    - Q: What is "derived state" vs storing props in state?
      A: If a value can be computed from props or existing state during render, compute it directly instead of duplicating it in `useState`.

11. Mistakes to avoid:
    - Mutating a prop object directly (`props.user.name = "Bob"`), breaking React's unidirectional data flow.
    - Duplicating props into `useState(props.value)` when you really just want to read `props.value` directly.

12. One-line answer:
    "Props are read-only inputs passed from parent to child, state is mutable data owned inside a component, and props drilling is forwarding props through intermediate components—best solved with composition (`children`) or Context."
*/

export default function ComponentsAndPropsApp() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto" }}>
      <h2>02 - Components &amp; Props</h2>
      <section style={{ border: "1px solid #ddd", padding: 12 }}>
        <h3>Q3 Demo: Class vs Functional Component</h3>
        <ClassGreetingCounter title="Legacy" />
        <FunctionalGreetingCounter title="Modern" />
      </section>
      <PropsVsStateDemo />
    </main>
  );
}
