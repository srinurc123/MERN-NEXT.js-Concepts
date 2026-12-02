"use client";

// ============================================================
// 1. CONCEPT NAME: Client Components & When to Use `"use client"`
// ============================================================

/*
2. WHAT IS IT?
A **Client Component** is opted into interactive browser execution by placing
`"use client";` as the VERY FIRST line of the file (above all `import`s!).
Note: Client Components are STILL pre-rendered to HTML on the server on initial
load, and then hydrated in the browser!

3. WHY DO WE NEED IT?
Server Components cannot run `useState`, `useEffect`, `onClick`, or `window`.
Client Components handle all user interactivity and browser APIs.

4. WHAT PROBLEM DOES IT SOLVE?
Lets you add rich React interactivity (`useState`, forms, modals, charts) exactly
where needed while keeping the rest of your app on the server.

5. SIMPLE REAL-LIFE ANALOGY
Interactive light switches and touchscreens (`"use client"`) placed only on the
walls that need user interaction, while the structural concrete (`Server Components`)
stays lightweight.

6. SYNTAX
"use client"; // MUST be line 1!
import { useState } from "react";
export function LikeButton() { ... }
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import React, { useEffect, useState } from "react";

// Example 1 & 2: Small Interactive Client Island (`LikeButton` + Browser `localStorage`)
export function InteractiveCounterIsland({ initialLikes = 0 }) {
  const [likes, setLikes] = useState(initialLikes);
  const [savedLabel, setSavedLabel] = useState("");

  useEffect(() => {
    // Browser-only API (`localStorage`) belongs safely inside `useEffect`
    const prev = window.localStorage.getItem("last_liked");
    if (prev) setSavedLabel(`Last liked at ${prev}`);
  }, []);

  function handleLike() {
    setLikes((c) => c + 1);
    window.localStorage.setItem("last_liked", new Date().toLocaleTimeString());
  }

  return (
    <div>
      <button onClick={handleLike}>❤️ {likes}</button>
      {savedLabel && <small> ({savedLabel})</small>}
    </div>
  );
}

/*
8. STEP-BY-STEP CODE EXPLANATION
- `"use client";` at line 1 marks this module boundary for the client bundle.
- `useState` + `onClick` work normally in the browser.
- `window.localStorage` runs inside `useEffect` so SSR doesn't crash or mismatch!

9. EXPECTED OUTPUT
Renders `❤️ 0` on SSR, hydrates smoothly, increments on click, and reads `localStorage` on mount.

10. REAL-WORLD USAGE
Search inputs, modals, dropdowns, forms with client validation, charts, `"Like"` buttons.

11. COMMON MISTAKES
- Mistake 1: Putting `"use client";` AFTER `import` lines -> ignored or error! It
  MUST be the very first statement in the file.
- Mistake 2: Putting `"use client";` on `app/layout.js` or `app/page.js` just for
  one small `<SearchBar />`—turns the whole subtree into client JS! Extract `<SearchBar />`
  into its own `"use client"` file instead!
- Mistake 3: Thinking `"use client"` means "runs ONLY in browser"—Next.js STILL
  pre-renders Client Components on the server for initial HTML, so guard `window` inside `useEffect`!

12. INTERVIEW POINTS
1. Do Client Components render on the server during initial page load? **YES!**
   They SSR initial HTML and then hydrate in the browser.
2. What does `"use client"` do to files imported INTO that file? Any component
   imported into a `"use client"` file automatically becomes part of the client bundle!

13. QUICK REVISION
- Add `"use client";` at line 1 ONLY when needing hooks, events, or browser APIs.
- Push `"use client"` down to the smallest leaf components ("islands").
- Access `window`/`localStorage` inside `useEffect` or event handlers, not raw render.

14. PRACTICE EXERCISES
1. Split a `ProductPage` (title, description, "Add to Cart" button) into a Server
   Component parent and a tiny `"use client"` `<AddToCartButton />`.
2. Explain why `useEffect` is required when reading `window.innerWidth` in a Client Component.
*/
