"use client";

// ============================================================
// A. CONCEPT NAME: Multi-Field Forms & Validation in React
// ============================================================

/*
B. WHAT IS IT?
Instead of creating 10 separate `useState` hooks for a 10-field signup form, you
store all fields in ONE object (`formData`) and update any field dynamically using
`[e.target.name]: e.target.value`.

C. WHY DO WE NEED IT?
Cleaner code, easy form reset (`setForm(INITIAL)`), and straightforward field-level
validation (`errors.email`, `errors.password`).

D. REAL-LIFE EXAMPLE
One paper folder holding `{ name, email, password }` instead of 3 separate folders—
each input has a `name` label telling the handler which field to update.

E. SYNTAX
const [form, setForm] = useState({ email: "", password: "" });
function handleChange(e) {
  const { name, value } = e.target;
  setForm((prev) => ({ ...prev, [name]: value }));
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useState } from "react";

const INITIAL_FORM = { email: "", password: "", acceptTerms: false };

export function SignupForm() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(e) {
    const { name, type, value, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value, // Handles checkboxes too!
    }));
  }

  function validate(values) {
    const nextErrors = {};
    if (!values.email.trim().includes("@")) nextErrors.email = "Valid email required";
    if (values.password.length < 8) nextErrors.password = "Min 8 characters";
    if (!values.acceptTerms) nextErrors.acceptTerms = "Please accept terms";
    return nextErrors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validate(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      // Simulate API call
      await new Promise((res) => setTimeout(res, 200));
      setForm(INITIAL_FORM);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="email" value={form.email} onChange={handleChange} placeholder="Email" />
      {errors.email && <p>{errors.email}</p>}

      <input
        name="password"
        type="password"
        value={form.password}
        onChange={handleChange}
        placeholder="Password"
      />
      {errors.password && <p>{errors.password}</p>}

      <label>
        <input
          name="acceptTerms"
          type="checkbox"
          checked={form.acceptTerms}
          onChange={handleChange}
        />
        Accept Terms
      </label>
      {errors.acceptTerms && <p>{errors.acceptTerms}</p>}

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Creating account..." : "Sign Up"}
      </button>
    </form>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. Typing in `email` triggers `handleChange` -> `name` is `"email"`, so `[name]: value`
   updates `form.email` immutably.
2. Checking the checkbox reads `e.target.checked` (not `.value`!).
3. On submit, `e.preventDefault()` stops reload, `validate(form)` builds `errors`,
   and `isSubmitting` disables the button to prevent double submission.

H. COMMON MISTAKES
- Mistake 1: Reading `e.target.value` for a checkbox instead of `e.target.checked` (`"on"` instead of `true`/`false`!).
- Mistake 2: Forgetting `name="..."` on `<input>` -> `[e.target.name]` sets `""`!

I. WHEN SHOULD I USE IT?
For medium forms (2–8 fields). For huge enterprise forms with complex validation,
developers often pair React Hook Form + Zod.

J. IMPORTANT INTERVIEW POINTS
1. How does ONE `handleChange` handler update multiple inputs? Computed property
   names `[e.target.name]: value`!
2. How do you prevent duplicate form submissions on fast double-clicks? Track
   `isSubmitting` state and set `disabled={isSubmitting}` on the submit button.

K. QUICK REVISION
- Store related fields in one object and update via `[name]: value`.
- Check `type === "checkbox"` to read `checked` instead of `value`.
- Disable submit while `isSubmitting` is `true` inside `try/finally`.

L. PRACTICE QUESTIONS
1. Add a `confirmPassword` field and validation check to `SignupForm`.
2. Why should `setIsSubmitting(false)` live inside `finally` instead of after `await`?
*/
