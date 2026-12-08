"use client";

/*
===============================================================================
  FILE: 19-infinite-scroll-and-stepper.jsx
  TOPICS: IntersectionObserver, Infinite Scroll, Multi-Step Form / Stepper, Validation
  QUESTIONS:
   37. Infinite scroll using IntersectionObserver
   38. Build a multi-step form / stepper with a progress bar
===============================================================================
*/

import React, { useCallback, useEffect, useRef, useState } from "react";

// ============================================================================
// QUESTION 37: Infinite scroll using IntersectionObserver (Medium / Hard)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests browser `IntersectionObserver` API inside `useEffect`, preventing duplicate
   overlapping fetches (`isLoading` / `hasMore` guards), and cleaning up `observer.disconnect()`.

3. What problem it solves:
   Social feeds, photo galleries, and product catalogs that load the next batch of
   records automatically as the user scrolls near the bottom—without heavy `scroll` event throttling.

4. Explanation in simple English:
   - **Basic version**: places an empty `<div ref={sentinelRef} />` at the bottom of the list.
     An `IntersectionObserver` watches that sentinel; whenever `entries[0].isIntersecting` is true,
     it loads the next page!
   - **Improved version**:
     1) Guards against duplicate fetches (`isLoadingRef` + `hasMore`) when the sentinel stays visible.
     2) Tracks `error` state with a manual "Retry" button if a page load fails.
     3) Cleans up properly with `observer.disconnect()` and simulates paginated async fetching cleanly.
*/

const TOTAL_FEED_ITEMS = 45;

function fetchMockPage(page, pageSize = 10) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const start = (page - 1) * pageSize;
      const items = Array.from(
        { length: Math.max(0, Math.min(pageSize, TOTAL_FEED_ITEMS - start)) },
        (_, i) => ({
          id: start + i + 1,
          title: `Feed Post #${start + i + 1}`,
        })
      );
      resolve({
        items,
        hasMore: start + items.length < TOTAL_FEED_ITEMS,
      });
    }, 300);
  });
}

// 5a. Basic Infinite Scroll
function BasicInfiniteScroll() {
  const [items, setItems] = useState(() =>
    Array.from({ length: 8 }, (_, i) => `Basic Item #${i + 1}`)
  );
  const sentinelRef = useRef(null);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        setItems((prev) =>
          prev.length >= 24
            ? prev
            : [...prev, ...Array.from({ length: 4 }, (_, i) => `Basic Item #${prev.length + i + 1}`)]
        );
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div style={{ padding: 8, border: "1px solid #cbd5e1", marginBottom: 12 }}>
      <h4>Basic Infinite Scroll (Scroll inside box)</h4>
      <div style={{ maxHeight: 110, overflowY: "auto", paddingRight: 6 }}>
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div ref={sentinelRef} style={{ height: 12 }} />
      </div>
    </div>
  );
}

// 5b. Improved Infinite Scroll (root container support, async loading/hasMore/error guards)
function ImprovedInfiniteScroll() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState(null);

  const scrollBoxRef = useRef(null);
  const sentinelRef = useRef(null);
  const inFlightRef = useRef(false);

  const loadNextPage = useCallback(async () => {
    if (inFlightRef.current || !hasMore) return;
    inFlightRef.current = true;
    setLoading(true);
    setError(null);

    try {
      const res = await fetchMockPage(page, 10);
      setItems((prev) => [...prev, ...res.items]);
      setHasMore(res.hasMore);
      setPage((p) => p + 1);
    } catch (err) {
      setError(err.message || "Failed to load more posts");
    } finally {
      inFlightRef.current = false;
      setLoading(false);
    }
  }, [page, hasMore]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    const root = scrollBoxRef.current;
    if (!sentinel || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadNextPage();
        }
      },
      {
        root, // Watch intersection inside our scrollable container (omit for viewport!)
        rootMargin: "60px", // Preload slightly before reaching the very bottom
        threshold: 0.1,
      }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadNextPage, hasMore]);

  return (
    <div style={{ padding: 12, border: "1px solid #cbd5e1" }}>
      <h4>Improved Infinite Scroll ({items.length} / {TOTAL_FEED_ITEMS} loaded)</h4>
      <div
        ref={scrollBoxRef}
        style={{
          height: 180,
          overflowY: "auto",
          border: "1px solid #e2e8f0",
          padding: 8,
          background: "#f8fafc",
        }}
      >
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          {items.map((item) => (
            <li key={item.id} style={{ padding: "4px 0" }}>
              {item.title}
            </li>
          ))}
        </ul>

        {loading && <p aria-busy="true">Loading more posts...</p>}
        {error && (
          <div role="alert" style={{ color: "crimson" }}>
            {error}{" "}
            <button type="button" onClick={loadNextPage}>
              Retry
            </button>
          </div>
        )}
        {!hasMore && <p style={{ color: "#64748b" }}>You reached the end!</p>}

        {/* Invisible sentinel element observed by IntersectionObserver */}
        {hasMore && <div ref={sentinelRef} aria-hidden="true" style={{ height: 16 }} />}
      </div>
    </div>
  );
}

/*
6. How it works / flow:
   - Mount: sentinel is visible inside the empty scroll box -> `isIntersecting: true` -> `loadNextPage` fetches Page 1 (10 items).
   - Scroll down: when user comes within `rootMargin: "60px"` of the bottom sentinel, Page 2 preloads seamlessly.
   - `items.length === 45`: `hasMore` becomes `false` -> sentinel unmounts and observer disconnects.

7. Edge cases and gotchas:
   - Duplicate page fetches: without `inFlightRef.current`, rapid intersection callbacks or re-renders fire Page 2 twice!
   - Viewport smaller than 1 page (only 3 items returned -> sentinel STILL visible!) -> `hasMore` check stops infinite requests when backend has no more data.
   - Always call `observer.disconnect()` in cleanup so unmounted components don't fire callbacks.

8. Performance notes:
   - `IntersectionObserver` runs asynchronously off the main thread (unlike `window.onscroll`, which fires on every pixel scrolled!).
   - For feeds exceeding thousands of items, combine infinite scroll with **virtualization** (`react-window`) so DOM node count stays bounded.

9. Sample usage:
   - Render `<ImprovedInfiniteScroll />` and scroll inside the box to watch pages 1..5 load automatically.

10. Common follow-up questions:
    - Q: Why use `IntersectionObserver` instead of `window.addEventListener("scroll", ...)`?
      A: `scroll` listeners run on the main thread on every scroll frame and often trigger forced layout reflow (`getBoundingClientRect()`), whereas `IntersectionObserver` is browser-optimized and asynchronous.
    - Q: What does `rootMargin: "100px"` do?
      A: Triggers loading 100px *before* the user hits the bottom so content appears ready without waiting!
    - Q: What accessibility concern exists with infinite scroll?
      A: Keyboard users can't easily reach a page footer if content keeps growing endlessly—provide a "Load More" button fallback or pagination option when footers matter.

11. Mistakes to avoid:
    - Forgetting `observer.disconnect()` in `useEffect` cleanup.
    - Not guarding against overlapping requests while a fetch is already in progress.

12. One-line answer:
    "Place a sentinel `<div ref={sentinelRef} />` at the list bottom, watch it with `IntersectionObserver` inside `useEffect` (cleaning up via `observer.disconnect()`), and guard fetches with `inFlightRef` and `hasMore`."
*/


// ============================================================================
// QUESTION 38: Build a multi-step form / stepper with a progress bar (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests preserving state across steps without losing user data when navigating Back,
   per-step validation before advancing, and accessible progress-bar indicators.

3. What problem it solves:
   Onboarding wizards, checkout flows (Shipping -> Payment -> Review), and long application forms.

4. Explanation in simple English:
   - **Basic version**: `step` number (`0, 1, 2`), shared `formData` state in the parent, Next/Back buttons.
   - **Improved version**:
     1) Keeps ALL step values in parent `formData` so going Back preserves previously entered text!
     2) Validates only the current step's fields before allowing "Next".
     3) Renders a visual **progress bar** (`role="progressbar"`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax`)
        and clickable step pills for already-completed steps.
     4) Shows a final Review & Submit screen with a confirmation state.
*/

const STEPS = ["Personal Info", "Address", "Review & Submit"];

// 5a. Basic Multi-Step Form
function BasicStepper() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({ name: "", city: "" });

  return (
    <div style={{ padding: 8, border: "1px solid #cbd5e1", marginBottom: 12 }}>
      <h4>Basic Stepper (Step {step + 1} of 3)</h4>
      {step === 0 && (
        <input
          value={data.name}
          onChange={(e) => setData((d) => ({ ...d, name: e.target.value }))}
          placeholder="Your name"
        />
      )}
      {step === 1 && (
        <input
          value={data.city}
          onChange={(e) => setData((d) => ({ ...d, city: e.target.value }))}
          placeholder="Your city"
        />
      )}
      {step === 2 && <p style={{ margin: 0 }}>Confirm: {data.name} from {data.city}</p>}

      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <button type="button" onClick={() => setStep((s) => s - 1)} disabled={step === 0}>
          Back
        </button>
        <button type="button" onClick={() => setStep((s) => s + 1)} disabled={step === 2}>
          Next
        </button>
      </div>
    </div>
  );
}

// 5b. Improved Multi-Step Form with Progress Bar, Step Validation & Review
function ImprovedStepper() {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    city: "",
    postalCode: "",
  });
  const [stepError, setStepError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const progressPercent = Math.round(((currentStep + 1) / STEPS.length) * 100);

  function updateField(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setStepError("");
  }

  function validateCurrentStep() {
    if (currentStep === 0) {
      if (!formData.fullName.trim()) return "Please enter your full name.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
        return "Please enter a valid email address.";
      }
    }
    if (currentStep === 1) {
      if (!formData.city.trim()) return "Please enter your city.";
      if (!/^\d{4,6}$/.test(formData.postalCode.trim())) {
        return "Postal code must be 4 to 6 digits.";
      }
    }
    return "";
  }

  function handleNext() {
    const errorMsg = validateCurrentStep();
    if (errorMsg) {
      setStepError(errorMsg);
      return;
    }
    setStepError("");
    setCurrentStep((s) => Math.min(STEPS.length - 1, s + 1));
  }

  function handleBack() {
    setStepError("");
    setCurrentStep((s) => Math.max(0, s - 1));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div style={{ padding: 12, border: "1px solid #16a34a", background: "#f0fdf4" }}>
        <h4>Application Submitted!</h4>
        <p>
          Thank you, <strong>{formData.fullName}</strong> ({formData.email}).
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setCurrentStep(0);
            setFormData({ fullName: "", email: "", city: "", postalCode: "" });
          }}
        >
          Start Over
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate style={{ padding: 12, border: "1px solid #cbd5e1" }}>
      <h4>Improved Stepper Wizard</h4>

      {/* Stepper indicator pills */}
      <ol style={{ display: "flex", gap: 8, listStyle: "none", padding: 0, margin: "0 0 8px" }}>
        {STEPS.map((label, idx) => {
          const isCurrent = idx === currentStep;
          const isCompleted = idx < currentStep;
          return (
            <li key={label} style={{ flex: 1 }}>
              <button
                type="button"
                disabled={!isCompleted}
                onClick={() => isCompleted && setCurrentStep(idx)}
                aria-current={isCurrent ? "step" : undefined}
                style={{
                  width: "100%",
                  padding: "6px 4px",
                  fontSize: 12,
                  fontWeight: isCurrent ? "bold" : "normal",
                  background: isCurrent ? "#0284c7" : isCompleted ? "#bae6fd" : "#f1f5f9",
                  color: isCurrent ? "#fff" : "#0f172a",
                  border: "none",
                  borderRadius: 4,
                  cursor: isCompleted ? "pointer" : "default",
                }}
              >
                {isCompleted ? "✓ " : `${idx + 1}. `}
                {label}
              </button>
            </li>
          );
        })}
      </ol>

      {/* Accessible progress bar */}
      <div
        role="progressbar"
        aria-label="Form completion progress"
        aria-valuenow={progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        style={{ height: 8, background: "#e2e8f0", borderRadius: 4, overflow: "hidden", marginBottom: 12 }}
      >
        <div
          style={{
            width: `${progressPercent}%`,
            height: "100%",
            background: "#0284c7",
            transition: "width 0.25s ease",
          }}
        />
      </div>

      {/* Step Panels */}
      {currentStep === 0 && (
        <div style={{ display: "grid", gap: 8 }}>
          <input
            aria-label="Full Name"
            value={formData.fullName}
            onChange={(e) => updateField("fullName", e.target.value)}
            placeholder="Full Name"
          />
          <input
            aria-label="Email"
            type="email"
            value={formData.email}
            onChange={(e) => updateField("email", e.target.value)}
            placeholder="Email"
          />
        </div>
      )}

      {currentStep === 1 && (
        <div style={{ display: "grid", gap: 8 }}>
          <input
            aria-label="City"
            value={formData.city}
            onChange={(e) => updateField("city", e.target.value)}
            placeholder="City"
          />
          <input
            aria-label="Postal Code"
            value={formData.postalCode}
            onChange={(e) => updateField("postalCode", e.target.value)}
            placeholder="Postal Code (4-6 digits)"
          />
        </div>
      )}

      {currentStep === 2 && (
        <div style={{ padding: 8, background: "#f8fafc", fontSize: 14 }}>
          <p style={{ margin: "2px 0" }}><strong>Name:</strong> {formData.fullName}</p>
          <p style={{ margin: "2px 0" }}><strong>Email:</strong> {formData.email}</p>
          <p style={{ margin: "2px 0" }}><strong>Location:</strong> {formData.city} ({formData.postalCode})</p>
        </div>
      )}

      {stepError && (
        <p role="alert" style={{ color: "crimson", margin: "8px 0 0", fontSize: 13 }}>
          {stepError}
        </p>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12 }}>
        <button type="button" onClick={handleBack} disabled={currentStep === 0}>
          Back
        </button>
        {currentStep < STEPS.length - 1 ? (
          <button type="button" onClick={handleNext}>
            Next
          </button>
        ) : (
          <button type="submit">Submit</button>
        )}
      </div>
    </form>
  );
}

/*
6. How it works / flow:
   - Step 0: fills `fullName` & `email` into parent `formData`; clicking Next runs `validateCurrentStep()`.
   - Step 1: progress bar animates to 67%; clicking Back returns to Step 0 with `fullName` & `email` preserved!
   - Step 2: shows Review summary and Submit button (`type="submit"`).

7. Edge cases and gotchas:
   - Pressing `Enter` inside Step 0 input on a `<form>`: if "Next" has `type="button"` and "Submit" isn't mounted yet, Enter won't skip validation accidentally (or handle `onSubmit` to advance if `currentStep < last`).
   - Clicking a completed step pill directly jumps back cleanly; future unvalidated steps stay disabled!

8. Performance notes:
   - Only the active step's DOM is mounted; state lives in the parent so switching steps never loses typed inputs.

9. Sample usage:
   - Render `<ImprovedStepper />`, fill Step 1 & Step 2, test Back navigation, and Submit on Step 3.

10. Common follow-up questions:
    - Q: Why store `formData` in the parent stepper instead of inside each `<Step1 />`, `<Step2 />` child?
      A: Because unmounting `<Step1 />` when advancing to Step 2 would wipe out any local state stored inside `<Step1 />`!
    - Q: How would you make steps configurable/dynamic (e.g., skipping Step 2 for digital goods)?
      A: Derive the active `visibleSteps` array from `formData` (e.g. `steps.filter(s => !s.shouldSkip?.(formData))`) and clamp `currentStep`.
    - Q: How would you persist a multi-step draft if the user accidentally refreshes?
      A: Sync `formData` and `currentStep` into `localStorage` or `sessionStorage`.

11. Mistakes to avoid:
    - Storing step fields inside unmounted child step components (causes data loss on Next -> Back).
    - Allowing users to click ahead to Step 3 via step tabs without validating Steps 1 and 2.

12. One-line answer:
    "Hold all `formData` and `currentStep` in the parent wizard so Back preserves inputs, validate only the current step before advancing, and render an accessible `role=\"progressbar\"` + `aria-current=\"step\"` indicator."
*/

export default function InfiniteScrollAndStepperApp() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto" }}>
      <h2>19 - Infinite Scroll &amp; Multi-Step Form</h2>
      <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 16 }}>
        <h3>Q37 Demo: Infinite Scroll</h3>
        <BasicInfiniteScroll />
        <ImprovedInfiniteScroll />
      </section>
      <section style={{ border: "1px solid #ddd", padding: 12 }}>
        <h3>Q38 Demo: Multi-Step Stepper</h3>
        <BasicStepper />
        <ImprovedStepper />
      </section>
    </main>
  );
}
