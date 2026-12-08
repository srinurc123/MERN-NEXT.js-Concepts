"use client";

/*
===============================================================================
  FILE: 14-custom-hooks-utilities.jsx
  TOPICS: useDebounce, useLocalStorage, SSR Safety, Cross-Tab Storage Sync
  QUESTIONS:
   27. Build a useDebounce hook
   28. Build a useLocalStorage hook
===============================================================================
*/

import React, { useCallback, useEffect, useState } from "react";

// ============================================================================
// QUESTION 27: Build a useDebounce hook (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests converting the classic JS debounce utility into a declarative React Hook
   with proper `clearTimeout` cleanup on value change and unmount.

3. What problem it solves:
   Delays triggering API searches, auto-save drafts, or heavy filter computations
   until the user pauses typing for `delay` milliseconds.

4. Explanation in simple English:
   - **Basic version**: `useDebounce(value, delay)` stores `debouncedValue` in `useState`.
     Whenever `value` or `delay` changes, `useEffect` starts a `setTimeout` for `delay` ms
     to update `debouncedValue`, and returns `() => clearTimeout(id)` in cleanup!
   - If the user types again before `delay` finishes, React runs cleanup first—canceling
     the previous timer and restarting the countdown!
   - **Improved version**: also handles `delay <= 0` cleanly and pairs nicely with an
     instant `isDebouncing` indicator (`value !== debouncedValue`).
*/

// 5a. Basic `useDebounce`
function useDebounceBasic(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

// 5b. Improved `useDebounce` (safe delay guard + optional immediate clear/flush info)
function useDebounce(value, delay = 400) {
  const safeDelay = typeof delay === "number" && delay > 0 ? delay : 0;
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedValue(value);
    }, safeDelay);

    return () => {
      clearTimeout(timerId);
    };
  }, [value, safeDelay]);

  return safeDelay === 0 ? value : debouncedValue;
}

function UseDebounceDemo() {
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedTerm = useDebounce(searchTerm, 450);
  const basicDebounced = useDebounceBasic(searchTerm, 450);
  const isWaiting = searchTerm !== debouncedTerm;

  return (
    <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 16 }}>
      <h3>Q27 Demo: useDebounce Hook</h3>
      <input
        aria-label="Debounced input"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Type rapidly here..."
      />
      <p style={{ margin: "8px 0 0" }}>
        Immediate: <strong>{searchTerm || "(empty)"}</strong>
      </p>
      <p style={{ margin: "4px 0 0" }}>
        Debounced (450ms): <strong>{debouncedTerm || "(empty)"}</strong>{" "}
        {isWaiting && <em>(waiting...)</em>}
      </p>
      <small style={{ color: "#64748b" }}>Basic hook value: {basicDebounced || "(empty)"}</small>
    </section>
  );
}

/*
6. How it works / flow:
   - Mount (`searchTerm = ""`): `debouncedValue = ""`, initial timer schedules `""` -> no visual change.
   - User types `"r"`, `"re"`, `"rea"` within 100ms: each keystroke changes `value` -> `useEffect` cleanup
     cancels the previous timer before starting a new 450ms timer.
   - User pauses 450ms: final timer fires -> `setDebouncedValue("rea")` runs once!
   - Unmount while timer pending: cleanup clears timer cleanly.

7. Edge cases and gotchas:
   - Passing an inline object `useDebounce({ q }, 300)` restarts the timer on EVERY render because `{ q }` is a new reference! Pass primitives or memoized objects.
   - `delay = 0` or negative -> `safeDelay` clamps to `0` and returns `value` directly.

8. Performance notes:
   - Prevents redundant API calls and expensive filter renders while the user is actively typing.

9. Sample usage:
   - Render `<UseDebounceDemo />`, type quickly, and observe `Debounced` only updates 450ms after you stop.

10. Common follow-up questions:
    - Q: How is `useDebounce(value, delay)` (debouncing a **value**) different from `useDebouncedCallback(fn, delay)` (debouncing a **function**)?
      A: `useDebounce` delays a reactive value so a downstream `useEffect` fires later; `useDebouncedCallback` wraps an event callback directly via `useRef` timer + `useCallback`.
    - Q: What happens in `useDebounce` if the component unmounts before 450ms?
      A: React runs the `useEffect` cleanup (`clearTimeout`), preventing state updates on an unmounted timer.
    - Q: How can you show a "Typing..." indicator without extra state?
      A: Derive `const isDebouncing = value !== debouncedValue;`!

11. Mistakes to avoid:
    - Forgetting `return () => clearTimeout(timerId)` in `useEffect` (every keystroke fires late instead of canceling previous ones!).
    - Putting `debouncedValue` inside `useEffect` deps unnecessarily.

12. One-line answer:
    "`useDebounce(value, delay)` stores a delayed state updated via `setTimeout` inside `useEffect`, using `clearTimeout` in cleanup so rapid changes cancel prior timers until input settles."
*/


// ============================================================================
// QUESTION 28: Build a useLocalStorage hook (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests lazy `useState` initialization, JSON serialization/deserialization with
   `try/catch`, SSR (`window === undefined`) safety, functional updater support,
   and cross-tab synchronization via the `storage` event.

3. What problem it solves:
   Persisting user preferences (theme, draft form input, sidebar collapse state,
   table page size) across browser refreshes seamlessly like `useState`.

4. Explanation in simple English:
   - **Basic version**: reads `localStorage.getItem(key)` lazily inside `useState(() => ...)`
     and writes `localStorage.setItem(key, JSON.stringify(value))` inside `useEffect`.
   - **Improved version**:
     1) Guards `typeof window === "undefined"` so Next.js SSR never crashes.
     2) Wraps `JSON.parse` / `setItem` in `try/catch` (corrupt JSON or Safari Private Mode quota errors).
     3) Supports functional updates (`setVal(prev => ...)`), `removeValue()`, and listens to `window` `"storage"` events so changes in another browser tab sync live!
*/

// 5a. Basic `useLocalStorageBasic`
function useLocalStorageBasic(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    if (typeof window === "undefined") return initialValue;
    try {
      const item = window.localStorage.getItem(key);
      return item !== null ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Ignore storage quota errors
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}

// 5b. Improved `useLocalStorage` (SSR-safe, functional updates, remove helper, cross-tab sync)
function useLocalStorage(key, initialValue) {
  const readValue = useCallback(() => {
    if (typeof window === "undefined") {
      return typeof initialValue === "function" ? initialValue() : initialValue;
    }
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) return JSON.parse(raw);
      return typeof initialValue === "function" ? initialValue() : initialValue;
    } catch {
      return typeof initialValue === "function" ? initialValue() : initialValue;
    }
  }, [key, initialValue]);

  const [value, setValue] = useState(readValue);

  // Persist synchronously when caller updates state (supports functional updaters!)
  const setStoredValue = useCallback(
    (updater) => {
      setValue((prev) => {
        const nextValue = typeof updater === "function" ? updater(prev) : updater;
        if (typeof window !== "undefined") {
          try {
            window.localStorage.setItem(key, JSON.stringify(nextValue));
          } catch {
            // Handle QuotaExceededError or disabled storage gracefully
          }
        }
        return nextValue;
      });
    },
    [key]
  );

  const removeStoredValue = useCallback(() => {
    const fallback = typeof initialValue === "function" ? initialValue() : initialValue;
    setValue(fallback);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(key);
      } catch {
        // Ignore storage errors
      }
    }
  }, [key, initialValue]);

  // Listen for changes from OTHER browser tabs sharing the same origin
  useEffect(() => {
    if (typeof window === "undefined") return;
    function handleStorageChange(event) {
      if (event.key !== key) return;
      if (event.newValue === null) {
        setValue(typeof initialValue === "function" ? initialValue() : initialValue);
      } else {
        try {
          setValue(JSON.parse(event.newValue));
        } catch {
          // Ignore malformed JSON from external edits
        }
      }
    }
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [key, initialValue]);

  return [value, setStoredValue, removeStoredValue];
}

function UseLocalStorageDemo() {
  const [savedName, setSavedName, clearSavedName] = useLocalStorage("interview_demo_name", "Guest");
  const [basicVisits, setBasicVisits] = useLocalStorageBasic("interview_demo_visits", 1);

  return (
    <section style={{ border: "1px solid #ddd", padding: 12 }}>
      <h3>Q28 Demo: useLocalStorage Hook</h3>
      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
        <input
          aria-label="Persisted user name"
          value={savedName}
          onChange={(e) => setSavedName(e.target.value)}
        />
        <button type="button" onClick={clearSavedName}>
          Reset Storage Key
        </button>
      </div>
      <p style={{ margin: 0 }}>
        Stored Name (survives reload): <strong>{savedName}</strong>
      </p>
      <p style={{ margin: "6px 0 0", fontSize: 13 }}>
        Basic counter in localStorage: <strong>{basicVisits}</strong>{" "}
        <button type="button" onClick={() => setBasicVisits((v) => v + 1)}>
          +1
        </button>
      </p>
    </section>
  );
}

/*
6. How it works / flow:
   - First render: `useState(readValue)` parses `localStorage.getItem(key)` once lazily.
   - Update: `setStoredValue` runs functional/direct update, persists JSON to `localStorage`, and updates React state.
   - Cross-tab update: another tab writes to the same key -> browser fires `"storage"` event -> current tab updates automatically!

7. Edge cases and gotchas:
   - SSR Hydration mismatch (Next.js): server has no `localStorage`, so server renders `initialValue` while client immediately reading `localStorage` in `useState` could cause a hydration mismatch if rendered in SSR HTML! (For SSR-rendered routes, hydrate storage in `useEffect` or a `mounted` check.)
   - `JSON.stringify(undefined)` returns `undefined`, and `JSON.parse("undefined")` throws `SyntaxError`!
   - Browser storage disabled or full (`QuotaExceededError`) -> `try/catch` prevents app crash.

8. Performance notes:
   - Lazy `useState(readValue)` prevents calling synchronous `localStorage.getItem` + `JSON.parse` on every re-render!

9. Sample usage:
   - Render `<UseLocalStorageDemo />`, type a name, refresh the browser tab—the name persists!

10. Common follow-up questions:
    - Q: Why pass a function `useState(() => ...)` instead of reading `localStorage` directly in the hook body?
      A: `localStorage` is synchronous disk/storage I/O; reading it directly in the hook body would re-read and re-parse JSON on every single render!
    - Q: Does the `window` `"storage"` event fire in the SAME tab that called `setItem`?
      A: No—the browser only fires `"storage"` on OTHER tabs/windows of the same origin. To sync components in the same tab, dispatch a custom event or use React Context.
    - Q: How do you avoid Next.js hydration mismatch warnings with `useLocalStorage`?
      A: Initialize with `initialValue` during SSR/initial hydration and sync from `localStorage` after mount (or render client-only).

11. Mistakes to avoid:
    - Forgetting `try/catch` around `JSON.parse` (one corrupted value crashes the whole app!).
    - Calling `window.localStorage` unconditionally during SSR without `typeof window !== "undefined"`.

12. One-line answer:
    "`useLocalStorage` mirrors `useState` with a lazy `try/catch` `JSON.parse` initializer, SSR `window` checks, safe `JSON.stringify` persistence, and a `"storage"` event listener for cross-tab sync."
*/

export default function CustomHooksUtilitiesApp() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto" }}>
      <h2>14 - Custom Hook Utilities</h2>
      <UseDebounceDemo />
      <UseLocalStorageDemo />
    </main>
  );
}
