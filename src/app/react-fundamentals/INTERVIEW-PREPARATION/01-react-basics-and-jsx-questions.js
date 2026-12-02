// ============================================================
// REACT INTERVIEW PREPARATION: 01 - React Basics & JSX
// ============================================================

/*
Q1. What is React and how does the Virtual DOM work?
- Difficulty: Easy
- What interviewer expects: Declarative UI, Virtual DOM diffing (reconciliation), minimal real DOM updates.
- Approach: Define React -> explain Virtual DOM as JS object tree -> explain diffing + targeted real DOM patch.
- Common Mistake: Claiming "Virtual DOM is always faster than vanilla JS" (it trades micro-overhead for maintainable declarative updates).
- Speakable Answer: "React is a declarative UI library built around reusable components. When state changes, React creates a new lightweight Virtual DOM tree, compares it with the previous one in a process called reconciliation, and updates only the exact real DOM nodes that changed."
*/

/*
Q2. What is JSX and why can't browsers run it directly?
- Difficulty: Easy
- What interviewer expects: Syntax sugar compiled to `React.createElement` / `jsx()` calls.
- Common Mistake: Thinking JSX is HTML inside JS (`className`, `htmlFor`, expressions-only `{}` prove it's JS!).
- Speakable Answer: "JSX is a JavaScript syntax extension that looks like HTML. Browsers don't understand it natively—build tools like Babel or SWC compile JSX into `jsx()` / `React.createElement()` calls that return plain JS objects."
*/

/*
Q3. What is a React Fragment (`<>...</>`) and when do you need `<React.Fragment key={...}>`?
- Difficulty: Easy
- What interviewer expects: Returning multiple siblings without adding extra DOM `<div>` nodes + `key` syntax.
- Speakable Answer: "Fragments let a component return multiple sibling elements without wrapping them in an extra `<div>`, keeping the DOM clean and CSS Flexbox/Grid layouts intact. Short syntax `<>...</>` doesn't accept attributes, so inside `.map()` we use `<React.Fragment key={item.id}>`."
*/

/*
Q4. What triggers a React component to re-render?
- Difficulty: Medium
- What interviewer expects: 3 triggers (own state, parent re-render, subscribed Context) + `Object.is` reference check.
- Common Mistake: Saying "prop changes trigger re-render by themselves" (props only change because the PARENT re-rendered!). Also, updating `useRef` does NOT re-render.
- Speakable Answer: "A component re-renders when its own state updates (`useState`/`useReducer`), when its parent re-renders, or when a Context value it reads via `useContext` changes. React checks state updates with `Object.is()`, which is why mutating an object or array in place fails to trigger a re-render."
*/

/*
Q5. Explain the 3 Component Lifecycle phases (Mount, Update, Unmount) in functional components.
- Difficulty: Easy
- What interviewer expects: Mount -> initial render + `useEffect(..., [])`; Update -> state/prop change re-render + cleanup + `[dep]` effect; Unmount -> DOM removal + final cleanup.
- Speakable Answer: "On Mount, React renders JSX and runs `useEffect(..., [])`. On Update (state/prop/context change), React re-renders, runs any previous effect's cleanup, and re-runs effects whose dependencies changed. On Unmount, React removes DOM nodes and runs final `useEffect` cleanup functions."
*/

/*
Q6. What is Automatic Batching in React 18/19?
- Difficulty: Easy / Medium
- What interviewer expects: Grouping multiple `setState` calls—even inside `setTimeout`, Promises, and native events—into ONE re-render.
- Speakable Answer: "In React 18+, multiple state updates inside event handlers, `setTimeout`, Promises, or native listeners are automatically grouped into a single re-render instead of re-rendering after every `setState` line."
*/
