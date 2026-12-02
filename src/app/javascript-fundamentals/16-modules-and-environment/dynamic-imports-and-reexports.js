/**
 * ============================================================================
 * A. CONCEPT NAME
 * ============================================================================
 * Dynamic `import()`, Namespace Imports, and Barrel Re-exports in ES Modules
 *
 * ============================================================================
 * B. WHAT IS IT?
 * ============================================================================
 * Beyond static `import x from "./file"`, ES Modules support:
 * - **Namespace import**: `import * as math from "./math.js"`.
 * - **Re-exports (barrel files)**: `export { formatDate } from "./date.js"`.
 * - **Dynamic `import()`**: `const mod = await import("./heavyChart.js")` — returns a Promise
 *   to load code lazily on demand!
 *
 * ============================================================================
 * C. WHY DO WE NEED IT?
 * ============================================================================
 * Static `import` loads everything upfront (even if a user never opens a PDF exporter or admin modal).
 * Dynamic `import()` powers code-splitting (`React.lazy`, `next/dynamic`) to keep initial bundles fast.
 *
 * ============================================================================
 * D. SYNTAX
 * ============================================================================
 * // Named vs Default export:
 * export const TAX_RATE = 0.18;          // Named: import { TAX_RATE } from "./tax.js"
 * export default function calc() {}      // Default: import calc from "./tax.js" (any name!)
 *
 * // Namespace & Re-export:
 * import * as MathUtils from "./math.js";
 * export { formatPrice, formatDate } from "./formatters.js";
 *
 * // Dynamic import (returns Promise of module namespace object):
 * const { exportToCsv } = await import("./csvExporter.js");
 */

// ============================================================================
// E. PRACTICAL EXAMPLE (Lazy Module Loader Simulation)
// ============================================================================
const moduleRegistry = {
  "./pdfExporter.js": async () => ({
    default: () => "Exported PDF report",
    version: "1.0",
  }),
};

async function handleExportClick(needsPdf) {
  if (!needsPdf) {
    console.log("Skipped loading heavy PDF module!");
    return;
  }
  // Simulates `const pdfModule = await import("./pdfExporter.js");`
  const pdfModule = await moduleRegistry["./pdfExporter.js"]();
  console.log("Loaded lazily:", pdfModule.default(), "| v" + pdfModule.version);
}

(async () => {
  await handleExportClick(false);
  await handleExportClick(true);
})();

/*
 * ============================================================================
 * F. EXPECTED OUTPUT
 * ============================================================================
 * Skipped loading heavy PDF module!
 * Loaded lazily: Exported PDF report | v1.0
 *
 * ============================================================================
 * G. INTERVIEW POINTS
 * ============================================================================
 * - Static `import` is hoisted, read-only (live binding), and enables **tree-shaking**.
 * - Dynamic `import(specifier)` works conditionally inside functions/`if` blocks and returns a Promise.
 * - Careful with large barrel `index.js` files (`export * from ...`)—in Next.js/bundlers they can
 *   hurt tree-shaking or slow dev builds if importing only 1 icon from thousands.
 */
