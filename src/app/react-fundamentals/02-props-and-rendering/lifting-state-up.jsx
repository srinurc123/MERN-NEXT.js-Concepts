"use client";

// ============================================================
// A. CONCEPT NAME: Lifting State Up
// ============================================================

/*
B. WHAT IS IT?
"Lifting state up" means moving shared state from two child/sibling components
into their closest common parent component, then passing the state value AND
updater callback down as props.

C. WHY DO WE NEED IT?
Sibling components in React cannot talk directly to each other. If `<SearchBar>`
updates a search query and `<ProductList>` needs to filter by that query, the
`query` state must live in their shared parent (`<CatalogPage>`).

D. REAL-LIFE EXAMPLE
Two coworkers (`SearchBar` and `ProductList`) need to stay synced on the same
whiteboard. Instead of whispering back and forth, they put the whiteboard in
their manager's office (`Parent`) so both always see the single source of truth.

E. SYNTAX
function Parent() {
  const [query, setQuery] = useState("");
  return (
    <>
      <SearchInput value={query} onChange={setQuery} />
      <ResultsList query={query} />
    </>
  );
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useState } from "react";

// Child 1: Controlled search input (no local state needed!)
function SearchBox({ query, onQueryChange }) {
  return (
    <input
      type="text"
      placeholder="Search courses..."
      value={query}
      onChange={(e) => onQueryChange(e.target.value)}
    />
  );
}

// Child 2: Filtered list reading the SAME `query` from parent
function CourseList({ courses, query }) {
  const filtered = courses.filter((c) =>
    c.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <ul>
      {filtered.map((course) => (
        <li key={course}>{course}</li>
      ))}
    </ul>
  );
}

// Common Parent: Holds the single source of truth (`query`)
export function CourseExplorer() {
  const [query, setQuery] = useState("");
  const courses = ["React Hooks", "JavaScript Async", "Next.js App Router"];

  return (
    <div>
      <SearchBox query={query} onQueryChange={setQuery} />
      <CourseList courses={courses} query={query} />
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. `CourseExplorer` owns `query` (`""`).
2. User types `"react"` in `SearchBox` -> calls `onQueryChange("react")` -> runs `setQuery("react")` in `CourseExplorer`.
3. `CourseExplorer` re-renders with `query = "react"`, updating BOTH `SearchBox` and `CourseList`.

H. COMMON MISTAKES
- Mistake: Duplicating the same state in both child and parent (`const [localVal, setLocalVal] = useState(props.val)`)!
  They quickly go out of sync! Keep ONE single source of truth.

I. WHEN SHOULD I USE IT?
Whenever 2+ sibling components need to read or update the same piece of data
(search bar + list, selected tab + tab panel, filter sidebar + results).

J. IMPORTANT INTERVIEW POINTS
1. What is "Single Source of Truth" in React? Keeping a piece of state in ONE owner
   component rather than copying it into multiple local states.
2. When does lifting state up become painful? When state has to pass through 5+
   unrelated intermediate layers ("prop drilling")—at that point use Composition or Context.

K. QUICK REVISION
- Move shared state to the closest common parent.
- Pass state down as props; pass updater callbacks down to change it.
- Avoid duplicating props into child `useState` unless intentionally creating a draft.

L. PRACTICE QUESTIONS
1. You have `<CartSummary>` and `<ProductList>` that both need `cartItems`. Where should
   `cartItems` state live?
2. Why is copying `props.query` into `useState(props.query)` inside `CourseList` a bug?
*/
