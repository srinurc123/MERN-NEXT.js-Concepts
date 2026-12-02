// ============================================================
// A. CONCEPT NAME: Event Delegation
// ============================================================

/*
B. WHAT IS IT?
Event Delegation is a pattern where you attach ONE event listener to a common
parent element instead of attaching separate listeners to dozens (or dynamic)
child elements. It works because events bubble up to the parent!

C. WHY DO WE NEED IT?
1. Less memory: 1 listener on `<ul>` instead of 1,000 listeners on 1,000 `<li>`s.
2. Works automatically for NEW items added later (like newly added Todo items).

D. REAL-LIFE EXAMPLE
Instead of putting a receptionist at every desk in a building, you put ONE
receptionist at the main lobby (`<ul>`) who checks `event.target` to see which
room (`<li>` or `<button>`) needs help.

E. SYNTAX
todoList.addEventListener("click", (event) => {
  const deleteBtn = event.target.closest("button[data-action='delete']");
  if (!deleteBtn) return; // Clicked somewhere else inside the list
  const itemId = deleteBtn.dataset.id;
  deleteTodo(itemId);
});
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Practical Todo-List Event Delegation Demo (runnable in Node simulation)
function createTodoDelegationHandler() {
  const todos = [
    { id: "1", title: "Study Event Loop", done: false },
    { id: "2", title: "Practice Coding", done: false },
  ];

  // Single parent handler checks `target.closest(...)` and `dataset`
  function handleListClick(event) {
    const deleteBtn = event.target.closest("[data-action='delete']");
    if (deleteBtn) {
      const id = deleteBtn.dataset.id;
      const idx = todos.findIndex((t) => t.id === id);
      if (idx !== -1) todos.splice(idx, 1);
      console.log(`Deleted todo #${id}. Remaining:`, todos);
      return;
    }

    const toggleItem = event.target.closest("[data-action='toggle']");
    if (toggleItem) {
      const todo = todos.find((t) => t.id === toggleItem.dataset.id);
      if (todo) todo.done = !todo.done;
      console.log(`Toggled todo #${toggleItem.dataset.id}:`, todo);
    }
  }

  return { handleListClick, todos };
}

const { handleListClick } = createTodoDelegationHandler();

// Simulate clicking inside the list (even clicking an icon inside the delete button!)
handleListClick({
  target: {
    closest: (sel) => (sel === "[data-action='toggle']" ? { dataset: { id: "1" } } : null),
  },
});
handleListClick({
  target: {
    closest: (sel) => (sel === "[data-action='delete']" ? { dataset: { id: "2" } } : null),
  },
});

/*
G. STEP-BY-STEP EXECUTION
1. A single `handleListClick` listener sits on the parent `<ul>`.
2. Click 1 matches `[data-action='toggle']` with `id: "1"` -> flips `done` to `true`.
3. Click 2 matches `[data-action='delete']` with `id: "2"` -> removes todo #2.

Expected Output:
Toggled todo #1: { id: '1', title: 'Study Event Loop', done: true }
Deleted todo #2. Remaining: [ { id: '1', title: 'Study Event Loop', done: true } ]
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake: Checking `if (event.target.tagName === "BUTTON")` directly!
//   If the button has an `<svg>` or `<span>` inside it, `event.target` is the icon,
//   NOT the button! Always use `event.target.closest("button")` instead.

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Tables, todo lists, dropdown menus, infinite-scroll feeds, or anywhere items
//   are added/removed dynamically.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. What JS mechanism makes Event Delegation possible? **Event Bubbling**!
// 2. Why is `event.target.closest(...)` better than `event.target.matches(...)`?
//    `closest()` walks UP from nested child icons/spans to find the matching button.
// 3. Name an event that doesn't work well with simple bubbling delegation: `focus`/`blur`
//    (use `focusin`/`focusout` instead, because those DO bubble!).

// ============================================================
// K. QUICK REVISION
// ============================================================
// - One listener on parent handles all current and future child elements.
// - Relies on Event Bubbling.
// - Use `event.target.closest(selector)` + `data-*` attributes cleanly.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. How does React handle click events internally? (Synthetically delegates at the root!)
// 2. Why did clicking the `<span>` inside `<button data-id="5"><span>X</span></button>`
//    miss `e.target.dataset.id`, and how does `.closest("button")` fix it?
