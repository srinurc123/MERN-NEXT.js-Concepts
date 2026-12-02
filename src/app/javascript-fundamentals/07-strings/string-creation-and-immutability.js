/*
  =============================================================================
  A. CONCEPT NAME: String Creation and Immutability
  =============================================================================
*/

/*
  =============================================================================
  B. WHAT IS IT?
  =============================================================================
  A String in JavaScript is a sequence of characters (letters, digits, symbols,
  spaces, emojis) used to represent text.

  Strings are a PRIMITIVE data type in JavaScript (not an object or array, even
  though they share a few similar features like `.length` and `[index]`).

  Immutability ("cannot be changed") means that once a string is created in
  memory, its characters CANNOT be modified in place. Any operation that looks
  like it changes a string actually creates and returns a BRAND-NEW string.

  Three ways to create strings:
  1. Single quotes:   'hello'
  2. Double quotes:   "hello"
  3. Backticks:       `hello` (Template literals - support interpolation & multi-line)
  (Note: `new String("hello")` creates a String wrapper object, which you should
  avoid in real code because it behaves strangely in `===` and `typeof` checks.)
*/

/*
  =============================================================================
  C. WHY DO WE NEED IT?
  =============================================================================
  Almost every app works heavily with text: usernames, emails, URLs, API JSON
  keys, error messages, search queries, and UI labels.

  Why did JavaScript make strings immutable?
  1. Predictability & Safety: If you pass a user's `email` or `apiEndpoint`
     string into a helper function, you are 100% sure that function cannot
     secretly mutate the original string variable.
  2. Memory & Performance (String Interning): JS engines (like V8 in Chrome
     and Node.js) can safely share or cache identical strings in memory because
     they can never change.
  3. React / Next.js State Updates: React compares primitive state values by
     value (`Object.is`). Because strings are immutable primitives, changing text
     in an input always produces a new string, making state change detection
     fast and bug-free.
*/

/*
  =============================================================================
  D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
  =============================================================================
  Think of a string like a printed book page (or a stone engraving).
  Once the ink is printed on page 5, you cannot magically morph the letter "J"
  into "M" inside that exact printed sheet without damaging it.

  Instead, if you want to fix a typo, you print a NEW corrected page and throw
  away (or replace your reference to) the old page.

  In JavaScript:
  let name = "Jark";
  name[0] = "M"; // Does NOTHING! The printed page stays "Jark".
  name = "M" + name.slice(1); // Prints a NEW string "Mark" and reassigns `name`.
*/

/*
  =============================================================================
  E. SYNTAX
  =============================================================================
  // 1. Creation
  const single = 'Hello';
  const double = "World";
  const backtick = `Hello, ${double}!`;

  // 2. Reading length (number of UTF-16 code units)
  single.length; // 5

  // 3. Indexing (0-based position reading)
  single[0];               // 'H' (first character)
  single[single.length - 1]; // 'o' (last character)

  // 4. Reassigning a `let` variable (creates a NEW string; does NOT mutate)
  let greeting = "hi";
  greeting = greeting + "!"; // "hi!"
*/

/*
  =============================================================================
  F. EXAMPLES
  =============================================================================
*/

// Example 1: Beginner-Friendly - Creation, .length, Indexing, and Immutability
function basicStringCreationAndImmutability() {
  console.log("--- Example 1: Basic String Creation & Immutability ---");

  // Single quotes, double quotes, and backticks all produce primitive strings
  const firstName = 'Aarav';
  const lastName = "Sharma";
  const role = `Frontend Developer`;

  console.log("Types:", typeof firstName, typeof lastName, typeof role);

  // `.length` tells us how many characters (UTF-16 code units) are in the string
  console.log("firstName length:", firstName.length);

  // Indexing starts at 0. Last character is at `length - 1`.
  console.log("First char:", firstName[0]);
  console.log("Last char:", firstName[firstName.length - 1]);
  console.log("Out-of-bounds index:", firstName[99]); // undefined

  // Trying to mutate a character directly by index FAILS silently in non-strict mode
  // (and throws a TypeError in strict mode — shown in Common Mistakes below!).
  let city = "bumbai";
  city[0] = "M";
  console.log("After city[0] = 'M', city is still:", city);

  // Correct way: build a NEW string and reassign the variable
  const fixedCity = "M" + city.slice(1);
  console.log("New corrected string:", fixedCity);
  console.log("Original city variable unchanged:", city);
}

// Example 2: Practical Real-World Developer Example - Sanitizing & Building Immutable Display Badges
function realWorldImmutableUserHandle() {
  console.log("\n--- Example 2: Practical Developer Example (User Handle Formatter) ---");

  // Suppose a user submits a raw username from a React/Next.js signup form
  const rawInput = "dev_Priya";

  // Helper function that attempts to normalize a handle without affecting caller's variable
  function formatPublicHandle(handle) {
    // Strings are passed by value, and immutable: calling `.toLowerCase()`
    // creates a brand-new string and leaves `rawInput` completely untouched.
    const normalized = "@" + handle.toLowerCase();
    return normalized;
  }

  const publicHandle = formatPublicHandle(rawInput);

  console.log("Original rawInput:", rawInput);       // Still "dev_Priya"
  console.log("Formatted publicHandle:", publicHandle); // "@dev_priya"
  console.log("First character of handle:", publicHandle[0]);
  console.log("Handle length:", publicHandle.length);

  // Escaping quotes when single and double quotes appear inside strings
  const bioMessage = 'Priya said, "I\'m learning JavaScript strings!"';
  console.log("Escaped bioMessage:", bioMessage);
}

/*
  =============================================================================
  G. STEP-BY-STEP EXECUTION
  =============================================================================
  Let's trace `basicStringCreationAndImmutability()` line by line:
  1. `firstName`, `lastName`, `role` are initialized as primitive `"string"` values.
  2. `typeof` confirms all three quote styles produce `"string"`.
  3. `firstName.length` reads the length property on `"Aarav"` -> `5`.
  4. `firstName[0]` accesses index 0 -> `"A"`.
  5. `firstName[firstName.length - 1]` evaluates `firstName[4]` -> `"v"`.
  6. `firstName[99]` is past the end of the string -> returns `undefined`.
  7. `let city = "bumbai";` stores `"bumbai"` in memory.
  8. `city[0] = "M"` attempts to overwrite index 0. Because strings are immutable:
     - In non-strict mode, JS ignores the assignment silently (`city` stays `"bumbai"`).
     - In `"use strict"` mode (like ES Modules / Next.js files), JS throws a `TypeError`.
  9. `"M" + city.slice(1)` creates a NEW string `"Mumbai"` by taking `"M"` and
     concatenating `"umbai"` (`city.slice(1)`). `city` itself remains `"bumbai"`.

  Expected Output (when running `node string-creation-and-immutability.js`):
  --- Example 1: Basic String Creation & Immutability ---
  Types: string string string
  firstName length: 5
  First char: A
  Last char: v
  Out-of-bounds index: undefined
  After city[0] = 'M', city is still: bumbai
  New corrected string: Mumbai
  Original city variable unchanged: bumbai

  --- Example 2: Practical Developer Example (User Handle Formatter) ---
  Original rawInput: dev_Priya
  Formatted publicHandle: @dev_priya
  First character of handle: @
  Handle length: 10
  Escaped bioMessage: Priya said, "I'm learning JavaScript strings!"
*/

/*
  =============================================================================
  H. COMMON MISTAKES
  =============================================================================
*/
function commonMistakesDemo() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Trying to modify a string in place using index assignment
  // In strict mode (ES modules, TypeScript, Next.js), this crashes with TypeError!
  // Let's simulate strict mode behavior explicitly:
  const strictFail = (function () {
    "use strict";
    let word = "cat";
    try {
      word[0] = "b"; // WRONG: cannot mutate a string index
    } catch (err) {
      console.log("Mistake 1 Caught Error:", err.name, "-", err.message);
    }
    return word;
  })();
  console.log("Mistake 1 word remained:", strictFail);
  // Correct: create a new string: `const fixed = "b" + "cat".slice(1);` -> "bat"

  // Mistake 2: Calling string methods and ignoring the return value
  let status = "pending";
  status.toUpperCase(); // WRONG: does NOT modify `status`, return value is thrown away!
  console.log("Mistake 2 (forgot assignment):", status); // Still "pending"

  status = status.toUpperCase(); // CORRECT: capture the new returned string
  console.log("Mistake 2 (fixed with reassignment):", status); // "PENDING"

  // Mistake 3: Using `new String("abc")` instead of primitive `"abc"`
  const primitiveStr = "abc";
  const objectStr = new String("abc");
  console.log("typeof primitiveStr:", typeof primitiveStr); // "string"
  console.log("typeof objectStr:", typeof objectStr);       // "object" (Trap!)
  console.log("primitiveStr === objectStr:", primitiveStr === objectStr); // false!

  // Mistake 4: Assuming `.length` always equals visible character count for emojis
  const emoji = "🚀";
  console.log("Rocket emoji .length:", emoji.length); // 2 (surrogate pair in UTF-16)
}

/*
  =============================================================================
  I. WHEN SHOULD I USE IT?
  =============================================================================
  - Use single quotes `'...'` or double quotes `"..."` consistently (usually
    enforced by Prettier/ESLint in your project) for plain, static text.
  - Use backticks `` `...` `` whenever you need `${variables}` or multi-line text.
  - Use `str[i]` (or `str.at(i)`) ONLY to READ a character, never to write one.
  - Whenever you transform a string (`.trim()`, `.toUpperCase()`, `.replace()`),
    ALWAYS store or return the new result!
*/

/*
  =============================================================================
  J. IMPORTANT INTERVIEW POINTS
  =============================================================================
  1. "Are strings primitive or objects in JS? Then why can we call `'abc'.toUpperCase()`?"
     -> Strings are PRIMITIVES. When you access `.length` or call a method on a
        primitive string, JS temporarily wraps it in a `String` object behind the
        scenes (called "autoboxing"), runs the method, and discards the wrapper.
  2. "What happens if you do `str[0] = 'X'`?"
     -> In non-strict mode, it fails silently and leaves `str` unchanged.
        In strict mode (ES modules / `'use strict'`), it throws a `TypeError`.
  3. "Why does `'🚀'.length` return `2` instead of `1`?"
     -> JavaScript strings use UTF-16 encoding. Most common characters take 1 code
        unit (16 bits), while many emojis take 2 code units (a surrogate pair).
        To count true Unicode code points safely, use `[...'🚀'].length` (which is `1`).
  4. "Difference between `String(x)` and `new String(x)`?"
     -> `String(123)` converts `123` to a primitive `"123"`. `new String(123)`
        creates an object wrapper whose `typeof` is `"object"` and is always truthy
        (even `Boolean(new String(""))` is `true`!).
*/

/*
  =============================================================================
  K. QUICK REVISION
  =============================================================================
  - Strings are immutable primitives: once created, characters cannot be edited in place.
  - Create strings with `'...'`, `"..."`, or `` `...` ``; avoid `new String(...)`.
  - `.length` returns UTF-16 code unit count; `str[0]` reads the first character.
  - Every string method returns a NEW string — always assign or return the result.
  - `str[i] = 'x'` silently fails in sloppy mode and throws `TypeError` in strict mode.
*/

/*
  =============================================================================
  L. PRACTICE QUESTIONS
  =============================================================================
  Q1. Write a function `swapFirstAndLast(str)` that takes a string (length >= 2)
      and returns a new string with the first and last characters swapped.
      Example: `swapFirstAndLast("hello")` -> `"oellh"`.
      Hint: Remember strings are immutable! Use `str[str.length - 1]`, `str.slice(1, -1)`,
      and `str[0]`.

  Q2. What will the following code log, and why?
      let a = "hello";
      let b = a;
      a = a + " world";
      console.log(b);
      Expected answer: `"hello"`, because strings are immutable primitives copied
      by value; reassigning `a` creates a new string and does not affect `b`.

  Q3. Count the actual visible characters (code points) in `"Hi 👋🏼!"` vs `.length`.
      Hint: Try `Array.from("Hi 👋🏼!")` vs `"Hi 👋🏼!".length` and observe why
      skin-tone emojis can have multiple code points!
*/

// =============================================================================
// RUN ALL EXAMPLES
// =============================================================================
basicStringCreationAndImmutability();
realWorldImmutableUserHandle();
commonMistakesDemo();
