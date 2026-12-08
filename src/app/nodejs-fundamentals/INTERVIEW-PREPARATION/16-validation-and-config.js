/**
 * File: 16-validation-and-config.js
 * Install: npm install express zod dotenv
 * Topics Covered: Schema Validation (Zod / Joi), Environment Variables, dotenv, Node --env-file, Dev/Staging/Prod Config
 * Node.js Version: Node.js 20.6+ supports `node --env-file=.env app.js` natively! Node 20.12+ supports `process.loadEnvFile()`.
 *
 * Questions in this file:
 * (31) Request validation using Joi or Zod
 * (32) Environment variables, dotenv, and config management for dev, staging and production
 */

"use strict";

// ============================================================================
// QUESTION 31: Request validation using Joi or Zod (Easy)
// ============================================================================

/*
1. Question title + difficulty
   Request validation using Joi or Zod (Easy)

2. Why interviewers ask this
   Manual `if (!req.body.email || typeof req.body.age !== 'number')` checks miss nested fields,
   silently let extra dangerous keys through, and scatter inconsistent 400 error shapes everywhere.

3. What problem it solves
   Declarative schemas validate, coerce, and **strip unknown keys** in ONE reusable middleware
   before your controller or database code ever runs.

4. Explanation in simple English
   Step 1: Define a schema once (using **Zod** or **Joi**) specifying required fields, min/max, email
           format, enums, defaults, and stripping unknown keys (`z.object({...})` strips unknown by default).
   Step 2: Create a generic `validateRequest({ body, query, params })` Express middleware.
   Step 3: Parse safely (`schema.safeParse(req.body)`):
           - On success: overwrite `req.body` with the sanitized/coerced output (no extra fields!).
           - On failure: immediately respond `400` / `422` with structured field-level error messages.

5. Code: Zod Request Validation Middleware + Zero-Dep Equivalent Demo
*/

// Production Zod middleware pattern (`npm install zod`):
function zodValidateMiddleware(schemas) {
  return (req, res, next) => {
    const errors = [];
    for (const part of ["params", "query", "body"]) {
      if (!schemas[part]) continue;
      const result = schemas[part].safeParse(req[part]);
      if (!result.success) {
        errors.push(
          ...result.error.issues.map((issue) => ({
            location: part,
            field: issue.path.join("."),
            message: issue.message,
          }))
        );
      } else {
        req[part] = result.data; // Replace with stripped + coerced values!
      }
    }
    if (errors.length > 0) {
      return res.status(422).json({ error: "Validation failed", details: errors });
    }
    return next();
  };
}

/*
// Example Zod schema definition:
// const { z } = require("zod");
// const createUserSchema = {
//   body: z.object({
//     email: z.string().trim().toLowerCase().email(),
//     age: z.coerce.number().int().min(18).max(120),
//     role: z.enum(["user", "editor"]).default("user"), // Strips `isAdmin: true` automatically!
//   }),
// };
// router.post("/users", zodValidateMiddleware(createUserSchema), userController.create);
*/

// Minimal runnable mini-validator showing exact Zod `safeParse` semantics (strip unknown + coerce)
function miniSafeParseUserBody(raw) {
  const errors = [];
  const data = {};

  const email = typeof raw?.email === "string" ? raw.email.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push({ field: "email", message: "Invalid email address" });
  } else {
    data.email = email;
  }

  const age = Number(raw?.age);
  if (!Number.isInteger(age) || age < 18 || age > 120) {
    errors.push({ field: "age", message: "Age must be an integer between 18 and 120" });
  } else {
    data.age = age;
  }

  // Strip unknown keys automatically (mass-assignment defense: ignores raw.isAdmin!)
  data.role = ["user", "editor"].includes(raw?.role) ? raw.role : "user";

  return errors.length ? { success: false, errors } : { success: true, data };
}

/*
6. How it works internally / flow
   HTTP request arrives -> `express.json()` parses JSON -> `validate(schema)` executes synchronously
   -> strips unrecognized attributes & coerces types (like query `"page=2"` -> `2`) -> either passes
   clean `req.body` onward or fails fast with `422` BEFORE touching controllers/DB!

7. Expected output
   Demonstrates stripping an injected `isAdmin: true` field on valid input and returning structured
   field errors on invalid email + underage input.

8. Edge cases and gotchas
   - Reassigning `req.query = parsed` throws in Express 5 because `req.query` became a read-only
     getter! In Express 5, attach validated values to `req.validated.query` instead of overwriting `req.query`.
   - Never rely solely on frontend validation—attackers bypass browsers using `curl`.

9. Performance and security notes
   - Zod `z.object()` strips unknown keys by default (`Joi` requires `.options({ stripUnknown: true })`);
     dropping unknown keys defeats mass-assignment attacks (`{ role: "superadmin" }`).

10. Common follow-up questions
    Q1: Joi vs Zod in Node.js?
    A1: Both validate cleanly; Zod gives zero-dependency footprint + automatic TypeScript static type
        inference (`z.infer<typeof schema>`), making it dominant in modern TS/JS stacks.
    Q2: What status code for validation errors—400 or 422?
    A2: Both are common: `400` for malformed requests, `422 Unprocessable Entity` for valid JSON failing
        semantic validation rules. Just stay consistent across the API.

11. Mistakes to avoid
    - Validating in the controller AFTER half the DB mutations already ran.
    - Keeping unknown keys (`passthrough()`) and passing `req.body` directly into Mongoose/Prisma.

12. One-line answer
    Validate and coerce `req.body`/`query`/`params` at the route boundary using Zod or Joi
    middleware that strips unknown keys and returns consistent field-level 400/422 errors.
*/


// ============================================================================
// QUESTION 32: Environment variables, dotenv, and config management for dev, staging and production (Easy)
// ============================================================================

/*
1. Question title + difficulty
   Environment variables, dotenv, and config management for dev, staging and production (Easy)

2. Why interviewers ask this
   Misconfigured staging apps pointing to production databases—or servers crashing halfway through a
   checkout flow because `STRIPE_KEY` was omitted—are classic operational failures.

3. What problem it solves
   Follows the Twelve-Factor App rule ("store config in the environment") and **fails fast at boot**
   if required environment variables are missing or invalid.

4. Explanation in simple English
   Step 1: Keep code identical across `development`, `staging`, and `production`; ONLY change env vars.
   Step 2: Locally in dev, load `.env` using `require('dotenv/config')` OR built-in Node 20.6+
           `node --env-file=.env app.js` / `process.loadEnvFile()` (Node 20.12+). In prod/cloud
           (Docker/K8s/Vercel/ECS), inject env vars via the platform, NOT a `.env` file!
   Step 3: Parse & validate `process.env` ONCE at startup into a frozen typed `config.js` object!
           Never scatter raw `process.env.XYZ` calls randomly across 40 files!

5. Code: Fail-Fast Validated Config Loader for Dev / Staging / Production
*/

function loadAndValidateConfig(envSource = process.env) {
  const validEnvs = new Set(["development", "test", "staging", "production"]);
  const nodeEnv = envSource.NODE_ENV || "development";
  if (!validEnvs.has(nodeEnv)) {
    throw new Error(`Invalid NODE_ENV="${nodeEnv}". Expected dev/test/staging/production.`);
  }

  const port = Number(envSource.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid PORT="${envSource.PORT}"`);
  }

  const jwtSecret = envSource.JWT_SECRET;
  // Require strict non-default secrets in staging/production—fail fast on boot!
  if ((nodeEnv === "staging" || nodeEnv === "production") && (!jwtSecret || jwtSecret.length < 32)) {
    throw new Error("FATAL CONFIG ERROR: JWT_SECRET (32+ chars) is required in staging/production");
  }

  const config = {
    env: nodeEnv,
    isProd: nodeEnv === "production",
    port,
    logLevel: envSource.LOG_LEVEL || (nodeEnv === "production" ? "info" : "debug"),
    dbPoolSize: Number(envSource.DB_POOL_SIZE ?? (nodeEnv === "production" ? 20 : 5)),
    jwtSecret: jwtSecret || "dev-only-insecure-secret-do-not-use-in-prod",
    featureFlags: {
      enableSwagger: envSource.ENABLE_SWAGGER === "true" || nodeEnv === "development",
    },
  };

  return Object.freeze(config); // Prevent accidental runtime mutation anywhere in the app!
}

/*
6. How it works internally / flow
   Startup: Load `.env` (dev only) -> `loadAndValidateConfig(process.env)` converts string env vars
   into typed numbers/booleans -> verifies critical prod secrets exist BEFORE calling `app.listen()` ->
   freezes config singleton -> other modules `require('./config')`.

7. Expected output
   Demonstrates valid development config parsing (`PORT="8080"` -> integer `8080`), then confirms a
   production boot with a missing `JWT_SECRET` throws immediately and refuses to start.

8. Edge cases and gotchas
   - `process.env.ENABLE_CACHE = "false"` is a **truthy string** (`Boolean("false") === true`!)—always
     compare strictly `=== "true"`!
   - Never check `if (NODE_ENV !== 'production')` when enabling mock auth bypasses—staging will
     inherit insecure behavior! Always verify explicitly against `development`/`test`.
   - `dotenv` by default does NOT overwrite already-set OS environment variables (helpful on cloud!).

9. Performance and security notes
   - Never `console.log(config)` if it contains `jwtSecret` or DB passwords—redact sensitive fields!
   - Commit `.env.example` (keys only, zero secrets) and add `.env*` to `.gitignore`.

10. Common follow-up questions
    Q1: How do you load `.env` in modern Node.js without installing `dotenv`?
    A1: Run `node --env-file=.env server.js` (Node 20.6+) or call `process.loadEnvFile()` (Node 20.12+).
    Q2: Why validate config at startup instead of reading `process.env.API_KEY` inside a route?
    A2: Failing fast at boot immediately alerts CI/CD health checks before broken containers receive
        live user traffic.

11. Mistakes to avoid
    - Writing `const enabled = Boolean(process.env.FEATURE_X)` when `"false"` evaluates to `true`.
    - Checking `.env` into git or falling back to hardcoded weak secrets when `NODE_ENV === 'production'`.

12. One-line answer
    Load environment-specific variables cleanly (`dotenv` or Node's `--env-file`), validate and type
    them once at startup via a frozen `config` module so missing secrets fail fast before boot.
*/

// --- Executable Demo ---
function main() {
  void zodValidateMiddleware;

  console.log("=== Q31: Schema Validation (Stripping Unknown Keys & Errors) ===");
  const ok = miniSafeParseUserBody({
    email: "  Riya@Example.COM ",
    age: "26",
    role: "editor",
    isAdmin: true, // Unknown dangerous key gets stripped!
  });
  const bad = miniSafeParseUserBody({ email: "not-an-email", age: 14 });
  console.log("Valid & sanitized body:", ok);
  console.log("Rejected body:", bad);

  console.log("\n=== Q32: Config Management (Dev vs Prod Fail-Fast) ===");
  const devConfig = loadAndValidateConfig({ NODE_ENV: "development", PORT: "4000" });
  console.log("Development config:", { ...devConfig, jwtSecret: "[REDACTED]" });

  try {
    loadAndValidateConfig({ NODE_ENV: "production", PORT: "8080" }); // Missing JWT_SECRET!
  } catch (err) {
    console.log("Production boot guard caught:", err.message);
  }
}

main();
