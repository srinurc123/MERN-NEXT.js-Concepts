"use client";

// ============================================================
// A. CONCEPT NAME: useReducer Hook
// ============================================================

/*
B. WHAT IS IT?
`useReducer(reducerFn, initialState)` is an alternative to `useState` for managing
complex state logic. Instead of calling several `set*` functions directly, you
`dispatch({ type: "ADD_ITEM", payload })` actions to one pure `reducer(state, action)`
function that returns the next state.

C. WHY DO WE NEED IT?
When a component has 4+ related states (`items`, `loading`, `error`, `filter`) or
complex transitions (shopping cart, multi-step wizard), keeping all update rules
in one pure reducer makes bugs easy to spot and test.

D. REAL-LIFE EXAMPLE
A bank teller (`reducer`): you don't walk into the vault and edit your balance
yourself; you hand over a request slip (`dispatch({ type: "DEPOSIT", amount: 500 })`),
and the teller follows fixed rules to calculate the new balance.

E. SYNTAX
function reducer(state, action) {
  switch (action.type) {
    case "INCREMENT": return { count: state.count + 1 };
    default: return state;
  }
}
const [state, dispatch] = useReducer(reducer, { count: 0 });
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useReducer } from "react";

// Example 1 & 2 (Beginner + Real-World): Shopping Cart Reducer
const initialCart = { items: [], discount: 0 };

function cartReducer(state, action) {
  switch (action.type) {
    case "ADD_ITEM": {
      const exists = state.items.find((i) => i.id === action.payload.id);
      const updatedItems = exists
        ? state.items.map((i) =>
            i.id === action.payload.id ? { ...i, qty: i.qty + 1 } : i
          )
        : [...state.items, { ...action.payload, qty: 1 }];
      return { ...state, items: updatedItems };
    }
    case "REMOVE_ITEM":
      return {
        ...state,
        items: state.items.filter((i) => i.id !== action.payload),
      };
    case "APPLY_COUPON":
      return { ...state, discount: action.payload };
    case "CLEAR":
      return initialCart;
    default:
      return state;
  }
}

export function ShoppingCart() {
  const [cart, dispatch] = useReducer(cartReducer, initialCart);

  return (
    <div>
      <p>Items in cart: {cart.items.length} | Discount: {cart.discount}%</p>
      <button
        onClick={() =>
          dispatch({ type: "ADD_ITEM", payload: { id: 1, name: "Keyboard" } })
        }
      >
        Add Keyboard
      </button>
      <button onClick={() => dispatch({ type: "APPLY_COUPON", payload: 10 })}>
        Apply 10%
      </button>
      <button onClick={() => dispatch({ type: "CLEAR" })}>Clear</button>
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. `useReducer(cartReducer, initialCart)` initializes `cart`.
2. Clicking "Add Keyboard" calls `dispatch({ type: "ADD_ITEM", payload: ... })`.
3. React invokes `cartReducer(currentCart, action)`, gets a brand-new state object,
   and re-renders `ShoppingCart`.

H. COMMON MISTAKES
- Mistake 1: Mutating `state` inside the reducer (`state.items.push(...)` + `return state;`)!
  React won't detect a reference change and won't re-render! Always return a NEW object.
- Mistake 2: Running `fetch()` or `setTimeout()` inside the reducer—reducers MUST
  be 100% pure!

I. WHEN SHOULD I USE IT?
- Use `useState` for 1–3 simple independent values (`isOpen`, `query`, `count`).
- Use `useReducer` when multiple state fields change together or state updates have
  clear named actions (carts, forms, async state machines).

J. IMPORTANT INTERVIEW POINTS
1. `useState` vs `useReducer`: Both store component state and trigger re-renders;
   `useReducer` centralizes complex transitions in a pure, unit-testable function.
2. Bonus: React guarantees `dispatch` identity NEVER changes across renders (so
   you don't need to wrap it in `useCallback`!).

K. QUICK REVISION
- `const [state, dispatch] = useReducer(reducer, initialState)`.
- Reducer must be pure and return a new state object (never mutate `state`).
- `dispatch` is stable across renders and great for passing down via Context.

L. PRACTICE QUESTIONS
1. Add an `"INCREMENT_QTY"` action case to `cartReducer` without mutating `state.items`.
2. Why can you test `cartReducer` using plain JavaScript without rendering React?
   (Answer: Because it's a pure JS function `(state, action) => newState`!)
*/
