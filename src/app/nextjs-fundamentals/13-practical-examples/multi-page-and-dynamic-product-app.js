// ============================================================
// 1. CONCEPT NAME: Practical Example — Multi-Page & Dynamic Product Page
// ============================================================

/*
2. WHAT IS IT?
Brings together Layout, `<Link>`, Dynamic `[id]` route, async `params`,
`generateMetadata`, `notFound()`, and `<Suspense>` streaming in one realistic
e-commerce product flow!

3. WHY DO WE NEED IT?
Shows how Next.js special files (`layout`, `page`, `loading`, `error`, `not-found`)
fit together on a real multi-page app.

4. WHAT PROBLEM DOES IT SOLVE?
Connects isolated concepts into a complete mental model.

5. SIMPLE REAL-LIFE ANALOGY
A storefront (`layout.js` navbar) leading to a catalog (`products/page.js`) and
individual product shelves (`products/[id]/page.js`).

6. SYNTAX
// app/layout.js -> app/products/page.js -> app/products/[id]/page.js
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import React, { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

const MOCK_PRODUCTS = [
  { id: "1", name: "Mechanical Keyboard", price: 2499, desc: "Tactile switches" },
  { id: "2", name: "USB-C Hub", price: 1499, desc: "7-in-1 aluminum adapter" },
];

// 1. Shared Navbar Layout
export function StoreLayout({ children }) {
  return (
    <div>
      <header>
        <Link href="/">Home</Link> | <Link href="/products">Catalog</Link>
      </header>
      <main>{children}</main>
    </div>
  );
}

// 2. Dynamic SEO Metadata (`app/products/[id]/page.js`)
export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = MOCK_PRODUCTS.find((p) => p.id === id);
  if (!product) return { title: "Product Not Found" };
  return { title: `${product.name} | Store`, description: product.desc };
}

// 3. Streamed Reviews Child
async function ProductReviews({ productId }) {
  await new Promise((r) => setTimeout(r, 10));
  return <p>4.8/5 stars for product #{productId}</p>;
}

// 4. Dynamic Product Page (`app/products/[id]/page.js`)
export default async function DynamicProductPage({ params }) {
  const { id } = await params;
  const product = MOCK_PRODUCTS.find((p) => p.id === id);
  if (!product) notFound();

  return (
    <article>
      <h1>{product.name}</h1>
      <p>Price: ₹{product.price}</p>
      <p>{product.desc}</p>
      <Suspense fallback={<p>Loading reviews...</p>}>
        <ProductReviews productId={id} />
      </Suspense>
    </article>
  );
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- `generateMetadata` awaits `params` to set dynamic `<title>` & `<meta>`.
- `DynamicProductPage` awaits `params`, triggers `notFound()` for unknown IDs,
  renders product info immediately, and streams `ProductReviews` via `<Suspense>`.

9. EXPECTED OUTPUT
`/products/1` shows `"Mechanical Keyboard"`, price `₹2499`, and streams `"4.8/5 stars"`.
`/products/999` invokes `notFound()` -> renders `not-found.js`.

10. REAL-WORLD USAGE
Standard architecture for blogs, e-commerce catalogs, course platforms, and job boards.

11. COMMON MISTAKES
- Forgetting `await params` in BOTH `generateMetadata` and `DynamicProductPage`!

12. INTERVIEW POINTS
1. Walk through what happens when a user visits `/products/1` in Next.js App Router.

13. QUICK REVISION
- `await params` -> `notFound()` if missing -> stream slow sub-sections with `<Suspense>`.

14. PRACTICE EXERCISES
1. Add a `CatalogPage` listing `MOCK_PRODUCTS` with `<Link href={`/products/${p.id}`}>`.
2. Add a `loading.js` skeleton description for `/products/[id]`.
*/
