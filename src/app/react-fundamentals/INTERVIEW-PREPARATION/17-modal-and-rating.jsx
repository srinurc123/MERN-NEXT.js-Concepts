"use client";

/*
===============================================================================
  FILE: 17-modal-and-rating.jsx
  TOPICS: React Portals (`createPortal`), Modal Accessibility, Star Rating, Hover Preview
  QUESTIONS:
   33. Build a Modal using portals
   34. Build a Star Rating component
===============================================================================
*/

import React, { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

// ============================================================================
// QUESTION 33: Build a Modal using portals (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests React Portals (`createPortal`), event bubbling through the React tree vs DOM tree,
   Escape key dismissal, backdrop click, body scroll lock, and returning focus on close.

3. What problem it solves:
   Modals, drawers, and tooltips rendered inside a parent with `overflow: hidden` or
   a lower `z-index` get clipped—Portals render them directly into `document.body` while
   keeping React Context and parent event handlers working!

4. Explanation in simple English:
   - **Basic version**: renders an overlay + dialog box into `document.body` via `createPortal`.
   - **Improved version**:
     1) Guards `typeof document !== "undefined"` for SSR safety.
     2) Closes on **Escape** key AND clicking the backdrop (`e.target === e.currentTarget`).
     3) Locks background page scroll (`document.body.style.overflow = "hidden"`) with cleanup.
     4) Adds `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, focuses the dialog on open,
        and restores focus to the trigger button on close!
*/

// 5a. Basic Portal Modal
function BasicPortalModal({ isOpen, onClose, children }) {
  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.5)",
        display: "grid",
        placeItems: "center",
        zIndex: 1000,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ background: "#fff", padding: 20, borderRadius: 8, minWidth: 280 }}
      >
        {children}
        <button type="button" onClick={onClose} style={{ marginTop: 12 }}>
          Close
        </button>
      </div>
    </div>,
    document.body
  );
}

// 5b. Improved Accessible Portal Modal (Escape, scroll lock, focus restore, ARIA)
function ImprovedPortalModal({ isOpen, onClose, title, children }) {
  const titleId = useId();
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    // Remember element that had focus before opening modal
    previousFocusRef.current = document.activeElement;
    // Focus inside the modal dialog
    dialogRef.current?.focus();

    // Prevent background scrolling while modal is open
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      // Restore focus back to the trigger button when modal closes
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <div
      onClick={(e) => {
        // Close ONLY if clicking backdrop directly (not clicks bubbling from inside dialog)
        if (e.target === e.currentTarget) onClose();
      }}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.6)",
        display: "grid",
        placeItems: "center",
        zIndex: 1000,
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        style={{
          background: "#fff",
          color: "#0f172a",
          padding: 20,
          borderRadius: 8,
          maxWidth: 420,
          width: "90%",
          boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h4 id={titleId} style={{ margin: 0 }}>
            {title}
          </h4>
          <button type="button" onClick={onClose} aria-label="Close modal">
            ✕
          </button>
        </div>
        <div style={{ marginTop: 12 }}>{children}</div>
      </div>
    </div>,
    document.body
  );
}

function ModalDemo() {
  const [basicOpen, setBasicOpen] = useState(false);
  const [improvedOpen, setImprovedOpen] = useState(false);

  return (
    <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 16 }}>
      <h3>Q33 Demo: Modal with Portals</h3>
      <div style={{ display: "flex", gap: 8 }}>
        <button type="button" onClick={() => setBasicOpen(true)}>
          Open Basic Modal
        </button>
        <button type="button" onClick={() => setImprovedOpen(true)}>
          Open Accessible Modal
        </button>
      </div>

      <BasicPortalModal isOpen={basicOpen} onClose={() => setBasicOpen(false)}>
        <p style={{ margin: 0 }}>Basic modal rendered in document.body via createPortal.</p>
      </BasicPortalModal>

      <ImprovedPortalModal
        isOpen={improvedOpen}
        onClose={() => setImprovedOpen(false)}
        title="Confirm Action"
      >
        <p style={{ marginTop: 0 }}>
          Press <strong>Escape</strong> or click outside the dialog to close—notice focus returns to the trigger button!
        </p>
        <button type="button" onClick={() => setImprovedOpen(false)}>
          Confirm
        </button>
      </ImprovedPortalModal>
    </section>
  );
}

/*
6. How it works / flow:
   - Closed (`isOpen = false`): returns `null`, zero DOM overhead, no listeners attached.
   - Open (`isOpen = true`): `createPortal` mounts the modal under `document.body`; `useEffect` saves `activeElement`, focuses the dialog, locks scroll, and attaches Escape listener.
   - Close/Unmount: cleanup restores `document.body.style.overflow`, removes listener, and returns focus to trigger.

7. Edge cases and gotchas:
   - Parent has `overflow: hidden` -> Portal escapes CSS clipping because DOM node lives under `document.body`!
   - Event bubbling in Portals: clicking inside a Portal STILL bubbles to React parent components (even though the DOM parent is `document.body`), so watch out if an outer React wrapper has `onClick`!
   - SSR (`typeof document === "undefined"`): guard before calling `createPortal(..., document.body)`.

8. Performance notes:
   - Conditionally returning `null` when closed avoids mounting modal DOM/listeners until opened.

9. Sample usage:
   - Render `<ModalDemo />`. Open the Accessible Modal, press `Escape`, and verify focus returns to the button.

10. Common follow-up questions:
    - Q: If a Portal mounts in `document.body`, do React Context and event bubbling still work from its React parent?
      A: Yes! React Portals only change the **DOM** placement; React Context, error boundaries, and SyntheticEvent bubbling follow the **React component tree**.
    - Q: How do you implement a full **Focus Trap** inside a modal?
      A: Query focusable elements inside `dialogRef.current`, and on `Tab` / `Shift+Tab` wrap focus from the last focusable element back to the first (and vice versa)—or use native `<dialog>.showModal()`!
    - Q: Why check `e.target === e.currentTarget` instead of `e.stopPropagation()` on the dialog box?
      A: Checking `e.target === e.currentTarget` avoids breaking unrelated click listeners (like analytics or dropdown outside-click handlers) inside the modal!

11. Mistakes to avoid:
    - Calling `createPortal(..., document.body)` during SSR without checking `typeof document !== "undefined"`.
    - Forgetting to restore `document.body.style.overflow` in cleanup when the modal unmounts unexpectedly.

12. One-line answer:
    "Use `createPortal(jsx, document.body)` to avoid CSS `overflow`/`z-index` clipping while preserving React Context and event bubbling, and handle Escape, backdrop clicks, scroll locking, `aria-modal`, and focus restoration."
*/


// ============================================================================
// QUESTION 34: Build a Star Rating component (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests interactive hover-preview state (`hoverRating || rating`), supporting both
   controlled and uncontrolled modes, reset/click-again behavior, and keyboard/radio accessibility.

3. What problem it solves:
   Product reviews, feedback widgets, and movie/restaurant rating controls.

4. Explanation in simple English:
   - **Basic version**: renders 5 star buttons, highlights `index <= rating`.
   - **Improved version**:
     1) Supports `hoverValue` preview (`const activeValue = hoverValue || rating`) resetting on `onMouseLeave`.
     2) Clicking the already-selected star resets rating to `0` (clearable).
     3) Supports keyboard ArrowLeft/ArrowRight navigation and accessible `aria-label` / `aria-pressed` (or radio group semantics).
     4) Supports `readOnly` display mode and configurable `maxStars`.
*/

// 5a. Basic Star Rating
function BasicStarRating({ totalStars = 5 }) {
  const [rating, setRating] = useState(0);

  return (
    <div style={{ padding: 8, border: "1px solid #cbd5e1", marginBottom: 12 }}>
      <h4>Basic Star Rating ({rating}/{totalStars})</h4>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => setRating(star)}
          style={{
            fontSize: 22,
            background: "none",
            border: "none",
            cursor: "pointer",
            color: star <= rating ? "#f59e0b" : "#cbd5e1",
          }}
        >
          ★
        </button>
      ))}
    </div>
  );
}

// 5b. Improved Star Rating (Hover preview, clear on re-click, keyboard arrows, readOnly support)
function ImprovedStarRating({
  maxStars = 5,
  value,
  defaultValue = 0,
  onChange,
  readOnly = false,
  label = "Rate your experience",
}) {
  const [internalRating, setInternalRating] = useState(defaultValue);
  const [hoverRating, setHoverRating] = useState(0);
  const starRefs = useRef([]);

  // Support both controlled (`value` prop) and uncontrolled (`internalRating`) usage
  const isControlled = value !== undefined;
  const currentRating = isControlled ? value : internalRating;
  const displayRating = hoverRating || currentRating;

  function updateRating(next) {
    if (readOnly) return;
    if (!isControlled) setInternalRating(next);
    onChange?.(next);
  }

  function handleStarKeyDown(e, starNumber) {
    if (readOnly) return;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = Math.min(maxStars, starNumber + 1);
      updateRating(next);
      starRefs.current[next - 1]?.focus();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      const prev = Math.max(1, starNumber - 1);
      updateRating(prev);
      starRefs.current[prev - 1]?.focus();
    }
  }

  return (
    <div style={{ padding: 12, border: "1px solid #cbd5e1" }}>
      <h4>Improved Star Rating</h4>
      <div
        role="radiogroup"
        aria-label={label}
        onMouseLeave={() => setHoverRating(0)}
        style={{ display: "inline-flex", gap: 4 }}
      >
        {Array.from({ length: maxStars }, (_, i) => {
          const starNumber = i + 1;
          const isFilled = starNumber <= displayRating;
          const isChecked = starNumber === currentRating;

          return (
            <button
              key={starNumber}
              ref={(el) => {
                starRefs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={isChecked}
              aria-label={`${starNumber} ${starNumber === 1 ? "star" : "stars"}`}
              disabled={readOnly}
              onMouseEnter={() => !readOnly && setHoverRating(starNumber)}
              onClick={() => updateRating(starNumber === currentRating ? 0 : starNumber)}
              onKeyDown={(e) => handleStarKeyDown(e, starNumber)}
              style={{
                fontSize: 28,
                background: "none",
                border: "none",
                padding: "0 2px",
                cursor: readOnly ? "default" : "pointer",
                color: isFilled ? "#f59e0b" : "#cbd5e1",
                transition: "transform 0.1s ease, color 0.1s ease",
              }}
            >
              ★
            </button>
          );
        })}
      </div>
      <p style={{ margin: "6px 0 0", fontSize: 13 }}>
        Selected: <strong>{currentRating}</strong> / {maxStars}
        {hoverRating > 0 && ` (Previewing: ${hoverRating})`}
      </p>
    </div>
  );
}

function StarRatingDemo() {
  const [controlledScore, setControlledScore] = useState(3);

  return (
    <section style={{ border: "1px solid #ddd", padding: 12 }}>
      <h3>Q34 Demo: Star Rating</h3>
      <BasicStarRating />
      <ImprovedStarRating
        value={controlledScore}
        onChange={setControlledScore}
        maxStars={5}
      />
    </section>
  );
}

/*
6. How it works / flow:
   - Hover star 4: `setHoverRating(4)` -> `displayRating = 4` highlights stars 1..4 without changing `currentRating`.
   - Mouse leaves container: `onMouseLeave` resets `hoverRating = 0` -> snaps back to `currentRating`.
   - Click star 4 (or click star 4 again to clear to 0): updates rating and triggers `onChange`.

7. Edge cases and gotchas:
   - Putting `onMouseLeave` on each individual star instead of the parent container causes annoying flicker when moving between stars!
   - Clicking the currently selected star again allows resetting to `0` (great UX).
   - `maxStars = 5` -> loop `1..maxStars` cleanly without mutating arrays.

8. Performance notes:
   - Tiny O(maxStars) render; very lightweight.

9. Sample usage:
   - Render `<StarRatingDemo />`. Hover across stars, click to set or clear, or use ArrowLeft/ArrowRight keys.

10. Common follow-up questions:
    - Q: How would you support **half-star** ratings (e.g. `3.5`)?
      A: Detect click/hover position within the star (`e.clientX - rect.left < rect.width / 2`) for `star - 0.5`, and render a clipped overlay half-star with CSS `width: 50%; overflow: hidden`.
    - Q: How do you make a component work BOTH controlled (`value` + `onChange`) and uncontrolled (`defaultValue`)?
      A: Check `const isControlled = value !== undefined;` and read from `value` when controlled or `internalState` when uncontrolled!
    - Q: Why attach `onMouseLeave` to the wrapper `div` instead of each star `<button>`?
      A: Moving between adjacent stars briefly leaves star 3 before entering star 4—putting `onMouseLeave` on the parent wrapper eliminates flickering.

11. Mistakes to avoid:
    - Rendering plain `<span>★</span>` elements instead of `<button>` (impossible to reach with keyboard Tab!).
    - Overwriting `rating` directly on hover instead of keeping a separate `hoverRating` state.

12. One-line answer:
    "Track `rating` and `hoverRating` separately (`display = hoverRating || rating`), put `onMouseLeave` on the parent container to prevent flicker, and use accessible `<button role=\"radio\">` elements with keyboard arrow support."
*/

export default function ModalAndRatingApp() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto" }}>
      <h2>17 - Modal (Portals) &amp; Star Rating</h2>
      <ModalDemo />
      <StarRatingDemo />
    </main>
  );
}
