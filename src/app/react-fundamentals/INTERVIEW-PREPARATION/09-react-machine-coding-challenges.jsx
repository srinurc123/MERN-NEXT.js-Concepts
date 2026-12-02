"use client";

// ============================================================
// REACT INTERVIEW PREPARATION: 09 - Top 8 Machine Coding Challenges
// (Most commonly asked 1-year React live-coding interview tasks)
// ============================================================
import React, { useEffect, useState } from "react";

// ------------------------------------------------------------
// 1. Counter with Custom Step & Reset (Tests: functional state, edge limits)
// ------------------------------------------------------------
export function StepCounter() {
  const [count, setCount] = useState(0);
  const [step, setStep] = useState(1);

  return (
    <div>
      <h3>1. Step Counter: {count}</h3>
      <input
        type="number"
        min={1}
        value={step}
        onChange={(e) => setStep(Math.max(1, Number(e.target.value) || 1))}
      />
      <button onClick={() => setCount((c) => c + step)}>+{step}</button>
      <button onClick={() => setCount((c) => Math.max(0, c - step))}>-{step}</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}

// ------------------------------------------------------------
// 2. Todo App with Add, Toggle, Delete & Filter (Tests: immutable CRUD + derived state)
// ------------------------------------------------------------
export function TodoApp() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("all"); // "all" | "active" | "done"

  function addTodo(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setTodos((prev) => [...prev, { id: crypto.randomUUID(), title: text.trim(), done: false }]);
    setText("");
  }

  function toggleTodo(id) {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  function deleteTodo(id) {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  // Derived directly during render—no duplicate `filteredTodos` state!
  const visibleTodos = todos.filter((t) =>
    filter === "active" ? !t.done : filter === "done" ? t.done : true
  );

  return (
    <div>
      <form onSubmit={addTodo}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="New todo" />
        <button type="submit">Add</button>
      </form>
      <div>
        {["all", "active", "done"].map((f) => (
          <button key={f} onClick={() => setFilter(f)} disabled={filter === f}>{f}</button>
        ))}
      </div>
      <ul>
        {visibleTodos.map((t) => (
          <li key={t.id}>
            <span onClick={() => toggleTodo(t.id)}>{t.done ? "✅ " : ""}{t.title}</span>
            <button onClick={() => deleteTodo(t.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ------------------------------------------------------------
// 3. Debounced Search Filter (Tests: useEffect + setTimeout cleanup)
// ------------------------------------------------------------
export function DebouncedSearchFilter({ items = ["React", "Redux", "Next.js", "Node.js"] }) {
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const id = setTimeout(() => setDebounced(query.trim().toLowerCase()), 300);
    return () => clearTimeout(id);
  }, [query]);

  const matches = items.filter((item) => item.toLowerCase().includes(debounced));

  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search..." />
      <ul>{matches.map((m) => <li key={m}>{m}</li>)}</ul>
    </div>
  );
}

// ------------------------------------------------------------
// 4. Tabs Component (Tests: active index/id state + accessibility)
// ------------------------------------------------------------
export function Tabs({ tabs = [{ id: "info", label: "Info", content: "Details" }] }) {
  const [activeId, setActiveId] = useState(tabs[0]?.id);
  const currentTab = tabs.find((t) => t.id === activeId);

  return (
    <div>
      <div role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={tab.id === activeId}
            onClick={() => setActiveId(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div role="tabpanel">{currentTab?.content}</div>
    </div>
  );
}

// ------------------------------------------------------------
// 5. Accordion (Tests: toggling open item ID cleanly)
// ------------------------------------------------------------
export function Accordion({ faqs = [{ id: 1, q: "What is React?", a: "A UI library." }] }) {
  const [openId, setOpenId] = useState(null);

  return (
    <div>
      {faqs.map((faq) => {
        const isOpen = openId === faq.id;
        return (
          <div key={faq.id}>
            <button onClick={() => setOpenId(isOpen ? null : faq.id)}>
              {faq.q} {isOpen ? "▲" : "▼"}
            </button>
            {isOpen && <p>{faq.a}</p>}
          </div>
        );
      })}
    </div>
  );
}

// ------------------------------------------------------------
// 6. Modal with Backdrop Click & Escape Key Close (Tests: stopPropagation + keydown cleanup)
// ------------------------------------------------------------
export function AccessibleModal({ isOpen, onClose, children }) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        {children}
        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------
// 7. Pagination Controls (Tests: derived slices + boundary guards)
// ------------------------------------------------------------
export function SimplePaginator({ items = [], perPage = 5 }) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const slice = items.slice((page - 1) * perPage, page * perPage);

  return (
    <div>
      <ul>{slice.map((item, idx) => <li key={`${item}-${idx}`}>{item}</li>)}</ul>
      <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
      <span>{page} / {totalPages}</span>
      <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
    </div>
  );
}

// ------------------------------------------------------------
// 8. Custom `useFetch` Hook with AbortController (Tests: async + cleanup)
// ------------------------------------------------------------
export function useSimpleFetch(url) {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    setState({ data: null, loading: true, error: null });

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((err) => {
        if (err.name !== "AbortError") {
          setState({ data: null, loading: false, error: err.message });
        }
      });

    return () => controller.abort();
  }, [url]);

  return state;
}
