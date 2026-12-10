# 01 — JavaScript Syllabus ([src/app/javascript-fundamentals/](../javascript-fundamentals/))

- **Root Documentation**: [README.md](../javascript-fundamentals/README.md)
- **Totals**: 17 Concept Modules (**125** concept `.js` files) + **25** Interview Preparation files (**50** questions; **151** files total).

---

## Concept Modules

### [01-basics/](../javascript-fundamentals/01-basics/) (4 files)
- [what-is-javascript.js](../javascript-fundamentals/01-basics/what-is-javascript.js) — Role of JS in web & backend
- [engine-and-runtime.js](../javascript-fundamentals/01-basics/engine-and-runtime.js) — V8 engine vs browser/Node runtimes
- [how-js-executes-code.js](../javascript-fundamentals/01-basics/how-js-executes-code.js) — Parsing, compilation, execution
- [strict-mode.js](../javascript-fundamentals/01-basics/strict-mode.js) — `"use strict"` behavior and safety

### [02-variables-and-data-types/](../javascript-fundamentals/02-variables-and-data-types/) (7 files)
- [var-let-const.js](../javascript-fundamentals/02-variables-and-data-types/var-let-const.js) — Declaration, reassignment, scoping
- [data-types.js](../javascript-fundamentals/02-variables-and-data-types/data-types.js) — Primitive & reference types overview
- [primitive-vs-non-primitive.js](../javascript-fundamentals/02-variables-and-data-types/primitive-vs-non-primitive.js) — Stack value vs heap reference
- [typeof-operator.js](../javascript-fundamentals/02-variables-and-data-types/typeof-operator.js) — Type checking quirks (`typeof null`)
- [type-conversion.js](../javascript-fundamentals/02-variables-and-data-types/type-conversion.js) — Explicit conversion (`Number`, `String`, `Boolean`)
- [type-coercion.js](../javascript-fundamentals/02-variables-and-data-types/type-coercion.js) — Implicit coercion rules
- [truthy-and-falsy.js](../javascript-fundamentals/02-variables-and-data-types/truthy-and-falsy.js) — All 7 falsy values & boolean checks

### [03-operators/](../javascript-fundamentals/03-operators/) (4 files)
- [comparison-operators.js](../javascript-fundamentals/03-operators/comparison-operators.js) — Relational & equality comparisons
- [strict-vs-loose-equality.js](../javascript-fundamentals/03-operators/strict-vs-loose-equality.js) — `===` vs `==`
- [logical-and-ternary-operators.js](../javascript-fundamentals/03-operators/logical-and-ternary-operators.js) — `&&`, `||`, `!`, short-circuiting, ternary
- [arithmetic-and-logical-assignment.js](../javascript-fundamentals/03-operators/arithmetic-and-logical-assignment.js) — `%`, `**`, prefix/postfix `++`, `&&=`, `||=`, `??=`

### [04-conditions-and-loops/](../javascript-fundamentals/04-conditions-and-loops/) (6 files)
- [conditional-statements.js](../javascript-fundamentals/04-conditions-and-loops/conditional-statements.js) — `if`/`else`, `switch`
- [for-loop.js](../javascript-fundamentals/04-conditions-and-loops/for-loop.js) — Standard indexed loops
- [while-and-do-while.js](../javascript-fundamentals/04-conditions-and-loops/while-and-do-while.js) — Condition-driven loops
- [for-of-loop.js](../javascript-fundamentals/04-conditions-and-loops/for-of-loop.js) — Iterating iterables (arrays, strings, Maps)
- [for-in-loop.js](../javascript-fundamentals/04-conditions-and-loops/for-in-loop.js) — Iterating object keys & pitfalls
- [break-and-continue.js](../javascript-fundamentals/04-conditions-and-loops/break-and-continue.js) — Loop flow control

### [05-functions/](../javascript-fundamentals/05-functions/) (14 files)
- [function-declaration.js](../javascript-fundamentals/05-functions/function-declaration.js)
- [function-expression.js](../javascript-fundamentals/05-functions/function-expression.js)
- [arrow-functions.js](../javascript-fundamentals/05-functions/arrow-functions.js)
- [parameters-and-arguments.js](../javascript-fundamentals/05-functions/parameters-and-arguments.js)
- [default-parameters.js](../javascript-fundamentals/05-functions/default-parameters.js)
- [rest-parameters.js](../javascript-fundamentals/05-functions/rest-parameters.js)
- [return-statement.js](../javascript-fundamentals/05-functions/return-statement.js)
- [callback-functions.js](../javascript-fundamentals/05-functions/callback-functions.js)
- [higher-order-functions.js](../javascript-fundamentals/05-functions/higher-order-functions.js)
- [callbacks-and-higher-order-functions.js](../javascript-fundamentals/05-functions/callbacks-and-higher-order-functions.js)
- [currying-and-partial-application.js](../javascript-fundamentals/05-functions/currying-and-partial-application.js)
- [pure-and-impure-functions.js](../javascript-fundamentals/05-functions/pure-and-impure-functions.js)
- [iife.js](../javascript-fundamentals/05-functions/iife.js)
- [recursion.js](../javascript-fundamentals/05-functions/recursion.js)

### [06-arrays/](../javascript-fundamentals/06-arrays/) (14 files)
- [creating-and-accessing-arrays.js](../javascript-fundamentals/06-arrays/creating-and-accessing-arrays.js)
- [push-pop-shift-unshift.js](../javascript-fundamentals/06-arrays/push-pop-shift-unshift.js)
- [slice-vs-splice.js](../javascript-fundamentals/06-arrays/slice-vs-splice.js)
- [forEach-method.js](../javascript-fundamentals/06-arrays/forEach-method.js)
- [map-method.js](../javascript-fundamentals/06-arrays/map-method.js)
- [filter-method.js](../javascript-fundamentals/06-arrays/filter-method.js)
- [reduce-method.js](../javascript-fundamentals/06-arrays/reduce-method.js)
- [find-and-findIndex.js](../javascript-fundamentals/06-arrays/find-and-findIndex.js)
- [some-and-every.js](../javascript-fundamentals/06-arrays/some-and-every.js)
- [includes-and-indexOf.js](../javascript-fundamentals/06-arrays/includes-and-indexOf.js)
- [sort-method.js](../javascript-fundamentals/06-arrays/sort-method.js)
- [flat-and-flatMap.js](../javascript-fundamentals/06-arrays/flat-and-flatMap.js)
- [array-iteration-and-copying.js](../javascript-fundamentals/06-arrays/array-iteration-and-copying.js)
- [array-destructuring-and-spread.js](../javascript-fundamentals/06-arrays/array-destructuring-and-spread.js)

### [07-strings/](../javascript-fundamentals/07-strings/) (8 files)
- [string-creation-and-immutability.js](../javascript-fundamentals/07-strings/string-creation-and-immutability.js)
- [template-literals-and-interpolation.js](../javascript-fundamentals/07-strings/template-literals-and-interpolation.js)
- [trim-and-case-methods.js](../javascript-fundamentals/07-strings/trim-and-case-methods.js)
- [includes-startsWith-endsWith.js](../javascript-fundamentals/07-strings/includes-startsWith-endsWith.js)
- [slice-and-substring.js](../javascript-fundamentals/07-strings/slice-and-substring.js)
- [replace-and-replaceAll.js](../javascript-fundamentals/07-strings/replace-and-replaceAll.js)
- [split-and-join.js](../javascript-fundamentals/07-strings/split-and-join.js)
- [string-manipulation-patterns.js](../javascript-fundamentals/07-strings/string-manipulation-patterns.js)

### [08-objects/](../javascript-fundamentals/08-objects/) (13 files)
- [object-creation-and-properties.js](../javascript-fundamentals/08-objects/object-creation-and-properties.js)
- [dot-vs-bracket-notation.js](../javascript-fundamentals/08-objects/dot-vs-bracket-notation.js)
- [computed-properties-and-shorthand.js](../javascript-fundamentals/08-objects/computed-properties-and-shorthand.js)
- [nested-objects.js](../javascript-fundamentals/08-objects/nested-objects.js)
- [object-references.js](../javascript-fundamentals/08-objects/object-references.js)
- [shallow-vs-deep-copy.js](../javascript-fundamentals/08-objects/shallow-vs-deep-copy.js)
- [object-assign-and-spread.js](../javascript-fundamentals/08-objects/object-assign-and-spread.js)
- [object-destructuring.js](../javascript-fundamentals/08-objects/object-destructuring.js)
- [object-keys-values-entries.js](../javascript-fundamentals/08-objects/object-keys-values-entries.js)
- [object-freeze-and-seal.js](../javascript-fundamentals/08-objects/object-freeze-and-seal.js)
- [optional-chaining.js](../javascript-fundamentals/08-objects/optional-chaining.js)
- [nullish-coalescing.js](../javascript-fundamentals/08-objects/nullish-coalescing.js)
- [json-stringify-and-parse.js](../javascript-fundamentals/08-objects/json-stringify-and-parse.js)

### [09-scope-and-hoisting/](../javascript-fundamentals/09-scope-and-hoisting/) (6 files)
- [global-and-function-scope.js](../javascript-fundamentals/09-scope-and-hoisting/global-and-function-scope.js)
- [block-scope.js](../javascript-fundamentals/09-scope-and-hoisting/block-scope.js)
- [lexical-scope-and-scope-chain.js](../javascript-fundamentals/09-scope-and-hoisting/lexical-scope-and-scope-chain.js)
- [hoisting.js](../javascript-fundamentals/09-scope-and-hoisting/hoisting.js)
- [temporal-dead-zone.js](../javascript-fundamentals/09-scope-and-hoisting/temporal-dead-zone.js)
- [execution-context-and-call-stack.js](../javascript-fundamentals/09-scope-and-hoisting/execution-context-and-call-stack.js)

### [10-closures/](../javascript-fundamentals/10-closures/) (3 files)
- [closures-basics.js](../javascript-fundamentals/10-closures/closures-basics.js)
- [practical-closures.js](../javascript-fundamentals/10-closures/practical-closures.js)
- [memory-and-garbage-collection-basics.js](../javascript-fundamentals/10-closures/memory-and-garbage-collection-basics.js)

### [11-this-and-oop/](../javascript-fundamentals/11-this-and-oop/) (7 files)
- [this-keyword-basics.js](../javascript-fundamentals/11-this-and-oop/this-keyword-basics.js)
- [this-in-regular-vs-arrow-functions.js](../javascript-fundamentals/11-this-and-oop/this-in-regular-vs-arrow-functions.js)
- [call-apply-bind.js](../javascript-fundamentals/11-this-and-oop/call-apply-bind.js)
- [constructor-functions-and-new.js](../javascript-fundamentals/11-this-and-oop/constructor-functions-and-new.js)
- [prototypes-and-inheritance.js](../javascript-fundamentals/11-this-and-oop/prototypes-and-inheritance.js)
- [es6-classes.js](../javascript-fundamentals/11-this-and-oop/es6-classes.js)
- [getters-setters-and-private-fields.js](../javascript-fundamentals/11-this-and-oop/getters-setters-and-private-fields.js)

### [12-asynchronous-javascript/](../javascript-fundamentals/12-asynchronous-javascript/) (10 files)
- [sync-vs-async.js](../javascript-fundamentals/12-asynchronous-javascript/sync-vs-async.js)
- [setTimeout-and-setInterval.js](../javascript-fundamentals/12-asynchronous-javascript/setTimeout-and-setInterval.js)
- [callbacks-and-callback-hell.js](../javascript-fundamentals/12-asynchronous-javascript/callbacks-and-callback-hell.js)
- [promises-basics.js](../javascript-fundamentals/12-asynchronous-javascript/promises-basics.js)
- [promise-all.js](../javascript-fundamentals/12-asynchronous-javascript/promise-all.js)
- [promise-allSettled-race-any.js](../javascript-fundamentals/12-asynchronous-javascript/promise-allSettled-race-any.js)
- [async-and-await.js](../javascript-fundamentals/12-asynchronous-javascript/async-and-await.js)
- [error-handling-async-await.js](../javascript-fundamentals/12-asynchronous-javascript/error-handling-async-await.js)
- [event-loop.js](../javascript-fundamentals/12-asynchronous-javascript/event-loop.js)
- [fetch-api-and-abort-controller.js](../javascript-fundamentals/12-asynchronous-javascript/fetch-api-and-abort-controller.js)

### [13-dom-and-browser/](../javascript-fundamentals/13-dom-and-browser/) (9 files)
- [dom-and-selecting-elements.js](../javascript-fundamentals/13-dom-and-browser/dom-and-selecting-elements.js)
- [changing-content-and-styles.js](../javascript-fundamentals/13-dom-and-browser/changing-content-and-styles.js)
- [creating-and-removing-elements.js](../javascript-fundamentals/13-dom-and-browser/creating-and-removing-elements.js)
- [event-listeners-and-event-object.js](../javascript-fundamentals/13-dom-and-browser/event-listeners-and-event-object.js)
- [event-bubbling-and-capturing.js](../javascript-fundamentals/13-dom-and-browser/event-bubbling-and-capturing.js)
- [event-delegation.js](../javascript-fundamentals/13-dom-and-browser/event-delegation.js)
- [forms-and-preventDefault.js](../javascript-fundamentals/13-dom-and-browser/forms-and-preventDefault.js)
- [web-storage-and-cookies.js](../javascript-fundamentals/13-dom-and-browser/web-storage-and-cookies.js)
- [cors-csrf-and-script-loading.js](../javascript-fundamentals/13-dom-and-browser/cors-csrf-and-script-loading.js)

### [14-modern-javascript-es6-plus/](../javascript-fundamentals/14-modern-javascript-es6-plus/) (4 files)
- [es6-plus-essentials.js](../javascript-fundamentals/14-modern-javascript-es6-plus/es6-plus-essentials.js)
- [map-data-structure.js](../javascript-fundamentals/14-modern-javascript-es6-plus/map-data-structure.js)
- [set-data-structure.js](../javascript-fundamentals/14-modern-javascript-es6-plus/set-data-structure.js)
- [modern-array-object-helpers.js](../javascript-fundamentals/14-modern-javascript-es6-plus/modern-array-object-helpers.js)

### [15-error-handling/](../javascript-fundamentals/15-error-handling/) (3 files)
- [types-of-errors.js](../javascript-fundamentals/15-error-handling/types-of-errors.js)
- [try-catch-finally-and-throw.js](../javascript-fundamentals/15-error-handling/try-catch-finally-and-throw.js)
- [custom-errors-and-best-practices.js](../javascript-fundamentals/15-error-handling/custom-errors-and-best-practices.js)

### [16-modules-and-environment/](../javascript-fundamentals/16-modules-and-environment/) (5 files)
- [es-modules-vs-commonjs.js](../javascript-fundamentals/16-modules-and-environment/es-modules-vs-commonjs.js)
- [dynamic-imports-and-reexports.js](../javascript-fundamentals/16-modules-and-environment/dynamic-imports-and-reexports.js)
- [browser-vs-nodejs.js](../javascript-fundamentals/16-modules-and-environment/browser-vs-nodejs.js)
- [npm-and-package-json.js](../javascript-fundamentals/16-modules-and-environment/npm-and-package-json.js)
- [environment-variables.js](../javascript-fundamentals/16-modules-and-environment/environment-variables.js)

### [17-practical-javascript/](../javascript-fundamentals/17-practical-javascript/) (8 files)
- [debouncing.js](../javascript-fundamentals/17-practical-javascript/debouncing.js)
- [throttling.js](../javascript-fundamentals/17-practical-javascript/throttling.js)
- [deep-cloning-approaches.js](../javascript-fundamentals/17-practical-javascript/deep-cloning-approaches.js)
- [data-transformation.js](../javascript-fundamentals/17-practical-javascript/data-transformation.js)
- [searching-filtering-sorting.js](../javascript-fundamentals/17-practical-javascript/searching-filtering-sorting.js)
- [form-validation.js](../javascript-fundamentals/17-practical-javascript/form-validation.js)
- [working-with-api-data.js](../javascript-fundamentals/17-practical-javascript/working-with-api-data.js)
- [performance-and-security-basics.js](../javascript-fundamentals/17-practical-javascript/performance-and-security-basics.js)

---

## Interview Preparation ([INTERVIEW-PREPARATION/](../javascript-fundamentals/INTERVIEW-PREPARATION/), 25 files, 50 questions)
- [01-arrays-basics.js](../javascript-fundamentals/INTERVIEW-PREPARATION/01-arrays-basics.js) — Largest & second largest number, reverse array in place
- [02-arrays-duplicates.js](../javascript-fundamentals/INTERVIEW-PREPARATION/02-arrays-duplicates.js) — Remove duplicates, find duplicate elements
- [03-arrays-missing-and-pairs.js](../javascript-fundamentals/INTERVIEW-PREPARATION/03-arrays-missing-and-pairs.js) — Missing number (1 to n), Two Sum
- [04-arrays-manipulation.js](../javascript-fundamentals/INTERVIEW-PREPARATION/04-arrays-manipulation.js) — Move zeros to end, rotate array by k positions
- [05-arrays-advanced.js](../javascript-fundamentals/INTERVIEW-PREPARATION/05-arrays-advanced.js) — Merge two sorted arrays, maximum subarray sum (Kadane)
- [06-strings-basics.js](../javascript-fundamentals/INTERVIEW-PREPARATION/06-strings-basics.js) — Reverse string, palindrome check
- [07-strings-counting.js](../javascript-fundamentals/INTERVIEW-PREPARATION/07-strings-counting.js) — Count vowels & consonants, most frequent character
- [08-strings-anagrams.js](../javascript-fundamentals/INTERVIEW-PREPARATION/08-strings-anagrams.js) — Valid anagram, group anagrams
- [09-strings-characters.js](../javascript-fundamentals/INTERVIEW-PREPARATION/09-strings-characters.js) — First non-repeating character, longest substring without repeating characters
- [10-strings-transform.js](../javascript-fundamentals/INTERVIEW-PREPARATION/10-strings-transform.js) — Reverse words in a sentence, capitalize first letter of each word
- [11-strings-compression-and-brackets.js](../javascript-fundamentals/INTERVIEW-PREPARATION/11-strings-compression-and-brackets.js) — String compression, valid parentheses
- [12-numbers-basics.js](../javascript-fundamentals/INTERVIEW-PREPARATION/12-numbers-basics.js) — FizzBuzz, sum of digits & reverse number
- [13-numbers-primes.js](../javascript-fundamentals/INTERVIEW-PREPARATION/13-numbers-primes.js) — Prime check, Sieve of Eratosthenes
- [14-numbers-sequences.js](../javascript-fundamentals/INTERVIEW-PREPARATION/14-numbers-sequences.js) — Fibonacci (loop, recursion, memoized), factorial (loop & recursion)
- [15-numbers-math.js](../javascript-fundamentals/INTERVIEW-PREPARATION/15-numbers-math.js) — GCD & LCM, palindrome & Armstrong number
- [16-objects-basics.js](../javascript-fundamentals/INTERVIEW-PREPARATION/16-objects-basics.js) — Frequency counter (object/Map), sort array of objects
- [17-objects-advanced.js](../javascript-fundamentals/INTERVIEW-PREPARATION/17-objects-advanced.js) — Deep clone, deep equality check
- [18-flatten.js](../javascript-fundamentals/INTERVIEW-PREPARATION/18-flatten.js) — Flatten nested array, flatten nested object
- [19-array-utilities.js](../javascript-fundamentals/INTERVIEW-PREPARATION/19-array-utilities.js) — Chunk array, intersection of two arrays
- [20-polyfills-array-methods.js](../javascript-fundamentals/INTERVIEW-PREPARATION/20-polyfills-array-methods.js) — Polyfills for `map()`, `filter()`, and `reduce()`
- [21-polyfills-function-and-promise.js](../javascript-fundamentals/INTERVIEW-PREPARATION/21-polyfills-function-and-promise.js) — Polyfills for `bind()`, `call()`, `apply()`, and `Promise.all()`
- [22-functions-debounce-throttle.js](../javascript-fundamentals/INTERVIEW-PREPARATION/22-functions-debounce-throttle.js) — Debounce and Throttle
- [23-functions-currying-memoization.js](../javascript-fundamentals/INTERVIEW-PREPARATION/23-functions-currying-memoization.js) — Currying and Memoization
- [24-closures-and-async.js](../javascript-fundamentals/INTERVIEW-PREPARATION/24-closures-and-async.js) — Closure-based counter / private variables, Event loop output order
- [25-searching-and-sorting.js](../javascript-fundamentals/INTERVIEW-PREPARATION/25-searching-and-sorting.js) — Binary search, Merge sort

