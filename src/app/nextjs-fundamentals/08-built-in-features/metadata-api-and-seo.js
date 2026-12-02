// ============================================================
// 1. CONCEPT NAME: Metadata API, Dynamic `generateMetadata`, SEO, `sitemap.js` & `robots.js`
// ============================================================

/*
2. WHAT IS IT?
Next.js generates HTML `<head>` tags (`<title>`, `<meta name="description">`,
OpenGraph cards) cleanly using two Server-Component-only exports:
1. **Static `metadata` object**: `export const metadata = { title: "...", description: "..." };`
2. **Dynamic `generateMetadata({ params })`**: Async function fetching data to build
   per-product/per-post titles and descriptions!
Plus special files `app/sitemap.js` and `app/robots.js` for search-engine crawling.

3. WHY DO WE NEED IT?
Good SEO and clean link previews on WhatsApp/LinkedIn/X require accurate dynamic
`<title>`, `<meta>`, and `sitemap.xml` per route.

4. WHAT PROBLEM DOES IT SOLVE?
Replaces manual `<Head>` tags across pages and deduplicates identical fetches
shared with `page.js`!

5. SIMPLE REAL-LIFE ANALOGY
Book cover & library index card: `metadata` puts the title/summary on the cover,
`robots.js` tells Google which rooms to enter, and `sitemap.js` hands Google a
complete list of every page URL!

6. SYNTAX
export const metadata = { title: "Pricing | MyApp", description: "Compare plans" };
export async function generateMetadata({ params }) {
  const { id } = await params; // Async in Next.js 15/16!
  return { title: `Product ${id}` };
}
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1: Dynamic `generateMetadata` (`app/products/[id]/page.js`)
export async function generateMetadata({ params }) {
  const { id } = await params;
  // Same fetch as ProductPage is automatically memoized (1 HTTP call total!)
  const product = { title: `Product #${id}`, summary: "Great quality item" };

  return {
    title: `${product.title} | MyStore`,
    description: product.summary,
    openGraph: {
      title: product.title,
      description: product.summary,
    },
  };
}

// Example 2: `app/robots.js` and `app/sitemap.js` Conventions
export function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
    sitemap: "https://example.com/sitemap.xml",
  };
}

export async function sitemap() {
  const slugs = ["getting-started", "nextjs-routing"];
  return [
    { url: "https://example.com", lastModified: new Date() },
    ...slugs.map((slug) => ({
      url: `https://example.com/blog/${slug}`,
      lastModified: new Date(),
    })),
  ];
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- `generateMetadata` awaits `params` (Next 15/16) and returns `{ title, description, openGraph }`.
- `app/robots.js` generates `/robots.txt`; `app/sitemap.js` generates `/sitemap.xml`.

9. EXPECTED OUTPUT
Next.js injects `<title>Product #42 | MyStore</title>` and `<meta name="description">`
into server-rendered `<head>`, and exposes `/robots.txt` + `/sitemap.xml`.

10. REAL-WORLD USAGE
E-commerce product SEO, blogs, SaaS landing pages, social-share cards.

11. COMMON MISTAKES
- Mistake 1: Exporting `metadata` or `generateMetadata` inside a `"use client"` file ->
  **NOT supported!** Metadata exports only work in Server Components!
- Mistake 2: Forgetting `await params` inside `generateMetadata` in Next.js 15/16.

12. INTERVIEW POINTS
1. Static `metadata` vs `generateMetadata`: Static object for fixed routes (`/pricing`);
   async `generateMetadata` when title/description depend on dynamic `[slug]` data.
2. Does fetching the same URL in BOTH `generateMetadata` and `page.js` hit your
   API twice? No—Next.js Request Memoization deduplicates identical `GET` `fetch()` calls!

13. QUICK REVISION
- `metadata` & `generateMetadata` work ONLY in Server Components.
- `await params` inside `generateMetadata` in Next.js 15/16.
- Add `app/robots.js` and `app/sitemap.js` for search indexing.

14. PRACTICE EXERCISES
1. Add a `title.template: "%s | MyApp"` in root `app/layout.js` `metadata`.
2. Explain why `"use client"` pages can't export `metadata` directly (keep `page.js` Server Component and render a Client child inside it!).
*/
