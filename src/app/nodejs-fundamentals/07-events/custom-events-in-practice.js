// ============================================================
// 1. CONCEPT NAME: Creating Custom Events by Extending `EventEmitter`
// ============================================================

/*
2. WHAT IS IT?
Instead of using a single raw `new EventEmitter()` everywhere, real Node.js
classes extend `EventEmitter` (`class OrderService extends EventEmitter`) so an
object manages its own domain logic AND emits custom events cleanly.

3. WHY DO WE NEED IT?
Keeps business classes (`OrderService`, `FileWatcher`, `TaskQueue`) clean and
extensible—new listeners (email, logging, metrics) can plug in without modifying
`OrderService`!

4. WHAT PROBLEM DOES IT SOLVE?
Prevents bloated `placeOrder()` functions stuffed with 10 unrelated side effects.

5. SIMPLE REAL-LIFE ANALOGY
A coffee machine (`class CoffeeMaker extends EventEmitter`): it focuses on brewing
coffee, and simply beeps (`this.emit("ready", cup)`) so anyone listening can react.

6. BASIC SYNTAX
const EventEmitter = require("node:events");
class MyService extends EventEmitter {
  run() { this.emit("done", { ok: true }); }
}
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const EventEmitter = require("node:events");

// Example 1 & 2: Real-World `OrderService` Custom EventEmitter
class OrderService extends EventEmitter {
  placeOrder(order) {
    if (!order?.item || order.amount <= 0) {
      this.emit("error", new Error("Invalid order payload"));
      return null;
    }

    const created = { id: `ORD-${Date.now()}`, ...order, status: "placed" };
    this.emit("order:placed", created); // Notify all subscribers!
    return created;
  }
}

const orders = new OrderService();

// Attach independent listeners cleanly
orders.on("order:placed", (ord) => {
  console.log(`[Inventory] Reserving 1x ${ord.item} for ${ord.id}`);
});
orders.on("order:placed", (ord) => {
  console.log(`[Receipt] Sending invoice of ₹${ord.amount}`);
});
orders.on("error", (err) => {
  console.log(`[Alert] Order failed: ${err.message}`);
});

orders.placeOrder({ item: "Keyboard", amount: 2499 });
orders.placeOrder({ item: "", amount: 0 });

/*
8. LINE-BY-LINE EXPLANATION
- `class OrderService extends EventEmitter` inherits `.on()`, `.once()`, `.emit()`, `.off()`.
- `placeOrder()` validates the input, emits `"error"` if invalid, or creates the
  order and calls `this.emit("order:placed", created)`.
- Both `[Inventory]` and `[Receipt]` react without `OrderService` knowing about them!

9. EXPECTED OUTPUT
[Inventory] Reserving 1x Keyboard for ORD-...
[Receipt] Sending invoice of ₹2499
[Alert] Order failed: Invalid order payload

10. HOW NODE.JS EXECUTES THIS
`super()` inside `EventEmitter` initializes internal listener tracking for each
`OrderService` instance.

11. COMMON MISTAKES
- Mistake: Defining a `constructor()` in the subclass and forgetting `super()`!
  Always call `super()` first if you add a `constructor()`.

12. WHEN TO USE IT IN REAL PROJECTS
Order/job pipelines, background task queues, custom stream/socket wrappers, loggers.

13. IMPORTANT INTERVIEW POINTS
1. How do you create a custom event-emitting class in Node.js?
   `class MyClass extends EventEmitter` (remembering `super()` if adding `constructor`).
2. Why is extending `EventEmitter` cleaner than passing 5 callback props into `placeOrder()`?
   Follows Open/Closed Principle—listeners can attach/detach dynamically.

14. QUICK REVISION NOTES
- Extend `EventEmitter` to build clean event-driven service classes.
- Call `this.emit("custom:event", payload)` inside methods.
- Always attach an `"error"` listener if your class emits `"error"`.

15. PRACTICE EXERCISES
1. Add a `cancelOrder(id)` method to `OrderService` that emits `"order:cancelled"`.
2. Attach a `once("order:placed", ...)` listener that logs `"First order of the day!"`.
*/
