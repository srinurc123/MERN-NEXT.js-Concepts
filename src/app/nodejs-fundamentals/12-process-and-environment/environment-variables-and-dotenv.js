// ============================================================
// 1. CONCEPT NAME: Environment Variables, `dotenv` / `--env-file`, Dev vs Prod
// ============================================================

/*
2. WHAT IS IT?
`process.env` is an object containing environment variables (configuration
values like `PORT`, `NODE_ENV`, `LOG_LEVEL`) supplied outside your code.
In local development, variables are kept in a `.env` file (gitignored!) and
loaded via Node 20.6+'s built-in `node --env-file=.env app.js` (or the `dotenv` package).

3. WHY DO WE NEED IT?
1. Run the exact same code in Development (`PORT=3000`) and Production (`PORT=8080`).
2. Keep sensitive credentials OUT of source code and Git history!

4. WHAT PROBLEM DOES IT SOLVE?
Separates configuration from code cleanly (12-Factor App principle).

5. SIMPLE REAL-LIFE ANALOGY
Think of your code as a universal microwave, and `.env` as the wall outlet:
110V in the US (`development`), 230V in India (`production`)—same appliance,
different external settings!

6. BASIC SYNTAX
// Run with built-in Node 20.6+ flag:  node --env-file=.env server.js
// Or with dotenv package:            require("dotenv").config();
const port = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

// Example 1 (Simple): Reading `process.env` with Safe Type Conversions & Defaults
function loadConfig(env = process.env) {
  const nodeEnv = env.NODE_ENV || "development";
  return {
    nodeEnv,
    isProduction: nodeEnv === "production",
    port: Number(env.PORT) || 3000,
    enableDebugLogs: env.DEBUG_LOGS === "true", // Never use Boolean(env.DEBUG_LOGS)!
  };
}

console.log("1. Default config:", loadConfig({}));
console.log("2. Prod config:", loadConfig({ NODE_ENV: "production", PORT: "8080", DEBUG_LOGS: "false" }));

// Example 2 (Real Node.js Usage): How `.env` Parsers (`dotenv` / `--env-file`) Work
const tmpEnv = path.join(os.tmpdir(), `sample-${Date.now()}.env`);
fs.writeFileSync(tmpEnv, "# Sample config (never store real secrets here)\nPORT=4500\nAPP_MODE=staging\n", "utf8");

function parseDotEnvText(rawText) {
  const parsed = {};
  for (const line of rawText.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx !== -1) {
      parsed[trimmed.slice(0, eqIdx).trim()] = trimmed.slice(eqIdx + 1).trim();
    }
  }
  return parsed;
}

const envVars = parseDotEnvText(fs.readFileSync(tmpEnv, "utf8"));
console.log("3. Parsed .env file:", envVars);
fs.rmSync(tmpEnv, { force: true });

/*
8. LINE-BY-LINE EXPLANATION
- `loadConfig` reads `PORT` (converts string to `Number`) and compares `DEBUG_LOGS === "true"`.
- `parseDotEnvText` skips `#` comments and blank lines, splitting `KEY=VALUE` pairs.

9. EXPECTED OUTPUT
1. Default config: { nodeEnv: 'development', isProduction: false, port: 3000, enableDebugLogs: false }
2. Prod config: { nodeEnv: 'production', isProduction: true, port: 8080, enableDebugLogs: false }
3. Parsed .env file: { PORT: '4500', APP_MODE: 'staging' }

10. HOW NODE.JS EXECUTES THIS
Node inherits environment variables from the OS shell (or `--env-file=.env` / `dotenv`)
as strings inside `process.env`.

11. COMMON MISTAKES
- Mistake 1: Writing `if (process.env.DEBUG_LOGS)` when `.env` has `DEBUG_LOGS=false`!
  Every `process.env` value is a STRING, and `"false"` is truthy! Always write `=== "true"`.
- Mistake 2: Committing `.env` to Git (commit `.env.example` with empty keys instead!).

12. WHEN TO USE IT IN REAL PROJECTS
Always load and validate required env vars at app startup—fail fast if a required
config variable is missing!

13. IMPORTANT INTERVIEW POINTS
1. What data type are values in `process.env`? Always **strings** (or `undefined`).
2. How does Node 20.6+ load `.env` without installing `dotenv`? `node --env-file=.env app.js`.
3. What does `NODE_ENV=production` change in Node ecosystems? Enables production
   optimizations, disables verbose dev stack traces/logs.

14. QUICK REVISION NOTES
- All `process.env` values are strings (`=== "true"`, `Number(...)`).
- Never commit `.env` files or hardcode secrets in `.js` files.
- Use `NODE_ENV` to switch between `development` and `production` behavior.

15. PRACTICE EXERCISES
1. Write a `requireEnv(key)` helper that throws an Error if `process.env[key]` is missing.
2. Explain why `Boolean("false")` evaluates to `true` and how to avoid that bug with `process.env`.
*/
