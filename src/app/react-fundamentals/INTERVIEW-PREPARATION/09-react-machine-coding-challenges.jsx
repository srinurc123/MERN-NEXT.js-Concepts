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
  const [selectedId, setSelectedId] = useState(tabs[0]?.id);
  const currentTab = tabs.find((t) => t.id === selectedId) ?? tabs[0];
  const activeId = currentTab?.id;

  return (
    <div>
      <div role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            id={`tab-${tab.id}`}
            role="tab"
            aria-selected={tab.id === activeId}
            aria-controls={`panel-${tab.id}`}
            onClick={() => setSelectedId(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {currentTab && (
        <div role="tabpanel" id={`panel-${currentTab.id}`} aria-labelledby={`tab-${currentTab.id}`}>
          {currentTab.content}
        </div>
      )}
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
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * perPage;
  const slice = items.slice(start, start + perPage);

  return (
    <div>
      <ul>{slice.map((item, idx) => <li key={item?.id ?? `${start + idx}`}>{String(item?.label ?? item)}</li>)}</ul>
      <button disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>Prev</button>
      <span>{safePage} / {totalPages}</span>
      <button disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>Next</button>
    </div>
  );
}

// ------------------------------------------------------------
// 8. Custom `useFetch` Hook with AbortController (Tests: async + cleanup)
// ------------------------------------------------------------
export function useSimpleFetch(url) {
  const [state, setState] = useState({ data: null, loading: Boolean(url), error: null });

  useEffect(() => {
    if (!url) {
      setState({ data: null, loading: false, error: null });
      return;
    }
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

// ------------------------------------------------------------
// 9. Stopwatch with Start, Pause & Reset (Tests: setInterval + cleanup)
// ------------------------------------------------------------
export function Stopwatch() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  return (
    <div>
      <p>Elapsed: {seconds}s</p>
      <button onClick={() => setRunning((r) => !r)}>{running ? "Pause" : "Start"}</button>
      <button onClick={() => { setRunning(false); setSeconds(0); }}>Reset</button>
    </div>
  );
}

// ------------------------------------------------------------
// 10. Dropdown with Click-Outside to Close (Tests: useRef + contains + cleanup)
// ------------------------------------------------------------
export function DropdownMenu({ options = ["Profile", "Settings", "Logout"] }) {
  const [open, setOpen] = useState(false);
  const boxRef = React.useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  return (
    <div ref={boxRef}>
      <button aria-expanded={open} onClick={() => setOpen((o) => !o)}>Menu</button>
      {open && <ul>{options.map((opt) => <li key={opt}>{opt}</li>)}</ul>}
    </div>
  );
}
