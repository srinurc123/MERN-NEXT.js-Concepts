// ============================================================
// A. CONCEPT NAME: Creating and Removing DOM Elements
// ============================================================

/*
B. WHAT IS IT?
JavaScript can dynamically build new HTML elements (`document.createElement`),
configure them, insert them into the page (`append`, `prepend`), and delete them
(`element.remove()`).

C. WHY DO WE NEED IT?
Dynamic lists (notifications, chat messages, search results, modals) need elements
created and removed at runtime without reloading the page.

D. REAL-LIFE EXAMPLE
Building with LEGO blocks: `createElement("li")` grabs a new brick, setting
`textContent` paints it, `list.append(li)` snaps it onto the board, and
`li.remove()` pops it off.

E. SYNTAX
const li = document.createElement("li");
li.textContent = "Learn Promises";
ul.append(li);      // Adds at end (also accepts strings & multiple nodes)
li.remove();        // Removes element from DOM
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Browser function: creates a list safely using `createElement` + `DocumentFragment`
function buildTodoNodes(doc, todos) {
  const fragment = doc.createDocumentFragment();
  for (const todo of todos) {
    const li = doc.createElement("li");
    li.textContent = todo.title;
    fragment.append(li);
  }
  return fragment;
}

// Node-safe simulation demonstrating the exact same steps
const simDoc = {
  createDocumentFragment: () => ({
    children: [],
    append(node) { this.children.push(node); },
  }),
  createElement: (tag) => ({ tag, textContent: "" }),
};

const activeDoc = typeof document !== "undefined" ? document : simDoc;
const resultFrag = buildTodoNodes(activeDoc, [
  { title: "Review closures" },
  { title: "Practice map & filter" },
]);
console.log("Created fragment children:", resultFrag.children || "DOM Fragment ready");

/*
G. STEP-BY-STEP EXECUTION
1. `createDocumentFragment()` creates an invisible off-screen container.
2. Each `todo` creates one `<li>`, sets `textContent` safely, and appends to fragment.
3. Appending the fragment to `<ul>` triggers only ONE browser repaint/reflow instead
   of 100 repaints for 100 items!

Expected Output (in Node simulation):
Created fragment children: [
  { tag: 'li', textContent: 'Review closures' },
  { tag: 'li', textContent: 'Practice map & filter' }
]
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake: Appending 500 elements one-by-one inside a `for` loop directly to the
// live DOM (causes repeated layout recalculations). Use `DocumentFragment` or `ul.append(...nodes)`.

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Vanilla JS widgets, modals, toast notifications, or custom web components.
// - Use `element.remove()` instead of the older `element.parentNode.removeChild(element)`.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. `append()` vs `appendChild()`: `append()` accepts multiple nodes AND plain strings,
//    and returns `undefined`; `appendChild()` accepts only 1 Node and returns it.
// 2. What is `DocumentFragment`? A lightweight off-screen container to batch multiple
//    DOM insertions into a single reflow.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - `createElement` + `textContent` + `append` is safe and clean.
// - `element.remove()` deletes an element directly.
// - Batch many insertions with `DocumentFragment` for better performance.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. How do you insert a new item at the TOP of a `<ul>`? (Answer: `ul.prepend(li)`)
// 2. Why is `DocumentFragment` faster when adding 200 table rows?
