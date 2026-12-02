// ============================================================
// A. CONCEPT NAME: Event Bubbling, Capturing, and stopPropagation
// ============================================================

/*
B. WHAT IS IT?
When you click an element nested inside parents (`<div> -> <form> -> <button>`),
the event travels through 3 phases:
1. Capturing Phase (Top -> Down): `window -> document -> div -> form -> button`
2. Target Phase: Fires on the clicked `<button>`.
3. Bubbling Phase (Bottom -> Up, DEFAULT): `button -> form -> div -> document`
Calling `event.stopPropagation()` stops the event from travelling further.

C. WHY DO WE NEED IT?
Bubbling enables **Event Delegation** (one listener on a parent), while
`stopPropagation()` prevents clicking a "Delete" button inside a clickable card
from ALSO opening the card!

D. REAL-LIFE EXAMPLE
Dropping a pebble in a nested Russian doll: notifications go down from outer
shell to inner doll (Capturing), hit the inner doll (Target), and bubble back up
to the outer shell (Bubbling).

E. SYNTAX
parent.addEventListener("click", fn);        // Runs during Bubbling (default: false)
parent.addEventListener("click", fn, true);  // Runs during Capturing (`{ capture: true }`)
child.addEventListener("click", (e) => e.stopPropagation());
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Runnable simulation of Capturing -> Target -> Bubbling + stopPropagation
function dispatchSimulatedClick(chain, stopAtName = null) {
  const event = {
    stopped: false,
    stopPropagation() { this.stopped = true; },
  };

  // 1. Capturing phase (outer -> inner, excluding target)
  for (let i = 0; i < chain.length - 1 && !event.stopped; i++) {
    if (chain[i].captureFn) chain[i].captureFn(event);
  }
  // 2 & 3. Target + Bubbling phase (inner -> outer)
  for (let i = chain.length - 1; i >= 0 && !event.stopped; i--) {
    if (chain[i].bubbleFn) chain[i].bubbleFn(event);
    if (chain[i].name === stopAtName) event.stopPropagation();
  }
}

const domChain = [
  {
    name: "Card (div)",
    captureFn: () => console.log("1. Capture: Card"),
    bubbleFn: () => console.log("4. Bubble: Card opened!"),
  },
  {
    name: "DeleteBtn (button)",
    bubbleFn: (e) => {
      console.log("2. Target: Delete button clicked");
    },
  },
];

console.log("--- Without stopPropagation ---");
dispatchSimulatedClick(domChain);

console.log("\n--- With stopPropagation on DeleteBtn ---");
dispatchSimulatedClick(domChain, "DeleteBtn (button)");

/*
G. STEP-BY-STEP EXECUTION
1. First run: Capture runs on Card -> Target runs on DeleteBtn -> Event bubbles up
   to Card ("Card opened!"), causing an unintended double action!
2. Second run: `stopPropagation()` stops the event at DeleteBtn, so Card never opens.

Expected Output:
--- Without stopPropagation ---
1. Capture: Card
2. Target: Delete button clicked
4. Bubble: Card opened!

--- With stopPropagation on DeleteBtn ---
1. Capture: Card
2. Target: Delete button clicked
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Confusing `e.stopPropagation()` with `e.preventDefault()`.
//   `stopPropagation()` stops parent listeners from firing; `preventDefault()` stops
//   browser default behavior (like form reload or link navigation).
// Mistake 2: Overusing `stopPropagation()` everywhere (breaks analytics & parent delegation).

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Use `stopPropagation()` for nested interactive controls (like a "Delete" button
//   or modal box inside a backdrop overlay so clicking the modal doesn't close it).

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. What is the default phase for `addEventListener`? Bubbling (`capture: false`).
// 2. Do ALL events bubble? Almost all (`click`, `keydown`, `input`), EXCEPT a few
//    like `focus`, `blur`, `scroll`, and `load`!
// 3. Difference between `stopPropagation()` and `stopImmediatePropagation()`?
//    `stopImmediatePropagation()` also stops OTHER listeners on the SAME element.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - 3 phases: Capturing (top-down) -> Target -> Bubbling (bottom-up).
// - `addEventListener` listens in Bubbling by default.
// - `stopPropagation()` halts parent propagation; `preventDefault()` halts browser default.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. If both `div` and `button` inside it have bubbling click listeners and you click
//    `button`, which logs first? (`button` first, then `div`)
// 2. Which option makes `div`'s listener run BEFORE `button`'s? (`{ capture: true }`)
