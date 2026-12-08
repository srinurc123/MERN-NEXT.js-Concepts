"use client";

/*
===============================================================================
  FILE: 25-modern-react-and-rendering.jsx
  TOPICS: React 18/19 Concurrent Rendering, useTransition, useDeferredValue, Suspense, CSR/SSR/SSG/RSC
  QUESTIONS:
   49. React 18/19 features: concurrent rendering, useTransition, useDeferredValue, Suspense
   50. CSR vs SSR vs SSG, and React Server Components / Next.js basics
===============================================================================
*/

import React, { useDeferredValue, useMemo, useState, useTransition } from "react";

// ============================================================================
// QUESTION 49: React 18/19 features: concurrent rendering, useTransition, useDeferredValue, Suspense (Medium / Hard)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests modern React (18 & 19) architecture: interruptible Concurrent rendering,
   separating urgent updates (typing/clicking) from non-urgent background updates
   (`useTransition` / `useDeferredValue`), and React 19 ergonomics (`use()`, `useActionState`, `ref` prop).

3. What problem it solves:
   Stops heavy list filtering, tab switching, or chart updates from freezing user
   keystrokes or button clicks on slower devices.

4. Explanation in simple English:
   - **Concurrent Rendering**: Before React 18, once a render started it ran synchronously
     until finished—blocking typing! Concurrent React can pause a low-priority background render,
     handle an urgent keystroke immediately, and resume (or discard stale work).
   - **`useTransition()`**: gives `[isPending, startTransition]`. Wrap a state **setter**
     (`startTransition(() => setFilter(val))`) to mark it non-urgent while showing `isPending`.
   - **`useDeferredValue(value)`**: wraps a **value/prop** you received (`const deferredQuery = useDeferredValue(query)`),
     letting the input stay snappy while the heavy list lags slightly behind seamlessly.
   - **`<Suspense>`**: declaratively shows a fallback while lazy components or async `use(promise)` data resolve.
   - **React 19 Highlights**: `ref` passed directly as a prop (no `forwardRef`), `<Context value={...}>`,
     `use(promiseOrContext)` (callable conditionally!), `useActionState` for form actions, and React Compiler.
*/

// 5. Code: Live Concurrent Filtering Demo with `useTransition` + `useDeferredValue`

const BIG_CATALOG = Array.from({ length: 4000 }, (_, i) => `React Concept #${i + 1}`);

function SlowFilteredList({ query }) {
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return BIG_CATALOG.slice(0, 8);
    // Simulate moderately heavy filter over 4,000 items
    return BIG_CATALOG.filter((item) => item.toLowerCase().includes(q)).slice(0, 8);
  }, [query]);

  return (
    <ul style={{ margin: "6px 0 0", paddingLeft: 20 }}>
      {matches.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function ConcurrentFeaturesDemo() {
  const [inputValue, setInputValue] = useState("");
  const [transitionFilter, setTransitionFilter] = useState("");
  const [isPending, startTransition] = useTransition();

  // Alternative when you only control the value (e.g. from props):
  const deferredInput = useDeferredValue(inputValue);
  const isStaleDeferred = inputValue !== deferredInput;

  // WRONG WAY: updating a heavy filter synchronously inside the same urgent render blocks keystrokes!
  // RIGHT WAY: keep `inputValue` urgent, mark `transitionFilter` non-urgent inside `startTransition`!
  function handleType(e) {
    const next = e.target.value;
    setInputValue(next); // Urgent: updates <input> immediately!
    startTransition(() => {
      setTransitionFilter(next); // Non-urgent: interruptible background render!
    });
  }

  return (
    <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 16 }}>
      <h3>Q49 Demo: Concurrent React (`useTransition` &amp; `useDeferredValue`)</h3>
      <input
        value={inputValue}
        onChange={handleType}
        placeholder="Type fast (e.g. 399)..."
      />
      {isPending && <span style={{ marginLeft: 8, fontSize: 13 }}>Transitioning...</span>}

      <div style={{ opacity: isStaleDeferred ? 0.65 : 1, transition: "opacity 0.15s", marginTop: 8 }}>
        <small>Filtered via useTransition (`{transitionFilter || "all"}`):</small>
        <SlowFilteredList query={transitionFilter} />
      </div>
    </section>
  );
}

/*
6. How it works / flow:
   - User types `"399"` fast: `setInputValue` is high-priority -> `<input>` updates immediately every keystroke.
   - `startTransition(() => setTransitionFilter("399"))` schedules an interruptible background render; if another keystroke arrives mid-render, React abandons the stale work and renders the newest input!

7. Edge cases and gotchas:
   - Never wrap the controlled `<input>` value setter itself (`setInputValue`) inside `startTransition`—controlled inputs must update urgently!
   - `useDeferredValue` without `React.memo` on the slow child still re-renders that child immediately when parent renders—pair `useDeferredValue` with `memo(SlowChild)` or `useMemo`!

8. Performance notes:
   - Unlike `debounce(300)` (fixed 300ms wait even on fast laptops), `useTransition` & `useDeferredValue` adapt automatically to the user's device CPU speed with zero artificial delay on fast devices!

9. Sample usage:
   - Render `<ConcurrentFeaturesDemo />` and type rapidly into the input box.

10. Common follow-up questions:
    - Q: When do you pick `useTransition` vs `useDeferredValue`?
      A: Use `useTransition` when you own the `setState` call (like switching tabs or filtering); use `useDeferredValue` when you only receive a `value` as a prop and cannot wrap its setter!
    - Q: How is `useDeferredValue` different from debouncing?
      A: Debouncing always waits a fixed delay (e.g., 300ms) before starting work; `useDeferredValue` starts immediately in the background and interrupts only if a newer urgent render arrives.
    - Q: What does React 19's `useActionState` simplify?
      A: Manages async form/action `[state, submitAction, isPending]` automatically without manual loading/error `useState` boilerplate!

11. Mistakes to avoid:
    - Wrapping `setInputValue` inside `startTransition` (causes sluggish/laggy typing!).
    - Confusing `useTransition` with CSS transitions/animations.

12. One-line answer:
    "Concurrent rendering lets React interrupt low-priority work so urgent interactions stay responsive: `useTransition` marks state updates as non-urgent with `isPending`, `useDeferredValue` defers a changing value, and `<Suspense>` coordinates async loading fallbacks."
*/


// ============================================================================
// QUESTION 50: CSR vs SSR vs SSG, and React Server Components / Next.js basics (Medium / Hard)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests full-stack web rendering architecture—how HTML gets to the browser, SEO,
   Time to First Byte (TTFB) vs First Contentful Paint (FCP), hydration, and Next.js
   App Router Server Components vs Client Components.

3. What problem it solves:
   Choosing the optimal rendering strategy per page (fast static marketing pages vs
   personalized dynamic dashboards vs zero-bundle-JS Server Components).

4. Explanation in simple English:
   - **CSR (Client-Side Rendering)** (classic Vite/CRA SPA):
     Server sends a nearly empty `<div id="root"></div>` + JS bundle -> browser downloads JS,
     executes React, then fetches data.
     *Pros*: Rich interactivity, cheap static hosting. *Cons*: Slower initial paint & weaker SEO for dynamic content.
   - **SSR (Server-Side Rendering)** (per-request):
     Server runs React on every request and sends populated HTML immediately -> browser paints fast,
     then React **hydrates** (attaches event listeners) in the browser.
     *Pros*: Great SEO & fresh dynamic data. *Cons*: Higher server load / TTFB per request.
   - **SSG (Static Site Generation)** (build time) & **ISR (Incremental Static Regeneration)**:
     HTML is pre-built ONCE at deploy time and served straight from a CDN in milliseconds! (ISR refreshes in the background every `N` seconds).
   - **RSC (React Server Components)** in Next.js App Router:
     Components in `app/` are **Server Components by default**—they run ONLY on the server
     (can query DB directly, zero client JS bundle added!), while interactive components add
     `"use client"` at the top to run hooks (`useState`, `useEffect`) and event handlers in the browser.
*/

// 5. Code: Interactive Rendering Strategy Explorer (Self-contained Next.js / React architectural guide)

const STRATEGIES = [
  {
    id: "csr",
    name: "CSR (Client-Side Rendering)",
    whenRendered: "In the browser via JS",
    bundleImpact: "Full app JS shipped to client",
    bestFor: "Authenticated internal tools, rich interactive apps (behind login)",
  },
  {
    id: "ssr",
    name: "SSR (Server-Side Rendering)",
    whenRendered: "On the server per HTTP request",
    bundleImpact: "HTML first + hydration JS",
    bestFor: "Personalized SEO pages, real-time dashboards, user-specific feeds",
  },
  {
    id: "ssg",
    name: "SSG / ISR (Static Generation)",
    whenRendered: "Once at build time (+ optional background revalidation)",
    bundleImpact: "CDN-cached HTML + hydration JS",
    bestFor: "Blogs, docs, marketing landing pages, product pages",
  },
  {
    id: "rsc",
    name: "RSC (React Server Components)",
    whenRendered: "Server only (never hydrated as client JS!)",
    bundleImpact: "0 KB JS added to client bundle",
    bestFor: "Data fetching, DB queries, Markdown/syntax highlighting, layouts",
  },
];

function RenderingStrategiesExplorer() {
  const [selectedId, setSelectedId] = useState("rsc");
  const active = STRATEGIES.find((s) => s.id === selectedId) || STRATEGIES[0];

  /*
  // --- Next.js App Router RSC vs Client Component Example ---
  // app/products/page.jsx (Server Component — default, NO "use client"):
  export default async function ProductsPage() {
    const products = await db.product.findMany(); // Direct DB access, 0 KB client JS!
    return <ProductListClient initialProducts={products} />;
  }

  // components/ProductListClient.jsx (Client Component):
  "use client";
  import { useState } from "react";
  export default function ProductListClient({ initialProducts }) {
    const [filter, setFilter] = useState("");
    return ...;
  }
  */

  return (
    <section style={{ border: "1px solid #ddd", padding: 12 }}>
      <h3>Q50 Demo: CSR vs SSR vs SSG vs React Server Components</h3>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
        {STRATEGIES.map((strategy) => (
          <button
            key={strategy.id}
            type="button"
            onClick={() => setSelectedId(strategy.id)}
            aria-pressed={strategy.id === selectedId}
            style={{
              fontWeight: strategy.id === selectedId ? "bold" : "normal",
              background: strategy.id === selectedId ? "#0f172a" : "#f1f5f9",
              color: strategy.id === selectedId ? "#fff" : "#0f172a",
              border: "none",
              padding: "6px 10px",
              borderRadius: 4,
              cursor: "pointer",
            }}
          >
            {strategy.id.toUpperCase()}
          </button>
        ))}
      </div>

      <div style={{ padding: 10, background: "#f8fafc", border: "1px solid #cbd5e1" }}>
        <h4 style={{ margin: "0 0 6px" }}>{active.name}</h4>
        <p style={{ margin: "4px 0" }}><strong>When rendered:</strong> {active.whenRendered}</p>
        <p style={{ margin: "4px 0" }}><strong>Client JS impact:</strong> {active.bundleImpact}</p>
        <p style={{ margin: "4px 0" }}><strong>Best for:</strong> {active.bestFor}</p>
      </div>
    </section>
  );
}

/*
6. How it works / flow:
   - **SSR**: Request -> Server renders HTML -> Browser paints immediately (FCP) -> Browser downloads JS & **hydrates** (attaches listeners without recreating DOM) -> Page becomes interactive (TTI).
   - **RSC + Client Components**: Server Components fetch DB data and stream rendered UI payload; `"use client"` leaves handle clicks, `useState`, and `useEffect`.

7. Edge cases and gotchas:
   - **Hydration Mismatch**: Rendering `Date.now()`, `Math.random()`, or `window.innerWidth` directly during render produces different output on server vs client, throwing React hydration errors!
   - **Client importing Server**: A `"use client"` file CANNOT directly `import` a Server-only module (like DB clients), though it CAN receive rendered Server Component output via `children`!

8. Performance notes:
   - Moving heavy non-interactive dependencies (Markdown parsers, date formatters, SDKs) into Server Components trims client JS bundle size dramatically.
   - Streaming SSR with `<Suspense>` sends fast page shells immediately while slow data sections stream in as ready.

9. Sample usage:
   - Render `<ModernReactAndRenderingApp />` and switch between `CSR`, `SSR`, `SSG`, and `RSC`.

10. Common follow-up questions:
    - Q: What is **Hydration**?
      A: The process where React runs in the browser on pre-rendered SSR HTML, matches existing DOM nodes, and attaches event listeners without re-creating the DOM from scratch.
    - Q: Can a Server Component render a Client Component, and vice versa?
      A: A Server Component CAN import and render a Client Component (`"use client"`). A Client Component CANNOT import a Server Component directly—instead pass the Server Component in as `children` (`<ClientWrapper><ServerContent /></ClientWrapper>`).
    - Q: What is the difference between SSR and React Server Components?
      A: Classic SSR still ships the component's JS to the browser to hydrate; RSCs execute ONLY on the server and ship **zero** component JS to the client!

11. Mistakes to avoid:
    - Slapping `"use client"` at the top of every Next.js file (loses Server Component bundle & data-fetching benefits!).
    - Trying to use `useState`, `useEffect`, or `window` inside a Next.js Server Component without `"use client"`.

12. One-line answer:
    "CSR renders in the browser, SSR renders HTML per request before hydrating, SSG pre-builds static HTML at build time, and React Server Components run exclusively on the server with zero client JS—leaving `"use client"` only for interactive hooks and events."
*/

export default function ModernReactAndRenderingApp() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto" }}>
      <h2>25 - Modern React &amp; Rendering Architectures</h2>
      <ConcurrentFeaturesDemo />
      <RenderingStrategiesExplorer />
    </main>
  );
}
