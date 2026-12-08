/*
===============================================================================
  FILE: 15-image-font-script.js
  TOPICS: next/image Optimization, next/font Self-Hosting, next/script Loading Strategies
  TARGET VERSIONS: Next.js 16.4.6 (App Router) & React 19.3.0
  QUESTIONS:
   29. next/image: how it optimizes images
   30. next/font and next/script
===============================================================================
*/

// ============================================================================
// QUESTION 29: next/image: how it optimizes images (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests Core Web Vitals optimization (LCP & CLS) via Next.js's `<Image />` component,
   remote domain allowlisting (`remotePatterns`), `fill` + `sizes`, and why `priority` / `preload` matters.

3. What problem it solves:
   Plain `<img>` tags ship huge 4 MB PNGs to mobile phones, ignore WebP/AVIF formats,
   lack lazy loading, and cause jarring layout shifts (CLS) while loading.

4. Explanation in simple English:
   `<Image />` (from `"next/image"`) automatically:
   1) **Resizes & generates responsive `srcset`**: serves a small 400px image to phones and 1200px to desktops!
   2) **Modern Formats**: converts JPEG/PNG to smaller **AVIF / WebP** when the browser supports it.
   3) **Prevents Layout Shift (CLS = 0)**: requires `width` + `height` (or `fill` inside a `position: relative` container) so the browser reserves exact space before pixels arrive.
   4) **Lazy-loads by default**: offscreen images only download when scrolled near (`priority` / `preload` disables lazy-loading for the above-the-fold Hero image!).
   5) **Remote Images Security**: requires whitelisting external domains in `next.config.js` `images.remotePatterns` so attackers can't abuse your `/_next/image` optimizer endpoint!

5. Code: Local Static Import + Remote Responsive `fill` Hero + `next.config.js` `remotePatterns`

Folder structure:
  ├── next.config.js
  ├── public/images/banner.jpg
  └── app/
      └── gallery/page.js

// next.config.js
const nextConfig = {
  images: {
    // RIGHT WAY: Whitelist exact external image hosts (deprecated `images.domains` removed in newer Next!)
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },
};
module.exports = nextConfig;

// app/gallery/page.js
import Image from "next/image";
// Static import: Next.js knows width/height automatically AND generates a `blurDataURL`!
// import localBanner from "@/public/images/banner.jpg";

export default function GalleryPage() {
  return (
    <main>
      {/* 1. Above-the-fold Hero: set `priority` (or `preload` in Next 16) so LCP loads immediately! */}
      {/* WRONG WAY: Leaving `priority` off the hero image OR forgetting `sizes` with `fill` (downloads full 3840px image!) */}
      <div style={{ position: "relative", width: "100%", height: 320 }}>
        <Image
          src="https://images.unsplash.com/photo-1518770660439-4636190af475"
          alt="Circuit board hero"
          fill
          sizes="(max-width: 768px) 100vw, 800px"
          priority
          style={{ objectFit: "cover" }}
        />
      </div>

      {/* 2. Fixed-size Card Image */}
      <Image
        src="/images/avatar.png"
        alt="Author avatar"
        width={64}
        height={64}
      />
    </main>
  );
}

6. How it works / flow:
   - Browser requests `/_next/image?url=...&w=828&q=75` (with `Accept: image/avif,image/webp`).
   - Next.js Image Optimization server fetches source image once, converts & resizes to 828px AVIF/WebP, caches it on disk/CDN, and serves with strong `Cache-Control` headers.

7. Edge cases and gotchas:
   - **Missing `sizes` with `fill`**: Without `sizes`, the browser assumes `100vw` and downloads a huge desktop-width image even for a tiny 200px card!
   - **Parent of `fill` missing `position: relative` (or explicit height)**: Image collapses to `0px` or expands over the entire viewport!
   - **SVG / animated GIFs / Static Export (`output: "export"`)**: SVGs need `dangerouslyAllowSVG: true` (or `unoptimized`); static exports require `images: { unoptimized: true }` or a custom loader (`Cloudinary`/`Imgix`).
   - **Next.js 16 note**: `images.domains` is deprecated (use `remotePatterns`), and Next.js 16 also supports `preload` alongside `priority` and configurable `localPatterns` / `maximumRedirects`.

8. Performance, SEO and security notes:
   - Setting `priority` on the single largest above-the-fold image boosts **LCP** directly.
   - Always supply meaningful `alt` text for accessibility & image SEO (or `alt=""` for purely decorative images).
   - `remotePatterns` restricts SSRF/proxy abuse of `/_next/image`.

9. Sample usage:
   - Place a local file in `public/images/avatar.png` and visit `/gallery`; inspect Network tab to see `/_next/image` returning `image/webp` or `image/avif`.

10. Common follow-up questions:
    - Q: Why did `<Image src="https://cdn.example.com/pic.jpg" width={300} height={200} />` throw an error at runtime?
      A: Because external hosts must be allowlisted in `next.config.js` under `images.remotePatterns`!
    - Q: When should you use `priority`?
      A: ONLY on the main above-the-fold LCP image (like the hero banner)—putting `priority` on 20 below-the-fold images ruins lazy loading and slows initial load!
    - Q: How do you get blur-up placeholders (`placeholder="blur"`) for remote images?
      A: Static local imports generate `blurDataURL` automatically; for remote URLs, pass a tiny base64 `blurDataURL` string (e.g., from `plaiceholder` or DB) alongside `placeholder="blur"`.

11. Mistakes to avoid:
    - Using `fill` without a `position: relative` + sized parent container or without `sizes`.
    - Forgetting `priority` on the hero LCP image (or adding `priority` to every image on the page).

12. One-line answer:
    "`next/image` prevents CLS by enforcing dimensions, converts images on demand to WebP/AVIF, generates responsive `srcset` sizes, lazy-loads offscreen images (unless `priority` is set), and secures external hosts via `remotePatterns`."
*/


// ============================================================================
// QUESTION 30: next/font and next/script (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests eliminating font-flash CLS (`next/font`) and preventing heavy third-party
   analytics/chat scripts from blocking hydration and INP (`next/script`).

3. What problem it solves:
   - **`next/font`**: Eliminates external Google Fonts network round-trips, FOUT/FOIT flicker,
     and GDPR external-IP leaks by self-hosting fonts at build time!
   - **`next/script`**: Controls *when* third-party scripts (Google Analytics, Stripe, Intercom)
     download and execute so they don't block initial rendering.

4. Explanation in simple English:
   - **`next/font/google` & `next/font/local`**:
     Downloads Google Fonts **at build time** (`next build`), stores them locally alongside your
     static assets (zero requests to `fonts.googleapis.com` at runtime!), and creates a CSS
     size-adjusted fallback (`adjustFontFallback`) for **zero CLS layout shift**!
   - **`next/script` Strategies**:
     1) `beforeInteractive`: loads before page becomes interactive (rare—only critical polyfills/cookie banners in `app/layout.js`).
     2) `afterInteractive` (default): loads immediately after hydration (Analytics, Tag Manager).
     3) `lazyOnload`: loads during browser idle time after everything else (chat widgets, social embeds).
     4) `worker` (experimental): runs in a Web Worker via Partytown.

5. Code: `next/font/google` + CSS Variable + `next/script` in `app/layout.js`

Folder structure:
  app/
  ├── layout.js       # Root font + analytics script setup
  └── globals.css     # Uses --font-inter / --font-mono CSS variables

// app/layout.js
import { Inter, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body className={inter.className}>
        {children}

        {/* WRONG WAY: Plain `<script src="https://example.com/analytics.js" />` in <head> blocks HTML parsing! */}
        {/* RIGHT WAY: Load analytics after hydration, and chat widgets lazily on idle */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-EXAMPLE"
          strategy="afterInteractive"
        />
        <Script id="gtag-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];`}
        </Script>
      </body>
    </html>
  );
}

6. How it works / flow:
   - **Build time (`next/font`)**: Next.js downloads font `.woff2` files from Google at build time, generates hashed local CSS rules + fallback metric overrides, and bundles them in `_next/static/media`.
   - **Browser (`next/script`)**: HTML paints and hydrates React first; only after hydration finishes does Next.js inject `<script strategy="afterInteractive">`.

7. Edge cases and gotchas:
   - **Inline `<Script>` requires an `id` prop**: Without `id="my-script"`, Next.js throws an error because it needs a unique key to track deduplication across navigations!
   - **`variable` vs `className`**: Applying `inter.className` sets the font immediately, whereas `inter.variable` exposes CSS variable `--font-inter` (great for Tailwind CSS `@theme` / `font-sans`!).
   - **`next/font` inside `pages/` vs `app/`**: Works in both, though variable fonts (`Inter`) only need weight omitted, whereas non-variable fonts (`Roboto`) require specifying `weight: ["400", "700"]`.

8. Performance, SEO and security notes:
   - **Zero runtime Google ping**: Self-hosting fonts avoids extra DNS+TLS handshake to `fonts.gstatic.com`, speeding up FCP/LCP and helping GDPR compliance.
   - Use `strategy="lazyOnload"` for heavy customer-support widgets so INP stays fast on initial load.

9. Sample usage:
   - Configure `Inter` + `<Script>` in `app/layout.js`, build, and check DevTools Network tab: fonts load from `localhost/_next/static/media/...` with zero external requests to Google!

10. Common follow-up questions:
    - Q: What happens if you load a non-variable font like `Roboto` with `next/font/google` without `weight`?
      A: Build error! Non-variable fonts require an explicit `weight` (e.g., `weight: ["400", "700"]`).
    - Q: Why does `next/font` eliminate font-related CLS?
      A: It computes matching fallback font size metrics (`size-adjust`, `ascent-override`) so the fallback system font takes the exact same space before the custom font swaps in!
    - Q: What happens if `<Script strategy="afterInteractive">` is placed inside a nested `page.js` vs `app/layout.js`?
      A: Placing it in `app/layout.js` loads it across the entire site once; placing it in `page.js` loads it only when that route is visited (and Next.js deduplicates by `src`/`id`).

11. Mistakes to avoid:
    - Putting `<link href="https://fonts.googleapis.com/..." rel="stylesheet" />` manually in `<head>` instead of `next/font`.
    - Forgetting `id="..."` on inline `<Script>{...}</Script>`.

12. One-line answer:
    "`next/font` self-hosts fonts at build time with metric-matched fallbacks for zero external requests and zero CLS, while `next/script` schedules third-party scripts (`afterInteractive`, `lazyOnload`, `beforeInteractive`) so they don't block rendering."
*/
