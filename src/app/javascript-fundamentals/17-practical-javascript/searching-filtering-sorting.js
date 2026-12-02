// ============================================================
// A. CONCEPT NAME: Searching, Filtering, and Sorting Data
// ============================================================

/*
B. WHAT IS IT?
Real-world product/user lists combine:
- Searching: Case-insensitive text matching across one or more fields.
- Filtering: Narrowing results by selected category, price range, or status.
- Sorting: Ordering results by number, date, or text WITHOUT mutating state.

C. WHY DO WE NEED IT?
Every dashboard, e-commerce page, and admin table needs search + filter + sort
working smoothly together in JavaScript / React.

D. REAL-LIFE EXAMPLE
Shopping on Amazon: you search `"keyboard"`, filter `inStock = true` & `price <= 3000`,
and sort by `price: low to high`.

E. SYNTAX
const result = items
  .filter(item => matchesSearch(item) && matchesCategory(item))
  .toSorted((a, b) => a.price - b.price);
*/

// ============================================================
// F. EXAMPLES
// ============================================================

const products = [
  { id: 1, name: "Mechanical Keyboard", category: "tech", price: 2500, inStock: true },
  { id: 2, name: "Wireless Mouse", category: "tech", price: 900, inStock: false },
  { id: 3, name: "Desk Lamp", category: "home", price: 1200, inStock: true },
  { id: 4, name: "Gaming Keyboard", category: "tech", price: 3200, inStock: true },
];

function queryProducts(list, { search = "", category = "all", onlyInStock = false, sortBy = "price-asc" }) {
  const q = search.trim().toLowerCase();

  const filtered = list.filter((item) => {
    const matchesQuery = !q || item.name.toLowerCase().includes(q);
    const matchesCat = category === "all" || item.category === category;
    const matchesStock = !onlyInStock || item.inStock;
    return matchesQuery && matchesCat && matchesStock;
  });

  // Sort a copy (toSorted or [...filtered].sort) so original array is NEVER mutated!
  return filtered.toSorted((a, b) => {
    if (sortBy === "price-asc") return a.price - b.price;
    if (sortBy === "price-desc") return b.price - a.price;
    return a.name.localeCompare(b.name);
  });
}

console.log("Search 'keyboard' in stock:", queryProducts(products, {
  search: " keyboard ",
  onlyInStock: true,
  sortBy: "price-desc",
}));

/*
G. STEP-BY-STEP EXECUTION
1. `search` is trimmed and lowercased once before `.filter()`.
2. Each product must pass all active filters (`matchesQuery && matchesCat && matchesStock`).
3. `toSorted(...)` sorts highest price first (`b.price - a.price`) without mutating `products`.

Expected Output:
Search 'keyboard' in stock: [
  { id: 4, name: 'Gaming Keyboard', category: 'tech', price: 3200, inStock: true },
  { id: 1, name: 'Mechanical Keyboard', category: 'tech', price: 2500, inStock: true }
]
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Calling `filtered.sort(...)` directly on React props/state (mutates original array!).
// Mistake 2: Using `a.name - b.name` for strings (gives `NaN`!)—always use `a.name.localeCompare(b.name)`.

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// Client-side search/filter/sort in React (`useMemo` over table rows) or Node APIs.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. How do you sort strings alphabetically? `a.localeCompare(b)`.
// 2. How do you sort dates? `new Date(a.createdAt) - new Date(b.createdAt)`.
// 3. Why trim & lowercase search input? Prevents `" React"` from missing `"react"`.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Normalize search terms with `.trim().toLowerCase()`.
// - Combine multiple filter conditions cleanly in one `.filter()`.
// - Always sort a copy (`toSorted` or `[...arr].sort`) and use `localeCompare` for strings.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. Add a `maxPrice` filter option to `queryProducts`.
// 2. Sort by `inStock` first (true before false), then by `price` ascending.
