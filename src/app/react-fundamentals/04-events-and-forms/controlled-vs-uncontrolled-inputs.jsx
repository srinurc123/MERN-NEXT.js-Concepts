"use client";

// ============================================================
// A. CONCEPT NAME: Controlled vs Uncontrolled Inputs
// ============================================================

/*
B. WHAT IS IT?
- Controlled Input: React owns the input's value via state (`value={text}` +
  `onChange={(e) => setText(e.target.value)}`). Every keystroke updates React state.
- Uncontrolled Input: The DOM itself stores the input's value (like standard HTML),
  and you read it only when needed via `useRef` or `new FormData(e.target)` on submit.

C. WHY DO WE NEED IT?
Controlled inputs make live validation, character counters, disabling submit
buttons, and resetting fields effortless. Uncontrolled inputs are great for simple
submit-only forms or `<input type="file" />`.

D. REAL-LIFE EXAMPLE
- Controlled: A teacher checking every word as you type it.
- Uncontrolled: Handing in the whole exam paper at the end (`onSubmit`) to be read once.

E. SYNTAX
// Controlled:
<input value={email} onChange={(e) => setEmail(e.target.value)} />

// Uncontrolled:
<input ref={emailRef} defaultValue="" />
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useRef, useState } from "react";

// Example 1 (Controlled): Live Character Counter + Disabled Submit Until Valid
export function ControlledTweetBox() {
  const [text, setText] = useState("");
  const tooLong = text.length > 140;

  return (
    <div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="What's happening?"
      />
      <p>{text.length}/140</p>
      <button disabled={!text.trim() || tooLong}>Post</button>
    </div>
  );
}

// Example 2 (Uncontrolled): Reading Only on Submit via `useRef` (Zero Re-renders While Typing)
export function UncontrolledQuickSearch({ onSearch }) {
  const inputRef = useRef(null);

  function handleSubmit(e) {
    e.preventDefault();
    onSearch(inputRef.current?.value ?? "");
  }

  return (
    <form onSubmit={handleSubmit}>
      <input ref={inputRef} defaultValue="" placeholder="Search..." />
      <button type="submit">Go</button>
    </form>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. In `ControlledTweetBox`, typing triggers `onChange` -> updates `text` -> `<textarea>`
   displays the new `text` and live `text.length/140` counter.
2. In `UncontrolledQuickSearch`, typing does NOT re-render the component; submitting
   reads `inputRef.current.value` once.

H. COMMON MISTAKES
- Mistake 1: Passing `value={name}` WITHOUT `onChange` -> input freezes and user can't type!
- Mistake 2: Starting controlled state as `undefined` (`useState()`) and later setting `"abc"`
  -> React warning: "changing an uncontrolled input to be controlled." Always initialize with `""`!
- Mistake 3: Trying to make `<input type="file" />` controlled (file inputs MUST be uncontrolled!).

I. WHEN SHOULD I USE IT?
- Controlled (default): Live search, inline validation, conditional fields, formatting.
- Uncontrolled (`FormData` / `useRef` / React Hook Form): Large forms or `<input type="file" />`.

J. IMPORTANT INTERVIEW POINTS
1. Controlled vs Uncontrolled: Who is the source of truth? React state (controlled)
   vs the DOM (uncontrolled).
2. Why does initializing `useState()` without `""` cause a React warning on `<input value={name} />`?
   Because `value={undefined}` tells React the input is uncontrolled, and later becoming
   a string switches modes!

K. QUICK REVISION
- Controlled = `value` + `onChange` (initialize with `""`, never `undefined`).
- Uncontrolled = `defaultValue` + `useRef` / `FormData`.
- `<input type="file" />` is always uncontrolled in React.

L. PRACTICE QUESTIONS
1. Why can't a user type inside `<input value="hello" />` without an `onChange` handler?
2. Which approach do you pick when you need to disable a Submit button until email is valid?
*/
