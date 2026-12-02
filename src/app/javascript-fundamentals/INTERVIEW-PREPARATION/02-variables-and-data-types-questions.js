// ============================================================
// INTERVIEW PREPARATION: 02 - Variables and Data Types
// ============================================================

/*
Q1. What is the difference between `var`, `let`, and `const`?
- Difficulty: Easy
- What interviewer expects: Scope, hoisting/TDZ, reassignment vs mutation (`const` objects).
- Approach: Compare across 4 dimensions: scope, hoisting, reassignment, redeclaration.
- Common Mistake: Saying "`const` makes objects immutable." (Wrong! `const` prevents reassigning the variable, not mutating object properties.)
- Speakable Answer: "`var` is function-scoped, hoisted as `undefined`, and allows redeclaration. `let` and `const` are block-scoped and hoisted into the Temporal Dead Zone, throwing a ReferenceError if accessed early. `let` allows reassignment while `const` does not—though properties inside a `const` object or array can still be mutated."
*/

/*
Q2. What is the difference between `null` and `undefined`?
- Difficulty: Easy
- What interviewer expects: Meaning (missing vs intentional empty) + `typeof` quirk + `==` vs `===`.
- Approach: Define both -> explain `typeof null === "object"` -> mention `null == undefined`.
- Common Mistake: Checking `if (val)` when `0` or `""` are valid values (use `val == null` or `??`).
- Speakable Answer: "`undefined` means a variable has been declared or a property is missing and hasn't been assigned a value yet. `null` is an intentional 'empty' value assigned by the programmer. `typeof undefined` is `'undefined'`, while `typeof null` is `'object'` due to a legacy JS bug. With `==` they are equal, with `===` they are not."
*/
console.log("Q2 -> typeof undefined:", typeof undefined, "| typeof null:", typeof null);

/*
Q3. Explain Primitive vs Non-Primitive (Reference) Data Types.
- Difficulty: Easy / Medium
- What interviewer expects: Copy by value vs copy by reference + immutability.
- Approach: List 7 primitives vs object -> explain assignment behavior with code.
- Common Mistake: Thinking `const b = a` copies an object `{}` instead of copying its memory reference.
- Speakable Answer: "JS has 7 primitives—string, number, boolean, undefined, null, symbol, and bigint—which are immutable and copied by value. Non-primitives (objects, arrays, functions) are stored on the heap and variables hold a reference to them, so copying a variable shares the same object unless you clone it."
*/
const obj1 = { score: 10 };
const obj2 = obj1;
obj2.score = 99;
console.log("Q3 -> obj1.score mutated via obj2:", obj1.score); // 99

/*
Q4. What are the falsy values in JavaScript, and how do you safely check for arrays and NaN?
- Difficulty: Medium
- What interviewer expects: Knowing the falsy list + `Array.isArray()` + `Number.isNaN()`.
- Approach: List falsy values -> point out truthy traps (`"0"`, `[]`, `{}`) -> show safe type checks.
- Common Mistake: Using `typeof arr === "array"` (returns `"object"`) or `x === NaN` (always `false`!).
- Speakable Answer: "The falsy values are `false`, `0`, `-0`, `0n`, `''`, `null`, `undefined`, and `NaN`—everything else, including `'0'`, `[]`, and `{}`, is truthy. To check an array I use `Array.isArray(x)`, and for `NaN` I use `Number.isNaN(x)`."
*/
console.log("Q4 -> Array.isArray([]):", Array.isArray([]), "| Number.isNaN(NaN):", Number.isNaN(NaN));
