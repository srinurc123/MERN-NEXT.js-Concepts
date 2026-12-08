"use client";

/*
===============================================================================
  FILE: 12-usereducer.jsx
  TOPICS: useReducer vs useState, Pure Reducer Functions, Shopping Cart State
  QUESTIONS:
   23. useReducer vs useState, and when to use which
   24. Build a shopping cart using useReducer
===============================================================================
*/

import React, { useReducer, useState } from "react";

// ============================================================================
// QUESTION 23: useReducer vs useState, and when to use which (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests architectural judgment: knowing when simple `useState` is cleaner vs when
   interconnected state transitions belong in a predictable `useReducer` state machine.

3. What problem it solves:
   Prevents scattered, out-of-sync `setLoading(false); setError(null); setData(x);` calls
   across components by centralizing state transitions in one pure, testable reducer function.

4. Explanation in simple English:
   - **`useState`**: best for independent, simple values (a toggle boolean, a text input, a counter).
   - **`useReducer(reducer, initialState)`**: best when:
     1) Multiple sub-values change together in one event (e.g., `status`, `data`, `error` or cart `items` + `coupon`).
     2) Next state depends on complex previous state logic.
     3) You want a pure `(state, action) => nextState` function that is easy to unit-test outside React!
   - Bonus: `dispatch` from `useReducer` has a **stable identity** guaranteed forever by React,
     so passing `dispatch` down to memoized children never causes unnecessary re-renders.
*/

// 5. Code: Side-by-side `useState` vs `useReducer` Request State Machine

const INITIAL_REQUEST = { status: "idle", data: null, error: null };

function requestReducer(state, action) {
  switch (action.type) {
    case "START":
      return { status: "loading", data: null, error: null };
    case "SUCCESS":
      return { status: "success", data: action.payload, error: null };
    case "FAIL":
      return { status: "error", data: null, error: action.payload };
    case "RESET":
      return INITIAL_REQUEST;
    default:
      throw new Error(`Unknown action type: ${action.type}`);
  }
}

function UseReducerComparisonDemo() {
  // Simple independent UI state -> useState is cleaner!
  const [note, setNote] = useState("Independent input uses useState");
  // Multi-field transition state machine -> useReducer prevents impossible states (like loading:true AND error:"fail")
  const [reqState, dispatch] = useReducer(requestReducer, INITIAL_REQUEST);

  function simulateFetch(shouldFail) {
    dispatch({ type: "START" });
    setTimeout(() => {
      if (shouldFail) {
        dispatch({ type: "FAIL", payload: "Server timeout (504)" });
      } else {
        dispatch({ type: "SUCCESS", payload: "Loaded 12 records!" });
      }
    }, 250);
  }

  return (
    <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 16 }}>
      <h3>Q23 Demo: useState vs useReducer</h3>
      <div style={{ marginBottom: 8 }}>
        <input value={note} onChange={(e) => setNote(e.target.value)} style={{ width: 260 }} />
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
        <button type="button" onClick={() => simulateFetch(false)}>
          Simulate Success
        </button>
        <button type="button" onClick={() => simulateFetch(true)}>
          Simulate Error
        </button>
        <button type="button" onClick={() => dispatch({ type: "RESET" })}>
          Reset
        </button>
      </div>
      <p style={{ margin: 0 }}>
        Status: <strong>{reqState.status}</strong>{" "}
        {reqState.data && `— ${reqState.data}`}
        {reqState.error && <span style={{ color: "crimson" }}>— {reqState.error}</span>}
      </p>
    </section>
  );
}

/*
6. How it works / flow:
   - Mount: `useReducer` initializes `reqState = INITIAL_REQUEST`.
   - Click "Simulate Success": `dispatch({ type: "START" })` -> reducer returns `{ status: "loading", ... }`.
   - After 250ms: `dispatch({ type: "SUCCESS", payload })` -> reducer returns `{ status: "success", data, error: null }` atomically.

7. Edge cases and gotchas:
   - Mutating `state.data = ...; return state;` inside a reducer! Because `Object.is(state, state)` is `true`, React skips re-rendering—reducers MUST be pure and return new objects!
   - Forgetting `default` case or returning `undefined` from a reducer (breaks state on unknown actions).

8. Performance notes:
   - `dispatch` is guaranteed referentially stable across renders (unlike inline callbacks), making it ideal to pass via Context (`DispatchContext`).

9. Sample usage:
   - Render `<UseReducerComparisonDemo />` and click "Simulate Success" / "Simulate Error" / "Reset".

10. Common follow-up questions:
    - Q: Can `useReducer` replace Redux?
      A: For local/subtree state (or combined with Context for medium apps), yes! However, Redux Toolkit also adds selector-level re-render optimization (`useSelector`), middleware/thunks, and time-travel DevTools.
    - Q: Does `useReducer` support lazy initialization like `useState(() => ...)`?
      A: Yes! Pass a third `init` argument: `useReducer(reducer, initialArg, initFn)`.
    - Q: Why shouldn't you trigger `fetch()` or `localStorage` INSIDE the reducer function?
      A: Reducers must be **pure** (same `(state, action)` always produces same `nextState`, no side effects; React StrictMode even invokes reducers twice in dev!).

11. Mistakes to avoid:
    - Mutating `state` directly inside the reducer instead of returning a new object copy.
    - Using `useReducer` for trivial single booleans (`isOpen`) where `useState` is 1 line.

12. One-line answer:
    "`useState` is ideal for simple independent values, while `useReducer` shines for complex, multi-field state transitions because it centralizes updates in a pure, testable `(state, action) => nextState` function with a stable `dispatch`."
*/


// ============================================================================
// QUESTION 24: Build a shopping cart using useReducer (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests designing clean reducer actions (`ADD_ITEM`, `INCREMENT_QTY`, `DECREMENT_QTY`,
   `REMOVE_ITEM`, `CLEAR_CART`), immutable updates, quantity edge cases (`qty <= 1`),
   and deriving totals instead of storing redundant `totalPrice` state.

3. What problem it solves:
   E-commerce shopping carts, order builders, and invoice line-item editors.

4. Explanation in simple English:
   - **Basic version**: `ADD` and `REMOVE` actions on a flat cart array.
   - **Improved version**:
     - Adding an existing product increments its `quantity` instead of creating duplicate rows!
     - Decrementing when `quantity === 1` removes the item cleanly.
     - Computes `totalItems` and `subtotal` **derived on render** (single source of truth!).
     - Supports `CLEAR_CART` and optional promo code (`SAVE10`).
*/

const CATALOG = [
  { id: "p1", name: "Mechanical Keyboard", price: 120 },
  { id: "p2", name: "USB-C Hub", price: 45 },
  { id: "p3", name: "Desk Mat", price: 25 },
];

// 5a. Basic Cart Reducer
function basicCartReducer(state, action) {
  switch (action.type) {
    case "ADD":
      return [...state, { ...action.item, uid: `${action.item.id}-${Date.now()}` }];
    case "REMOVE":
      return state.filter((entry) => entry.uid !== action.uid);
    default:
      return state;
  }
}

function BasicShoppingCart() {
  const [cart, dispatch] = useReducer(basicCartReducer, []);
  return (
    <div style={{ padding: 8, border: "1px solid #cbd5e1", marginBottom: 12 }}>
      <h4>Basic Cart ({cart.length} entries)</h4>
      <button type="button" onClick={() => dispatch({ type: "ADD", item: CATALOG[0] })}>
        Add Keyboard ($120)
      </button>
      <ul>
        {cart.map((entry) => (
          <li key={entry.uid}>
            {entry.name} (${entry.price}){" "}
            <button type="button" onClick={() => dispatch({ type: "REMOVE", uid: entry.uid })}>
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// 5b. Improved Shopping Cart with quantities, increment/decrement, promo code, and derived totals
const INITIAL_CART_STATE = {
  items: [], // Array of { id, name, price, quantity }
  coupon: "",
};

function cartReducer(state, action) {
  switch (action.type) {
    case "ADD_ITEM": {
      const existing = state.items.find((item) => item.id === action.product.id);
      if (existing) {
        return {
          ...state,
          items: state.items.map((item) =>
            item.id === action.product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        };
      }
      return {
        ...state,
        items: [...state.items, { ...action.product, quantity: 1 }],
      };
    }

    case "INCREMENT_QTY":
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.id ? { ...item, quantity: item.quantity + 1 } : item
        ),
      };

    case "DECREMENT_QTY":
      return {
        ...state,
        items: state.items
          .map((item) =>
            item.id === action.id ? { ...item, quantity: item.quantity - 1 } : item
          )
          .filter((item) => item.quantity > 0), // Remove item automatically when quantity hits 0
      };

    case "REMOVE_ITEM":
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.id),
      };

    case "APPLY_COUPON":
      return { ...state, coupon: action.code.trim().toUpperCase() };

    case "CLEAR_CART":
      return INITIAL_CART_STATE;

    default:
      return state;
  }
}

function ImprovedShoppingCart() {
  const [state, dispatch] = useReducer(cartReducer, INITIAL_CART_STATE);
  const [couponInput, setCouponInput] = useState("");

  // Derived totals — never duplicated inside reducer state!
  const totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = state.coupon === "SAVE10" ? subtotal * 0.1 : 0;
  const finalTotal = subtotal - discount;

  return (
    <div style={{ padding: 12, border: "1px solid #cbd5e1" }}>
      <h4>Improved Shopping Cart ({totalItems} items)</h4>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        {CATALOG.map((product) => (
          <button
            key={product.id}
            type="button"
            onClick={() => dispatch({ type: "ADD_ITEM", product })}
          >
            + {product.name} (${product.price})
          </button>
        ))}
      </div>

      {state.items.length === 0 ? (
        <p style={{ color: "#64748b" }}>Your cart is empty.</p>
      ) : (
        <>
          <ul style={{ listStyle: "none", padding: 0 }}>
            {state.items.map((item) => (
              <li
                key={item.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "6px 0",
                  borderBottom: "1px solid #e2e8f0",
                }}
              >
                <span>
                  {item.name} (${item.price} x {item.quantity} = ${item.price * item.quantity})
                </span>
                <div style={{ display: "flex", gap: 4 }}>
                  <button
                    type="button"
                    aria-label={`Decrease quantity of ${item.name}`}
                    onClick={() => dispatch({ type: "DECREMENT_QTY", id: item.id })}
                  >
                    -
                  </button>
                  <button
                    type="button"
                    aria-label={`Increase quantity of ${item.name}`}
                    onClick={() => dispatch({ type: "INCREMENT_QTY", id: item.id })}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => dispatch({ type: "REMOVE_ITEM", id: item.id })}
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              dispatch({ type: "APPLY_COUPON", code: couponInput });
            }}
            style={{ display: "flex", gap: 6, marginTop: 10 }}
          >
            <input
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="Promo code (try SAVE10)"
            />
            <button type="submit">Apply</button>
            <button type="button" onClick={() => dispatch({ type: "CLEAR_CART" })}>
              Clear Cart
            </button>
          </form>

          <div style={{ marginTop: 10 }}>
            <p style={{ margin: 0 }}>Subtotal: ${subtotal.toFixed(2)}</p>
            {discount > 0 && (
              <p style={{ margin: 0, color: "green" }}>
                Discount (SAVE10): -${discount.toFixed(2)}
              </p>
            )}
            <p style={{ margin: "4px 0 0", fontWeight: "bold" }}>
              Total: ${finalTotal.toFixed(2)}
            </p>
          </div>
        </>
      )}
    </div>
  );
}

/*
6. How it works / flow:
   - Mount: `items = []`, `totalItems = 0`, shows empty-cart message.
   - Add Keyboard twice: first click inserts `{ id: "p1", quantity: 1 }`; second click finds existing `"p1"` and increments `quantity` to `2`.
   - Decrement at `quantity = 1`: `.filter(item => item.quantity > 0)` removes the row cleanly.

7. Edge cases and gotchas:
   - Adding the same item twice shouldn't duplicate rows (and shouldn't cause duplicate `key={item.id}`!).
   - Floating-point rounding in JS (`0.1 + 0.2`) -> format currency cleanly with `.toFixed(2)` (or calculate in integer cents in real payment apps!).
   - Invalid coupon codes -> `discount` stays `0`.

8. Performance notes:
   - Deriving `totalItems` and `subtotal` avoids stale-total bugs; wrap in `useMemo` only if a cart has thousands of line items.

9. Sample usage:
   - Render `<ImprovedShoppingCart />`. Add items, adjust `+`/`-`, apply `"SAVE10"`, and click "Clear Cart".

10. Common follow-up questions:
    - Q: How would you share this cart across Navbar (badge count), ProductList, and CheckoutPage?
      A: Put `useReducer` inside a `<CartProvider>` using two Contexts: `CartStateContext` and `CartDispatchContext`.
    - Q: How would you persist the cart to `localStorage`?
      A: Pass an `init` lazy initializer to `useReducer(cartReducer, INITIAL_CART_STATE, loadFromStorage)` and save `state` in `useEffect`.
    - Q: Why store prices in cents (`12000`) instead of floats (`120.00`) in real apps?
      A: Integer cents prevent IEEE-754 floating-point rounding bugs (`19.99 * 3 = 59.970000000000006`).

11. Mistakes to avoid:
    - Storing `subtotal` and `totalItems` inside reducer state and forgetting to update them in one of the `switch` cases.
    - Mutating `existing.quantity++` directly in place instead of returning `{ ...item, quantity: item.quantity + 1 }`.

12. One-line answer:
    "Model cart actions (`ADD_ITEM`, `INCREMENT_QTY`, `DECREMENT_QTY`, `REMOVE_ITEM`, `CLEAR_CART`) in a pure `cartReducer` with immutable updates, and compute item counts and totals as derived values during render."
*/

export default function UseReducerApp() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto" }}>
      <h2>12 - useReducer &amp; Shopping Cart</h2>
      <UseReducerComparisonDemo />
      <section style={{ border: "1px solid #ddd", padding: 12 }}>
        <h3>Q24 Demo: Shopping Cart</h3>
        <BasicShoppingCart />
        <ImprovedShoppingCart />
      </section>
    </main>
  );
}
