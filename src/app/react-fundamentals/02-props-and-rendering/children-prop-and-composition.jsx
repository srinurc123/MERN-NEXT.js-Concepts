// ============================================================
// A. CONCEPT NAME: The `children` Prop and Component Composition
// ============================================================

/*
B. WHAT IS IT?
`props.children` is a special built-in prop that holds whatever JSX you place
BETWEEN a component's opening and closing tags: `<Card> ...here... </Card>`.
**Composition** means building flexible container components (`Card`, `Modal`,
`Layout`) using `children` instead of hardcoding what goes inside.

C. WHY DO WE NEED IT?
1. Reusable layouts (`Modal`, `Sidebar`, `Card`) can wrap ANY content without
   needing 20 different props (`title`, `subtitle`, `buttonText`, `icon`, etc.).
2. Composition often **eliminates prop drilling** cleanly without even needing Context!

D. REAL-LIFE EXAMPLE
A picture frame (`<Card>`): the frame provides the border, shadow, and padding,
while `children` is whatever photo you put inside it.

E. SYNTAX
function Card({ title, children }) {
  return (
    <div className="card">
      <h2>{title}</h2>
      <div>{children}</div>
    </div>
  );
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React from "react";

// Example 1 (Beginner): Reusable Card Container Using `children`
export function Card({ title, children }) {
  return (
    <section className="border rounded p-4 shadow-sm">
      {title && <h3 className="font-bold mb-2">{title}</h3>}
      <div>{children}</div>
    </section>
  );
}

// Example 2 (Real-World): Avoiding Prop Drilling via Composition (Slot Pattern)
function PageLayout({ header, sidebar, children }) {
  return (
    <div className="layout">
      <header>{header}</header>
      <div className="body">
        <aside>{sidebar}</aside>
        <main>{children}</main>
      </div>
    </div>
  );
}

export function DashboardExample({ currentUser }) {
  return (
    // Notice `PageLayout` doesn't need to accept or forward `currentUser`!
    // We compose <Navbar user={currentUser} /> directly at the top!
    <PageLayout
      header={<nav>Welcome, {currentUser.name}</nav>}
      sidebar={<ul><li>Overview</li><li>Orders</li></ul>}
    >
      <Card title="Monthly Sales">
        <p>Total Revenue: ₹1,25,000</p>
      </Card>
    </PageLayout>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. Everything inside `<Card title="Monthly Sales">...</Card>` becomes `children` in `Card`.
2. In `DashboardExample`, `currentUser` is used right where `<nav>` is passed as the
   `header` prop—so `PageLayout` never needs a `currentUser` prop!

H. COMMON MISTAKES
- Mistake: Reaching for React Context immediately to avoid passing a prop 2 levels
  deep when simple `children` / slot composition solves it cleaner with zero extra Context!

I. WHEN SHOULD I USE IT?
- Layout wrappers (`Layout`, `Card`, `Modal`, `AuthGuard`).
- Passing JSX slots (`header={...}`, `footer={...}`) to avoid prop drilling.

J. IMPORTANT INTERVIEW POINTS
1. What types of values can `children` be? JSX elements, strings, numbers, arrays,
   `null`, or even a function (render-prop pattern).
2. How can composition prevent prop drilling AND reduce unnecessary re-renders?
   Because `children` is created by the parent, updating state inside a wrapper
   component (`<Wrapper>{children}</Wrapper>`) does NOT re-render `children`!

K. QUICK REVISION
- `children` receives whatever JSX is nested inside `<Wrapper>...</Wrapper>`.
- You can also pass JSX through named props (`sidebar={<Sidebar />}`).
- Prefer composition before jumping to Context or global state libraries.

L. PRACTICE QUESTIONS
1. Build a `<Modal isOpen={true} onClose={...}>{children}</Modal>` skeleton using `children`.
2. Why doesn't changing state inside `<ScrollWrapper>{children}</ScrollWrapper>`
   force `children` to re-render?
*/
