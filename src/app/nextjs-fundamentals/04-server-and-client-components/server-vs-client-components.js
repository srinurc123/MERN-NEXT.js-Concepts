// ============================================================
// 1. CONCEPT NAME: Server vs Client Components (Decision Guide)
// ============================================================

/*
2. WHAT IS IT?
A clear side-by-side guide to choosing between Server Components and Client
Components in Next.js App Router, while avoiding unnecessary Client Components.

3. WHY DO WE NEED IT?
This is the #1 most asked Next.js App Router interview question!

4. WHAT PROBLEM DOES IT SOLVE?
Prevents shipping bloated JavaScript bundles or leaking server secrets into browser code.

5. SIMPLE REAL-LIFE ANALOGY
Backend vs Frontend inside the same component tree: keep heavy data work in the
Server kitchen, and put lightweight Client buttons at the table!

6. SYNTAX
// Keep page.js as Server Component -> import small `"use client"` leaf widgets!
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1: Feature Matrix (Server vs Client Components)
export const serverVsClientMatrix = [
  { capability: "Fetch data / query DB directly", server: "YES (async)", client: "Use API/Server Action or props" },
  { capability: "Access private env secrets / fs", server: "YES (safe)", client: "NO (never!)" },
  { capability: "useState / useEffect / useRef", server: "NO", client: "YES" },
  { capability: "onClick / onChange event handlers", server: "NO", client: "YES" },
  { capability: "Browser APIs (window, localStorage)", server: "NO", client: "YES (inside useEffect/events)" },
  { capability: "Adds component JS to browser bundle", server: "NO (0 KB)", client: "YES" },
];

// Example 2: Recommended Page Pattern (Server Parent + Small Client Island)
/*
// In app/products/page.js (Server Component):
import { ProductFilterInput } from "./_components/ProductFilterInput"; // "use client"

export default async function ProductsPage() {
  const products = await fetchProductsFromServer(); // Stays on server!
  return (
    <main>
      <h1>Catalog</h1>
      <ProductFilterInput /> // Only this small interactive piece ships JS!
      <ul>{products.map((p) => <li key={p.id}>{p.name}</li>)}</ul>
    </main>
  );
}
*/

/*
8. STEP-BY-STEP CODE EXPLANATION
- Keeping `ProductsPage` on the server keeps data fetching fast and private.
- Only `ProductFilterInput` carries `"use client"`, minimizing client JS downloaded.

9. EXPECTED OUTPUT
Displays the comparison matrix and shows how Server + Client components compose cleanly.

10. REAL-WORLD USAGE
Use Server Components by default; add `"use client"` only at interactive leaves.

11. COMMON MISTAKES
- Mistake: Adding `import "server-only"` protection is missing on sensitive helper
  files (`lib/db.js`). Installing/using `"server-only"` guarantees a build error if
  anyone accidentally imports server secrets into a `"use client"` file!

12. INTERVIEW POINTS
1. Compare Server Components vs Client Components (bundle size, hooks, DB/secrets, async).
2. How do you prevent accidentally importing a server-only file into a Client Component?
   Add `import "server-only";` at the top of server-only modules!

13. QUICK REVISION
- Default to Server Components; opt into `"use client"` only for hooks/events/browser APIs.
- Keep `"use client"` boundaries as small and deep in the tree as possible.
- Protect sensitive server helpers with `"server-only"`.

14. PRACTICE EXERCISES
1. For a Dashboard page with a Sidebar, User Header, Data Table, and a "Dark Mode"
   toggle button—which single piece needs `"use client"`?
2. Why can't a Client Component be `export default async function`?
*/
