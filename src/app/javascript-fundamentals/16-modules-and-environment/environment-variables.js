// ============================================================
// A. CONCEPT NAME: Environment Variables Basics
// ============================================================

/*
B. WHAT IS IT?
Environment variables are external configuration values (database URLs, API keys,
ports, feature flags) stored outside your source code (usually in `.env` files)
and read via `process.env.VARIABLE_NAME` in Node.js.

C. WHY DO WE NEED IT?
1. Different values per environment (`localhost` in dev vs live URL in production).
2. Security: Never hardcode API keys, passwords, or secrets in Git!

D. REAL-LIFE EXAMPLE
Instead of printing your house key code directly on a public flyer (Git repo),
you keep it in a locked safe (`.env` file ignored by `.gitignore`) and read it at runtime.

E. SYNTAX
// In .env (NEVER commit real secrets to Git!):
// PORT=3000
// DATABASE_URL=postgres://...
// NEXT_PUBLIC_API_URL=https://api.example.com

const port = process.env.PORT || 3000;
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Reading `process.env` with Safe Defaults
function getServerConfig(env = process.env) {
  return {
    port: Number(env.PORT) || 3000,
    nodeEnv: env.NODE_ENV || "development",
    enableLogs: env.ENABLE_LOGS === "true", // Remember: env values are ALWAYS strings!
  };
}

console.log("Default config:", getServerConfig({}));
console.log("Simulated prod:", getServerConfig({ PORT: "8080", NODE_ENV: "production", ENABLE_LOGS: "true" }));

// Example 2 (Real-World Next.js Rule): Public vs Private Env Variables
function demonstrateNextJsEnvRule() {
  // In Next.js:
  // - `process.env.DB_SECRET` -> Server-only (safe, hidden from browser bundle!)
  // - `process.env.NEXT_PUBLIC_APP_NAME` -> Bundled into browser JS (PUBLIC to everyone!)
  const simulatedEnv = {
    NEXT_PUBLIC_APP_NAME: "FundamentalsApp",
    SECRET_API_KEY: "example_server_only_placeholder",
  };

  console.log("Safe for browser UI:", simulatedEnv.NEXT_PUBLIC_APP_NAME);
  console.log("Server-only check exists?", Boolean(simulatedEnv.SECRET_API_KEY));
}

demonstrateNextJsEnvRule();

/*
G. STEP-BY-STEP EXECUTION
1. `env.PORT` is always a string (or `undefined`), so `Number(env.PORT) || 3000`
   converts it cleanly.
2. `env.ENABLE_LOGS === "true"` converts `"true"` string to boolean `true` (note:
   `Boolean("false")` would wrongly be `true`!).

Expected Output:
Default config: { port: 3000, nodeEnv: 'development', enableLogs: false }
Simulated prod: { port: 8080, nodeEnv: 'production', enableLogs: true }
Safe for browser UI: FundamentalsApp
Server-only check exists? true
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Putting a secret key in `NEXT_PUBLIC_SECRET_KEY` (or `VITE_SECRET`)—
//   anything with `NEXT_PUBLIC_` is shipped directly to the user's browser!
// Mistake 2: Committing `.env` to GitHub (always add `.env*` to `.gitignore`, commit `.env.example`).
// Mistake 3: Writing `if (process.env.FEATURE_FLAG)` when value is `"false"` (a non-empty string is truthy!).

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// For API endpoints, ports, feature toggles, DB connection strings, and third-party keys.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. What data type are all `process.env` values? Strings (or `undefined`)!
// 2. How do Next.js / Vite expose env vars to frontend code vs keep them server-only?
//    Prefix rules (`NEXT_PUBLIC_` / `VITE_`) expose to browser; unprefixed stays server-only.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Store secrets in `.env` (gitignored), never hardcoded in `.js` files.
// - Every `process.env` value is a string -> compare booleans with `=== "true"`.
// - Never put private secrets under `NEXT_PUBLIC_` / `VITE_` prefixes.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. If `.env` has `DEBUG=false`, what is `Boolean(process.env.DEBUG)`? (`true`! Compare `=== "true"`.)
// 2. Why should `.env.example` have empty placeholders while `.env` is in `.gitignore`?
