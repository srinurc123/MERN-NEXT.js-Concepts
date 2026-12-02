/*
  =============================================================================
  A. CONCEPT NAME: split and join (String <-> Array Conversion)
  =============================================================================
*/

/*
  =============================================================================
  B. WHAT IS IT?
  =============================================================================
  `str.split(separator, limit)` is a STRING method that cuts a string into
  pieces wherever `separator` appears and returns an ARRAY of substrings.

  `arr.join(separator)` is an ARRAY method (the exact reverse!) that glues all
  elements of an array back together into a SINGLE STRING, placing `separator`
  between each element.

  Together, `split` and `join` form the classic bridge:
  String  ---(.split)--->  Array  ---(transform)--->  Array  ---(.join)--->  String
*/

/*
  =============================================================================
  C. WHY DO WE NEED IT?
  =============================================================================
  Because strings are immutable and lack array methods like `.map()`, `.filter()`,
  `.reverse()`, or `.sort()`, developers frequently convert a string into an
  array using `.split()`, manipulate the array, and glue it back with `.join()`.

  Real project usage:
  - Parsing CSV rows (`"101,Laptop,55000".split(",")`)
  - Extracting URL path segments (`"/dashboard/settings/profile".split("/")`)
  - Reversing words in a sentence or checking palindromes
  - Building Tailwind class lists or breadcrumbs (`["Home", "Docs", "Strings"].join(" / ")`)
  - Normalizing extra whitespace (`text.trim().split(/\s+/).join(" ")`)
*/

/*
  =============================================================================
  D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
  =============================================================================
  Imagine a long train made of connected coaches: `"Engine-Coach1-Coach2"`.
  - `.split("-")` unhooks the train wherever there is a `"-"` coupling, giving
    you a list of individual coaches: `["Engine", "Coach1", "Coach2"]`.
  - Now you can easily reorder, remove, or paint those coaches!
  - `.join(" | ")` hooks them back together into one train using `" | "` as the
    new coupling: `"Engine | Coach1 | Coach2"`.
*/

/*
  =============================================================================
  E. SYNTAX
  =============================================================================
  // 1. String -> Array
  str.split(separator)
  str.split(separator, limit)   // Optional: stop after `limit` pieces
  str.split("")                 // Splits into individual UTF-16 characters
  str.split()                   // No argument -> returns [str] (1-element array)

  // 2. Array -> String
  arr.join(separator)
  arr.join()                    // Default separator is a comma ","!
  arr.join("")                  // Joins with nothing in between
*/

/*
  =============================================================================
  F. EXAMPLES
  =============================================================================
*/

// Example 1: Beginner-Friendly - Splitting Words, Characters, and Joining Back
function basicSplitAndJoin() {
  console.log("--- Example 1: Basic split() & join() ---");

  const sentence = "JavaScript makes web apps interactive";

  // Split by single space -> array of words
  const words = sentence.split(" ");
  console.log("Words array:", words);
  console.log("Word count:", words.length);

  // Join words with a hyphen
  const hyphenated = words.join("-");
  console.log("Joined with hyphen:", hyphenated);

  // Reverse the order of words without changing letters inside each word
  const reversedSentence = sentence.split(" ").reverse().join(" ");
  console.log("Reversed words:", reversedSentence);

  // Split with a limit (useful when you only need the first N parts)
  const firstTwoWords = sentence.split(" ", 2);
  console.log("With limit=2:", firstTwoWords);
}

// Example 2: Practical Real-World Developer Example - CSV Parser & URL Breadcrumb Builder
function realWorldCsvAndBreadcrumbs() {
  console.log("\n--- Example 2: CSV Row Parser & URL Breadcrumb Builder ---");

  // Part A: Parsing CSV lines (e.g., from an uploaded file in Node.js or browser)
  const csvRow = "EMP-42,Neha Verma,Senior Engineer,Bengaluru";
  const [id, fullName, title, city] = csvRow.split(",");
  console.log(`Parsed Employee -> ID: ${id} | Name: ${fullName} | Role: ${title} (${city})`);

  // Part B: Turning a Next.js route pathname into human-readable breadcrumbs
  const pathname = "/courses/javascript-fundamentals/split-and-join";

  // `.split("/")` produces `["", "courses", "javascript-fundamentals", "split-and-join"]`
  // Notice the leading empty string "" before the first "/"! We filter it out.
  const segments = pathname.split("/").filter(Boolean);

  const formattedSegments = segments.map((segment) =>
    segment
      .split("-")
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join(" ")
  );

  const breadcrumb = formattedSegments.join(" > ");
  console.log("Pathname:", pathname);
  console.log("Breadcrumb:", breadcrumb);
}

/*
  =============================================================================
  G. STEP-BY-STEP EXECUTION
  =============================================================================
  Let's trace `reversedSentence = sentence.split(" ").reverse().join(" ")`:
  1. `sentence` is `"JavaScript makes web apps interactive"`.
  2. `.split(" ")` scans for `" "` and splits into:
     `["JavaScript", "makes", "web", "apps", "interactive"]`.
  3. `.reverse()` reverses that temporary array in place into:
     `["interactive", "apps", "web", "makes", "JavaScript"]`.
  4. `.join(" ")` glues the array items back into one string separated by `" "`:
     `"interactive apps web makes JavaScript"`.
  5. Original `sentence` is untouched because strings are immutable.

  Expected Output (when running `node split-and-join.js`):
  --- Example 1: Basic split() & join() ---
  Words array: [ 'JavaScript', 'makes', 'web', 'apps', 'interactive' ]
  Word count: 5
  Joined with hyphen: JavaScript-makes-web-apps-interactive
  Reversed words: interactive apps web makes JavaScript
  With limit=2: [ 'JavaScript', 'makes' ]

  --- Example 2: CSV Row Parser & URL Breadcrumb Builder ---
  Parsed Employee -> ID: EMP-42 | Name: Neha Verma | Role: Senior Engineer (Bengaluru)
  Pathname: /courses/javascript-fundamentals/split-and-join
  Breadcrumb: Courses > Javascript Fundamentals > Split And Join
*/

/*
  =============================================================================
  H. COMMON MISTAKES
  =============================================================================
*/
function commonMistakesDemo() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Calling `.join()` without arguments (defaults to ","!)
  const letters = ["c", "o", "d", "e"];
  console.log("Mistake 1 (.join() no args):", letters.join());   // "c,o,d,e" (Surprise!)
  console.log("Mistake 1 (.join('') fixed):", letters.join("")); // "code"

  // Mistake 2: Splitting messy user input on `" "` when there are multiple spaces
  const messy = "hello   world";
  console.log("Mistake 2 (.split(' ')):", messy.split(" "));      // ["hello", "", "", "world"]
  console.log("Mistake 2 (regex /\\s+/):", messy.trim().split(/\s+/)); // ["hello", "world"]

  // Mistake 3: Splitting on `""` with emojis / surrogate pairs
  const heart = "I❤️JS";
  console.log("Mistake 3 (.split('')):", heart.split(""));     // Splits ❤️ into broken pieces!
  console.log("Mistake 3 (Array.from):", Array.from(heart));   // ['I', '❤️', 'J', 'S']

  // Mistake 4: Calling `.join()` on a string or `.split()` on an array
  try {
    const str = "abc";
    str.join("-"); // WRONG: strings don't have `.join()`
  } catch (err) {
    console.log("Mistake 4 Caught Error:", err.name, "-", err.message);
  }
}

/*
  =============================================================================
  I. WHEN SHOULD I USE IT?
  =============================================================================
  - Use `.split(sep)` when breaking delimited data (CSV, query strings, paths,
    tags, words) into an array for iteration or filtering.
  - Use `.split(/\s+/)` (after `.trim()`) when splitting user-entered words where
    multiple spaces or tabs may exist.
  - Use `.join(sep)` to combine an array of strings cleanly without trailing
    separator bugs (way cleaner than concatenating `item + ", "` in a loop!).
  - Use `[...str]` or `Array.from(str)` instead of `str.split("")` when the
    string might contain emojis or non-ASCII Unicode characters.
*/

/*
  =============================================================================
  J. IMPORTANT INTERVIEW POINTS
  =============================================================================
  1. "What does `'a,,b,'.split(',')` return?"
     -> `['a', '', 'b', '']`! Trailing and consecutive separators produce empty
        strings `""` in the result array.
  2. "What does `''.split(',')` vs `''.split('')` return?"
     -> `''.split(',')` returns `['']` (an array with ONE empty string!).
        `''.split('')` returns `[]` (an empty array of length 0!). Classic gotcha!
  3. "How does `arr.join()` handle `null` and `undefined` items?"
     -> Both `null` and `undefined` are converted to empty strings `""` (not `"null"`
        or `"undefined"`!): `[1, null, undefined, 2].join("-")` -> `"1---2"`.
  4. "How do you split `"key=a=b"` on ONLY the first `=` without losing `=b`?"
     -> Careful! `"key=a=b".split("=", 2)` returns `["key", "a"]` and DROPS `=b`!
        Instead, use `indexOf("=")` + `slice()`, or a regex/rest trick.
*/

/*
  =============================================================================
  K. QUICK REVISION
  =============================================================================
  - `str.split(sep)` converts String -> Array; `arr.join(sep)` converts Array -> String.
  - `arr.join()` without arguments joins with `","`, NOT `""`.
  - Use `str.trim().split(/\s+/)` to handle multiple spaces cleanly.
  - `''.split('')` is `[]`, whereas `''.split(',')` is `['']`.
  - Use `[...str]` instead of `str.split("")` when strings may contain emojis.
*/

/*
  =============================================================================
  L. PRACTICE QUESTIONS
  =============================================================================
  Q1. Write a function `normalizeSpaces(sentence)` that turns
      `"   React   and    Next.js   "` into `"React and Next.js"`.
      Hint: Chain `.trim()`, `.split(/\s+/)`, and `.join(" ")`.

  Q2. Write a function `extractFileExtension(filename)` that returns `"png"` for
      `"avatar.profile.png"` and `""` if there is no dot (`"README"`).
      Hint: If `filename.includes(".")`, `.split(".")` and take the last element!

  Q3. Given `const tags = ["js", null, "node", undefined, "react"]`, what does
      `tags.filter(Boolean).join(", ")` return vs `tags.join(", ")`?
      Expected: `"js, node, react"` vs `"js, , node, , react"`.
*/

// =============================================================================
// RUN ALL EXAMPLES
// =============================================================================
basicSplitAndJoin();
realWorldCsvAndBreadcrumbs();
commonMistakesDemo();
