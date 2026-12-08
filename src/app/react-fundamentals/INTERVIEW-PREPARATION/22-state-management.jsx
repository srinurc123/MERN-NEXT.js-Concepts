"use client";

/*
===============================================================================
  FILE: 22-state-management.jsx
  TOPICS: Redux Toolkit (`configureStore`, `createSlice`, `useSelector`, `useDispatch`), Context vs Redux vs Zustand
  QUESTIONS:
   43. Redux and Redux Toolkit basics (store, slice, dispatch, selector)
   44. Context vs Redux vs Zustand, and when to use which
===============================================================================
*/

import React, { createContext, useContext, useState } from "react";
import { configureStore, createSlice } from "@reduxjs/toolkit";
import { Provider, useDispatch, useSelector } from "react-redux";

// ============================================================================
// QUESTION 43: Redux and Redux Toolkit basics (store, slice, dispatch, selector) (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests understanding of unidirectional global state architecture, why Redux Toolkit (RTK)
   replaced verbose legacy Redux boilerplate, Immer-powered "mutating" syntax, and
   fine-grained subscriptions via `useSelector`.

3. What problem it solves:
   Predictable, debuggable global client state across large apps with strict action tracing,
   DevTools time-travel debugging, and selective re-renders (only components reading changed slices re-render).

4. Explanation in simple English:
   - **Store (`configureStore`)**: single central state container holding slices + DevTools + thunk middleware.
   - **Slice (`createSlice`)**: bundles a slice name, `initialState`, and `reducers` into one place,
     auto-generating action creators (`increment()`, `addByAmount(5)`).
   - **Immer under the hood**: inside `createSlice`, writing `state.count += 1` looks like mutation,
     but Immer safely converts it into an immutable update!
   - **`useDispatch()`**: sends an action (`dispatch(increment())`) to the store.
   - **`useSelector(state => state.counter.value)`**: reads a slice of state and ONLY re-renders
     when that selected value changes!
*/

// 5. Code: Complete Redux Toolkit Store + Slice + Provider + Selector/Dispatch Demo

const counterSlice = createSlice({
  name: "counter",
  initialState: { value: 0, step: 1 },
  reducers: {
    increment(state) {
      // Immer lets us write clean "mutating" code that produces a new immutable state safely!
      state.value += state.step;
    },
    decrement(state) {
      state.value -= state.step;
    },
    setStep(state, action) {
      state.step = Math.max(1, Number(action.payload) || 1);
    },
    reset(state) {
      state.value = 0;
      state.step = 1;
    },
  },
});

const { increment, decrement, setStep, reset } = counterSlice.actions;

// WRONG WAY (legacy Redux boilerplate): writing manual switch-case reducers + action constants + nested `{ ...state, items: [...] }` spreads everywhere.
// RIGHT WAY (RTK): `configureStore` + `createSlice` in a few clean lines.
const store = configureStore({
  reducer: {
    counter: counterSlice.reducer,
  },
});

function ReduxCounterControls() {
  // Subscribe ONLY to `counter.value` and `counter.step`
  const value = useSelector((state) => state.counter.value);
  const step = useSelector((state) => state.counter.step);
  const dispatch = useDispatch();

  return (
    <div style={{ padding: 10, background: "#f8fafc", border: "1px solid #cbd5e1" }}>
      <p style={{ margin: "0 0 8px" }}>
        RTK Store Value: <strong>{value}</strong> (Step: {step})
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" onClick={() => dispatch(decrement())}>
          -{step}
        </button>
        <button type="button" onClick={() => dispatch(increment())}>
          +{step}
        </button>
        <button type="button" onClick={() => dispatch(setStep(5))}>
          Set Step = 5
        </button>
        <button type="button" onClick={() => dispatch(reset())}>
          Reset
        </button>
      </div>
    </div>
  );
}

function ReduxToolkitDemo() {
  return (
    <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 16 }}>
      <h3>Q43 Demo: Redux Toolkit (Store, Slice, Dispatch, Selector)</h3>
      <Provider store={store}>
        <ReduxCounterControls />
      </Provider>
    </section>
  );
}

/*
6. How it works / flow:
   - Mount: `<Provider store={store}>` supplies the Redux store; `useSelector` reads `0`.
   - Click `+1`: `dispatch(increment())` dispatches `{ type: "counter/increment" }`.
   - Store runs `counterSlice.reducer` via Immer, produces a new state object, and notifies ONLY
     subscribers whose `useSelector` result changed (`Object.is(prev, next) === false`).

7. Edge cases and gotchas:
   - Returning a NEW object AND mutating `state` in the same Immer reducer throws an error! Either mutate `state` OR `return nextState`—never both.
   - Selecting a brand-new object/array in `useSelector(state => state.items.filter(...))` returns a new reference on EVERY store action, causing unnecessary re-renders! Use `createSelector` (memoized selector) from RTK!

8. Performance notes:
   - `useSelector` prevents the "Context re-render cascade"—only components reading the modified slice re-render.
   - `createSelector` memoizes derived arrays/calculations until input slices actually change.

9. Sample usage:
   - Requires `@reduxjs/toolkit` and `react-redux`. Render `<StateManagementApp />` and click `+1`, `Set Step = 5`, `Reset`.

10. Common follow-up questions:
    - Q: How do you handle async API calls in Redux Toolkit?
      A: Use `createAsyncThunk` (which auto-dispatches `pending`, `fulfilled`, `rejected` actions handled in `extraReducers`) or **RTK Query** (`createApi`) for data fetching + caching.
    - Q: Why does `useSelector(state => ({ a: state.a, b: state.b }))` cause extra re-renders?
      A: Returning a new `{ a, b }` literal creates a new object reference on every dispatch; select primitives separately or use `shallowEqual` / `createSelector`.
    - Q: Why shouldn't you put server cache data blindly into manual Redux slices anymore?
      A: Tools like RTK Query or TanStack Query handle caching, invalidation, loading/error states, and deduplication automatically!

11. Mistakes to avoid:
    - Creating the `store` INSIDE a React component function (recreates a fresh store on every render—define it at module level or via `useRef` in SSR!).
    - Writing `state.items.push(x)` outside `createSlice` (only `createSlice` uses Immer—plain JS/React state must NOT be mutated!).

12. One-line answer:
    "Redux Toolkit uses `configureStore` for the central store, `createSlice` with Immer for concise reducers and action creators, `useDispatch` to trigger actions, and `useSelector` so components re-render only when their selected slice changes."
*/


// ============================================================================
// QUESTION 44: Context vs Redux vs Zustand, and when to use which (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests senior-level architectural decision making—choosing the right state tool
   based on update frequency, team size, boilerplate, and server vs client state.

3. What problem it solves:
   Prevents over-engineering simple apps with Redux AND prevents Context performance
   bottlenecks in high-frequency interactive apps (like design editors or complex dashboards).

4. Explanation in simple English:
   - **React Context API**:
     - Built into React (0 KB extra). Best for **low-frequency dependency injection**
       (Theme, Auth user, Locale, Modal controller).
     - *Limitation*: updating Provider `value` re-renders **all** `useContext` consumers.
   - **Zustand**:
     - Tiny (~1 KB) hook-based external store with **no Provider wrapper** required!
     - Supports selective subscriptions (`useStore(s => s.count)`), works outside React,
       and has minimal boilerplate. Best for medium-to-large client state when Redux feels heavy.
   - **Redux Toolkit (RTK)**:
     - Structured, opinionated store with strict action logs, time-travel DevTools,
       middleware, and RTK Query. Best for large enterprise teams needing strict predictability & auditability.
   - **Server State Note**: For API data (fetching/caching), prefer **TanStack Query / SWR / RTK Query** over manual global stores!
*/

// 5. Code: Tiny DIY Zustand-style external store vs Context + Zustand comparison snippet

/*
// --- Zustand Comparison Snippet (requires `zustand` package) ---
import { create } from "zustand";

const useBearStore = create((set) => ({
  bears: 0,
  increase: () => set((state) => ({ bears: state.bears + 1 })),
}));

// Only re-renders when `bears` changes — NO <Provider> wrapper needed!
function BearCounter() {
  const bears = useBearStore((state) => state.bears);
  return <span>{bears}</span>;
}
*/

// Built-in Context example for low-frequency settings (zero external dependencies)
const LocaleContext = createContext({ locale: "en-US", setLocale: () => {} });

function LocalePreview() {
  const { locale, setLocale } = useContext(LocaleContext);
  return (
    <div style={{ padding: 8, background: "#f8fafc", border: "1px solid #cbd5e1" }}>
      <p style={{ margin: "0 0 6px" }}>
        Context API (Low-frequency setting): <strong>{locale}</strong>
      </p>
      <div style={{ display: "flex", gap: 6 }}>
        {["en-US", "hi-IN", "es-ES"].map((code) => (
          <button key={code} type="button" onClick={() => setLocale(code)}>
            {code}
          </button>
        ))}
      </div>
    </div>
  );
}

function StateComparisonDemo() {
  const [locale, setLocale] = useState("en-US");

  return (
    <section style={{ border: "1px solid #ddd", padding: 12 }}>
      <h3>Q44 Demo: Context vs Redux vs Zustand</h3>
      <LocaleContext.Provider value={{ locale, setLocale }}>
        <LocalePreview />
      </LocaleContext.Provider>
      <table style={{ width: "100%", marginTop: 10, borderCollapse: "collapse", fontSize: 13 }}>
        <thead>
          <tr style={{ background: "#f1f5f9", textAlign: "left" }}>
            <th style={{ padding: 6, border: "1px solid #cbd5e1" }}>Tool</th>
            <th style={{ padding: 6, border: "1px solid #cbd5e1" }}>Selectors?</th>
            <th style={{ padding: 6, border: "1px solid #cbd5e1" }}>Best For</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={{ padding: 6, border: "1px solid #cbd5e1" }}>Context API</td>
            <td style={{ padding: 6, border: "1px solid #cbd5e1" }}>No (all consumers render)</td>
            <td style={{ padding: 6, border: "1px solid #cbd5e1" }}>Theme, Auth, Locale</td>
          </tr>
          <tr>
            <td style={{ padding: 6, border: "1px solid #cbd5e1" }}>Zustand</td>
            <td style={{ padding: 6, border: "1px solid #cbd5e1" }}>Yes (built-in)</td>
            <td style={{ padding: 6, border: "1px solid #cbd5e1" }}>Fast, simple global client state</td>
          </tr>
          <tr>
            <td style={{ padding: 6, border: "1px solid #cbd5e1" }}>Redux Toolkit</td>
            <td style={{ padding: 6, border: "1px solid #cbd5e1" }}>Yes (`useSelector`)</td>
            <td style={{ padding: 6, border: "1px solid #cbd5e1" }}>Large teams, DevTools, RTK Query</td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}

/*
6. How it works / flow:
   - Context updates propagate down from `<Provider>` to every `useContext` consumer.
   - Zustand/Redux maintain state outside the React tree and notify ONLY components whose selector output changed (`useSyncExternalStore` under the hood in React 18+!).

7. Edge cases and gotchas:
   - Mixing **Server State** (API responses, caching, stale invalidation) with **Client State** (UI modals, active filters): use React Query/SWR for server state so your client store stays tiny!
   - Using Context for high-frequency state (e.g., drag-and-drop coordinates) causes lag across every subscribed component.

8. Performance notes:
   - React 18's `useSyncExternalStore` powers Zustand and React-Redux v8+, guaranteeing tear-free reads during Concurrent rendering.

9. Sample usage:
   - Render `<StateManagementApp />` (with `@reduxjs/toolkit` and `react-redux` installed) to test RTK + Context comparison.

10. Common follow-up questions:
    - Q: Why did Zustand become so popular over Redux?
      A: Almost zero boilerplate, no `<Provider>` wrapping, tiny ~1KB bundle, and built-in selector optimization out of the box.
    - Q: When is Redux Toolkit STILL a better choice than Zustand?
      A: Large multi-team enterprise apps that want strict action naming/audit trails, middleware pipelines, Redux DevTools time-travel, or RTK Query.
    - Q: How do Zustand and Redux connect to React 18/19 under the hood?
      A: Both subscribe via React's `useSyncExternalStore(subscribe, getSnapshot)`.

11. Mistakes to avoid:
    - Calling Context API a "state management library" (Context is a **dependency-injection transport**, not a state engine!).
    - Putting every `useState` in Redux when local component state works fine.

12. One-line answer:
    "Use Context for low-frequency shared values like theme/auth, Zustand for lightweight selective global client state without boilerplate, and Redux Toolkit for large structured apps needing strict action tracing and DevTools."
*/

export default function StateManagementApp() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto" }}>
      <h2>22 - State Management (Redux Toolkit, Context &amp; Zustand)</h2>
      <ReduxToolkitDemo />
      <StateComparisonDemo />
    </main>
  );
}
