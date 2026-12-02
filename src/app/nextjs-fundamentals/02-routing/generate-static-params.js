// ============================================================
// 1. CONCEPT NAME: `generateStaticParams` & `dynamicParams`
// ============================================================

/*
2. WHAT IS IT?
`generateStaticParams()` is an App Router function exported from dynamic route
segments (like `app/blog/[slug]/page.js`) that returns an array of param objects
to statically pre-render at build time—replacing Pages Router's `getStaticPaths`!

3. WHY DO WE NEED IT?
A dynamic `[slug]` route normally renders on demand unless Next.js knows the slugs
ahead of time. `generateStaticParams` lets Next.js pre-build your known blog posts,
product pages, or docs pages into ultra-fast static shells!

4. WHAT PROBLEM DOES IT SOLVE?
Gives dynamic URLs (`/blog/react-hooks`, `/products/p1`) full static-site build speed
without manually creating separate static folders for each item.

5. SIMPLE REAL-LIFE ANALOGY
Printing name badges ahead of time for all pre-registered conference guests
(`generateStaticParams`), while deciding whether walk-in guests are printed on demand
(`dynamicParams = true`) or turned away with 404 (`dynamicParams = false`).

6. SYNTAX
// app/blog/[slug]/page.js
export const dynamicParams = true; // default true (generate on demand); false -> 404 for unknown slugs

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import React from "react";

const BLOG_POSTS = [
  { slug: "nextjs-app-router", title: "Next.js App Router Guide" },
  { slug: "server-actions-intro", title: "Server Actions Intro" },
];

// Example 1: `generateStaticParams` (runs at build time)
export async function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({
    slug: post.slug,
  }));
}

// Example 2: Dynamic Page consuming `await params`
export async function BlogPostStaticPage({ params }) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) return <p>404 — Post not found</p>;
  return <article><h1>{post.title}</h1></article>;
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- During `npm run build`, Next.js calls `generateStaticParams()` once and receives
  `[{ slug: "nextjs-app-router" }, { slug: "server-actions-intro" }]`.
- Next.js pre-renders both pages statically so visits are instant.
- Remember: Inside `page.js`, `params` is STILL a Promise (`const { slug } = await params`).

9. COMMON MISTAKES & INTERVIEW POINTS
- Q: What replaced `getStaticPaths` in the App Router? `generateStaticParams`.
- Q: What does `dynamicParams = false` do? Any `[slug]` NOT returned by `generateStaticParams`
  immediately returns `404` (`not-found.js`) instead of rendering on demand.
- Mistake: Returning `[{ id: 123 }]` (a number) instead of `[{ id: "123" }]` (param values MUST be strings!).
*/
