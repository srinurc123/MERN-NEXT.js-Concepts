/*
===============================================================================
  FILE: 16-metadata-and-seo.js
  TOPICS: Static metadata, Dynamic generateMetadata, Open Graph, sitemap.js, robots.js, JSON-LD Structured Data
  TARGET VERSIONS: Next.js 16.4.6 (App Router) & React 19.3.0
  QUESTIONS:
   31. Metadata API, generateMetadata and Open Graph images
   32. sitemap, robots and structured data
===============================================================================
*/

// ============================================================================
// QUESTION 31: Metadata API, generateMetadata and Open Graph images (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests App Router SEO tooling: replacing `<Head>` with type-safe static `metadata`
   and async `generateMetadata`, title templates, dynamic OG images, and deduplicating
   data fetches shared between `generateMetadata` and `Page`.

3. What problem it solves:
   Ensures search engines and social share previews (WhatsApp, X/Twitter, LinkedIn, Slack)
   display accurate per-page titles, descriptions, canonical URLs, and Open Graph cards!

4. Explanation in simple English:
   - **Static Metadata (`export const metadata = { ... }`)**: used on `layout.js` and static `page.js` files.
     Supports `title.template` (`"%s | MySite"` -> child pages automatically get `"Blog | MySite"`!).
   - **Dynamic Metadata (`export async function generateMetadata({ params })`)**: used on dynamic routes
     like `app/blog/[slug]/page.js` to fetch post data and build per-post `<title>`, `description`, and `openGraph` tags!
   - **Open Graph Images**:
     - Static file convention: drop `opengraph-image.png` inside `app/` or `app/blog/[slug]/`!
     - Dynamic generated OG image: `app/blog/[slug]/opengraph-image.js` using `ImageResponse` from `"next/og"`!

5. Code: Root `title.template` + Dynamic `generateMetadata` (with `await params`) + `opengraph-image.js`

Folder structure:
  app/
  ├── layout.js                       # metadataBase + title.template
  └── blog/
      └── [slug]/
          ├── page.js                 # Shares cached query with generateMetadata
          └── opengraph-image.js      # Generates dynamic PNG card with ImageResponse

// app/layout.js
export const metadata = {
  // Required in production so relative OG image paths resolve to full https://... URLs!
  metadataBase: new URL("https://example.com"),
  title: {
    default: "DevBlog",
    template: "%s | DevBlog",
  },
  description: "Practical JavaScript, React & Next.js guides",
};

// app/blog/[slug]/page.js
import { cache } from "react";
import { notFound } from "next/navigation";

// Deduplicated with React `cache()` so generateMetadata + Page query DB only ONCE!
const getPost = cache(async (slug) => {
  if (slug === "missing") return null;
  return { slug, title: `Mastering ${slug}`, summary: "Deep dive guide." };
});

// WRONG WAY (Next 15/16): `generateMetadata({ params }) { return { title: params.slug }; }` (missing await!)
// RIGHT WAY (Next 15/16): Always `await params`!
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Post Not Found" };

  return {
    title: post.title, // Renders as "Mastering nextjs | DevBlog" via parent template!
    description: post.summary,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.summary,
      type: "article",
    },
  };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  return <article><h1>{post.title}</h1><p>{post.summary}</p></article>;
}

// app/blog/[slug]/opengraph-image.js (Dynamic OG social preview image!)
import { ImageResponse } from "next/og";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage({ params }) {
  const { slug } = await params;
  return new ImageResponse(
    (
      <div style={{ fontSize: 56, background: "#0f172a", color: "#fff", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {slug} — DevBlog
      </div>
    ),
    { ...size }
  );
}

6. How it works / flow:
   - **Server**: Next.js runs `generateMetadata` before streaming `<head>` (though for streaming bots vs humans, Next.js 15.2+ streams metadata cleanly for humans and blocks `<head>` for known SEO bots!).
   - Shallow merges metadata top-down from `app/layout.js` -> nested `layout.js` -> `page.js` (so remember: setting `openGraph` on a child page *replaces* the parent's `openGraph` object!).

7. Edge cases and gotchas:
   - **Exporting BOTH `metadata` and `generateMetadata` in the same file**: Forbidden—causes a build error!
   - **Putting `metadata` in a `"use client"` file**: Forbidden—Metadata exports ONLY work in **Server Components**!
   - **Missing `metadataBase`**: Causes warnings and relative `/og.png` social links to fail on Twitter/LinkedIn scrapers.

8. Performance, SEO and security notes:
   - Wrap non-`fetch` DB calls in `React.cache()` so `generateMetadata` + `Page` don't double-query your database.
   - Avoid slow 3-second calls inside `generateMetadata` when possible—it delays `<head>` TTFB for crawlers!

9. Sample usage:
   - Visit `/blog/routing` and View Page Source: `<title>Mastering routing | DevBlog</title>`, `<link rel="canonical" href="https://example.com/blog/routing" />`, and `<meta property="og:image" ...>`!

10. Common follow-up questions:
    - Q: Why did setting `openGraph: { title: "New" }` in `page.js` erase `openGraph.images` defined in `app/layout.js`?
      A: Next.js **shallow-merges** metadata objects! Re-defining `openGraph` replaces the entire `openGraph` key (spread shared defaults from a helper if needed).
    - Q: Can you export `metadata` from a `"use client"` page?
      A: No—keep `page.js` as a Server Component exporting `metadata`/`generateMetadata` and render a smaller `"use client"` child inside it!
    - Q: How do `GET` fetches inside `generateMetadata` avoid running twice when `Page` calls the same `fetch`?
      A: Next.js Request Memoization deduplicates identical `GET` `fetch()` calls automatically (and `React.cache()` handles Prisma/Mongoose queries).

11. Mistakes to avoid:
    - Exporting `metadata` from a `"use client"` file.
    - Forgetting `await params` inside `generateMetadata` in Next.js 15/16.

12. One-line answer:
    "Export static `metadata` or async `generateMetadata` (with `await params`) from Server Components to generate merged `<head>` SEO tags, use `metadataBase` + `title.template`, and generate dynamic social cards with `opengraph-image.js` (`ImageResponse`)."
*/


// ============================================================================
// QUESTION 32: sitemap, robots and structured data (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests technical SEO mastery in Next.js App Router: dynamically generating `/sitemap.xml`
   and `/robots.txt` using Next.js metadata file conventions, plus embedding JSON-LD
   (`application/ld+json`) for Google Rich Results!

3. What problem it solves:
   Helps search crawlers discover all dynamic product/blog URLs automatically,
   blocks indexing of private `/dashboard` or `/api` paths, and enables rich search
   snippets (breadcrumbs, ratings, article dates, FAQs).

4. Explanation in simple English:
   - **`app/sitemap.js`**: exports a `default async function sitemap()` returning an array of
     `{ url, lastModified, changeFrequency, priority }` -> Next.js serves valid XML at `/sitemap.xml`!
   - **`app/robots.js`**: exports a `default function robots()` returning `{ rules, sitemap }`
     -> Next.js serves valid text at `/robots.txt`!
   - **JSON-LD Structured Data**: render a `<script type="application/ld+json">` inside `page.js`
     with Schema.org JSON (sanitizing `<` via `.replace(/</g, "\\u003c")` to prevent XSS!).

5. Code: `app/sitemap.js`, `app/robots.js`, and JSON-LD in `app/blog/[slug]/page.js`

Folder structure:
  app/
  ├── sitemap.js             # Serves /sitemap.xml
  ├── robots.js              # Serves /robots.txt
  └── blog/[slug]/page.js    # Embeds Schema.org Article JSON-LD

// app/sitemap.js
export default async function sitemap() {
  const baseUrl = "https://example.com";
  // Fetch dynamic slugs from DB/CMS
  const posts = [{ slug: "nextjs-16-guide", updatedAt: "2026-04-01" }];

  const dynamicEntries = posts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [
    { url: baseUrl, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
    ...dynamicEntries,
  ];
}

// app/robots.js
export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/dashboard/", "/api/"],
      },
    ],
    sitemap: "https://example.com/sitemap.xml",
  };
}

// app/blog/[slug]/page.js (JSON-LD Structured Data snippet)
export async function BlogStructuredDataPage({ params }) {
  const { slug } = await params;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `Guide to ${slug}`,
    author: { "@type": "Person", name: "Aarav" },
    datePublished: "2026-04-01",
  };

  return (
    <section>
      {/* Escape `<` to prevent `</script>` XSS injection if headline comes from user/CMS! */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <h1>{jsonLd.headline}</h1>
    </section>
  );
}

6. How it works / flow:
   - `sitemap.js` and `robots.js` are special Next.js Route Handlers under the hood (cached statically at build time unless dynamic APIs are used; note you can also export `generateSitemaps()` for huge sites exceeding 50,000 URLs!).
   - Crawlers fetch `/robots.txt`, locate `Sitemap: https://example.com/sitemap.xml`, crawl listed URLs, and parse `<script type="application/ld+json">` for rich search results.

7. Edge cases and gotchas:
   - **50,000 URL limit per sitemap**: Sitemap protocol caps one XML file at 50,000 URLs / 50 MB—export `generateSitemaps()` in `app/sitemap.js` to split into `/sitemap/0.xml`, `/sitemap/1.xml`!
   - **XSS via `JSON.stringify` inside `<script>`**: If a post title contains `</script><script>alert(1)</script>`, raw `JSON.stringify` breaks out of the `<script>` tag! Always `.replace(/</g, "\\u003c")`!
   - **Staging sites accidentally indexed by Google**: Use `process.env.VERCEL_ENV !== "production"` (or env flag) in `robots.js` to return `disallow: "/"` on staging/preview domains!

8. Performance, SEO and security notes:
   - Keep `sitemap.js` queries lightweight (project ONLY `slug` and `updatedAt`, never full blog bodies!).
   - Remember `robots.txt` is NOT access control—it politely asks crawlers not to index `/admin`; attackers can read `robots.txt` directly, so still protect `/admin` with real auth!

9. Sample usage:
   - Visit `http://localhost:3000/sitemap.xml` and `http://localhost:3000/robots.txt` to inspect generated XML and rules directly.

10. Common follow-up questions:
    - Q: How do you handle a site with 200,000 product URLs in Next.js `sitemap.js`?
      A: Export `generateSitemaps()` returning chunk IDs `[{ id: 0 }, { id: 1 }, ...]`, and receive `{ id }` inside `sitemap({ id })` to return 50,000 URLs per chunk!
    - Q: Why add `.replace(/</g, "\\u003c")` on JSON-LD?
      A: Prevents XSS if any CMS/user string contains `</script>` inside `<script type="application/ld+json">`.
    - Q: How do you make sure `/sitemap.xml` stays fresh when new blog posts are published?
      A: Either `export const revalidate = 3600` (or `connection()` / `"use cache"` with `cacheTag("sitemap")` + `revalidateTag("sitemap", "max")`).

11. Mistakes to avoid:
    - Putting `sitemap.xml` manually in `public/` alongside `app/sitemap.js` (conflict!) or forgetting to update manual static XML when new dynamic pages appear.
    - Thinking `disallow: ["/admin/"]` in `robots.txt` secures `/admin` from hackers.

12. One-line answer:
    "Export async functions from `app/sitemap.js` and `app/robots.js` to serve dynamic `/sitemap.xml` and `/robots.txt`, and embed `<script type='application/ld+json'>` (escaping `<` to `\\u003c`) for Schema.org structured data."
*/
