// ============================================================
// A. CONCEPT NAME: Props Basics
// ============================================================

/*
B. WHAT IS IT?
Props (short for "properties") are inputs passed from a parent component down to
a child component—just like arguments passed to a function.
Rule #1 of Props: Props are **READ-ONLY (immutable)**. A child must NEVER modify
the props it receives.

C. WHY DO WE NEED IT?
Props make components reusable! One `<ProductCard />` component can display 500
different products just by receiving different `title`, `price`, and `inStock` props.

D. REAL-LIFE EXAMPLE
A printer (`ProductCard`) prints whatever document (`props`) you send to it. The
printer doesn't rewrite your document—it only displays what was passed in.

E. SYNTAX
// Parent passes props:
<UserCard name="Riya" role="Frontend Dev" isVerified />

// Child receives & destructures props with optional default:
function UserCard({ name, role = "Member", isVerified = false }) { ... }
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React from "react";

// Example 1 (Beginner): Destructuring Props & Default Values
export function UserCard({ name, role = "Developer", isOnline = false }) {
  return (
    <div className="border p-3 rounded">
      <h3>{name}</h3>
      <p>Role: {role}</p>
      <span>{isOnline ? "Active now" : "Offline"}</span>
    </div>
  );
}

// Example 2 (Real-World): Passing Data + Callback Props & Spreading Remaining Props
function ActionButton({ variant = "primary", label, onAction, ...rest }) {
  return (
    <button className={`btn-${variant}`} onClick={onAction} {...rest}>
      {label}
    </button>
  );
}

export function ProductPagePreview() {
  const product = { id: 10, title: "Mechanical Keyboard", price: 2499 };

  return (
    <div>
      <UserCard name="Vikram" isOnline />
      <ActionButton
        label={`Buy ${product.title} (₹${product.price})`}
        onAction={() => console.log("Added product:", product.id)}
        disabled={false}
      />
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. `<UserCard name="Vikram" isOnline />` passes `{ name: "Vikram", isOnline: true }`.
   Notice `isOnline` without `={...}` defaults to boolean `true`!
2. Since `role` was omitted (`undefined`), the destructuring default `"Developer"` applies.
3. `ActionButton` extracts `variant`, `label`, `onAction`, and forwards `...rest` (`disabled`)
   straight to `<button>`.

H. COMMON MISTAKES
- Mistake 1: Mutating a prop inside the child (`props.user.name = "Hack"`).
  Props flow ONE WAY (parent -> child). To change data, pass a callback like `onUpdate`.
- Mistake 2: Passing numbers/booleans as strings (`count="5"` instead of `count={5}`).
  Always use `{}` for numbers, booleans, arrays, objects, and functions!

I. WHEN SHOULD I USE IT?
Every time a parent component passes data, configuration, or event callbacks down
to a child component.

J. IMPORTANT INTERVIEW POINTS
1. What is the difference between **Props** and **State**?
   - Props: Passed from parent, read-only inside child, controlled externally.
   - State: Owned and updated inside the component via `useState`/`useReducer`.
2. What is "One-Way Data Flow" in React? Data flows top-down from parent to child
   via props; children notify parents by calling callback props.

K. QUICK REVISION
- Props are read-only inputs passed from parent to child.
- Destructure props with defaults right in the function parameters (`{ role = "User" }`).
- Use `{}` for non-string values (`count={5}`, `isOpen={true}`).

L. PRACTICE QUESTIONS
1. What is the value of `disabled` in `<Button disabled />`? (Answer: `true`)
2. If a child needs to change a value displayed in its parent, should it mutate the
   prop or call a callback prop?
*/
