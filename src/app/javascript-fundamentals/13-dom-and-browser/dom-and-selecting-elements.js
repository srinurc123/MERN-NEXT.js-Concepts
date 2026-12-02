// ============================================================
// A. CONCEPT NAME: What is the DOM, DOM Tree, and Selecting Elements
// ============================================================

/*
B. WHAT IS IT?
- DOM (Document Object Model): A live tree of JavaScript objects created by the
  browser from your HTML. Every HTML tag (`<div>`, `<button>`) becomes a node JS
  can read, change, or remove.
- Selecting Elements:
  - `document.getElementById("id")` -> Fastest lookup for one element by ID (or `null`).
  - `document.querySelector(".btn")` -> Returns FIRST element matching any CSS selector.
  - `document.querySelectorAll(".card")` -> Returns a static `NodeList` of ALL matches.

C. WHY DO WE NEED IT?
Without the DOM, JavaScript cannot read inputs, show error messages, or update
page UI dynamically. (Even React manipulates the DOM for you under the hood!)

D. REAL-LIFE EXAMPLE
HTML is the printed floor plan of a house; the DOM is the live 3D model where
you can turn lights on, move furniture, and repaint walls in real time.

E. SYNTAX
const title = document.getElementById("page-title");
const submitBtn = document.querySelector("form button[type='submit']");
const items = document.querySelectorAll(".todo-item");
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Browser-ready example (runs in browser; safely skipped/simulated in Node.js)
function selectDomElements(doc) {
  const header = doc.getElementById("app-header");
  const primaryBtn = doc.querySelector(".btn-primary");
  const cards = doc.querySelectorAll(".product-card");

  return {
    headerText: header?.textContent,
    buttonDisabled: primaryBtn?.disabled,
    cardCount: cards.length,
  };
}

// Runnable demo (uses real `document` in browser, lightweight mock in Node.js)
const mockDoc = {
  getElementById: (id) => (id === "app-header" ? { textContent: "Shop Now" } : null),
  querySelector: (sel) => (sel === ".btn-primary" ? { disabled: false } : null),
  querySelectorAll: (sel) => (sel === ".product-card" ? [{ id: 1 }, { id: 2 }] : []),
};

const activeDoc = typeof document !== "undefined" ? document : mockDoc;
console.log("Selected DOM summary:", selectDomElements(activeDoc));

/*
G. STEP-BY-STEP EXECUTION
1. `getElementById("app-header")` returns the matching element or `null`.
2. `querySelector(".btn-primary")` accepts any valid CSS selector (`#id`, `.class`,
   `input[name="email"]`) and returns the first match.
3. `querySelectorAll(".product-card")` returns all matches (supports `.forEach()`,
   or `[...cards]` to use `.map()` / `.filter()`).

Expected Output (in Node simulation):
Selected DOM summary: { headerText: 'Shop Now', buttonDisabled: false, cardCount: 2 }
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Calling `.map()` directly on `querySelectorAll()` (`NodeList` has `.forEach()`,
//   NOT `.map()`!). Fix: `Array.from(cards).map(...)` or `[...cards].map(...)`.
// Mistake 2: Running `document.querySelector(...)` before HTML loads -> returns `null`!
//   Fix: Use `<script defer src="app.js"></script>` or `DOMContentLoaded`.

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Use `getElementById` for a known unique ID.
// - Use `querySelector` / `querySelectorAll` for flexible CSS selectors.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. `NodeList` (`querySelectorAll`) vs `HTMLCollection` (`getElementsByClassName`):
//    `querySelectorAll` returns a STATIC `NodeList` (has `.forEach()`);
//    `getElementsByClassName` returns a LIVE `HTMLCollection` (auto-updates if DOM changes).
// 2. What happens if `querySelector` finds nothing? Returns `null` (doesn't throw).

// ============================================================
// K. QUICK REVISION
// ============================================================
// - DOM = live tree representation of HTML in browser memory.
// - `querySelector` = first match; `querySelectorAll` = static NodeList of all matches.
// - Convert NodeList with `[...list]` before using `.map()` or `.filter()`.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. How do you select all checked checkboxes with CSS selectors?
//    (Answer: `document.querySelectorAll('input[type="checkbox"]:checked')`)
// 2. Why does `document.querySelector(".missing").textContent` throw TypeError?
