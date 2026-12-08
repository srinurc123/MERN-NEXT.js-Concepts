"use client";

/*
===============================================================================
  FILE: 06-lists-and-keys.jsx
  TOPICS: List Rendering, Keys & Reconciliation, Immutable CRUD, Derived State
  QUESTIONS:
   11. Rendering lists and why keys matter
   12. Build a todo list with add, delete and toggle complete
===============================================================================
*/

import React, { useState } from "react";

// ============================================================================
// QUESTION 11: Rendering lists and why keys matter (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests how React matches list items across renders during reconciliation, and why
   using array `index` as a `key` breaks stateful inputs or animations when items reorder/delete.

3. What problem it solves:
   Prevents subtle UI bugs where typing in row #1 shifts into row #2 after deleting
   or prepending an item, and lets React reuse existing DOM nodes efficiently.

4. Explanation in simple English:
   - When rendering arrays with `.map()`, React asks for a unique, stable `key` prop on each item.
   - Think of `key` like a person's ID badge: if Alice moves from seat 0 to seat 1,
     React sees `key="alice"` moved and preserves her state (input text, checkboxes, focus).
   - If you use `key={index}`, seat 0 is ALWAYS `"0"`—so if you insert Bob at seat 0,
     React thinks Alice turned into Bob and keeps Alice's typed input inside Bob's row!
   - `index` is ONLY safe if the list is static, never reordered, never filtered, and items have no internal state.
*/

// 5. Code: Wrong Way (`key={index}`) vs Right Way (`key={item.id}`) with stateful `<input />`

function RowWithUncontrolledInput({ label }) {
  // Uncontrolled input keeps its own DOM value; wrong keys scramble this DOM state!
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4 }}>
      <span style={{ minWidth: 70 }}>{label}:</span>
      <input type="text" placeholder={`Note for ${label}`} />
    </div>
  );
}

function ListsAndKeysDemo() {
  const [items, setItems] = useState([
    { id: "id-1", label: "Apple" },
    { id: "id-2", label: "Banana" },
  ]);
  const [nextNum, setNextNum] = useState(3);

  function prependItem() {
    setItems((prev) => [{ id: `id-${nextNum}`, label: `Item ${nextNum}` }, ...prev]);
    setNextNum((n) => n + 1);
  }

  return (
    <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 16 }}>
      <h3>Q11 Demo: Why Index Keys Break Stateful Rows</h3>
      <p style={{ fontSize: 13 }}>
        Type inside Apple&apos;s input box below, then click &quot;Prepend Item&quot;:
      </p>
      <button type="button" onClick={prependItem} style={{ marginBottom: 10 }}>
        Prepend New Item at Top
      </button>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div style={{ padding: 8, background: "#fef2f2" }}>
          <strong>WRONG (key=index):</strong>
          {items.map((item, index) => (
            <RowWithUncontrolledInput key={index} label={item.label} />
          ))}
        </div>

        <div style={{ padding: 8, background: "#f0fdf4" }}>
          <strong>RIGHT (key=item.id):</strong>
          {items.map((item) => (
            <RowWithUncontrolledInput key={item.id} label={item.label} />
          ))}
        </div>
      </div>
    </section>
  );
}

/*
6. How it works / flow:
   - First render: Apple is at index 0, Banana at index 1. User types `"sweet"` into Apple's input.
   - Click "Prepend": `items` becomes `[Item 3, Apple, Banana]`.
   - With `key={index}`: React matches old `key=0` (with `"sweet"` inside DOM `<input>`) to new `Item 3`,
     so `"sweet"` wrongly jumps onto `Item 3`!
   - With `key={item.id}`: React keeps `"sweet"` attached to `key="id-1"` (Apple) and mounts a fresh empty input for `id-3`.

7. Edge cases and gotchas:
   - Using `key={Math.random()}` or `key={crypto.randomUUID()}` **inside JSX render** generates a brand-new
     key every render, destroying and recreating every DOM node and losing input focus on every keystroke!
   - Keys only need to be unique among **siblings** in the same array, not globally across the entire app.
   - `key` is NOT passed down as `props.key` inside the child component (React reserves it; pass `id={item.id}` separately if needed).

8. Performance notes:
   - Stable keys let React reorder DOM nodes in O(n) without tearing down and remounting subtrees.

9. Sample usage:
   - Render `<ListsAndKeysDemo />`, type in "Apple", click "Prepend New Item at Top", and compare left vs right panels.

10. Common follow-up questions:
    - Q: When IS `key={index}` acceptable?
      A: Only when the list is strictly static (no inserts, deletes, sorting, or filtering) AND items have no IDs and no local state/inputs.
    - Q: Why not use `key={Math.random()}`?
      A: It creates new keys on every render, causing full unmount/remount, broken animations, and lost input focus.
    - Q: How do you assign keys when returning two sibling elements (`<dt>` and `<dd>`) per item?
      A: Wrap them in `<React.Fragment key={item.id}>...</React.Fragment>` (short syntax `<>` cannot take a `key`).

11. Mistakes to avoid:
    - Using array index as key on dynamic/editable lists.
    - Generating `Math.random()` / `Date.now()` keys during render instead of when creating the data item.
    - Trying to read `props.key` inside the child component (`undefined`).

12. One-line answer:
    "Keys give React a stable identity for each sibling across renders so reconciliation accurately moves, updates, or deletes items without scrambling DOM or component state; use stable IDs, never `Math.random()` or dynamic list indices."
*/


// ============================================================================
// QUESTION 12: Build a todo list with add, delete and toggle complete (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   The #1 React machine-coding challenge. Tests immutable array updates (`[...prev, item]`,
   `.map()`, `.filter()`), form submission, derived state (`filter` + counts), and accessibility.

3. What problem it solves:
   Task managers, checklists, notification centers, and any CRUD list UI in React.

4. Explanation in simple English:
   - **Basic version**: maintains `todos` and `text` states, supporting Add, Toggle complete, and Delete.
   - **Improved version**: adds status filtering (`all` / `active` / `completed`) using **derived state**
     (computed during render, NOT stored in extra `useState`!), inline editing or Clear Completed,
     proper `<label>` / checkbox accessibility, and empty-state feedback.
*/

// 5a. Basic Todo List
function BasicTodoList() {
  const [todos, setTodos] = useState([
    { id: 1, text: "Review React keys", done: true },
    { id: 2, text: "Practice machine coding", done: false },
  ]);
  const [text, setText] = useState("");

  function handleAdd(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    setTodos((prev) => [...prev, { id: Date.now(), text: trimmed, done: false }]);
    setText("");
  }

  function toggleTodo(id) {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  function deleteTodo(id) {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <div style={{ padding: 8, border: "1px solid #cbd5e1", marginBottom: 12 }}>
      <h4>Basic Todo List</h4>
      <form onSubmit={handleAdd} style={{ display: "flex", gap: 6, marginBottom: 8 }}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a todo..."
        />
        <button type="submit">Add</button>
      </form>
      <ul style={{ paddingLeft: 20, margin: 0 }}>
        {todos.map((todo) => (
          <li key={todo.id}>
            <label style={{ textDecoration: todo.done ? "line-through" : "none" }}>
              <input
                type="checkbox"
                checked={todo.done}
                onChange={() => toggleTodo(todo.id)}
              />{" "}
              {todo.text}
            </label>{" "}
            <button type="button" onClick={() => deleteTodo(todo.id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// 5b. Improved Todo List (Derived filtering, counts, Clear Completed, accessible empty state)
function ImprovedTodoList() {
  const [todos, setTodos] = useState([
    { id: "t-1", text: "Understand Virtual DOM", done: true },
    { id: "t-2", text: "Build accessible Todo UI", done: false },
  ]);
  const [inputText, setInputText] = useState("");
  const [filter, setFilter] = useState("all"); // "all" | "active" | "completed"

  function handleAdd(e) {
    e.preventDefault();
    const clean = inputText.trim();
    if (!clean) return;
    const newId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`;
    setTodos((prev) => [...prev, { id: newId, text: clean, done: false }]);
    setInputText("");
  }

  function handleToggle(id) {
    setTodos((prev) =>
      prev.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo))
    );
  }

  function handleDelete(id) {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  }

  function handleClearCompleted() {
    setTodos((prev) => prev.filter((todo) => !todo.done));
  }

  // Derived values computed on render — avoids out-of-sync duplicate state!
  const remainingCount = todos.filter((t) => !t.done).length;
  const completedCount = todos.length - remainingCount;
  const visibleTodos = todos.filter((t) => {
    if (filter === "active") return !t.done;
    if (filter === "completed") return t.done;
    return true;
  });

  return (
    <div style={{ padding: 12, border: "1px solid #cbd5e1" }}>
      <h4>Improved Todo App ({remainingCount} left)</h4>
      <form onSubmit={handleAdd} style={{ display: "flex", gap: 8, marginBottom: 10 }}>
        <input
          aria-label="New todo title"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="What needs to be done?"
        />
        <button type="submit" disabled={!inputText.trim()}>
          Add
        </button>
      </form>

      <div role="group" aria-label="Filter todos" style={{ display: "flex", gap: 6, marginBottom: 10 }}>
        {["all", "active", "completed"].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            aria-pressed={filter === tab}
            style={{ fontWeight: filter === tab ? "bold" : "normal" }}
          >
            {tab[0].toUpperCase() + tab.slice(1)}
          </button>
        ))}
        {completedCount > 0 && (
          <button type="button" onClick={handleClearCompleted} style={{ marginLeft: "auto" }}>
            Clear Completed ({completedCount})
          </button>
        )}
      </div>

      {visibleTodos.length === 0 ? (
        <p style={{ color: "#64748b" }}>No todos in this view.</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {visibleTodos.map((todo) => (
            <li
              key={todo.id}
              style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}
            >
              <label style={{ textDecoration: todo.done ? "line-through" : "none", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={todo.done}
                  onChange={() => handleToggle(todo.id)}
                />{" "}
                {todo.text}
              </label>
              <button
                type="button"
                onClick={() => handleDelete(todo.id)}
                aria-label={`Delete ${todo.text}`}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/*
6. How it works / flow:
   - First render: renders 2 initial todos, derives `remainingCount = 1`, `visibleTodos = todos`.
   - Add: `handleAdd` trims whitespace, appends a new object with unique `id`, resets `inputText`.
   - Toggle/Delete: `.map()` creates a new toggled object without mutating; `.filter()` returns a new array without the deleted item.

7. Edge cases and gotchas:
   - Submitting empty/whitespace-only input `"   "` -> blocked via `if (!clean) return;`.
   - Rapidly adding two todos within the same millisecond -> `crypto.randomUUID()` avoids `Date.now()` key collisions.
   - Empty filtered view (e.g., all todos completed while viewing "Active") -> displays helpful empty-state message.

8. Performance notes:
   - Derived `visibleTodos` is O(n) and cheap for hundreds of todos; wrap in `useMemo` if the list grows to thousands of items.

9. Sample usage:
   - Render `<ImprovedTodoList />`. Add a task, check it off, switch tabs `All / Active / Completed`, and click `Clear Completed`.

10. Common follow-up questions:
    - Q: Why not keep a separate `filteredTodos` state updated in `useEffect`?
      A: That causes redundant renders and synchronization bugs; computing `visibleTodos` during render is simpler and always accurate.
    - Q: How would you add inline editing to each todo item?
      A: Track `editingId` + `editText` state, render an `<input>` for the matching row, and save on Enter/blur.
    - Q: How would you persist todos across reloads?
      A: Save `todos` to `localStorage` via a `useLocalStorage` custom hook or lazy `useState` + `useEffect`.

11. Mistakes to avoid:
    - Mutating `todos.push(...)` or `todo.done = !todo.done` directly in place (breaks React change detection).
    - Using `index` as `key` (deleting item 0 shifts later items and breaks checkbox/input identity).

12. One-line answer:
    "Store the source `todos` array with unique IDs in `useState`, perform immutable CRUD updates (`spread`, `.map`, `.filter`), and derive filtered lists and counts directly during render."
*/

export default function ListsAndKeysApp() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto" }}>
      <h2>06 - Lists, Keys &amp; Todo App</h2>
      <ListsAndKeysDemo />
      <section style={{ border: "1px solid #ddd", padding: 12 }}>
        <h3>Q12 Demo: Todo List</h3>
        <BasicTodoList />
        <ImprovedTodoList />
      </section>
    </main>
  );
}
