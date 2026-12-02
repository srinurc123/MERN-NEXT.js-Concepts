// ============================================================
// 1. CONCEPT NAME: Route Groups `(folder)` & Private Folders `_folder`
// ============================================================

/*
2. WHAT IS IT?
Two special folder naming conventions in the `app/` directory that organize
your code WITHOUT changing the URL:
1. **Route Groups `(name)`**: Wrapping a folder name in parentheses like
   `app/(marketing)/about/page.js` omits `(marketing)` from the URL -> URL is `/about`!
2. **Private Folders `_name`**: Prefixing a folder with underscore like
   `app/dashboard/_components/Chart.js` opts that folder completely OUT of routing!

3. WHY DO WE NEED IT?
- Route Groups let `/login` and `/register` share a clean centered `(auth)/layout.js`
  WITHOUT putting `/auth` in the URL or inheriting the main dashboard sidebar!
- Private Folders keep helper components/utilities right next to their route cleanly.

4. WHAT PROBLEM DOES IT SOLVE?
Organizes routes by team or layout without ugly URL prefixes like `/auth/login` or
`/marketing/pricing`.

5. SIMPLE REAL-LIFE ANALOGY
- `(auth)` Route Group: Backstage category labels—invisible to visitors looking at
  the URL signposts (`/login`), yet giving those pages their own shared stage layout.
- `_components` Private Folder: A "Staff Only" storage closet inside `app/` that
  visitors can never walk into via URL.

6. SYNTAX
// app/(auth)/layout.js         -> shared auth layout
// app/(auth)/login/page.js     -> URL is `/login` (NOT `/(auth)/login`!)
// app/(shop)/cart/page.js      -> URL is `/cart`
// app/dashboard/_lib/calc.js   -> completely ignored by router
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1: Folder-to-URL Mapping with Route Groups & Private Folders
export const routeMappingExamples = [
  { file: "app/(marketing)/pricing/page.js", url: "/pricing" },
  { file: "app/(auth)/login/page.js", url: "/login" },
  { file: "app/(auth)/signup/page.js", url: "/signup" },
  { file: "app/dashboard/_components/StatCard.js", url: "Not routable (private)" },
];

// Example 2: Separate Layout for `(auth)` Group (`app/(auth)/layout.js`)
export function AuthGroupLayout({ children }) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="auth-card">{children}</div>
    </div>
  );
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- `(auth)` groups `login` and `signup` under `AuthGroupLayout` while keeping URLs
  clean (`/login`, `/signup`).
- `_components` ensures files inside are excluded from routing even if someone
  accidentally names a file `page.js` inside it.

9. EXPECTED OUTPUT
`/login` and `/signup` render centered inside `AuthGroupLayout`, while `/pricing`
uses `(marketing)/layout.js`.

10. REAL-WORLD USAGE
Separating `(marketing)` (header/footer), `(auth)` (centered card), and `(app)`
(authenticated sidebar) layouts in one Next.js repo!

11. COMMON MISTAKES
- Mistake 1: Creating TWO route groups that resolve to the SAME URL (`app/(a)/about/page.js`
  and `app/(b)/about/page.js`) -> causes a build error (conflicting `/about` routes!).
- Mistake 2: Putting multiple Root Layouts (`<html><body>`) without `page.js` or
  forgetting that navigating across two DIFFERENT root layouts triggers a full page reload!

12. INTERVIEW POINTS
1. What is a Route Group `(folder)`? Organizes routes and shares specific layouts
   without adding the folder name to the URL path.
2. What is a Private Folder `_folder`? Prefixed with `_` to opt a folder and its
   subfolders completely out of Next.js routing.

13. QUICK REVISION
- `(group)` = shared layout / organization with NO impact on URL.
- `_private` = excluded from Next.js routing.
- Avoid two route groups resolving to the same URL path.

14. PRACTICE EXERCISES
1. Design an `app/` folder tree where `/` and `/pricing` share a Footer layout,
   while `/login` and `/register` have NO Footer—without changing URLs!
2. What URL does `app/(admin)/users/page.js` map to? (`/users`)
*/
