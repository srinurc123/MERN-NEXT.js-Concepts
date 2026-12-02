// ============================================================
// A. CONCEPT NAME: Event Listeners and the Event Object
// ============================================================

/*
B. WHAT IS IT?
- `addEventListener(type, handler)`: Attaches a function that runs whenever a user
  or browser event happens (`"click"`, `"input"`, `"keydown"`, `"submit"`).
- Event Object (`e` / `event`): Automatically passed to your handler with details
  like `e.target`, `e.currentTarget`, `e.key`, and `e.type`.

C. WHY DO WE NEED IT?
Events make web pages interactive. Unlike inline HTML `onclick="..."`,
`addEventListener` keeps JS separate from HTML and lets you attach multiple listeners
and remove them cleanly with `removeEventListener`.

D. REAL-LIFE EXAMPLE
Subscribing to a doorbell (`addEventListener("ring", greetGuest)`): when pressed,
the doorbell hands you an info card (`event` object) telling you which door rang.

E. SYNTAX
function handleClick(event) {
  console.log("Clicked:", event.target);
}
btn.addEventListener("click", handleClick);
btn.removeEventListener("click", handleClick); // Must be the SAME function reference!
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Runnable event emitter simulation (mirrors browser addEventListener & Event object)
function createButton(label) {
  const listeners = {};
  return {
    label,
    addEventListener(type, fn) {
      listeners[type] = listeners[type] || [];
      listeners[type].push(fn);
    },
    removeEventListener(type, fn) {
      listeners[type] = (listeners[type] || []).filter((f) => f !== fn);
    },
    simulateClick(clickedChildLabel) {
      const event = {
        type: "click",
        currentTarget: label,               // Element where listener is attached
        target: clickedChildLabel || label, // Actual element user clicked
      };
      (listeners["click"] || []).forEach((fn) => fn(event));
    },
  };
}

const saveBtn = createButton("button#save");
function onSave(e) {
  console.log(`Event=${e.type} | target=${e.target} | currentTarget=${e.currentTarget}`);
}

saveBtn.addEventListener("click", onSave);
saveBtn.simulateClick("span.icon"); // Clicking icon inside button!
saveBtn.removeEventListener("click", onSave);
saveBtn.simulateClick("span.icon"); // Nothing runs after removal

/*
G. STEP-BY-STEP EXECUTION
1. `saveBtn.addEventListener("click", onSave)` registers the named handler `onSave`.
2. Clicking `"span.icon"` inside `"button#save"` passes `event`:
   - `e.target` = `"span.icon"` (deepest element clicked)
   - `e.currentTarget` = `"button#save"` (element listening)
3. `removeEventListener("click", onSave)` removes it because it's the exact same function.

Expected Output:
Event=click | target=span.icon | currentTarget=button#save
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake: Passing an anonymous function and trying to remove it later:
//   btn.addEventListener("click", () => {});
//   btn.removeEventListener("click", () => {}); // FAILS! Two different functions in memory!
// Correct: Store the handler in a variable (`onSave`), or pass `{ once: true }` / `AbortController`.

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// Always use `addEventListener` in vanilla JS, and remember to clean up `window` /
// `document` listeners inside React `useEffect` cleanup functions.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. `event.target` vs `event.currentTarget`:
//    - `target`: The exact element that triggered the event (e.g., an `<i>` icon inside a `<button>`).
//    - `currentTarget`: The element to which the event listener is attached (`<button>`).
// 2. Options on `addEventListener(type, fn, { once: true })` automatically remove after 1 run.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - `addEventListener` supports multiple handlers and cleanup via `removeEventListener`.
// - `removeEventListener` requires the exact same function reference.
// - `e.target` = clicked element; `e.currentTarget` = element owning the listener.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. If a `<span>` is inside a `<button>` with a click listener and you click the `<span>`,
//    what are `e.target` and `e.currentTarget`? (`span` and `button`)
// 2. How do you make a listener fire only once without manually removing it?
