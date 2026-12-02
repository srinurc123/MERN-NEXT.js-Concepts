// ============================================================
// INTERVIEW PREPARATION: 09 - The `this` Keyword
// ============================================================

/*
Q1. How is `this` determined in JavaScript?
- Difficulty: Medium
- What interviewer expects: Call-site rules (`new` > `call/apply/bind` > `obj.fn()` > standalone) + arrow function rule.
- Approach: State that `this` depends on HOW a regular function is called -> list the 4 rules -> contrast arrow functions.
- Common Mistake: Saying `this` always points to the object where the function was written.
- Speakable Answer: "For regular functions, `this` is determined at call time by how the function is invoked: `new` binds it to the new object, `call/apply/bind` binds it explicitly, `obj.method()` binds it to `obj`, and a standalone call gives `undefined` in strict mode or the global object in non-strict mode. Arrow functions don't have their own `this`—they inherit it lexically from the outer scope."
*/

/*
Q2. What happens when you assign an object method to a variable or pass it to `setTimeout`?
- Difficulty: Medium
- What interviewer expects: Implicit binding loss + fixing with `.bind()` or arrow wrapper.
- Speakable Answer: "Detaching a method like `const fn = user.greet; fn();` or passing `user.greet` directly to `setTimeout` loses the `user` receiver, so `this` becomes `undefined` in strict mode. You fix it with `user.greet.bind(user)` or wrapping it in an arrow function `() => user.greet()`."
*/
const user = { name: "Riya", greet() { console.log("Q2:", this?.name); } };
const detached = user.greet;
detached(); // undefined (or global)
const fixed = user.greet.bind(user);
fixed(); // Riya

/*
Q3. Explain `call`, `apply`, and `bind` with an example.
- Difficulty: Easy / Medium
- What interviewer expects: Immediate execution vs returning new function + comma args vs array args.
- Common Mistake: Thinking `.bind()` calls the function right away.
- Speakable Answer: "All three explicitly set `this` for a regular function. `call` invokes the function immediately with comma-separated arguments, `apply` invokes it immediately with an array of arguments, and `bind` returns a brand-new function with `this` permanently bound so you can call it later."
*/
function greet(city, role) {
  console.log(`Q3 -> ${this.name} (${role}) in ${city}`);
}
const dev = { name: "Kiran" };
greet.call(dev, "Hyderabad", "FE");
greet.apply(dev, ["Pune", "FS"]);
const boundGreet = greet.bind(dev, "Bengaluru");
boundGreet("Node");
