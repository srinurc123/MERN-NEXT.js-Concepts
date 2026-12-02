// ============================================================
// INTERVIEW PREPARATION: 16 - Output-Based Questions (Predict the Output)
// ============================================================

console.log("=== Predict-the-Output Practice ===");

// 1. Hoisting + Shadowing (`var` inside function) [Easy/Medium]
var num = 10;
function testHoist() {
  console.log("1.", num); // undefined (local `var num` is hoisted!)
  var num = 20;
}
testHoist();

// 2. Closure + `var` vs `let` in loop [Medium]
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log("2a. var i =", i), 5); // 3, 3, 3
}
for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log("2b. let j =", j), 10); // 0, 1, 2
}

// 3. Type coercion traps [Easy/Medium]
console.log("3a.", 1 + "2" + 3);       // "123"
console.log("3b.", 1 + 2 + "3");       // "33"
console.log("3c.", "5" - 2);           // 3
console.log("3d.", true + true);       // 2
console.log("3e.", [] == false);       // true! ([] -> "" -> 0 == 0)

// 4. `this` in regular vs arrow method [Medium]
const person = {
  name: "Asha",
  regular() { return this.name; },
  arrow: () => person?.name && typeof this === "object" ? this.name : undefined,
};
const detachedRegular = person.regular;
console.log("4a. person.regular():", person.regular()); // "Asha"
console.log("4b. detachedRegular():", detachedRegular?.()); // undefined in strict / global in sloppy

// 5. Promise chaining + `.catch()` recovery [Medium]
Promise.reject("Fail")
  .then(() => "Won't run")
  .catch((err) => `Recovered from ${err}`)
  .then((msg) => console.log("5.", msg)); // "Recovered from Fail"

// 6. Object reference & `const` mutation [Easy]
const a = { count: 1 };
const b = a;
b.count += 1;
console.log("6. a.count:", a.count); // 2

// 7. Destructuring default vs `null` [Medium]
const { x = 10, y = 20 } = { x: null, y: undefined };
console.log("7. x:", x, "| y:", y); // x: null, y: 20! (defaults trigger ONLY on undefined)

// 8. `return` ASI trap [Medium]
function getObj() {
  return
  { ok: true };
}
console.log("8. getObj():", getObj()); // undefined! (JS inserts `;` after `return`)
