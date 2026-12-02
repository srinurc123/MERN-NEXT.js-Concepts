// ============================================================
// A. CONCEPT NAME: DOM Events, Bubbling, Capturing & Event Delegation
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
When a user clicks an element in the browser DOM, the event travels in 3 phases:
1. **Capturing phase**: Travels DOWN from `window` -> `document` -> parent -> target.
2. **Target phase**: Reaches the actual clicked element (`event.target`).
3. **Bubbling phase** (default): Travels UP from target -> parent -> `document` -> `window`.

- `event.target`: The exact element that was clicked.
- `event.currentTarget`: The element whose listener is currently running.
- **Event Delegation**: Attach ONE listener to a parent container instead of 100
  listeners on child items, using `event.target.closest(selector)`.
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- **Performance**: 1 listener on `<ul>` handles 1,000 `<li>` rows (and works automatically
  for dynamically added rows!).
- **Control**: `stopPropagation()` stops bubbling (e.g., modal card click shouldn't close
  overlay); `preventDefault()` cancels default browser behavior (form submit reload).
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
- **Bubbling**: Dropping a pebble in a nested Russian doll — the vibration hits the
  innermost doll (`target`), then ripples outward through every outer doll up to the table (`document`).
- **Event Delegation**: A building security guard at the main lobby (`<ul>`) checking
  which apartment (`event.target`) each visitor came from, instead of hiring 100 guards!
*/

/*
// ============================================================
// E. SYNTAX (Browser DOM)
// ============================================================
// Listen during bubbling (default):
list.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-id]");
  if (!btn) return;
  deleteItem(btn.dataset.id);
});

// Listen during capturing:
parent.addEventListener("click", handler, { capture: true });

// Stop bubbling vs cancel browser default:
e.stopPropagation(); // stops traveling up/down
e.preventDefault();  // stops form reload / link navigation
*/

// ============================================================
// F. EXAMPLES (Runnable Event-Tree & Delegation Simulation in Node!)
// ============================================================

// Example 1 (Simple): Simulating Capturing -> Target -> Bubbling + stopPropagation
function dispatchSimulatedEvent(path, targetIndex, stopAtIndex = -1) {
  const target = path[targetIndex];
  let stopped = false;
  const event = {
    target: target.name,
    currentTarget: null,
    stopPropagation() { stopped = true; },
  };

  console.log(`Click on <${target.name}>:`);
  // 1. Capturing (root -> parent)
  for (let i = 0; i < targetIndex && !stopped; i++) {
    if (path[i].onCapture) {
      event.currentTarget = path[i].name;
      path[i].onCapture(event);
    }
  }
  // 2. Target & 3. Bubbling (target -> root)
  for (let i = targetIndex; i >= 0 && !stopped; i--) {
    if (path[i].onBubble) {
      event.currentTarget = path[i].name;
      path[i].onBubble(event);
    }
    if (i === stopAtIndex) event.stopPropagation();
  }
}

console.log("--- Example 1: Capturing & Bubbling ---");
const domPath = [
  { name: "div.modal-backdrop", onCapture: (e) => console.log("  [Capture]", e.currentTarget), onBubble: (e) => console.log("  [Bubble]", e.currentTarget) },
  { name: "div.modal-card", onBubble: (e) => console.log("  [Bubble]", e.currentTarget, "(stops here!)") },
  { name: "button.save", onBubble: (e) => console.log("  [Target]", e.target) },
];
dispatchSimulatedEvent(domPath, 2, 1); // stops bubbling at modal-card!

// Example 2 (Practical): Event Delegation handler
console.log("\n--- Example 2: Event Delegation ---");
function handleListClick(event) {
  // Matches `button.delete` even if user clicked an <span> icon inside the button!
  if (event.targetTag === "span" && event.closestButtonId) {
    return `Delegated delete for item #${event.closestButtonId}`;
  }
  return "Clicked outside delete button — ignored";
}
console.log(handleListClick({ targetTag: "span", closestButtonId: 42 }));
console.log(handleListClick({ targetTag: "li", closestButtonId: null }));

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Example 1)
// ============================================================
1. Capture phase runs top-down: `div.modal-backdrop` capture listener fires first.
2. Target phase fires on `button.save`.
3. Bubble phase moves up to `div.modal-card`, which calls `stopPropagation()`.
4. `div.modal-backdrop`'s bubble listener does NOT fire (preventing accidental modal close!).

Expected Output:
--- Example 1: Capturing & Bubbling ---
Click on <button.save>:
  [Capture] div.modal-backdrop
  [Target] button.save
  [Bubble] div.modal-card (stops here!)

--- Example 2: Event Delegation ---
Delegated delete for item #42
Clicked outside delete button — ignored
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// 1. Confusing `e.stopPropagation()` with `e.preventDefault()`:
//    `stopPropagation` stops bubbling; `preventDefault` cancels native action (link/form submit).
// 2. Checking `e.target.matches("button")` instead of `e.target.closest("button")`:
//    If there's an `<svg>` or `<span>` inside the button, `e.target` is the `<span>`, NOT `<button>`!
// 3. Thinking React `e.stopPropagation()` stops native `document` listeners differently:
//    React attaches delegated events at the root container (`#root`), so check React vs native order carefully!

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Always use **Event Delegation** for dynamic lists, tables, and menus in vanilla JS.
- Use `e.target.closest(selector)` inside delegated listeners.
- Always clean up global listeners (`window.removeEventListener`) on React unmount (`useEffect` cleanup).
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. `e.target` vs `e.currentTarget`:
   `e.target` = element clicked; `e.currentTarget` = element running the listener.
2. Which events do NOT bubble? `focus`, `blur` (use `focusin`/`focusout` instead), `scroll`, `mouseenter`/`mouseleave`.
3. `stopPropagation()` vs `stopImmediatePropagation()`:
   `stopImmediatePropagation()` also blocks OTHER listeners on the SAME element!
4. React's SyntheticEvent wraps native browser events consistently across browsers (and attaches at root since React 17).
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- Flow: Capturing (down) -> Target -> Bubbling (up, default).
- `e.target` = origin element; `e.currentTarget` = handler's element.
- Event Delegation = 1 parent listener + `e.target.closest(selector)`.
- `preventDefault()` stops browser default; `stopPropagation()` stops event travel.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. You have `<ul id="menu"><li><button data-action="edit"><span>Edit</span></button></li></ul>`.
    Write the delegated click listener on `#menu` so clicking `<span>` still triggers `"edit"`.
    Hint: `const btn = e.target.closest("button[data-action]"); if (btn) console.log(btn.dataset.action);`.

Q2. Why does a click inside a modal box often close the modal if you forget `e.stopPropagation()`?
    Hint: The click bubbles up to the backdrop overlay, which has the `closeModal` click listener!
*/
