// ============================================================
// INTERVIEW PREPARATION: 13 - DOM and Browser JavaScript
// ============================================================

/*
Q1. What is Event Bubbling, Event Capturing, and Event Delegation?
- Difficulty: Medium
- What interviewer expects: 3 phases + `stopPropagation()` + one parent listener with `.closest()`.
- Common Mistake: Checking `e.target.tagName === "BUTTON"` instead of `e.target.closest("button")` (breaks on inner `<span>`/`<svg>`!).
- Speakable Answer: "Events travel down from `document` to the target in the Capturing phase, fire on the target, and then bubble back up through parent elements (Bubbling, the default). Event Delegation uses bubbling to attach a single listener on a parent container—like a `<ul>`—and uses `event.target.closest(...)` to handle clicks for all current and dynamically added children."
*/

/*
Q2. What is the difference between `event.target` and `event.currentTarget`?
- Difficulty: Easy / Medium
- Speakable Answer: "`event.target` is the actual innermost element that was clicked (like an icon inside a button), whereas `event.currentTarget` is the element where the event listener is attached."
*/

/*
Q3. What is the difference between `event.preventDefault()` and `event.stopPropagation()`?
- Difficulty: Easy
- Speakable Answer: "`preventDefault()` cancels the browser's default action—like stopping a `<form>` from reloading the page on submit. `stopPropagation()` stops the event from bubbling up to parent event listeners."
*/

/*
Q4. Compare `localStorage`, `sessionStorage`, and Cookies.
- Difficulty: Easy / Medium
- What interviewer expects: Persistence, capacity, sent on HTTP requests, and `HttpOnly` security.
- Speakable Answer: "`localStorage` (~5–10MB) persists across browser restarts, while `sessionStorage` (~5MB) clears when the tab closes—both store strings only and are never sent automatically to the server. Cookies (~4KB) are sent with HTTP requests and support `HttpOnly`, which hides auth tokens from JavaScript to protect against XSS."
*/

/*
Q5. What is the difference between `textContent` and `innerHTML`?
- Difficulty: Easy
- Speakable Answer: "`textContent` sets plain text safely and fast, whereas `innerHTML` parses HTML strings—creating an XSS vulnerability if you insert untrusted user input."
*/
