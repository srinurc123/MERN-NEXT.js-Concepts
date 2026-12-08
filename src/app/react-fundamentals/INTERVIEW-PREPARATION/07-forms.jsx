"use client";

/*
===============================================================================
  FILE: 07-forms.jsx
  TOPICS: Controlled vs Uncontrolled Inputs, Form Validation, Touched/Submit UX
  QUESTIONS:
   13. Controlled vs uncontrolled components
   14. Build a form with validation (name, email, password)
===============================================================================
*/

import React, { useRef, useState } from "react";

// ============================================================================
// QUESTION 13: Controlled vs uncontrolled components (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests how React manages form inputs (`useState` vs DOM `ref`), when each pattern
   is appropriate, and why `<input type="file">` is always uncontrolled.

3. What problem it solves:
   Helps choose between instant per-keystroke validation/formatting (Controlled)
   and lightweight submit-only reads or integrating non-React DOM libraries (Uncontrolled).

4. Explanation in simple English:
   - **Controlled Component**: React owns the input value via `value={state}` and updates it
     on every keystroke with `onChange={e => setState(e.target.value)}`. Single source of truth = React state!
   - **Uncontrolled Component**: The DOM element itself owns its value. You set an optional
     `defaultValue` and read `.current.value` on submit using `useRef`.
   - **Rule of thumb**: Use Controlled for most forms (live validation, disabling Submit, resetting cleanly),
     and Uncontrolled for `<input type="file">`, huge forms, or third-party DOM widgets.
*/

// 5. Code: Side-by-side Controlled vs Uncontrolled input + Wrong Way warning

function ControlledVsUncontrolledDemo() {
  // Controlled state
  const [controlledText, setControlledText] = useState("");
  // Uncontrolled ref
  const uncontrolledRef = useRef(null);
  const [submittedNote, setSubmittedNote] = useState("");

  // WRONG WAY (commented): switching between `value={undefined}` and `value="abc"` triggers React's
  // "component is changing an uncontrolled input to be controlled" warning! Always initialize `useState("")`.

  function handleUncontrolledSubmit(e) {
    e.preventDefault();
    setSubmittedNote(uncontrolledRef.current?.value || "");
  }

  return (
    <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 16 }}>
      <h3>Q13 Demo: Controlled vs Uncontrolled Inputs</h3>

      <div style={{ marginBottom: 12 }}>
        <label>
          Controlled (`value` + `onChange`):{" "}
          <input
            value={controlledText}
            onChange={(e) => setControlledText(e.target.value)}
            placeholder="Live uppercase preview"
          />
        </label>
        <p style={{ margin: "4px 0" }}>
          Live React State: <strong>{controlledText.toUpperCase() || "(empty)"}</strong>
        </p>
      </div>

      <form onSubmit={handleUncontrolledSubmit}>
        <label>
          Uncontrolled (`defaultValue` + `useRef`):{" "}
          <input
            ref={uncontrolledRef}
            defaultValue="Initial DOM text"
          />
        </label>{" "}
        <button type="submit">Read Ref</button>
        {submittedNote && <p style={{ margin: "4px 0" }}>Read on submit: {submittedNote}</p>}
      </form>
    </section>
  );
}

/*
6. How it works / flow:
   - Controlled: Keystroke -> `onChange` fires -> `setControlledText` re-renders component -> input reflects new `value`.
   - Uncontrolled: Keystroke updates browser DOM directly with zero React re-renders; `handleUncontrolledSubmit` reads `ref.current.value`.

7. Edge cases and gotchas:
   - Passing `value={someState}` WITHOUT `onChange` makes the input read-only (user typing appears frozen!).
   - Passing `value={undefined}` initially and later changing it to `"hello"` throws React's controlled/uncontrolled switch warning.
   - `<input type="file" />` MUST be uncontrolled for browser security (JS cannot programmatically set a file path).

8. Performance notes:
   - Controlled re-renders the owning component on every keystroke; keep large forms split or use uncontrolled inputs (`react-hook-form` style) if typing lags.

9. Sample usage:
   - Render `<ControlledVsUncontrolledDemo />`. Type in the first input (instant uppercase preview) and submit the second input to read its `ref`.

10. Common follow-up questions:
    - Q: Why is `<input type="file">` always uncontrolled in React?
      A: Browsers forbid setting `input.value` on file inputs programmatically for security, so you read `e.target.files` in `onChange` or via a `ref`.
    - Q: How do React 19 Form Actions (`<form action={fn}>`) work with uncontrolled inputs?
      A: Native `<form action={...}>` receives a `FormData` object automatically using input `name` attributes without needing `useState` for every field!
    - Q: How do you fix "changing an uncontrolled input to be controlled"?
      A: Always initialize controlled state as `""` (never `undefined` or `null`), or write `value={val ?? ""}`.

11. Mistakes to avoid:
    - Initializing `useState()` (which is `undefined`) and passing it to `value={name}`.
    - Passing `value={x}` without `onChange` or `readOnly`.

12. One-line answer:
    "Controlled inputs store their value in React state (`value` + `onChange`) for live validation and formatting, while uncontrolled inputs keep state in the DOM and read it via `useRef` or `FormData` on submit."
*/


// ============================================================================
// QUESTION 14: Build a form with validation (name, email, password) (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests multi-field controlled form state, validation logic, UX timing (showing errors
   only after blur/touched or submit—not yelling at the user before they finish typing!),
   and accessible error announcements.

3. What problem it solves:
   Signup, login, checkout, and profile forms with clear client-side validation
   before sending requests to a backend API.

4. Explanation in simple English:
   - **Basic version**: keeps `values` and `errors` objects, validates all 3 fields on `onSubmit`.
   - **Improved version**: adds `touched` tracking (errors show on `onBlur` or after submit),
     live clearing once fixed, password show/hide toggle, `noValidate` on `<form>` so custom UI
     handles validation consistently, and `aria-invalid` + `aria-describedby` accessibility.
*/

// Pure validation helper reused by both versions
function validateSignupFields(values) {
  const errors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const password = values.password;

  if (!name) {
    errors.name = "Name is required.";
  } else if (name.length < 2) {
    errors.name = "Name must be at least 2 characters.";
  }

  if (!email) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!password) {
    errors.password = "Password is required.";
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  } else if (!/[A-Z]/.test(password) || !/\d/.test(password)) {
    errors.password = "Include at least 1 uppercase letter and 1 number.";
  }

  return errors;
}

// 5a. Basic Validated Form (validates on submit)
function BasicSignupForm() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = validateSignupFields(form);
    setErrors(nextErrors);
    setSubmitted(Object.keys(nextErrors).length === 0);
  }

  return (
    <form onSubmit={handleSubmit} noValidate style={{ padding: 8, border: "1px solid #cbd5e1", marginBottom: 12 }}>
      <h4>Basic Validated Form</h4>
      <div>
        <input name="name" value={form.name} onChange={handleChange} placeholder="Name" />
        {errors.name && <small style={{ color: "crimson", display: "block" }}>{errors.name}</small>}
      </div>
      <div style={{ marginTop: 6 }}>
        <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Email" />
        {errors.email && <small style={{ color: "crimson", display: "block" }}>{errors.email}</small>}
      </div>
      <div style={{ marginTop: 6 }}>
        <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Password" />
        {errors.password && <small style={{ color: "crimson", display: "block" }}>{errors.password}</small>}
      </div>
      <button type="submit" style={{ marginTop: 8 }}>Sign Up</button>
      {submitted && <p style={{ color: "green" }}>Basic form valid &amp; submitted!</p>}
    </form>
  );
}

// 5b. Improved Validated Form (touched onBlur, live feedback, show/hide password, aria attributes)
function ImprovedSignupForm() {
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [touched, setTouched] = useState({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // Derive current errors directly from `values` — always in sync!
  const errors = validateSignupFields(values);
  const isValid = Object.keys(errors).length === 0;

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setSuccessMsg("");
  }

  function handleBlur(e) {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setHasSubmitted(true);
    setTouched({ name: true, email: true, password: true });
    if (!isValid) return;

    setSuccessMsg(`Account created for ${values.name.trim()} (${values.email.trim()})!`);
    setValues({ name: "", email: "", password: "" });
    setTouched({});
    setHasSubmitted(false);
  }

  const showError = (field) => Boolean((touched[field] || hasSubmitted) && errors[field]);

  return (
    <form onSubmit={handleSubmit} noValidate style={{ padding: 12, border: "1px solid #cbd5e1" }}>
      <h4>Improved Signup Form</h4>

      <div style={{ marginBottom: 10 }}>
        <label htmlFor="signup-name" style={{ display: "block" }}>Full Name</label>
        <input
          id="signup-name"
          name="name"
          value={values.name}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={showError("name")}
          aria-describedby={showError("name") ? "signup-name-err" : undefined}
        />
        {showError("name") && (
          <p id="signup-name-err" role="alert" style={{ color: "crimson", margin: "4px 0 0", fontSize: 13 }}>
            {errors.name}
          </p>
        )}
      </div>

      <div style={{ marginBottom: 10 }}>
        <label htmlFor="signup-email" style={{ display: "block" }}>Email</label>
        <input
          id="signup-email"
          name="email"
          type="email"
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={showError("email")}
          aria-describedby={showError("email") ? "signup-email-err" : undefined}
        />
        {showError("email") && (
          <p id="signup-email-err" role="alert" style={{ color: "crimson", margin: "4px 0 0", fontSize: 13 }}>
            {errors.email}
          </p>
        )}
      </div>

      <div style={{ marginBottom: 10 }}>
        <label htmlFor="signup-password" style={{ display: "block" }}>Password</label>
        <div style={{ display: "flex", gap: 6 }}>
          <input
            id="signup-password"
            name="password"
            type={showPassword ? "text" : "password"}
            value={values.password}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={showError("password")}
            aria-describedby={showError("password") ? "signup-password-err" : undefined}
          />
          <button type="button" onClick={() => setShowPassword((s) => !s)}>
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        {showError("password") && (
          <p id="signup-password-err" role="alert" style={{ color: "crimson", margin: "4px 0 0", fontSize: 13 }}>
            {errors.password}
          </p>
        )}
      </div>

      <button type="submit">Create Account</button>

      {successMsg && (
        <p role="status" style={{ color: "green", marginTop: 8 }}>
          {successMsg}
        </p>
      )}
    </form>
  );
}

/*
6. How it works / flow:
   - First render: inputs are empty, `errors` has 3 messages internally, but `touched` is `{}` so no scary red errors appear prematurely!
   - Blur an empty field: `touched[field] = true` -> error shows immediately; as soon as user fixes it, `errors` updates on render and disappears.
   - Submit with errors: marks all fields `touched`, stops submission; submit when valid -> resets form and displays status message.

7. Edge cases and gotchas:
   - Spaces-only name `"   "` -> `trim()` catches it as required!
   - Do NOT trim passwords (leading/trailing spaces can be intentional in passwords).
   - Add `noValidate` to `<form>` so native HTML5 tooltips don't fight with custom React error messages.

8. Performance notes:
   - Keeping `errors` derived from `values` avoids extra `setErrors` state sync and eliminates stale error bugs.

9. Sample usage:
   - Render `<ImprovedSignupForm />`. Try blurring empty inputs, entering invalid email/password, then fixing them and submitting.

10. Common follow-up questions:
    - Q: Why not disable the Submit button until the form is valid?
      A: Disabling Submit makes it unclear to keyboard/screen-reader users *why* they can't submit; letting them click Submit to reveal and focus/announce all field errors is better UX & accessibility!
    - Q: How would you check email availability asynchronously on the server?
      A: Debounce the email value (e.g., 400ms) and trigger an abortable `fetch` check, showing a checking spinner.
    - Q: Why do teams use Zod + React Hook Form in large apps?
      A: Uncontrolled refs minimize re-renders on huge forms, and Zod shares one validation schema between client and server.

11. Mistakes to avoid:
    - Storing `errors` in separate state and forgetting to clear an error when the user fixes the field.
    - Relying ONLY on client-side validation (always validate again on the backend!).

12. One-line answer:
    "Use controlled form state with a pure `validate(values)` function derived on render, track `touched` on `onBlur` so errors appear at the right moment, and bind `aria-invalid`/`aria-describedby` for accessibility."
*/

export default function FormsApp() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto" }}>
      <h2>07 - Forms &amp; Validation</h2>
      <ControlledVsUncontrolledDemo />
      <section style={{ border: "1px solid #ddd", padding: 12 }}>
        <h3>Q14 Demo: Validated Signup Form</h3>
        <BasicSignupForm />
        <ImprovedSignupForm />
      </section>
    </main>
  );
}
