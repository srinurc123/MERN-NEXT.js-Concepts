/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Schema Design and Embedded Documents (Denormalization)
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * Embedding (denormalizing) stores related child data directly INSIDE the parent
 * document as nested objects or arrays instead of putting it in a separate collection.
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * MongoDB's core strength is keeping data that is read together stored together.
 * One disk read fetches a complete business entity without expensive multi-table JOINs!
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Eliminates extra round-trips and `$lookup` joins when rendering pages that always
 * display a parent along with its small, tightly-coupled child details (e.g., an Order
 * and its shipping address + line items).
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Putting your phone number, home address, and emergency contact directly on your
 * single passport page instead of stapling 4 separate slips from different cabinets.
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // Embedded Schema Example (Order document):
 * {
 *   _id: "ord_901",
 *   userId: "u1",
 *   shippingAddress: { city: "Delhi", zip: "110001" }, // Embedded 1:1
 *   items: [                                           // Embedded 1:Few
 *     { sku: "BK1", title: "JS Guide", qty: 2, priceAtPurchase: 500 }
 *   ],
 *   total: 1000
 * }
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Modeling Comparison)
// ============================================================
// Good Embed 1: Order with address and line items snapshot
const orderDoc = {
  _id: "ord_101",
  customerName: "Asha",
  shippingAddress: { line1: "42 Park St", city: "Kolkata", pin: "700016" },
  items: [
    { productId: "p1", name: "Mechanical Keyboard", pricePaid: 2500, qty: 1 },
    { productId: "p2", name: "Mousepad", pricePaid: 400, qty: 2 },
  ],
};

// Notice we need ZERO joins to render the full invoice!
function printInvoice(order) {
  const total = order.items.reduce((sum, i) => sum + i.pricePaid * i.qty, 0);
  console.log(`Invoice ${order._id} for ${order.customerName} -> Ship to ${order.shippingAddress.city}`);
  console.log(`Items: ${order.items.length}, Total: ₹${total}`);
}
printInvoice(orderDoc);

// Bad Embed Example (Antipattern): Unbounded logs array inside a single User doc
const badEmbedWarning = {
  rule: "NEVER embed unbounded growing arrays (e.g. 1,000,000 analytics clicks inside 1 doc)!",
  maxBsonDocumentSizeMB: 16,
};
console.log("Design Check:", badEmbedWarning);

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. `shippingAddress` is 1:1 with the order and never reused across orders as a live link,
 *    so embedding it inside `orderDoc` is ideal.
 * 2. `items` is small (typically 1–20 items) and needs `pricePaid` frozen at purchase time,
 *    so embedding protects historical invoices even if product prices later change!
 * 3. Unbounded arrays (thousands/millions of entries) risk hitting MongoDB's 16MB BSON limit.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Invoice ord_101 for Asha -> Ship to Kolkata
 * Items: 2, Total: ₹3300
 * Design Check: { rule: 'NEVER embed unbounded growing arrays...', maxBsonDocumentSizeMB: 16 }
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * Embed when:
 * - Data has a "contains" / "belongs only to this parent" relationship.
 * - Child array is bounded (small, e.g., < 100 items: addresses, order items, quiz options).
 * - You almost always fetch parent + child together.
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Embedding massive arrays (comments on viral posts, sensor logs) -> hits 16MB limit & slows updates.
 * - Treating MongoDB strictly like MySQL (normalizing every tiny sub-object into 10 collections).
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: What is MongoDB's golden rule of schema design?
 *   A: "Data that is accessed together should be stored together."
 * - Q: What is the maximum document size in MongoDB?
 *   A: 16 MB (BSON limit).
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - Embed for 1:1 and bounded 1:Few relationships read together.
 * - Gives single-read performance and single-document atomicity.
 * - Watch out for the 16MB limit and unbounded array growth.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Should a User's 2 saved delivery addresses be embedded or referenced? Why?
 * 2. Should a YouTube video's 500,000 comments be embedded inside the `videos` document? Why not?
 */
