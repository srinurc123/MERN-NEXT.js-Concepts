// ============================================================
// 1. CONCEPT NAME: Nested Routes & Dynamic Routes (`[slug]`)
// (Next.js 16 Async `params`)
// ============================================================

/*
2. WHAT IS IT?
- **Nested Routes**: Creating folders inside folders (`app/blog/authors/page.js` -> `/blog/authors`).
- **Dynamic Routes**: Wrapping a folder name in square brackets (`app/products/[id]/page.js`)
  matches any segment (`/products/1`, `/products/shoes`) and passes `id` in `params`.
- **Next.js 15/16 Rule**: `params` is a **Promise**, so you MUST `await params` in
  Server Components (or unwrap with `React.use(params)` / `useParams()` in Client Components)!

3. WHY DO WE NEED IT?
You cannot create separate folders for 10,000 products (`/products/1`, `/products/2`...).
One `[id]/page.js` handles all of them dynamically.

4. WHAT PROBLEM DOES IT SOLVE?
Clean, SEO-friendly dynamic URLs (`/users/42`, `/posts/learn-nextjs`).

5. SIMPLE REAL-LIFE ANALOGY
A hotel reception (`app/rooms/[roomNumber]/page.js`): one room template handles
Room 101, Room 102, and Room 509 just by reading `roomNumber` off the keycard!

6. SYNTAX
// app/products/[id]/page.js (Next.js 15/16):
export default async function ProductPage({ params }) {
  const { id } = await params; // MUST await params in Next.js 15/16!
  return <h1>Product: {id}</h1>;
}
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import React from "react";

// Example 1: Dynamic Product Page (`app/products/[id]/page.js`)
export default async function ProductDetailPage({ params }) {
  const { id } = await params;
  return (
    <article>
      <h1>Product ID: {id}</h1>
      <p>Loaded dynamically for /products/{id}</p>
    </article>
  );
}

// Example 2: Multi-Level Dynamic Route (`app/shops/[shopId]/items/[itemId]/page.js`)
export async function ShopItemPage({ params }) {
  const { shopId, itemId } = await params;
  return <p>Shop {shopId} — Item {itemId}</p>;
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- Request to `/products/42` matches `app/products/[id]/page.js`.
- `await params` resolves to `{ id: "42" }` (always a string!).
- Nested dynamic segments (`/shops/nike/items/air-1`) receive both `{ shopId: "nike", itemId: "air-1" }`.

9. EXPECTED OUTPUT
For `/products/42` -> renders `<h1>Product ID: 42</h1>`.

10. REAL-WORLD USAGE
Product detail pages, user profiles, blog posts (`/blog/[slug]`), order details.

11. COMMON MISTAKES
- Mistake 1: Accessing `params.id` synchronously without `await` in Next.js 15/16
  -> logs warning or returns `undefined`! Always do `const { id } = await params;`.
- Mistake 2: Forgetting `params` values are ALWAYS strings (`"42"`, not number `42`).

12. INTERVIEW POINTS
1. How do dynamic routes work in Next.js App Router? Folder wrapped in `[param]`,
   accessed via `await params` in Server Components or `useParams()` in Client Components.
2. What changed with `params` and `searchParams` in Next.js 15/16? They became
   asynchronous Promises (`await params`, `await searchParams`)!

13. QUICK REVISION
- Nested folders create nested URL segments.
- `[slug]` creates a dynamic segment; `await params` extracts it in Next 15/16.
- Dynamic params are always strings.

14. PRACTICE EXERCISES
1. Write the folder path for `/courses/react/lessons/hooks` where both `react` and `hooks` are dynamic.
   (Answer: `app/courses/[courseId]/lessons/[lessonId]/page.js`)
2. Read `id` inside a Client Component using `useParams()` from `"next/navigation"`.
*/
