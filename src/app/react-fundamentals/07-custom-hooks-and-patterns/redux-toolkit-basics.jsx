"use client";

// ============================================================
// A. CONCEPT NAME: Redux & Redux Toolkit (RTK) Basics
// ============================================================

/*
B. WHAT IS IT?
**Redux** is a predictable global state container. **Redux Toolkit (RTK)** is the
official, modern way to write Redux with minimal boilerplate!
Core building blocks:
1. **Store**: Single central state container (`configureStore`).
2. **Slice**: A feature module (`createSlice`) combining initial state, reducers,
   and auto-generated **Actions**.
3. **Reducer**: Pure function updating state (RTK uses Immer so `state.count += 1`
   inside `createSlice` safely creates an immutable copy!).
4. **Dispatch**: Sends an action (`dispatch(increment())`) to update the store.
5. **Selector**: Reads a slice of state (`useSelector((state) => state.counter.value)`).
6. **Async Thunk (`createAsyncThunk`)**: Handles async API calls (`pending` / `fulfilled` / `rejected`).

C. WHY DO WE NEED IT?
For large apps where many unrelated components read and update complex shared
client state, RTK provides predictable updates, selector performance (only
re-renders when your selected slice changes!), and Redux DevTools time-travel debugging.

D. REAL-LIFE EXAMPLE
A central bank headquarters (`Store`) with departments (`Slices`: `cartSlice`,
`authSlice`). Any branch sends a signed slip (`dispatch(addItem(item))`), the
teller (`reducer`) updates the ledger, and screens subscribe only to their own account (`useSelector`).

E. SYNTAX
// Store + Slice + Component (using `@reduxjs/toolkit` & `react-redux`):
// const counterSlice = createSlice({
//   name: "counter",
//   initialState: { value: 0 },
//   reducers: { increment: (state) => { state.value += 1; } },
// });
// const store = configureStore({ reducer: { counter: counterSlice.reducer } });
// const count = useSelector((state) => state.counter.value);
// const dispatch = useDispatch();
// dispatch(increment());
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useReducer } from "react";

// Example 1: Complete Redux Toolkit Slice + Async Thunk Pattern (Reference Template)
/*
import { configureStore, createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { Provider, useDispatch, useSelector } from "react-redux";

export const fetchUsers = createAsyncThunk("users/fetchAll", async () => {
  const res = await fetch("/api/users");
  if (!res.ok) throw new Error("Failed to load users");
  return res.json();
});

const usersSlice = createSlice({
  name: "users",
  initialState: { list: [], status: "idle", error: null },
  reducers: {
    clearUsers: (state) => { state.list = []; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => { state.status = "loading"; })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload; // Safe immutable update powered by Immer!
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      });
  },
});

export const { clearUsers } = usersSlice.actions;
export const store = configureStore({ reducer: { users: usersSlice.reducer } });
*/

// Example 2: Runnable Local Simulation of Store/Slice/Dispatch/Selector Flow
function cartReducer(state, action) {
  switch (action.type) {
    case "cart/add":
      return { ...state, items: [...state.items, action.payload] };
    case "cart/clear":
      return { ...state, items: [] };
    default:
      return state;
  }
}

export function ReduxConceptSimulation() {
  const [storeState, dispatch] = useReducer(cartReducer, { items: [] });
  const itemCount = storeState.items.length; // Like `useSelector(s => s.cart.items.length)`

  return (
    <div>
      <p>Cart items: {itemCount}</p>
      <button onClick={() => dispatch({ type: "cart/add", payload: "Laptop" })}>
        Dispatch Add
      </button>
      <button onClick={() => dispatch({ type: "cart/clear" })}>Dispatch Clear</button>
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. `dispatch(action)` sends `{ type, payload }` to the Store.
2. Store passes `(currentState, action)` into the slice's reducer to produce next state.
3. Components using `useSelector` re-render ONLY when their selected value changes!

H. COMMON MISTAKES
- Mistake 1: Mutating state directly in plain `useReducer` / old Redux (`state.items.push(...)`
  WITHOUT RTK's Immer). Inside `createSlice`, Immer makes `state.items.push(...)` safe—outside RTK it's a bug!
- Mistake 2: Selecting the whole store (`useSelector(state => state)`) -> causes
  re-renders on EVERY unrelated action! Select the smallest field needed.

I. WHEN SHOULD I USE IT?
- Use **Context**: Theme, Auth user, Language (low-frequency updates).
- Use **Redux Toolkit / Zustand**: Large apps with complex client state shared across many screens.
- Use **React Query / SWR**: API/server caching (often replaces manual `createAsyncThunk` fetching!).

J. IMPORTANT INTERVIEW POINTS
1. **Context API vs Redux / RTK**: Context is built into React for avoiding prop
   drilling on low-frequency data, but re-renders ALL consumers on change. Redux/RTK
   adds fine-grained `useSelector` subscriptions, DevTools, middleware, and structured slices.
2. Why does `state.value += 1` work inside RTK `createSlice` without breaking immutability?
   RTK uses **Immer** under the hood to turn draft mutations into immutable updates!

K. QUICK REVISION
- RTK core pieces: `configureStore`, `createSlice`, `useDispatch`, `useSelector`, `createAsyncThunk`.
- `useSelector` subscribes to a specific slice so unrelated updates don't re-render you.
- Keep simple state in `useState`/Context; reach for RTK/Zustand only when needed.

L. PRACTICE QUESTIONS
1. What are the 3 lifecycle actions generated automatically by `createAsyncThunk`?
   (`pending`, `fulfilled`, `rejected`)
2. Why is `useSelector(s => s.cart.items.length)` better than `useSelector(s => s)`?
*/
