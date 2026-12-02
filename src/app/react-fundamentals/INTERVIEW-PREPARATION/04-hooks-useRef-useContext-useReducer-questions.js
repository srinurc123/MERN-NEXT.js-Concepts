// ============================================================
// REACT INTERVIEW PREPARATION: 04 - useRef, useContext & useReducer
// ============================================================

/*
Q1. What is the difference between `useState` and `useRef`?
- Difficulty: Easy
- What interviewer expects: Re-render trigger + synchronous mutation + DOM refs.
- Speakable Answer: "Both persist values across re-renders, but updating `useState` triggers a re-render asynchronously, whereas mutating `ref.current` happens immediately and does NOT trigger a re-render. We use `useState` for UI data and `useRef` for DOM references (`inputRef.current.focus()`) or storing mutable IDs like `setInterval` timers."
*/

/*
Q2. When should you use Context (`useContext`) and what is its performance limitation?
- Difficulty: Medium
- What interviewer expects: Prop drilling solution + all consumers re-render on `value` change.
- Common Mistake: Saying Context replaces Redux/Zustand everywhere without mentioning re-render behavior.
- Speakable Answer: "Context solves prop drilling for low-frequency shared data like Auth, Theme, or Language. Its limitation is that whenever the Provider's `value` reference changes, EVERY component calling `useContext` re-renders—even if it only reads one unchanged property. For frequent global updates, we split contexts, memoize `value`, or use Zustand/Redux."
*/

/*
Q3. When would you choose `useReducer` over `useState`?
- Difficulty: Medium
- What interviewer expects: Multiple interconnected fields, predictable named actions, pure testable logic.
- Speakable Answer: "I use `useState` for simple independent values, and `useReducer` when several state fields update together through complex transitions—like a shopping cart or multi-step form—because all transition rules live in one pure, easily testable `(state, action) => newState` function, and `dispatch` is stable across renders."
*/
