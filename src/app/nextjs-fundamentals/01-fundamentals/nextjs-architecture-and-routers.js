// ============================================================
// 1. CONCEPT NAME: Next.js Architecture, App Router vs Pages Router
// ============================================================

/*
2. WHAT IS IT?
Next.js has two routers:
1. **App Router (`app/` directory — Current Standard since Next 13.4+)**:
   Built on React Server Components, nested `layout.js`, `loading.js`, `error.js`,
   Server Actions, and Streaming `<Suspense>`.
2. **Pages Router (`pages/` directory — Legacy / Classic)**:
   Every file in `pages/` is a route (`pages/about.js` -> `/about`). Everything is
   Client-hydrated React components, using `getServerSideProps` / `getStaticProps`
   and `pages/api/*` for APIs.

3. WHY DO WE NEED IT?
New projects use **App Router**, while many existing company codebases still have
**Pages Router**—interviewers expect you to know the difference!

4. WHAT PROBLEM DOES IT SOLVE?
App Router cuts client bundle size via Server Components and makes shared nested
layouts + loading/error boundaries effortless.

5. SIMPLE REAL-LIFE ANALOGY
Pages Router = Old house where every room is rebuilt independently with its own
wiring (`_app.js` only). App Router = Modern modular building with shared hallways
(`layout.js`), built-in waiting lounges (`loading.js`), and server-powered kitchens.

6. SYNTAX
// App Router:   src/app/blog/[slug]/page.js  (uses Server Components + async/await)
// Pages Router: src/pages/blog/[slug].js     (uses getServerSideProps / getStaticProps)
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1: App Router Async Page (Modern Next.js 16)
export async function AppRouterBlogPage() {
  // Runs on the server directly—no `getServerSideProps` needed!
  const posts = [{ id: 1, title: "App Router Basics" }];
  return (
    <section>
      <h2>Blog (App Router)</h2>
      {posts.map((p) => (
        <p key={p.id}>{p.title}</p>
      ))}
    </section>
  );
}

// Example 2: Equivalent Legacy Pages Router Pattern (For Comparison Only)
/*
// In pages/blog.js:
export async function getServerSideProps() {
  const posts = [{ id: 1, title: "Pages Router Post" }];
  return { props: { posts } };
}
export default function PagesBlog({ posts }) {
  return <section>{posts.map((p) => <p key={p.id}>{p.title}</p>)}</section>;
}
*/

/*
8. STEP-BY-STEP CODE EXPLANATION
- In App Router (`app/`), you fetch data directly inside `async` Server Components.
- In Pages Router (`pages/`), you had to export `getServerSideProps` or `getStaticProps`
  separately and pass `props` down to a client-hydrated page component.

9. EXPECTED OUTPUT
Renders `<h2>Blog (App Router)</h2>` and `"App Router Basics"` directly from the server.

10. REAL-WORLD USAGE
Use App Router (`src/app/`) for all new Next.js 14/15/16 applications.

11. COMMON MISTAKES
- Mistake: Trying to use `getServerSideProps`, `getStaticProps`, or `next/router`
  inside the `app/` directory! (In App Router, use async Server Components and
  `next/navigation`'s `useRouter`!)

12. INTERVIEW POINTS
1. App Router vs Pages Router:
   - App Router (`app/`): Server Components by default, nested `layout.js`, `route.js`,
     `useRouter` from `next/navigation`, Server Actions.
   - Pages Router (`pages/`): Client-hydrated by default, `getServerSideProps`/`getStaticProps`,
     `pages/api/*`, `useRouter` from `next/router`.

13. QUICK REVISION
- App Router (`app/`) is the current Next.js standard.
- No `getServerSideProps` in `app/`—just `async` Server Components!
- Never import `next/router` in App Router—use `next/navigation`.

14. PRACTICE EXERCISES
1. Name the Pages Router equivalents for App Router's `app/api/users/route.js` and
   `useRouter` from `next/navigation`.
2. Explain 2 advantages of App Router over Pages Router.
*/
