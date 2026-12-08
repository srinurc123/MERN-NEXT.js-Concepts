"use client";

/*
===============================================================================
  FILE: 16-accordion-and-tabs.jsx
  TOPICS: Accordion (Single & Multi-Open), Tabs (ARIA Roles, Keyboard Navigation)
  QUESTIONS:
   31. Build an Accordion
   32. Build a Tabs component
===============================================================================
*/

import React, { useId, useRef, useState } from "react";

// ============================================================================
// QUESTION 31: Build an Accordion (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests clean state modeling (`activeId` vs `Set` for multi-open), semantic HTML
   (`<button>` triggers, NOT clickable `<div>`s!), and ARIA accessibility (`aria-expanded`,
   `aria-controls`, `role="region"`).

3. What problem it solves:
   FAQ sections, collapsible filter sidebars, and compact documentation panels.

4. Explanation in simple English:
   - **Basic version**: tracks a single `openId` (or `null` when all closed). Clicking the
     currently open item toggles it back to `null`; clicking another switches to it.
   - **Improved version**: adds a `allowMultiple` mode (storing open IDs in a `Set`),
     unique ARIA IDs connecting each `<button aria-controls={panelId}>` to its
     `<div id={panelId} role="region" aria-labelledby={btnId}>`, and `hidden` / conditional rendering.
*/

const FAQ_ITEMS = [
  { id: "faq-1", title: "What is React?", content: "A library for building declarative UIs with components." },
  { id: "faq-2", title: "Why use keys in lists?", content: "Keys help React match moved, added, or removed list siblings." },
  { id: "faq-3", title: "When do effects run?", content: "After React commits DOM updates, and cleanup runs before re-runs/unmount." },
];

// 5a. Basic Single-Open Accordion
function BasicAccordion({ items = FAQ_ITEMS }) {
  const [openId, setOpenId] = useState(items[0]?.id ?? null);

  return (
    <div style={{ padding: 8, border: "1px solid #cbd5e1", marginBottom: 12 }}>
      <h4>Basic Accordion (Single-Open)</h4>
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} style={{ borderBottom: "1px solid #e2e8f0" }}>
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              style={{ width: "100%", textAlign: "left", padding: "6px 0", background: "none", border: "none", fontWeight: "bold", cursor: "pointer" }}
            >
              {isOpen ? "▼ " : "▶ "}
              {item.title}
            </button>
            {isOpen && <p style={{ margin: "0 0 8px", paddingLeft: 16 }}>{item.content}</p>}
          </div>
        );
      })}
    </div>
  );
}

// 5b. Improved Accordion (Single or Multi-open + full ARIA wiring)
function ImprovedAccordion({ items = FAQ_ITEMS }) {
  const [allowMultiple, setAllowMultiple] = useState(false);
  const [openIds, setOpenIds] = useState(() => new Set([items[0]?.id].filter(Boolean)));
  const baseId = useId();

  function toggleItem(id) {
    setOpenIds((prev) => {
      const next = new Set(allowMultiple ? prev : []);
      if (prev.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  return (
    <div style={{ padding: 12, border: "1px solid #cbd5e1" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <h4 style={{ margin: 0 }}>Improved Accessible Accordion</h4>
        <label style={{ fontSize: 13 }}>
          <input
            type="checkbox"
            checked={allowMultiple}
            onChange={(e) => {
              const multi = e.target.checked;
              setAllowMultiple(multi);
              if (!multi && openIds.size > 1) {
                const [first] = openIds;
                setOpenIds(new Set([first]));
              }
            }}
          />{" "}
          Allow multiple open
        </label>
      </div>

      {items.length === 0 ? (
        <p style={{ color: "#64748b" }}>No sections available.</p>
      ) : (
        items.map((item) => {
          const isOpen = openIds.has(item.id);
          const triggerId = `${baseId}-btn-${item.id}`;
          const panelId = `${baseId}-panel-${item.id}`;

          return (
            <div key={item.id} style={{ borderTop: "1px solid #e2e8f0" }}>
              <h5 style={{ margin: 0 }}>
                <button
                  id={triggerId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(item.id)}
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "8px 4px",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: 14,
                    fontWeight: 600,
                  }}
                >
                  <span>{item.title}</span>
                  <span aria-hidden="true">{isOpen ? "−" : "+"}</span>
                </button>
              </h5>
              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                hidden={!isOpen}
                style={{ padding: "0 8px 10px", fontSize: 14, color: "#334155" }}
              >
                {item.content}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

/*
6. How it works / flow:
   - Mount: `openIds` starts with `FAQ_ITEMS[0].id`; `useId()` generates stable SSR-safe IDs.
   - Click item in single mode: creates empty `Set` and adds clicked `id` (or leaves empty if it was already open).
   - Click item in multi mode: clones `prev` `Set` and toggles just that `id`.

7. Edge cases and gotchas:
   - Mutating a `Set` in state (`openIds.add(id); setOpenIds(openIds)`) fails to re-render—always create `new Set(...)`!
   - Switching from multi-open back to single-open -> collapses extra panels cleanly down to the first open item.
   - Empty `items` -> shows empty message without crashing on `items[0].id`.

8. Performance notes:
   - Using `hidden={!isOpen}` preserves DOM/child state inside collapsed panels; conditional `{isOpen && ...}` unmounts collapsed panels for faster initial render if panels are heavy.

9. Sample usage:
   - Render `<ImprovedAccordion />`. Toggle sections, check "Allow multiple open", and test Tab + Enter/Space keyboard access.

10. Common follow-up questions:
    - Q: Why wrap the trigger `<button>` inside a heading (`<h3>`/`<h5>`)?
      A: Screen-reader users often navigate pages by heading landmarks; putting the `<button>` inside the heading preserves document outline AND native Enter/Space button behavior.
    - Q: How would you support Up/Down Arrow key navigation between accordion headers?
      A: Store button refs in an array and handle `onKeyDown` for `ArrowDown` / `ArrowUp` / `Home` / `End` moving `.focus()`.
    - Q: Why use `useId()` instead of `Math.random()` for `aria-controls`?
      A: `useId()` generates deterministic IDs matching between server SSR and client hydration.

11. Mistakes to avoid:
    - Making a `<div onClick={...}>` the clickable accordion header (not focusable with Tab and invisible to keyboard/screen-reader users!).
    - Mutating `Set` in place without `new Set(prev)`.

12. One-line answer:
    "Track open section IDs in `useState` (single ID or `Set` for multi-open), render semantic `<button>` headers with `aria-expanded` and `aria-controls`, and link each panel via `role=\"region\"` and `aria-labelledby`."
*/


// ============================================================================
// QUESTION 32: Build a Tabs component (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests accessible WAI-ARIA Tabs pattern (`role="tablist"`, `role="tab"`, `role="tabpanel"`,
   `aria-selected`), roving `tabIndex`, and ArrowLeft/ArrowRight keyboard navigation.

3. What problem it solves:
   Switching between Profile/Settings/Billing views or Code/Preview tabs cleanly.

4. Explanation in simple English:
   - **Basic version**: tracks `activeIndex`, renders tab buttons and the active panel's content.
   - **Improved version**: implements WAI-ARIA `tablist` / `tab` / `tabpanel` roles,
     `ArrowLeft` / `ArrowRight` / `Home` / `End` keyboard switching with automatic focus movement,
     roving `tabIndex` (`0` on active tab, `-1` on inactive tabs), and optional disabled tabs.
*/

const TAB_DATA = [
  { id: "overview", label: "Overview", content: "React builds UIs from small, isolated components." },
  { id: "hooks", label: "Hooks", content: "useState, useEffect, and custom hooks manage state & side effects." },
  { id: "perf", label: "Performance", content: "Measure with Profiler first, then apply memoization or code splitting." },
  { id: "disabled", label: "Locked", content: "Hidden", disabled: true },
];

// 5a. Basic Tabs
function BasicTabs({ tabs = TAB_DATA.slice(0, 3) }) {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div style={{ padding: 8, border: "1px solid #cbd5e1", marginBottom: 12 }}>
      <h4>Basic Tabs</h4>
      <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
        {tabs.map((tab, idx) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            style={{ fontWeight: idx === activeIndex ? "bold" : "normal" }}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div style={{ padding: 8, background: "#f8fafc" }}>{tabs[activeIndex]?.content}</div>
    </div>
  );
}

// 5b. Improved Accessible Tabs (WAI-ARIA roles + ArrowLeft/Right/Home/End keyboard nav)
function ImprovedTabs({ tabs = TAB_DATA }) {
  const [activeId, setActiveId] = useState(() => tabs.find((t) => !t.disabled)?.id ?? null);
  const tabRefs = useRef([]);
  const baseId = useId();

  const activeTab = tabs.find((t) => t.id === activeId) || null;

  function focusAndSelectByIndex(startIdx, direction) {
    const total = tabs.length;
    for (let step = 0; step < total; step++) {
      const candidateIdx = (startIdx + direction * step + total) % total;
      if (!tabs[candidateIdx].disabled) {
        setActiveId(tabs[candidateIdx].id);
        tabRefs.current[candidateIdx]?.focus();
        return;
      }
    }
  }

  function handleKeyDown(e, index) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      focusAndSelectByIndex(index + 1, 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusAndSelectByIndex(index - 1, -1);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusAndSelectByIndex(0, 1);
    } else if (e.key === "End") {
      e.preventDefault();
      focusAndSelectByIndex(tabs.length - 1, -1);
    }
  }

  if (tabs.length === 0) return <p>No tabs available.</p>;

  return (
    <div style={{ padding: 12, border: "1px solid #cbd5e1" }}>
      <h4>Improved Accessible Tabs (Try ArrowLeft / ArrowRight!)</h4>
      <div role="tablist" aria-label="React Interview Sections" style={{ display: "flex", gap: 4, borderBottom: "2px solid #cbd5e1" }}>
        {tabs.map((tab, index) => {
          const isSelected = tab.id === activeId;
          const tabDomId = `${baseId}-tab-${tab.id}`;
          const panelDomId = `${baseId}-panel-${tab.id}`;

          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={tabDomId}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={panelDomId}
              disabled={Boolean(tab.disabled)}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveId(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              style={{
                padding: "8px 12px",
                border: "none",
                borderBottom: isSelected ? "2px solid #0284c7" : "2px solid transparent",
                background: isSelected ? "#e0f2fe" : "transparent",
                fontWeight: isSelected ? "bold" : "normal",
                cursor: tab.disabled ? "not-allowed" : "pointer",
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab && (
        <div
          id={`${baseId}-panel-${activeTab.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${activeTab.id}`}
          tabIndex={0}
          style={{ padding: 12, background: "#f8fafc" }}
        >
          {activeTab.content}
        </div>
      )}
    </div>
  );
}

/*
6. How it works / flow:
   - Mount: selects the first non-disabled tab (`"overview"`), giving it `tabIndex={0}` and others `tabIndex={-1}`.
   - Keyboard: pressing `ArrowRight` skips disabled `"Locked"` tab and wraps cleanly around to `"Overview"`.

7. Edge cases and gotchas:
   - First tab is disabled (`disabled: true`) -> initializer uses `tabs.find(t => !t.disabled)` instead of blindly picking index 0!
   - All tabs disabled -> safely skips selection without infinite loop (`step < total`).

8. Performance notes:
   - Mounting only the active panel keeps DOM small; if panels contain stateful forms that shouldn't reset when switching tabs, render all panels with `hidden={!isSelected}`.

9. Sample usage:
   - Render `<ImprovedTabs />`. Click tabs or focus a tab and press `ArrowLeft`, `ArrowRight`, `Home`, `End`.

10. Common follow-up questions:
    - Q: What is "roving tabIndex" and why do Tabs use it?
      A: Only the active tab has `tabIndex={0}` (others have `-1`), so pressing Tab moves focus straight from the active tab into the `tabpanel` instead of tabbing through 10 tab buttons!
    - Q: How would you design a **Compound Component** API for Tabs (`<Tabs><Tabs.List><Tabs.Tab /></Tabs.List><Tabs.Panel /></Tabs>`)?
      A: Share `activeId` and `setActiveId` via an internal `TabsContext` so consumers have full layout flexibility.
    - Q: Should clicking a tab update the URL?
      A: For page-level views (e.g., `/settings/billing`), yes—use routes or query params so users can bookmark/share a specific tab.

11. Mistakes to avoid:
    - Leaving `tabIndex={0}` on every tab button instead of roving `tabIndex`.
    - Forgetting to skip `disabled` tabs during `ArrowLeft` / `ArrowRight` keyboard navigation.

12. One-line answer:
    "Track `activeId` in state, connect `role=\"tablist\"`, `role=\"tab\"`, and `role=\"tabpanel\"` via `aria-controls`/`aria-labelledby`, and use roving `tabIndex` plus Arrow-key navigation."
*/

export default function AccordionAndTabsApp() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto" }}>
      <h2>16 - Accordion &amp; Tabs</h2>
      <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 16 }}>
        <h3>Q31 Demo: Accordion</h3>
        <BasicAccordion />
        <ImprovedAccordion />
      </section>
      <section style={{ border: "1px solid #ddd", padding: 12 }}>
        <h3>Q32 Demo: Tabs</h3>
        <BasicTabs />
        <ImprovedTabs />
      </section>
    </main>
  );
}
