// ============================================================
// A. CONCEPT NAME: Rendering Lists and the Importance of `key`
// ============================================================

/*
B. WHAT IS IT?
In React, you render arrays of data by transforming each item into JSX using
`.map()`, and giving the outermost returned element a unique, stable `key` prop.

C. WHY DO WE NEED IT?
During re-renders, React uses `key` to know WHICH exact item was added, removed,
or moved—so it updates only what changed instead of mixing up component state.

D. REAL-LIFE EXAMPLE
Nametags in a classroom: if you identify students only by seat number (`index`:
0, 1, 2) and student #0 leaves, everyone shifts seats—so the teacher puts the
wrong grade next to the wrong student! Using each student's ID (`key={student.id}`)
avoids mix-ups.

E. SYNTAX
<ul>
  {users.map((user) => (
    <li key={user.id}>{user.name}</li>
  ))}
</ul>
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React from "react";

// Example 1 (Beginner): Rendering a List with Stable IDs + Empty State
export function TaskList({ tasks }) {
  if (tasks.length === 0) {
    return <p>No tasks yet. Add one above!</p>;
  }

  return (
    <ul>
      {tasks.map((task) => (
        // `key` goes on the outermost element returned inside `.map()`
        <li key={task.id}>
          {task.title} {task.done ? "✅" : "⏳"}
        </li>
      ))}
    </ul>
  );
}

// Example 2 (Real-World): Filtered List + Fragment with `key`
export function ActiveUsersTable({ users }) {
  const activeUsers = users.filter((u) => u.isActive);

  return (
    <div>
      {activeUsers.map((user) => (
        // When returning multiple sibling elements per item, use <React.Fragment key={...}>
        <React.Fragment key={user.id}>
          <strong>{user.name}</strong>
          <span> — {user.email}</span>
          <hr />
        </React.Fragment>
      ))}
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. `tasks.map(...)` transforms each task object into an `<li>` element with `key={task.id}`.
2. If task `"t2"` is deleted, React matches remaining keys (`"t1"`, `"t3"`) and removes
   only `"t2"`'s DOM node without touching the others.

H. COMMON MISTAKES
- Mistake 1: Using array `index` as `key` (`key={index}`) in a list where items can
  be added at the top, deleted, reordered, or have `<input>` state! Input values will
  attach to the wrong items! (Only okay for 100% static read-only lists with no IDs.)
- Mistake 2: Using `key={Math.random()}` -> creates a brand-new key on EVERY render,
  destroying and recreating every DOM node and input focus on every keystroke!
- Mistake 3: Trying to read `props.key` inside the child component (`key` is reserved
  by React and is `undefined` in `props`! Pass `id={item.id}` separately if needed).

I. WHEN SHOULD I USE IT?
Whenever rendering dynamic arrays of items (tables, cards, menus, search results).

J. IMPORTANT INTERVIEW POINTS
1. Why is `index` as `key` bad for dynamic lists? Reordering/inserting/deleting shifts
   indices, causing React to reuse the wrong component state/DOM elements.
2. Why is `Math.random()` as `key` terrible? Forces full unmount/remount on every render.
3. Can a child read `props.key`? No—React strips `key` before passing `props`.

K. QUICK REVISION
- Always pass a unique, stable `key` (database ID) on the outermost JSX inside `.map()`.
- Never use `Math.random()` as a key; avoid `index` on dynamic/editable lists.
- `key` is for React's reconciliation only—it is not passed in `props`.

L. PRACTICE QUESTIONS
1. Where does `key` go if `.map()` renders `<UserRow />` wrapping an `<li>`?
   (Answer: On `<UserRow key={user.id} />` inside `.map()`, NOT on `<li>` inside `UserRow`!)
2. What happens to an uncontrolled `<input>` inside a list item if `key={index}` is used
   and you prepend a new item at index 0?
*/
