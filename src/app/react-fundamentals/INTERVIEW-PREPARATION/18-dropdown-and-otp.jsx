"use client";

/*
===============================================================================
  FILE: 18-dropdown-and-otp.jsx
  TOPICS: Outside Click Detection (`useRef` + `contains`), Keyboard Navigation, OTP Input
  QUESTIONS:
   35. Build a Dropdown that closes on outside click
   36. Build an OTP input with auto-focus
===============================================================================
*/

import React, { useEffect, useId, useRef, useState } from "react";

// ============================================================================
// QUESTION 35: Build a Dropdown that closes on outside click (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests `useRef` + `containerRef.current.contains(event.target)` DOM event handling,
   attaching listeners conditionally only when open, Escape key closing, and ARIA attributes.

3. What problem it solves:
   Select menus, profile/action popovers, date pickers, and context menus that must
   dismiss cleanly whenever the user clicks outside or presses Escape.

4. Explanation in simple English:
   - **Basic version**: toggles `isOpen` on button click and attaches a `document` `mousedown`
     listener inside `useEffect` checking `!dropdownRef.current.contains(e.target)`.
   - **Improved version**:
     1) Attaches `mousedown` and `keydown` listeners ONLY when `isOpen` is true (and cleans up!).
     2) Closes on `Escape` and returns focus to the trigger button.
     3) Supports `ArrowDown` / `ArrowUp` / `Enter` option selection and `aria-expanded` / `aria-haspopup`.
*/

const ROLE_OPTIONS = ["Frontend Engineer", "Backend Engineer", "Full-Stack Engineer", "DevOps Engineer"];

// 5a. Basic Outside-Click Dropdown
function BasicDropdown({ options = ROLE_OPTIONS }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState(options[0]);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    function handleOutsideClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isOpen]);

  return (
    <div ref={containerRef} style={{ position: "relative", display: "inline-block", marginBottom: 12 }}>
      <button type="button" onClick={() => setIsOpen((o) => !o)}>
        Basic: {selected} ▾
      </button>
      {isOpen && (
        <ul
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            margin: 0,
            padding: 4,
            listStyle: "none",
            background: "#fff",
            border: "1px solid #cbd5e1",
            zIndex: 10,
            minWidth: 180,
          }}
        >
          {options.map((opt) => (
            <li key={opt}>
              <button
                type="button"
                onClick={() => {
                  setSelected(opt);
                  setIsOpen(false);
                }}
                style={{ width: "100%", textAlign: "left", background: "none", border: "none", padding: 6, cursor: "pointer" }}
              >
                {opt}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// 5b. Improved Accessible Dropdown (Outside click, Escape, ArrowUp/Down, ARIA)
function ImprovedDropdown({ options = ROLE_OPTIONS, label = "Select Role" }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState(options[0] ?? "");
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const wrapperRef = useRef(null);
  const triggerRef = useRef(null);
  const listboxId = useId();

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(e) {
      // Close if click/tap landed outside the trigger + menu wrapper
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlightedIndex((i) => (i + 1) % options.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlightedIndex((i) => (i - 1 + options.length) % options.length);
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const choice = options[highlightedIndex];
        if (choice !== undefined) {
          setSelected(choice);
          setIsOpen(false);
          triggerRef.current?.focus();
        }
      }
    }

    // Use `mousedown` (or `pointerdown`) so outside click closes before `focus` shifts awkwardly
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, options, highlightedIndex]);

  return (
    <div ref={wrapperRef} style={{ position: "relative", display: "inline-block" }}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        onClick={() => {
          setIsOpen((prev) => {
            const next = !prev;
            if (next) {
              const idx = options.indexOf(selected);
              setHighlightedIndex(idx >= 0 ? idx : 0);
            }
            return next;
          });
        }}
      >
        {label}: <strong>{selected || "None"}</strong> {isOpen ? "▲" : "▼"}
      </button>

      {isOpen && (
        <ul
          id={listboxId}
          role="listbox"
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            margin: "4px 0 0",
            padding: 4,
            listStyle: "none",
            background: "#fff",
            border: "1px solid #94a3b8",
            borderRadius: 6,
            boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
            minWidth: 210,
            zIndex: 20,
          }}
        >
          {options.length === 0 ? (
            <li style={{ padding: 6, color: "#64748b" }}>No options</li>
          ) : (
            options.map((opt, index) => {
              const isSelected = opt === selected;
              const isHighlighted = index === highlightedIndex;
              return (
                <li
                  key={opt}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onClick={() => {
                    setSelected(opt);
                    setIsOpen(false);
                    triggerRef.current?.focus();
                  }}
                  style={{
                    padding: "6px 10px",
                    cursor: "pointer",
                    borderRadius: 4,
                    background: isHighlighted ? "#e0f2fe" : "transparent",
                    fontWeight: isSelected ? "bold" : "normal",
                  }}
                >
                  {isSelected ? "✓ " : ""}
                  {opt}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}

/*
6. How it works / flow:
   - Closed (`isOpen = false`): no document listeners attached!
   - Open (`isOpen = true`): attaches `mousedown` + `keydown` on `document`.
   - Click inside `wrapperRef` (either trigger button or option): `wrapperRef.current.contains(e.target)` is `true`, so outside-click handler does NOT close early.
   - Click anywhere outside: `.contains(e.target)` is `false` -> `setIsOpen(false)` -> cleanup removes listeners.

7. Edge cases and gotchas:
   - Putting `ref` ONLY on the menu `<ul>` instead of the wrapper around BOTH `<button>` and `<ul>`! Clicking the trigger button to toggle closed would fire outside-click (`false`) and immediately re-open (`true`)!
   - Using `click` instead of `mousedown` when a button inside the menu removes itself on click (`e.target` detaches from DOM before `document` receives `click`, so `contains(e.target)` returns `false`!).

8. Performance notes:
   - Guarding `if (!isOpen) return;` ensures 20 closed dropdowns on a page attach **zero** global listeners.

9. Sample usage:
   - Render `<ImprovedDropdown />`. Open, click outside to close, or use `ArrowUp`/`ArrowDown`/`Enter`/`Escape`.

10. Common follow-up questions:
    - Q: Why listen to `mousedown` or `pointerdown` instead of `click` on `document`?
      A: Two reasons: (1) if an item inside the dropdown unmounts on click before bubbling reaches `document`, `wrapperRef.current.contains(detachedTarget)` returns `false`; (2) `mousedown` closes before focus changes.
    - Q: How do you reuse this outside-click logic across modals, popovers, and tooltips?
      A: Extract a `useOnClickOutside(ref, handler)` custom hook!
    - Q: What if the dropdown menu is rendered via a Portal (`document.body`)?
      A: Check BOTH `!triggerRef.current?.contains(e.target) && !menuRef.current?.contains(e.target)`!

11. Mistakes to avoid:
    - Attaching `ref` only to the menu list and forgetting the trigger button.
    - Attaching document listeners even when `isOpen` is `false`.

12. One-line answer:
    "Wrap both the trigger button and menu in a shared `ref`, attach a `document` `mousedown` listener only while `isOpen` is true, and close whenever `!wrapperRef.current.contains(e.target)` or `Escape` is pressed."
*/


// ============================================================================
// QUESTION 36: Build an OTP input with auto-focus (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests array-of-refs management (`inputRefs.current[index]`), keyboard UX
   (`Backspace`, `ArrowLeft`, `ArrowRight`), and smart multi-character `onPaste` handling!

3. What problem it solves:
   2FA / SMS verification codes and bank OTP inputs where typing seamlessly jumps
   to the next box and pasting `"123456"` fills all 6 boxes at once.

4. Explanation in simple English:
   - **Basic version**: array of `length` single-digit strings, auto-focusing `index + 1` on digit entry
     and `index - 1` on Backspace when empty.
   - **Improved version**:
     1) Rejects non-digits cleanly (`/^\d$/`).
     2) Supports **pasting** a full or partial code (`onPaste`) starting at the focused index and focusing the last filled box.
     3) Supports `ArrowLeft` / `ArrowRight` navigation between boxes.
     4) Fires `onComplete(otpString)` automatically when all digits are filled, plus `Clear` button and `inputMode="numeric"`.
*/

// 5a. Basic OTP Input
function BasicOtpInput({ length = 4 }) {
  const [digits, setDigits] = useState(() => Array(length).fill(""));
  const refs = useRef([]);

  function handleChange(index, value) {
    const clean = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    if (clean && index < length - 1) {
      refs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index, e) {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
  }

  return (
    <div style={{ padding: 8, border: "1px solid #cbd5e1", marginBottom: 12 }}>
      <h4>Basic {length}-Digit OTP</h4>
      <div style={{ display: "flex", gap: 6 }}>
        {digits.map((digit, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            value={digit}
            maxLength={1}
            inputMode="numeric"
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            style={{ width: 34, height: 38, textAlign: "center", fontSize: 18 }}
          />
        ))}
      </div>
      <small>Value: {digits.join("") || "(empty)"}</small>
    </div>
  );
}

// 5b. Improved OTP Input (Full Paste Support, Arrow Navigation, Auto-Select, onComplete)
function ImprovedOtpInput({ length = 6, onComplete }) {
  const [otp, setOtp] = useState(() => Array(length).fill(""));
  const [completedCode, setCompletedCode] = useState("");
  const inputRefs = useRef([]);

  function commitDigits(nextOtp) {
    setOtp(nextOtp);
    const joined = nextOtp.join("");
    if (nextOtp.every((d) => d !== "")) {
      setCompletedCode(joined);
      onComplete?.(joined);
    } else {
      setCompletedCode("");
    }
  }

  function handleChange(index, e) {
    // Take only the latest numeric digit (handles typing over an existing digit too)
    const rawDigits = e.target.value.replace(/\D/g, "");
    if (!rawDigits) {
      const cleared = [...otp];
      cleared[index] = "";
      commitDigits(cleared);
      return;
    }

    // Handle mobile SMS autofill or multi-char input inside onChange as well
    const next = [...otp];
    let cursor = index;
    for (const ch of rawDigits) {
      if (cursor >= length) break;
      next[cursor] = ch;
      cursor++;
    }
    commitDigits(next);

    const nextFocusIndex = Math.min(cursor, length - 1);
    inputRefs.current[nextFocusIndex]?.focus();
  }

  function handleKeyDown(index, e) {
    if (e.key === "Backspace") {
      if (otp[index]) {
        // Clear current box first; stay here
        const next = [...otp];
        next[index] = "";
        commitDigits(next);
      } else if (index > 0) {
        // Current box is already empty -> jump back and clear previous box
        const next = [...otp];
        next[index - 1] = "";
        commitDigits(next);
        inputRefs.current[index - 1]?.focus();
      }
      e.preventDefault();
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < length - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handlePaste(index, e) {
    e.preventDefault();
    const pastedDigits = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pastedDigits) return;

    const next = [...otp];
    let writeIdx = index;
    for (const ch of pastedDigits) {
      if (writeIdx >= length) break;
      next[writeIdx] = ch;
      writeIdx++;
    }
    commitDigits(next);
    inputRefs.current[Math.min(writeIdx, length - 1)]?.focus();
  }

  function handleReset() {
    commitDigits(Array(length).fill(""));
    inputRefs.current[0]?.focus();
  }

  return (
    <div style={{ padding: 12, border: "1px solid #cbd5e1" }}>
      <h4>Improved {length}-Digit OTP (Supports Paste &amp; Arrows)</h4>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            aria-label={`OTP digit ${index + 1} of ${length}`}
            value={digit}
            onChange={(e) => handleChange(index, e)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={(e) => handlePaste(index, e)}
            onFocus={(e) => e.target.select()}
            style={{
              width: 38,
              height: 44,
              textAlign: "center",
              fontSize: 20,
              borderRadius: 6,
              border: "1px solid #64748b",
            }}
          />
        ))}
        <button type="button" onClick={handleReset}>
          Clear
        </button>
      </div>
      <p style={{ margin: "8px 0 0", fontSize: 13 }}>
        {completedCode ? (
          <span style={{ color: "green" }}>OTP Complete: {completedCode}</span>
        ) : (
          <span>Enter all {length} digits (or paste e.g. 482910).</span>
        )}
      </p>
    </div>
  );
}

/*
6. How it works / flow:
   - Type `"4"` in box 0: `handleChange` updates `otp[0] = "4"` and focuses `inputRefs.current[1]`.
   - Press `Backspace` on empty box 2: clears `otp[1]` and moves focus back to box 1.
   - Paste `"482910"` on box 0: `handlePaste` extracts digits, fills `otp[0..5]`, triggers `onComplete("482910")`, and focuses box 5.

7. Edge cases and gotchas:
   - Pasting `"12-34-56"` or `"Code: 482910"` -> `.replace(/\D/g, "")` strips dashes/text cleanly!
   - Pasting longer string `"123456789"` -> `if (writeIdx >= length) break;` clamps safely at `length`.
   - Focusing a box that already contains `"5"` and typing `"9"` -> `onFocus={e => e.target.select()}` highlights `"5"` so `"9"` replaces it smoothly!
   - Use `type="text" inputMode="numeric"` instead of `type="number"` (avoids ugly spinner arrows and `"e"`/`"+"`/`"-"` keys!).

8. Performance notes:
   - `length` is typically 4–8 inputs, so array copying and ref array indexing are instant O(1).

9. Sample usage:
   - Render `<ImprovedOtpInput length={6} onComplete={(code) => ...} />`. Try typing, Backspace, ArrowLeft/Right, and pasting `"482910"`.

10. Common follow-up questions:
    - Q: Why use `type="text" inputMode="numeric"` instead of `type="number"`?
      A: `<input type="number">` shows spinner arrows, allows `"e"`, `"+"`, `"-"`, and prevents `maxLength` / `.select()` from working consistently across browsers!
    - Q: How do iOS/Android auto-fill SMS codes work?
      A: Adding `autoComplete="one-time-code"` on the first input lets mobile OS keyboards suggest the SMS OTP, and our multi-digit `handleChange` distributes all 6 characters!
    - Q: Why is `key={index}` safe here?
      A: An OTP box list has fixed length `length` and never reorders, inserts, or deletes boxes.

11. Mistakes to avoid:
    - Using `<input type="number">` with `maxLength={1}` (`maxLength` is ignored on `type="number"` in HTML!).
    - Forgetting `onPaste` handling (users almost always paste 6-digit OTPs from email/SMS).

12. One-line answer:
    "Store an array of `length` digit strings in state, keep an array of input `ref`s to shift focus forward on digit entry and backward on Backspace, and strip non-digits in `onChange` and `onPaste`."
*/

export default function DropdownAndOtpApp() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto" }}>
      <h2>18 - Dropdown &amp; OTP Input</h2>
      <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 16 }}>
        <h3>Q35 Demo: Outside-Click Dropdown</h3>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <BasicDropdown />
          <ImprovedDropdown />
        </div>
      </section>
      <section style={{ border: "1px solid #ddd", padding: 12 }}>
        <h3>Q36 Demo: Auto-Focus OTP Input</h3>
        <BasicOtpInput length={4} />
        <ImprovedOtpInput length={6} />
      </section>
    </main>
  );
}
