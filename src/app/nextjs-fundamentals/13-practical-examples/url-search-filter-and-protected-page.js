// ============================================================
// 1. CONCEPT NAME: Practical Example — URL Search/Filter & Protected Page
// ============================================================

/*
2. WHAT IS IT?
Combines two high-frequency real-world Next.js App Router patterns:
1. Searching and filtering products using URL `searchParams` (`await searchParams`).
2. Protecting a page server-side (`cookies()` + `redirect("/login")`).

3. WHY DO WE NEED IT?
Almost every real SaaS/e-commerce app needs shareable search/filter URLs and
server-protected dashboard pages!

4. WHAT PROBLEM DOES IT SOLVE?
Replaces client-only state (lost on refresh) and insecure client-only auth guards.

5. SIMPLE REAL-LIFE ANALOGY
Checking a visitor badge at the door (`redirect("/login")`) and reading their
order filter slip (`?q=react&category=books`) straight on the server!

6. SYNTAX
// app/catalog/page.js:
export default async function CatalogPage({ searchParams }) {
  const { q = "", category = "all" } = await searchParams; ...
}
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const ITEMS = [
  { id: 1, name: "Next.js Handbook", category: "books" },
  { id: 2, name: "USB-C Microphone", category: "gear" },
  { id: 3, name: "React Patterns", category: "books" },
];

// Example 1: Server-Side Search & Category Filter via URL `searchParams`
export async function SearchableCatalogPage({ searchParams }) {
  const { q = "", category = "all" } = await searchParams;
  const query = q.trim().toLowerCase();

  const filtered = ITEMS.filter((item) => {
    const matchesQ = !query || item.name.toLowerCase().includes(query);
    const matchesCat = category === "all" || item.category === category;
    return matchesQ && matchesCat;
  });

  return (
    <section>
      <h1>Catalog (Filter: {category}, Query: &quot;{q}&quot;)</h1>
      <ul>
        {filtered.map((item) => (
          <li key={item.id}>{item.name} ({item.category})</li>
        ))}
      </ul>
    </section>
  );
}

// Example 2: Protected Server Page Checking `cookies()` Before Rendering
export default async function ProtectedAccountPage() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  return <h1>Private Account Settings</h1>;
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- `SearchableCatalogPage` awaits `searchParams`, normalizes `q`, and filters on
  the server—so `/catalog?q=react&category=books` renders directly in SSR HTML!
- `ProtectedAccountPage` reads the `session` cookie on the server and calls
  `redirect("/login")` immediately if missing.

9. EXPECTED OUTPUT
- `/catalog?q=react&category=books` renders only `"React Patterns (books)"`.
- Unauthenticated `/account` redirects to `/login` before rendering private UI.

10. REAL-WORLD USAGE
Job boards, e-commerce search pages, admin tables, protected user dashboards.

11. COMMON MISTAKES
- Forgetting `await` on `searchParams` or `cookies()` in Next.js 15/16.

12. INTERVIEW POINTS
1. Explain how Server Components + URL `searchParams` + a small Client `<SearchInput>`
   work together to create shareable, SSR-friendly search pages.

13. QUICK REVISION
- `await searchParams` in Server Components gives clean, SSR-ready filtering.
- Check session cookies on the server and `redirect("/login")` before rendering private UI.

14. PRACTICE EXERCISES
1. Add `?sort=asc|desc` support to `SearchableCatalogPage`.
2. Wrap `<ProtectedAccountPage />` inside `<Suspense>` in a parent route using `cacheComponents: true`.
*/
