// ============================================================
// 1. CONCEPT NAME: Catch-All `[...slug]` & Optional Catch-All `[[...slug]]` Routes
// ============================================================

/*
2. WHAT IS IT?
- **Catch-All Route (`[...slug]`)**: Matches 1 OR MORE URL segments as an array!
  Example: `app/docs/[...slug]/page.js` matches `/docs/a` (`["a"]`) and
  `/docs/a/b/c` (`["a", "b", "c"]`), but does NOT match `/docs` alone!
- **Optional Catch-All Route (`[[...slug]]`)**: Double brackets match 0 OR MORE
  segments—so `app/docs/[[...slug]]/page.js` matches `/docs` (`slug === undefined`)
  AND `/docs/a/b` (`slug === ["a", "b"]`)!

3. WHY DO WE NEED IT?
Documentation sites (`/docs/app/routing/linking`) or nested e-commerce category
filters (`/shop/electronics/laptops/gaming`) have unpredictable URL depths.

4. WHAT PROBLEM DOES IT SOLVE?
Handles arbitrary-depth URLs cleanly in one single `page.js` file.

5. SIMPLE REAL-LIFE ANALOGY
- `[...slug]`: A folder labeled "1 or more subfolders inside".
- `[[...slug]]`: A folder labeled "0 or more subfolders" (works even at the base `/docs`!).

6. SYNTAX
// app/docs/[...slug]/page.js    -> /docs/getting-started/install -> params.slug = ["getting-started", "install"]
// app/shop/[[...slug]]/page.js  -> /shop -> params.slug = undefined | /shop/men -> ["men"]
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import React from "react";

// Example 1: Documentation Viewer (`app/docs/[[...slug]]/page.js`)
export default async function DocsPage({ params }) {
  const { slug = [] } = await params; // Fallback `[]` handles `/docs` when `slug` is undefined!

  if (slug.length === 0) {
    return <h1>Documentation Home (/docs)</h1>;
  }

  return (
    <div>
      <h1>Docs Path: /{slug.join("/")}</h1>
      <p>Breadcrumb segments: {slug.join(" > ")}</p>
    </div>
  );
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- Visiting `/docs` resolves `await params` to `{}` (`slug` is `undefined`, defaulted to `[]`).
- Visiting `/docs/routing/dynamic` resolves `slug` to `["routing", "dynamic"]`.

9. EXPECTED OUTPUT
- `/docs` -> `<h1>Documentation Home (/docs)</h1>`
- `/docs/routing/dynamic` -> `Docs Path: /routing/dynamic` | `Breadcrumb segments: routing > dynamic`

10. REAL-WORLD USAGE
Documentation trees, multi-level category pages, CMS-driven nested pages.

11. COMMON MISTAKES
- Mistake 1: Using `[...slug]` (single brackets) expecting `/docs` without extra segments
  to work -> returns 404 unless you add a separate `app/docs/page.js` OR use `[[...slug]]`!
- Mistake 2: Doing `slug.join("/")` without defaulting `slug = []` in `[[...slug]]`
  -> crashes on `/docs` because `undefined.join` throws `TypeError`!

12. INTERVIEW POINTS
1. `[...slug]` vs `[[...slug]]`: Single brackets require at least 1 segment; double
   brackets also match the base route itself (`slug` is `undefined`).
2. What data type is `slug` when matched? An array of strings (`string[]`).

13. QUICK REVISION
- `[...slug]` = 1+ segments (array of strings).
- `[[...slug]]` = 0+ segments (`undefined` on base path—default to `[]`).
- Great for docs, breadcrumbs, and multi-level categories.

14. PRACTICE EXERCISES
1. Given `app/files/[...path]/page.js`, what is `slug` for `/files/2026/dec/report.pdf`?
2. Why does `app/shop/page.js` conflict with `app/shop/[[...slug]]/page.js`? (Both match `/shop`!)
*/
