// ============================================================
// A. CONCEPT NAME: Changing Content and Styles in the DOM
// ============================================================

/*
B. WHAT IS IT?
- `el.textContent`: Reads/sets plain text ONLY (fast, safe against XSS).
- `el.innerText`: Reads/sets visible rendered text (respects CSS `display: none`).
- `el.innerHTML`: Parses and inserts raw HTML strings (DANGEROUS with user input!).
- `el.classList`: Clean API to `add`, `remove`, `toggle`, or `contains` CSS classes.
- `el.style`: Sets inline CSS styles (`el.style.backgroundColor = "red"`).

C. WHY DO WE NEED IT?
Updating UI messages, toggling dark mode (`classList.toggle("dark")`), showing
validation errors, and protecting users from XSS (Cross-Site Scripting) attacks.

D. REAL-LIFE EXAMPLE
- `textContent` = Writing on a sticky note (text is just text).
- `innerHTML` = Handing someone a live power tool—if a malicious user types
  `<script>` or `<img onerror=...>`, `innerHTML` actually executes it!

E. SYNTAX
title.textContent = "Welcome, Asha!";
card.classList.add("active");
card.classList.toggle("hidden");
badge.style.color = "green";
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Safe Text Update vs Dangerous `innerHTML`
function renderUsernameSafely(element, userInput) {
  // SAFE: Treats `<script>` as harmless literal text
  element.textContent = userInput;
}

const mockEl = { textContent: "", classes: new Set(["card"]) };
renderUsernameSafely(mockEl, "<img src=x onerror=alert(1)>");
console.log("Safe textContent:", mockEl.textContent);

// Example 2 (Real-World): Toggling Theme / Error States with `classList`
function setInputValidation(classList, isValid) {
  classList.toggle("input-error", !isValid);
  classList.toggle("input-success", isValid);
}

const fakeClassList = {
  set: new Set(),
  toggle(cls, force) {
    if (force) this.set.add(cls);
    else this.set.delete(cls);
  },
};

setInputValidation(fakeClassList, false);
console.log("Invalid state classes:", [...fakeClassList.set]);
setInputValidation(fakeClassList, true);
console.log("Valid state classes:", [...fakeClassList.set]);

/*
G. STEP-BY-STEP EXECUTION
1. `renderUsernameSafely` sets `textContent` instead of `innerHTML`, so the
   `<img onerror=...>` string is never parsed as HTML.
2. `classList.toggle(cls, boolean)` adds the class if true and removes it if false.

Expected Output:
Safe textContent: <img src=x onerror=alert(1)>
Invalid state classes: [ 'input-error' ]
Valid state classes: [ 'input-success' ]
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Setting `el.innerHTML = userComment` -> creates an XSS security hole!
//   Always use `el.textContent` for user-provided text.
// Mistake 2: Using `el.className = "active"` -> overwrites ALL existing classes!
//   Use `el.classList.add("active")` instead.

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Use `textContent` for text updates (99% of cases).
// - Use `classList` over `el.style` so styling stays clean in CSS/Tailwind classes.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Difference between `textContent`, `innerText`, and `innerHTML`:
//    - `textContent`: All text including hidden elements, no HTML parsing, fastest.
//    - `innerText`: Only visible text, triggers layout reflow (slower).
//    - `innerHTML`: Parses HTML tags (XSS risk if used with untrusted input).

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Prefer `textContent` over `innerHTML` for security and speed.
// - Use `classList.add/remove/toggle` instead of overwriting `className`.
// - `classList.toggle("open", shouldOpen)` accepts a boolean second argument.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. Why is `commentEl.innerHTML = apiData.comment` risky if `comment` isn't sanitized?
// 2. Which property ignores `display: none` text: `textContent` or `innerText`? (`textContent`)
