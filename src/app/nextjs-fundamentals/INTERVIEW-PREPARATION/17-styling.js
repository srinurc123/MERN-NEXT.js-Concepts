/*
===============================================================================
  FILE: 17-styling.js
  TOPICS: Global CSS, CSS Modules, Tailwind CSS v4, CSS-in-JS Limitations with Server Components
  TARGET VERSIONS: Next.js 16.4.6 (App Router) & React 19.3.0
  QUESTIONS:
   33. CSS Modules, Tailwind and global CSS in Next.js
   34. CSS-in-JS issues with Server Components
===============================================================================
*/

// ============================================================================
// QUESTION 33: CSS Modules, Tailwind and global CSS in Next.js (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests Next.js's zero-runtime-overhead styling options, CSS scoping rules (`*.module.css`),
   where `globals.css` may be imported, and Tailwind CSS integration (v4 in this repo!).

3. What problem it solves:
   Prevents global class-name collisions (`.card` overwriting another `.card`),
   eliminates unused CSS in production builds, and works natively with Server Components.

4. Explanation in simple English:
   - **Global CSS (`app/globals.css`)**:
     Import ONLY inside `app/layout.js` (or `pages/_app.js` in Pages Router)—holds resets,
     CSS variables (`--bg`, `--font-inter`), and `@import "tailwindcss";` (Tailwind v4).
   - **CSS Modules (`Button.module.css`)**:
     Automatically generates unique scoped class names like `Button_primary__x8Kp2` at build time—zero
     runtime JS overhead, works in both Server and Client Components!
   - **Tailwind CSS (v4 in `package.json` `tailwindcss@4.3.3`)**:
     Utility-first CSS compiled at build time into a tiny purged stylesheet (`@import "tailwindcss";` in `globals.css`),
     working seamlessly inside Server Components with **0 KB** JS runtime!

5. Code: `globals.css` (Tailwind v4) + Scoped `Card.module.css` + Server Component usage

Folder structure:
  app/
  ├── globals.css
  ├── layout.js
  └── ui/
      ├── Card.module.css
      └── Card.js            # Server Component using BOTH Tailwind + CSS Module!

// app/globals.css (Tailwind CSS v4 syntax)
// @import "tailwindcss";
// :root { --brand: #0284c7; }

// app/ui/Card.module.css
// .card {
//   border: 1px solid #cbd5e1;
//   border-radius: 8px;
//   padding: 16px;
// }
// .title {
//   color: var(--brand);
// }

// app/ui/Card.js (Works in Server Component with 0 KB client JS!)
import styles from "./Card.module.css";

export default function Card({ title, children }) {
  return (
    <article className={`${styles.card} shadow-sm bg-white`}>
      <h2 className={`${styles.title} text-lg font-semibold`}>{title}</h2>
      <div>{children}</div>
    </article>
  );
}

6. How it works / flow:
   - **Build time**: Turbopack/PostCSS bundles `globals.css` and CSS Modules into static `.css` files, hashes module class names, and tree-shakes unused Tailwind utilities.
   - **Server & Browser**: `<link rel="stylesheet" href="/_next/static/css/..." />` loads in `<head>`—instant styled HTML with zero JS runtime cost!

7. Edge cases and gotchas:
   - **Impure selectors in `*.module.css`**: CSS Modules require local class/ID selectors (`.card`, NOT bare `h1 { ... }` or `* { ... }` unless wrapped in `:global(...)`)!
   - **Importing `globals.css` inside a random component or `pages/` file**: In Pages Router, global CSS can ONLY be imported in `_app.js`! In App Router, import it in `app/layout.js`.
   - **Dynamic Tailwind classes (`bg-${color}-500`)**: Tailwind scans source text statically—string-interpolated dynamic class names won't exist in the final CSS! Map complete class names (`{ red: "bg-red-500", blue: "bg-blue-500" }`).

8. Performance, SEO and security notes:
   - Global CSS, CSS Modules, and Tailwind CSS all have **zero JS runtime overhead**, improving INP, LCP, and bundle size compared to runtime CSS-in-JS.

9. Sample usage:
   - Render `<Card title="Styled cleanly">Body</Card>` in any Server or Client Component and inspect generated class names in DevTools (`Card_card__...`).

10. Common follow-up questions:
    - Q: Why can't you build dynamic Tailwind class names like ``className={`text-${color}-600`}``?
      A: Tailwind scans static source strings at build time to purge unused CSS; map variants using a lookup object containing full class strings (`"text-red-600"`).
    - Q: How do CSS Modules avoid style collisions between two teams writing `.header`?
      A: Next.js hashes each module class into `<Component>_<className>__<hash>` at compile time.
    - Q: What changed in Tailwind CSS v4 (installed in Next 16 projects)?
      A: Tailwind v4 uses CSS-first configuration (`@import "tailwindcss";` and `@theme` in `globals.css`) rather than requiring a big `tailwind.config.js`!

11. Mistakes to avoid:
    - Putting bare tag selectors like `body { ... }` inside a `.module.css` file.
    - Using template-interpolated Tailwind utilities (`p-${size}`).

12. One-line answer:
    "Import `globals.css` (and Tailwind v4 `@import 'tailwindcss'`) in `app/layout.js`, use CSS Modules (`*.module.css`) for component-scoped styles, and avoid dynamic Tailwind string interpolation—both work natively in Server Components with zero JS runtime."
*/


// ============================================================================
// QUESTION 34: CSS-in-JS issues with Server Components (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests understanding why runtime CSS-in-JS libraries (`styled-components`, `@emotion/styled`)
   break inside React Server Components, how `useServerInsertedHTML` works if you MUST
   use them in Client Components, and what zero-runtime alternatives exist today.

3. What problem it solves:
   Prevents `createContext is not a function` crashes during SSR/RSC builds and avoids
   un-styled FOUC (Flash of Unstyled Content) + heavy runtime style injection!

4. Explanation in simple English:
   - **Why runtime CSS-in-JS (`styled-components`, Emotion) fails in Server Components**:
     1) They rely on **React Context (`ThemeProvider`)** and hooks (`useContext`, `useInsertionEffect`)—which **do NOT exist in Server Components**!
     2) Runtime CSS-in-JS generates `<style>` tags dynamically *during JS execution* in the browser—meaning a Server Component (which ships NO component JS to the browser) can't run runtime style injection!
   - **If you MUST use `styled-components` / Emotion (e.g., migrating an existing app)**:
     1) Every file using `styled.*` MUST be marked `"use client"`.
     2) You MUST set up a **`StyledComponentsRegistry`** using `useServerInsertedHTML` (from `"next/navigation"`) in `app/layout.js` so SSR collects and injects `<style>` tags during initial HTML streaming (preventing unstyled flashes!).
   - **Modern Zero-Runtime Alternatives**: Tailwind CSS, CSS Modules, **Panda CSS**, **StyleX**, or **Vanilla Extract** (compile CSS at build time -> work directly in Server Components!).

5. Code: Wrong Way (styled-components in Server Component) vs Right Way (`useServerInsertedHTML` Registry)

Folder structure:
  app/
  ├── lib/
  │   └── StyledRegistry.js   # "use client" SSR style collector using useServerInsertedHTML
  ├── layout.js               # Wraps {children} in <StyledRegistry>
  └── components/
      └── FancyButton.js      # MUST be "use client" for runtime CSS-in-JS!

// WRONG WAY: Using runtime `styled-components` inside a Server Component (`app/page.js` without "use client")!
// `import styled from "styled-components";` -> Build/runtime error: `createContext only works in Client Components`!

// RIGHT WAY (Migration Registry pattern for runtime CSS-in-JS): app/lib/StyledRegistry.js
"use client";
import React, { useState } from "react";
import { useServerInsertedHTML } from "next/navigation";
// In real project with styled-components:
// import { ServerStyleSheet, StyleSheetManager } from "styled-components";

export default function StyledRegistry({ children }) {
  // Placeholder simulating ServerStyleSheet collection for SSR streaming:
  const [collectedStyles] = useState(() => new Set());

  // Injects collected SSR styles straight into the streaming HTML <head> before paint!
  useServerInsertedHTML(() => {
    if (collectedStyles.size === 0) return null;
    const cssText = Array.from(collectedStyles).join("\n");
    collectedStyles.clear();
    return <style dangerouslySetInnerHTML={{ __html: cssText }} />;
  });

  return <>{children}</>;
}

// app/layout.js
// import StyledRegistry from "./lib/StyledRegistry";
// export default function RootLayout({ children }) {
//   return (
//     <html lang="en">
//       <body>
//         <StyledRegistry>{children}</StyledRegistry>
//       </body>
//     </html>
//   );
// }

6. How it works / flow:
   - **Without Registry**: Server renders HTML for `"use client"` styled components, CSS only gets injected AFTER client JS downloads & hydrates -> ugly Flash of Unstyled Content (FOUC) and high CLS!
   - **With `useServerInsertedHTML` Registry**: As each streamed Server/Client chunk renders on the server, the stylesheet collector captures generated CSS and flushes `<style>` tags directly into the HTML stream before the chunk paints!

7. Edge cases and gotchas:
   - **Clearing the sheet after `useServerInsertedHTML`**: Always call `sheet.instance.clearTag()` after returning `<style>` so styles aren't duplicated across streamed chunks!
   - **Third-party component libraries (MUI / Chakra v2 / AntD)**: Older versions using Emotion require their Next.js App Router registry plugin (`@mui/material-nextjs`); newer libraries (Tailwind/shadcn/Radix/Panda/MUI Pigment CSS) avoid runtime CSS-in-JS altogether!

8. Performance, SEO and security notes:
   - Runtime CSS-in-JS adds ~15–30 KB to the client JS bundle AND forces components to become `"use client"` (disabling Server Component zero-JS benefits) + adds CPU cost recalculating styles on re-renders.
   - Prefer **Tailwind CSS** or **CSS Modules** for greenfield Next.js 16 App Router projects.

9. Sample usage:
   - When migrating an existing `styled-components` app to App Router, wrap `{children}` in `<StyledRegistry>` inside `app/layout.js` and add `"use client"` to styled leaf files; migrate incrementally to CSS Modules or Tailwind.

10. Common follow-up questions:
    - Q: Why doesn't `styled-components` work in React Server Components?
      A: It depends on `React.createContext` and client lifecycle/hooks to inject styles at runtime, which aren't available in Server Components.
    - Q: What does `useServerInsertedHTML` do?
      A: A Next.js hook that lets Client CSS-in-JS registries inject `<style>` tags into the server-rendered HTML stream during SSR so pages render styled immediately before hydration.
    - Q: Which CSS-in-JS solutions DO work in Server Components?
      A: Zero-runtime build-time compilers like **Vanilla Extract**, **Panda CSS**, **StyleX**, or **Pigment CSS** (alongside Tailwind CSS & CSS Modules).

11. Mistakes to avoid:
    - Importing `styled-components` or Emotion directly inside Server Components.
    - Forgetting `useServerInsertedHTML` registry in `app/layout.js`, causing unstyled flashes (FOUC) on page reload.

12. One-line answer:
    "Runtime CSS-in-JS libraries (`styled-components`, Emotion) rely on React Context/hooks and client style injection, so they require `'use client'` plus a `useServerInsertedHTML` SSR registry in `app/layout.js`—making zero-runtime Tailwind, CSS Modules, or Vanilla Extract far better for App Router."
*/
