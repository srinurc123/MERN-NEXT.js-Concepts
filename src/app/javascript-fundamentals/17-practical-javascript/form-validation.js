// ============================================================
// A. CONCEPT NAME: Form Validation Patterns
// ============================================================

/*
B. WHAT IS IT?
Checking user inputs (required fields, email format, password strength, matching
fields) and returning a structured `errors` object (e.g. `{ email: "Invalid email" }`)
before calling an API.

C. WHY DO WE NEED IT?
Good validation catches typos instantly in the UI, avoids pointless failed API
requests, and shows helpful field-specific error messages.

D. REAL-LIFE EXAMPLE
A passport counter agent checking your form before you join the main queue:
"Sign here, add zip code"—saving you a wasted trip.

E. SYNTAX
function validateForm(values) {
  const errors = {};
  if (!values.name?.trim()) errors.name = "Name is required";
  return { isValid: Object.keys(errors).length === 0, errors };
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

function validateSignupForm(values) {
  const errors = {};
  const email = (values.email ?? "").trim();
  const password = values.password ?? "";
  const confirmPassword = values.confirmPassword ?? "";

  if (!email) {
    errors.email = "Email is required";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address";
  }

  if (password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (!/\d/.test(password)) {
    errors.password = "Password must include at least one number";
  }

  if (confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

console.log("Invalid input:", validateSignupForm({
  email: "  bad-email ",
  password: "abc",
  confirmPassword: "xyz",
}));

console.log("Valid input:", validateSignupForm({
  email: "dev@example.com",
  password: "secret123",
  confirmPassword: "secret123",
}));

/*
G. STEP-BY-STEP EXECUTION
1. Each field is checked independently; errors are collected in `{ field: message }`.
2. `Object.keys(errors).length === 0` gives a clean boolean `isValid`.
3. UI can display `errors.email` right below the email input box.

Expected Output:
Invalid input: {
  isValid: false,
  errors: {
    email: 'Enter a valid email address',
    password: 'Password must be at least 8 characters',
    confirmPassword: 'Passwords do not match'
  }
}
Valid input: { isValid: true, errors: {} }
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Not trimming whitespace (`"   "` passes `if (email)` if you forget `.trim()`!).
// Mistake 2: Relying ONLY on client-side validation—users can bypass browser JS and
//   hit your API directly with `curl`! ALWAYS validate again on the backend!

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// Every signup, login, checkout, or profile edit form (often paired with libraries
// like Zod or React Hook Form in larger apps).

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Why is client-side validation for UX, while server-side validation is for security?
//    Anyone can inspect/disable frontend JS or call API endpoints directly.
// 2. Why collect all field errors into an object instead of throwing on the first one?
//    Better UX—users can fix every mistake in one pass!

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Always `.trim()` text inputs before checking empty/length.
// - Return `{ isValid, errors }` keyed by field name for easy UI rendering.
// - Always duplicate critical validation on the server/API too.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. Add an `age` check requiring a number >= 18 to `validateSignupForm`.
// 2. Why did `"   ".length > 0` pass without `.trim()`?
