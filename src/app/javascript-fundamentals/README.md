# JavaScript Learning & Interview Preparation Library

A complete, practical JavaScript learning system designed for a developer with **~1 year of experience** preparing for technical interviews and job switches (Frontend, React, Next.js, and Node.js).

Every concept has its **own dedicated, runnable `.js` file** written in clear, simple English with:
- What it is & why we need it
- Real-life analogy
- Syntax + beginner and real-world developer examples
- Step-by-step execution & expected output
- Common mistakes (incorrect vs. correct)
- Interview points, quick revision, and practice questions

> **Note on `Variables.js`:** [Variables.js](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/javascript-fundamentals/Variables.js) is the original React component imported by `src/app/page.tsx` and is preserved intact so the Next.js app continues working.

---

## Recommended Learning Order & Roadmap

Follow the folders in order (`01` → `17`), then practice `INTERVIEW-PREPARATION/`:

| Phase | Folder | Focus |
| :--- | :--- | :--- |
| **1. Core Foundations** | [01-basics](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/javascript-fundamentals/01-basics) | How JS works, engine & runtime, strict mode |
| **2. Data & Operators** | [02-variables-and-data-types](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/javascript-fundamentals/02-variables-and-data-types), [03-operators](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/javascript-fundamentals/03-operators), [04-conditions-and-loops](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/javascript-fundamentals/04-conditions-and-loops) | `var`/`let`/`const`, types, coercion, `===` vs `==`, loops |
| **3. Functions & Data Structures** | [05-functions](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/javascript-fundamentals/05-functions), [06-arrays](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/javascript-fundamentals/06-arrays), [07-strings](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/javascript-fundamentals/07-strings), [08-objects](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/javascript-fundamentals/08-objects) | Arrows, callbacks, `map`/`filter`/`reduce`, destructuring, shallow vs deep copy, `?.` & `??` |
| **4. Under the Hood** | [09-scope-and-hoisting](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/javascript-fundamentals/09-scope-and-hoisting), [10-closures](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/javascript-fundamentals/10-closures), [11-this-and-oop](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/javascript-fundamentals/11-this-and-oop) | Scope chain, TDZ, closures, `this`, `call`/`apply`/`bind`, prototypes, classes |
| **5. Async JS** | [12-asynchronous-javascript](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/javascript-fundamentals/12-asynchronous-javascript) | Promises, `Promise.all`/`allSettled`/`race`/`any`, `async/await`, Event Loop, `fetch`, `AbortController` |
| **6. Browser, Modern JS & Production** | [13-dom-and-browser](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/javascript-fundamentals/13-dom-and-browser), [14-modern-javascript-es6-plus](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/javascript-fundamentals/14-modern-javascript-es6-plus), [15-error-handling](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/javascript-fundamentals/15-error-handling), [16-modules-and-environment](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/javascript-fundamentals/16-modules-and-environment), [17-practical-javascript](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/javascript-fundamentals/17-practical-javascript) | DOM events, delegation, storage, `Set`/`Map`, errors, ESM vs CJS, debounce/throttle, security |
| **7. Interview Prep** | [INTERVIEW-PREPARATION](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/javascript-fundamentals/INTERVIEW-PREPARATION) | 16 Q&A topic files, 20 coding problems, real-world scenarios |

---

## How to Study & Practice

1. **Read one file at a time (10–15 mins):** Read sections A–D to build intuition before looking at syntax.
2. **Run every file with Node.js:**
   ```bash
   node src/app/javascript-fundamentals/09-scope-and-hoisting/hoisting.js
   ```
   (Even browser DOM files include a safe Node.js simulation so every concept file runs cleanly!)
3. **Predict before running:** Cover the expected output, trace the code line by line, then run `node` to check your prediction.
4. **Solve the 2 practice questions (Section L)** at the bottom of each file without looking back.

---

## How to Revise for Interviews

1. **Concept Comparison Mastery:** Review the high-frequency pairs:
   - `var` vs `let` vs `const` | `==` vs `===` vs `Object.is()` | `null` vs `undefined`
   - `map` vs `forEach` | `map` vs `filter` vs `reduce` | `slice` vs `splice`
   - Regular vs Arrow functions | `call` vs `apply` vs `bind` | Shallow vs Deep copy
   - `Promise.all` vs `allSettled` vs `race` vs `any` | Microtask vs Macrotask Queue
   - `localStorage` vs `sessionStorage` vs Cookies | Event Bubbling vs Capturing & Delegation
2. **Speakable Answers:** Use `INTERVIEW-PREPARATION/01`–`15` and practice saying each short interview-ready answer out loud in 30–45 seconds.
3. **Output & Coding Drills:** Practice `16-output-based-questions.js`, `17-coding-problems-arrays-strings.js`, `18-coding-problems-practical-polyfills.js`, and `19-real-world-scenarios.js` on a blank file without autocomplete.

---

## Progress Checklist

### 01 - Basics
- [ ] `what-is-javascript.js`
- [ ] `engine-and-runtime.js`
- [ ] `how-js-executes-code.js`
- [ ] `strict-mode.js`

### 02 - Variables & Data Types
- [ ] `var-let-const.js`
- [ ] `data-types.js`
- [ ] `primitive-vs-non-primitive.js`
- [ ] `typeof-operator.js`
- [ ] `type-conversion.js`
- [ ] `type-coercion.js`
- [ ] `truthy-and-falsy.js`

### 03 - Operators
- [ ] `comparison-operators.js`
- [ ] `strict-vs-loose-equality.js`
- [ ] `logical-and-ternary-operators.js`

### 04 - Conditions & Loops
- [ ] `conditional-statements.js`
- [ ] `for-loop.js`
- [ ] `while-and-do-while.js`
- [ ] `for-of-loop.js`
- [ ] `for-in-loop.js`
- [ ] `break-and-continue.js`

### 05 - Functions
- [ ] `function-declaration.js`
- [ ] `function-expression.js`
- [ ] `arrow-functions.js`
- [ ] `parameters-and-arguments.js`
- [ ] `default-parameters.js`
- [ ] `rest-parameters.js`
- [ ] `return-statement.js`
- [ ] `callback-functions.js`
- [ ] `higher-order-functions.js`
- [ ] `iife.js`
- [ ] `pure-and-impure-functions.js`
- [ ] `recursion.js`

### 06 - Arrays
- [ ] `creating-and-accessing-arrays.js`
- [ ] `push-pop-shift-unshift.js`
- [ ] `slice-vs-splice.js`
- [ ] `forEach-method.js`
- [ ] `map-method.js`
- [ ] `filter-method.js`
- [ ] `reduce-method.js`
- [ ] `find-and-findIndex.js`
- [ ] `some-and-every.js`
- [ ] `includes-and-indexOf.js`
- [ ] `sort-method.js`
- [ ] `flat-and-flatMap.js`
- [ ] `array-destructuring-and-spread.js`
- [ ] `array-iteration-and-copying.js`

### 07 - Strings
- [ ] `string-creation-and-immutability.js`
- [ ] `template-literals-and-interpolation.js`
- [ ] `split-and-join.js`
- [ ] `slice-and-substring.js`
- [ ] `trim-and-case-methods.js`
- [ ] `replace-and-replaceAll.js`
- [ ] `includes-startsWith-endsWith.js`
- [ ] `string-manipulation-patterns.js`

### 08 - Objects
- [ ] `object-creation-and-properties.js`
- [ ] `dot-vs-bracket-notation.js`
- [ ] `nested-objects.js`
- [ ] `object-destructuring.js`
- [ ] `object-keys-values-entries.js`
- [ ] `object-assign-and-spread.js`
- [ ] `optional-chaining.js`
- [ ] `nullish-coalescing.js`
- [ ] `computed-properties-and-shorthand.js`
- [ ] `object-references.js`
- [ ] `shallow-vs-deep-copy.js`
- [ ] `object-freeze-and-seal.js`
- [ ] `json-stringify-and-parse.js`

### 09 - Scope & Hoisting
- [ ] `global-and-function-scope.js`
- [ ] `block-scope.js`
- [ ] `lexical-scope-and-scope-chain.js`
- [ ] `hoisting.js`
- [ ] `temporal-dead-zone.js`
- [ ] `execution-context-and-call-stack.js`

### 10 - Closures & Memory
- [ ] `closures-basics.js`
- [ ] `practical-closures.js`
- [ ] `memory-and-garbage-collection-basics.js`

### 11 - `this` & OOP
- [ ] `this-keyword-basics.js`
- [ ] `this-in-regular-vs-arrow-functions.js`
- [ ] `call-apply-bind.js`
- [ ] `constructor-functions-and-new.js`
- [ ] `prototypes-and-inheritance.js`
- [ ] `es6-classes.js`
- [ ] `getters-setters-and-private-fields.js`

### 12 - Asynchronous JavaScript
- [ ] `sync-vs-async.js`
- [ ] `setTimeout-and-setInterval.js`
- [ ] `callbacks-and-callback-hell.js`
- [ ] `promises-basics.js`
- [ ] `promise-all.js`
- [ ] `promise-allSettled-race-any.js`
- [ ] `async-and-await.js`
- [ ] `error-handling-async-await.js`
- [ ] `event-loop.js`
- [ ] `fetch-api-and-abort-controller.js`

### 13 - DOM & Browser
- [ ] `dom-and-selecting-elements.js`
- [ ] `changing-content-and-styles.js`
- [ ] `creating-and-removing-elements.js`
- [ ] `event-listeners-and-event-object.js`
- [ ] `event-bubbling-and-capturing.js`
- [ ] `event-delegation.js`
- [ ] `forms-and-preventDefault.js`
- [ ] `web-storage-and-cookies.js`

### 14 - Modern JavaScript (ES6+)
- [ ] `es6-plus-essentials.js`
- [ ] `set-data-structure.js`
- [ ] `map-data-structure.js`
- [ ] `modern-array-object-helpers.js`

### 15 - Error Handling
- [ ] `types-of-errors.js`
- [ ] `try-catch-finally-and-throw.js`
- [ ] `custom-errors-and-best-practices.js`

### 16 - Modules & Environment
- [ ] `browser-vs-nodejs.js`
- [ ] `es-modules-vs-commonjs.js`
- [ ] `npm-and-package-json.js`
- [ ] `environment-variables.js`

### 17 - Practical JavaScript
- [ ] `debouncing.js`
- [ ] `throttling.js`
- [ ] `data-transformation.js`
- [ ] `searching-filtering-sorting.js`
- [ ] `working-with-api-data.js`
- [ ] `form-validation.js`
- [ ] `deep-cloning-approaches.js`
- [ ] `performance-and-security-basics.js`

### INTERVIEW-PREPARATION
- [ ] `01-javascript-fundamentals-questions.js` through `15-error-handling-and-modules-questions.js`
- [ ] `16-output-based-questions.js`
- [ ] `17-coding-problems-arrays-strings.js` (Problems 1–12)
- [ ] `18-coding-problems-practical-polyfills.js` (Problems 13–20)
- [ ] `19-real-world-scenarios.js`
