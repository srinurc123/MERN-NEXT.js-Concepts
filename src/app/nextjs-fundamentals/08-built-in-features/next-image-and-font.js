// ============================================================
// 1. CONCEPT NAME: `next/image` (Image Optimization) & `next/font`
// ============================================================

/*
2. WHAT IS IT?
- `next/image` (`<Image />`): Next.js's drop-in upgrade for `<img>` that
  automatically resizes images per screen size, converts to modern WebP/AVIF,
  lazy-loads offscreen images, and prevents layout shift (CLS)!
- `next/font` (`next/font/google`, `next/font/local`): Downloads Google/local
  fonts at **build time** and self-hosts them with zero layout shift (no external
  Google Fonts network request from the user's browser!).

3. WHY DO WE NEED IT?
Unoptimized 4MB PNGs and external font flashes destroy Core Web Vitals (LCP and CLS).

4. WHAT PROBLEM DOES IT SOLVE?
Automatic responsive compression + zero layout shift (`CLS = 0`) + privacy/speed
for web fonts.

5. SIMPLE REAL-LIFE ANALOGY
- `next/image`: A smart tailor resizing a photo to fit mobile vs desktop screens
  automatically while reserving the exact frame size upfront.
- `next/font`: Keeping fonts stored inside your own building instead of fetching
  them from across town on every visit.

6. SYNTAX
import Image from "next/image";
import { Inter } from "next/font/google";
const inter = Inter({ subsets: ["latin"] });
<Image src="/hero.png" alt="Hero" width={800} height={400} preload /> // Note: `priority` deprecated in Next 16; prefer `preload` or `loading="eager"` + `fetchPriority="high"`
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
import React from "react";
import Image from "next/image";

// Example 1: Local & Remote Image Usage
export function HeroAndAvatarPreview() {
  return (
    <section>
      {/* Above-the-fold hero image: Next 16 replaces deprecated `priority` with `preload` (or `fetchPriority="high"` / `loading="eager"`) */}
      <Image
        src="/next.svg"
        alt="Next.js Logo"
        width={180}
        height={38}
        preload
        unoptimized
      />

      {/* Responsive card image filling a parent with `position: relative` */}
      <div style={{ position: "relative", width: 300, height: 200 }}>
        <Image
          src="/vercel.svg"
          alt="Banner"
          fill
          unoptimized
          sizes="(max-width: 768px) 100vw, 300px"
          style={{ objectFit: "contain" }}
        />
      </div>
    </section>
  );
}

// Example 2: `next/font/google` & `remotePatterns` Config Reference
/*
// In app/layout.js:
import { Geist } from "next/font/google";
const geist = Geist({ subsets: ["latin"] });
export default function RootLayout({ children }) {
  return <html lang="en" className={geist.className}><body>{children}</body></html>;
}

// In next.config.ts (REQUIRED for external image URLs like https://cdn.example.com/...):
images: {
  remotePatterns: [{ protocol: "https", hostname: "cdn.example.com" }],
}
*/

/*
8. STEP-BY-STEP CODE EXPLANATION
- `<Image width={180} height={38} />` reserves exact aspect-ratio space so the
  page never jumps when the image loads (`CLS = 0`).
- `preload` (Next 16 replacement for deprecated `priority`; or `fetchPriority="high"`) disables lazy-loading for the hero image (improves LCP!).
- Using `fill` requires a parent with `position: relative` and a defined height/aspect-ratio.

9. EXPECTED OUTPUT
Serves optimized responsive image sizes with zero layout shift.

10. REAL-WORLD USAGE
Every `<img>` in Next.js apps (avatars, banners, product cards) and root typography in `layout.js`.

11. COMMON MISTAKES
- Mistake 1: Using external image URLs (`https://...`) without whitelisting the
  hostname in `next.config` `images.remotePatterns` -> runtime error!
- Mistake 2: Using `<Image fill />` inside a parent without `position: relative` or
  height -> image collapses to `0px` or covers the whole screen!

12. INTERVIEW POINTS
1. How does `next/image` improve Core Web Vitals? Auto WebP/AVIF sizing + lazy loading
   improves **LCP**, while required `width`/`height` (or `fill`) prevents **CLS**!
2. Why does `next/font/google` beat `<link href="https://fonts.googleapis.com/...">`?
   Self-hosts fonts at build time—zero extra browser DNS/network trip and zero font flash (FOUT).

13. QUICK REVISION
- Always use `<Image />` with `width`/`height` (or `fill` + relative parent).
- Add `priority` on the primary above-the-fold hero image.
- Configure `images.remotePatterns` in `next.config` for external image domains.

14. PRACTICE EXERCISES
1. Check `src/app/layout.tsx` in this repo to see how `next/font` is configured!
2. Add `remotePatterns` config for `"images.unsplash.com"`.
*/
