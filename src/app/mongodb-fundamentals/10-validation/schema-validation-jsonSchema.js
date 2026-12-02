/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Schema Validation (`$jsonSchema`) in MongoDB
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * MongoDB is schema-flexible by default, NOT schema-less. You can enforce rules
 * directly on a collection using `$jsonSchema` validator rules (required fields,
 * `bsonType`, `minimum`, `enum`, patterns) at insert and update time!
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Without database-level validation, a bug in one microservice or a manual edit in
 * Compass could insert `price: "free"` or omit `email`, corrupting production data!
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Guarantees clean, predictable documents inside MongoDB as a safety net—even when
 * multiple apps, scripts, or developers write to the same database without an ODM.
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * A bouncer checking a checklist at the club door: "Name must be text, Age >= 18,
 * Ticket Type must be VIP or Standard—if not, entry rejected!"
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // mongosh (when creating or modifying a collection):
 * db.createCollection("products", {
 *   validator: {
 *     $jsonSchema: {
 *       bsonType: "object",
 *       required: ["name", "price", "category"],
 *       properties: {
 *         name: { bsonType: "string", minLength: 2 },
 *         price: { bsonType: ["int", "double", "decimal"], minimum: 0 },
 *         category: { enum: ["Books", "Electronics", "Clothing"] }
 *       }
 *     }
 *   },
 *   validationLevel: "strict",   // "strict" (all writes) | "moderate" (only valid existing docs)
 *   validationAction: "error"    // "error" (reject write) | "warn" (log warning & allow)
 * });
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Validator Simulation)
// ============================================================
const productSchema = {
  required: ["name", "price", "category"],
  allowedCategories: ["Books", "Electronics", "Clothing"],
};

function validateProduct(doc) {
  const errors = [];
  for (const field of productSchema.required) {
    if (doc[field] === undefined || doc[field] === null) {
      errors.push(`Missing required field: ${field}`);
    }
  }
  if (doc.name !== undefined && typeof doc.name !== "string") {
    errors.push("name must be a string");
  }
  if (doc.price !== undefined && (typeof doc.price !== "number" || doc.price < 0)) {
    errors.push("price must be a number >= 0");
  }
  if (doc.category !== undefined && !productSchema.allowedCategories.includes(doc.category)) {
    errors.push(`category must be one of ${productSchema.allowedCategories.join(", ")}`);
  }
  return errors.length === 0 ? { ok: true } : { ok: false, code: 121, errors }; // 121 = DocumentValidationFailure
}

// Example 1: Valid document passes
console.log("Example 1 (Valid):", validateProduct({ name: "Mouse", price: 600, category: "Electronics" }));

// Example 2: Invalid price & missing category rejected with Error Code 121
console.log("Example 2 (Invalid):", validateProduct({ name: "Desk", price: -50 }));

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. `$jsonSchema` defines required properties (`name`, `price`, `category`), allowed types, and `enum`.
 * 2. When a valid doc arrives, MongoDB inserts it normally.
 * 3. When a negative price or invalid category arrives, `validationAction: "error"` rejects
 *    the write with MongoDB error code `121` (`Document failed validation`).
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Example 1 (Valid): { ok: true }
 * Example 2 (Invalid): { ok: false, code: 121, errors: [ 'Missing required field: category', 'price must be a number >= 0' ] }
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Rollout tip: start with `validationAction: "warn"` on an existing messy collection to log
 *   bad writes first, clean legacy data, then switch to `"error"` + `"strict"`.
 * - Update an existing collection's validator using `db.runCommand({ collMod: "products", validator: ... })`.
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Setting `additionalProperties: false` WITHOUT including `_id` in `properties`—MongoDB rejects
 *   every insert because `_id` isn't listed!
 * - Using `bsonType: "int"` when JS numbers might be floats (`double`)—use `["int", "double"]` or `"number"`.
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: Difference between `validationLevel: "strict"` and `"moderate"`, and `"error"` vs `"warn"`?
 *   A: `"strict"` validates all inserts and updates; `"moderate"` skips validation when updating
 *      legacy documents that were already invalid before the rule existed. `"error"` rejects failed
 *      writes (code 121); `"warn"` allows them and logs a warning.
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - MongoDB validates at the DB layer with `$jsonSchema` (no Mongoose required!).
 * - Always include `_id` if using `additionalProperties: false`.
 * - Error code `121` = validation failure.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Write a `$jsonSchema` rule requiring `email` (string) and `role` (`"user"` or `"admin"`).
 */
