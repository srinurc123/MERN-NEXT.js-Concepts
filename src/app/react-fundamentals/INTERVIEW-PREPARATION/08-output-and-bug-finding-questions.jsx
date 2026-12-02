"use client";

// ============================================================
// REACT INTERVIEW PREPARATION: 08 - Output & Bug-Finding Questions
// ============================================================
import React, { useEffect, useState } from "react";

/*
Bug 1 [Easy]: Calling `setCount(count + 1)` multiple times in one click
- Broken code:
    function handleAddThree() {
      setCount(count + 1);
      setCount(count + 1);
      setCount(count + 1);
    }
- Output on 1 click from 0: `1` (NOT 3!), because `count` stays `0` during this render.
- Fix: `setCount((c) => c + 1);` three times -> updates to `3`.
*/

/*
Bug 2 [Medium]: Stale Closure in `setInterval`
- Broken code:
    useEffect(() => {
      const id = setInterval(() => setTime(time + 1), 1000);
      return () => clearInterval(id);
    }, []);
- Output: Stuck at `1` forever because the effect ran once when `time` was `0`.
- Fix: `setTime((t) => t + 1)` inside the interval callback.
*/

/*
Bug 3 [Medium]: Infinite `useEffect` Loop from Inline Object Dependency
- Broken code:
    const filters = { status: "active" }; // New object reference on EVERY render!
    useEffect(() => {
      fetchItems(filters).then(setItems);
    }, [filters]);
- Result: `setItems` re-renders -> new `filters` object -> `useEffect` fires again forever!
- Fix: Pass primitive (`[status]`) or create `filters` inside `useEffect` / `useMemo`.
*/

/*
Bug 4 [Easy]: Mutating Array State Directly
- Broken code:
    function addTodo(title) {
      todos.push({ id: Date.now(), title });
      setTodos(todos);
    }
- Result: UI doesn't update because `Object.is(todos, todos)` is `true`!
- Fix: `setTodos((prev) => [...prev, { id: Date.now(), title }]);`
*/

/*
Bug 5 [Easy]: Invoking Event Handler During Render
- Broken code:
    <button onClick={setCount(count + 1)}>+1</button>
- Result: Throws "Too many re-renders" immediately on mount!
- Fix: `<button onClick={() => setCount((c) => c + 1)}>+1</button>`
*/

/*
Bug 6 [Easy / Medium]: Conditional Hook Call
- Broken code:
    if (!isOpen) return null;
    const [name, setName] = useState("");
- Result: Throws "Rendered more/fewer hooks than expected" when `isOpen` changes!
- Fix: Put `useState("")` ABOVE `if (!isOpen) return null;`.
*/

/*
Bug 7 [Easy]: The `0 && <Component />` JSX Trap
- Broken code:
    {notifications.length && <Badge count={notifications.length} />}
- Output when empty (`length === 0`): Renders `"0"` on screen!
- Fix: `{notifications.length > 0 && <Badge count={notifications.length} />}`
*/

// Clean Fixed Reference Component combining these fixes:
export function BugFreeReferenceCounter() {
  const [count, setCount] = useState(0);
  const [items, setItems] = useState([]);

  useEffect(() => {
    const id = setInterval(() => setCount((c) => c + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div>
      <p>Timer: {count}</p>
      <button onClick={() => setItems((prev) => [...prev, `Item ${prev.length + 1}`])}>
        Add Item
      </button>
      {items.length > 0 && <p>Items: {items.length}</p>}
    </div>
  );
}
