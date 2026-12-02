// ============================================================
// A. CONCEPT NAME: Forms, FormData, and preventDefault
// ============================================================

/*
B. WHAT IS IT?
- `submit` event: Fires when a user clicks a `<button type="submit">` or presses
  Enter inside a `<form>`.
- `event.preventDefault()`: Stops the browser's default action (which for a form
  is reloading the page and sending a standard GET/POST request).
- `FormData`: Built-in browser API (`new FormData(form)`) that extracts all named
  input values cleanly.

C. WHY DO WE NEED IT?
Modern React/Next.js and SPA apps validate forms and send JSON via `fetch()`
WITHOUT full-page reloads. `preventDefault()` makes that possible.

D. REAL-LIFE EXAMPLE
Like intercepting a paper application before the mail carrier mails it—you check
for missing fields first (`preventDefault()`), then send it cleanly yourself (`fetch`).

E. SYNTAX
form.addEventListener("submit", (event) => {
  event.preventDefault(); // Stop page reload!
  const data = Object.fromEntries(new FormData(event.target));
  console.log(data);
});
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Simulated form submit handler (mirrors real browser & React `onSubmit`)
function handleFormSubmit(event) {
  event.preventDefault(); // Critical: prevents browser reload

  const { email, password } = event.formValues;
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanEmail.includes("@")) {
    return { ok: false, error: "Invalid email address" };
  }
  if (password.length < 6) {
    return { ok: false, error: "Password must be at least 6 characters" };
  }
  return { ok: true, payload: { email: cleanEmail } };
}

let defaultPrevented = false;
const fakeEvent = {
  preventDefault() { defaultPrevented = true; },
  formValues: { email: "  User@Example.COM ", password: "secret123" },
};

const result = handleFormSubmit(fakeEvent);
console.log("Page reload prevented?", defaultPrevented);
console.log("Submit result:", result);

/*
G. STEP-BY-STEP EXECUTION
1. `event.preventDefault()` marks the event so the browser won't reload the page.
2. Input values are trimmed/normalized and validated before sending to an API.
3. Validated payload `{ email: "user@example.com" }` is returned ready for `fetch()`.

Expected Output:
Page reload prevented? true
Submit result: { ok: true, payload: { email: 'user@example.com' } }
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Listening to `click` on the submit button instead of `submit` on `<form>`.
//   `submit` also handles pressing the Enter key and native HTML validation!
// Mistake 2: Forgetting `name="email"` on `<input>` when using `new FormData(form)`
//   (inputs without a `name` attribute are ignored by `FormData`!).

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Every login, signup, checkout, or search form (`onSubmit` in React / `addEventListener("submit")`).
// - Also use `preventDefault()` on custom `<a>` links or drag-and-drop zones.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Difference between `preventDefault()` and `stopPropagation()`:
//    - `preventDefault()` cancels browser default behavior (form reload, link jump).
//    - `stopPropagation()` stops event bubbling to parent elements.
// 2. Why attach the listener to `<form>`'s `submit` event rather than button `click`?
//    So Enter-key submission works naturally.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Always listen to `submit` on `<form>`, and call `event.preventDefault()`.
// - `Object.fromEntries(new FormData(form))` reads all named inputs in one line.
// - Never forget `name` attributes on form inputs.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. What happens if you omit `event.preventDefault()` inside a form `submit` handler?
//    (The page refreshes and appends `?field=val` to the URL!)
// 2. Why did `new FormData(form)` miss an `<input id="age">` without `name="age"`?
