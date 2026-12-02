// ============================================================
// 1. CONCEPT NAME: What is Next.js, Why Next.js & React vs Next.js
// (Next.js 16.4.6 App Router Edition)
// ============================================================

/*
2. WHAT IS IT?
Next.js is a full-stack React **framework** created by Vercel. While React is
a UI library focused only on rendering components, Next.js gives you the complete
production setup around React: file-based routing, Server Components, SSR/SSG,
API Route Handlers, Server Actions, image/font optimization, and built-in bundling.

3. WHY DO WE NEED IT?
Plain React (like Vite) only builds Client-Side SPAs—meaning poor initial SEO,
no built-in backend API routes, and you have to wire routing, code splitting,
and metadata yourself. Next.js solves all of this out of the box.

4. WHAT PROBLEM DOES IT SOLVE?
Turns React into a full-stack, SEO-friendly, fast-loading web framework with
zero manual router/bundler configuration.

5. SIMPLE REAL-LIFE ANALOGY
- React is a high-performance car engine (great at UI rendering).
- Next.js is the complete finished car (engine + steering/routing + headlights/SEO +
  transmission/server APIs) ready to drive on the highway!

6. SYNTAX
// Plain React: Needs `react-router-dom`, manual Vite setup, separate backend for APIs.
// Next.js App Router: Just create `app/about/page.js` -> automatically becomes `/about`!
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1: A Next.js Home Page (Server Component by default in `app/page.js`)
export default async function HomePage() {
  const features = ["File-based Routing", "Server Components", "Built-in SEO"];
  return (
    <main>
      <h1>Welcome to Next.js 16</h1>
      <ul>
        {features.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
    </main>
  );
}

// Example 2: Quick Comparison Table (React vs Next.js)
export const reactVsNextSummary = {
  react: {
    type: "UI Library",
    rendering: "Client-Side (CSR) by default",
    routing: "Requires React Router",
    backend: "Separate Node/Express server needed",
  },
  nextjs: {
    type: "Full-Stack React Framework",
    rendering: "Server Components, SSR, SSG, Streaming + CSR",
    routing: "Built-in file-system App Router",
    backend: "Built-in Route Handlers (`route.js`) & Server Actions",
  },
};

/*
8. STEP-BY-STEP CODE EXPLANATION
- `app/page.js` exports a default React component; Next.js automatically maps it to `/`.
- Because Server Components are default in App Router, `HomePage` can be `async`
  and runs on the server without shipping unnecessary JS to the browser!

9. EXPECTED OUTPUT
Renders `<h1>Welcome to Next.js 16</h1>` + 3 list items directly in server-rendered HTML!

10. REAL-WORLD USAGE
Marketing sites (SEO), SaaS dashboards, e-commerce stores, and full-stack apps.

11. COMMON MISTAKES
- Mistake: Thinking Next.js replaces React—Next.js is BUILT ON TOP OF React!
- Mistake: Putting `"use client"` on every file (loses Next.js Server Component benefits!).

12. INTERVIEW POINTS
1. React vs Next.js: React is a UI library; Next.js is a React framework providing
   routing, SSR/SSG, Server Components, Route Handlers, and optimizations.
2. Why choose Next.js over plain React SPA? Better SEO, faster first load (server
   HTML), built-in backend endpoints, and automatic code splitting.

13. QUICK REVISION
- Next.js = React + Routing + Server Rendering + APIs + Optimizations.
- App Router renders components on the server by default.
- React is the UI library; Next.js is the full-stack framework.

14. PRACTICE EXERCISES
1. List 3 features Next.js adds on top of plain React.
2. Explain when a plain React SPA might still be enough vs when Next.js wins.
*/
