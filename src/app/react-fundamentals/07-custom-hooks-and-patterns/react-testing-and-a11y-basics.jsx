"use client";

// ============================================================
// A. CONCEPT NAME: React Testing Basics (RTL), Accessibility (a11y) & TypeScript Props
// ============================================================

/*
B. WHAT IS IT?
Three everyday practical expectations for 1-year React developers:
1. **React Testing Library (RTL)**: Testing UI the way users interact (`render`,
   `screen.getByRole`, `userEvent.click`) rather than testing internal component state.
2. **Accessibility (a11y)**: Using semantic HTML (`<button>`, `<label htmlFor>`),
   `aria-label`, and keyboard focus so screen readers & keyboard users can use your app.
3. **TypeScript + React Basics**: Knowing how to type `children: React.ReactNode`,
   `useState<User | null>(null)`, and event handlers (`React.ChangeEvent<HTMLInputElement>`).

C. WHY DO WE NEED IT?
In production teams, PR reviews reject `<div onClick={...}>` (not keyboard-accessible!),
require basic component tests before shipping, and frequently use TypeScript.

D. REAL-LIFE EXAMPLE
Building a shop entrance: a real door with a clear sign (`<button>`) works for everyone,
whereas painting a door onto a brick wall (`<div onClick>`) only works if you already
know the trick!

E. SYNTAX (React Testing Library + Jest/Vitest Reference)
// LoginForm.test.jsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

test("shows validation error on empty submit", async () => {
  const user = userEvent.setup();
  render(<AccessibleSearchBox onSearch={jest.fn()} />);
  await user.click(screen.getByRole("button", { name: /search/i }));
  expect(screen.getByRole("alert")).toHaveTextContent("Enter a keyword");
});

// TypeScript Quick Cheat Sheet (in .tsx files):
// type CardProps = { title: string; onClose?: () => void; children: React.ReactNode };
// const [user, setUser] = useState<User | null>(null);
// function handleChange(e: React.ChangeEvent<HTMLInputElement>) { ... }
*/

// ============================================================
// F. PRACTICAL ACCESSIBLE COMPONENT EXAMPLE
// ============================================================
import React, { useId, useState } from "react";

export function AccessibleSearchBox({ onSearch }) {
  const inputId = useId();
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!query.trim()) {
      setError("Enter a keyword");
      return;
    }
    setError("");
    onSearch?.(query.trim());
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor={inputId}>Search Courses</label>
      <input
        id={inputId}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-invalid={Boolean(error)}
      />
      <button type="submit">Search</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

/*
G. COMMON MISTAKES & INTERVIEW POINTS
- Mistake 1: Using `<div onClick={save}>Save</div>` -> misses `Enter`/`Space` keyboard
  support and breaks screen readers. Always use `<button type="button">` (or `type="submit"`).
- Mistake 2: Querying by CSS class (`.btn-primary`) in tests instead of accessible queries
  (`getByRole("button", { name: /save/i })`).
- Interview Q: How do you test a component that calls `fetch()`?
  Mock `global.fetch` (or use MSW) and await `await screen.findByText(...)` (which retries async UI).
*/
