// ============================================================
// 1. CONCEPT NAME: Streaming & `<Suspense>` in Next.js
// ============================================================

/*
2. WHAT IS IT?
**Streaming** lets Next.js send the fast static parts of a page (Header, Sidebar,
title) to the browser IMMEDIATELY, while slower dynamic sections (like fetching
recommendations or user orders) stay wrapped in `<Suspense fallback={...}>` and
stream in over the same HTTP connection as soon as they finish!

3. WHY DO WE NEED IT?
Without `<Suspense>` streaming, one slow 2-second database query blocks the ENTIRE
page—so the user stares at a blank screen for 2 seconds even though the header
and product info were ready in 10ms!

4. WHAT PROBLEM DOES IT SOLVE?
Prevents slow data fetches from blocking fast parts of the UI (and required in
Next.js 16 Cache Components around uncached dynamic components!).

5. SIMPLE REAL-LIFE ANALOGY
At a restaurant: you receive water and bread right away (static shell) while
your main dish (slow `<Suspense>` component) arrives as soon as it finishes cooking—
instead of waiting outside the door until ALL courses are ready!

6. SYNTAX
import { Suspense } from "react";
<Suspense fallback={<p>Loading reviews...</p>}>
  <SlowReviews />
</Suspense>
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import React, { Suspense } from "react";

// Slow async Server Component (e.g. takes 500ms)
async function SlowRecommendations() {
  await new Promise((r) => setTimeout(r, 50));
  return <ul><li>Wireless Mouse</li><li>USB-C Stand</li></ul>;
}

// Fast page shell streams immediately; SlowRecommendations streams in when ready!
export default function ProductPageWithStreaming() {
  return (
    <main>
      <h1>Mechanical Keyboard (Fast Static Shell)</h1>
      <p>Price: ₹2,499 — In Stock</p>

      <section>
        <h2>Recommended For You</h2>
        <Suspense fallback={<p>Loading recommendations...</p>}>
          <SlowRecommendations />
        </Suspense>
      </section>
    </main>
  );
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- Next.js sends `<h1>Mechanical Keyboard...</h1>` + `<p>Loading recommendations...</p>`
  in the first HTML chunk right away!
- Meanwhile on the server, `SlowRecommendations` finishes its async work and Next.js
  streams the `<ul>...</ul>` chunk, automatically swapping out the fallback!

9. EXPECTED OUTPUT
User sees the product title & price immediately, sees `"Loading recommendations..."`,
and moments later the recommendations list pops in smoothly.

10. REAL-WORLD USAGE
Dashboards (fast shell + streaming slow charts), product pages (fast product +
streaming reviews), and wrapping dynamic `cookies()`/`searchParams` sections in Next 16.

11. COMMON MISTAKES
- Mistake: Putting `await slowFetch()` at the TOP of `page.js` instead of pushing it
  down into a child `<SlowComponent />` wrapped in `<Suspense>`—putting it at the
  top blocks the whole page! (`loading.js` wraps the whole page; `<Suspense>` wraps specific parts!)

12. INTERVIEW POINTS
1. `loading.js` vs `<Suspense>`: `loading.js` creates a route-wide Suspense boundary
   for the entire page; `<Suspense>` lets you stream granular individual sections independently!
2. Why does Next.js 16 encourage `<Suspense>` around uncached async components?
   So the static shell prerenders & ships immediately while uncached data streams at request time.

13. QUICK REVISION
- Streaming sends fast HTML first and streams slow `<Suspense>` sections later.
- Move slow `await` calls down into child Server Components wrapped in `<Suspense>`.
- Use `loading.js` for whole-page loading, `<Suspense>` for granular sections.

14. PRACTICE EXERCISES
1. Refactor a page awaiting `getProduct()` + `getReviews()` so the product renders
   immediately while `Reviews` streams inside `<Suspense>`.
2. Explain what the user experiences without `<Suspense>` when `getReviews()` takes 3 seconds.
*/
