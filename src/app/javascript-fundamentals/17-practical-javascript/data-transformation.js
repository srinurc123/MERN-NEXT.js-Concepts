// ============================================================
// A. CONCEPT NAME: Data Transformation Patterns
// ============================================================

/*
B. WHAT IS IT?
Reshaping raw arrays/objects from a backend API into the exact structure your UI
or database needs—using `map`, `filter`, `reduce`, `Object.groupBy`, and `Map`.

C. WHY DO WE NEED IT?
Backend APIs rarely return data in the exact shape a React table, chart, or
dropdown expects. Clean data transformation is a daily task for every JS developer.

D. REAL-LIFE EXAMPLE
Receiving a box of mixed receipts (raw API array) and organizing them into folders
by month (grouping) plus a quick summary sheet (totals & lookup map).

E. SYNTAX
// Lookup map by ID:   const byId = Object.fromEntries(items.map(x => [x.id, x]));
// Grouping by field:  Object.groupBy(items, x => x.category);
*/

// ============================================================
// F. EXAMPLES
// ============================================================

const apiOrders = [
  { id: "o1", userId: 10, category: "books", amount: 400, status: "paid" },
  { id: "o2", userId: 11, category: "tech", amount: 1200, status: "pending" },
  { id: "o3", userId: 10, category: "books", amount: 250, status: "paid" },
];

// Pattern 1: Group & Sum Revenue by Category (using reduce)
const revenueByCategory = apiOrders
  .filter((o) => o.status === "paid")
  .reduce((acc, order) => {
    acc[order.category] = (acc[order.category] ?? 0) + order.amount;
    return acc;
  }, {});

console.log("Paid revenue by category:", revenueByCategory); // { books: 650 }

// Pattern 2: Normalize Array into Fast ID Lookup Object
const ordersById = Object.fromEntries(apiOrders.map((o) => [o.id, o]));
console.log("Lookup o2:", ordersById["o2"]);

// Pattern 3: Pick / Reshape Safe Fields for UI Dropdown
const dropdownOptions = apiOrders.map(({ id, category, amount }) => ({
  value: id,
  label: `${category.toUpperCase()} - ₹${amount}`,
}));
console.log("Dropdown options:", dropdownOptions);

/*
G. STEP-BY-STEP EXECUTION
1. `filter` keeps only `"paid"` orders, then `reduce` totals amounts per category.
2. `Object.fromEntries(arr.map(o => [o.id, o]))` builds an `O(1)` lookup dictionary.
3. `.map()` destructures only needed fields into `{ value, label }` UI options.

Expected Output:
Paid revenue by category: { books: 650 }
Lookup o2: { id: 'o2', userId: 11, category: 'tech', amount: 1200, status: 'pending' }
Dropdown options: [ { value: 'o1', label: 'BOOKS - ₹400' }, ... ]
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake: Mutating items inside `.map()` or `.reduce()` (e.g., `order.label = ...`)
//   which unexpectedly alters the original React state or API cache! Always return new objects.

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// Whenever preparing API payloads for charts, tables, Redux/Zustand stores, or selects.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. How do you group an array of objects by a property? (`Object.groupBy` or `reduce`).
// 2. Why normalize arrays to `{ [id]: item }` or `Map`? Turns `O(n)` `.find()` lookups into `O(1)`.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - `filter` + `map` + `reduce` handle 90% of data transformations cleanly.
// - Use `Object.fromEntries` or `new Map(...)` for fast ID lookups.
// - Never mutate the original input objects during transformation.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. Transform `[{ id: 1, tags: ["a", "b"] }, { id: 2, tags: ["b", "c"] }]` into
//    a unique list of all tags `["a", "b", "c"]` using `flatMap` + `Set`.
// 2. Count how many orders each `userId` has using `reduce`.
