/*
================================================================================
A. CONCEPT NAME: Object Creation, Properties and Methods
================================================================================

B. WHAT IS IT?
An object in JavaScript is a container that stores related data and behavior
together as key-value pairs.
- A "key" (also called a property name) is a string (or Symbol) that acts as a
  label, like "name" or "age".
- A "value" can be anything: a number, string, boolean, array, another object,
  or even a function.
- A "property" is a key-value pair that holds data (e.g., brand: "Toyota").
- A "method" is simply a property whose value is a function (an action the
  object can perform, e.g., startEngine() { ... }).
- The `delete` operator removes an own property from an object completely.
- `'key' in obj` checks if a key exists on the object OR anywhere up its
  prototype chain (inherited properties from Object.prototype).
- `Object.hasOwn(obj, 'key')` (introduced in ES2022) checks ONLY whether the
  object itself directly owns that property, ignoring inherited properties.

C. WHY DO WE NEED IT?
Without objects, describing a single user would require dozens of separate
variables (`userName`, `userEmail`, `userRole`, `userIsActive`), which quickly
becomes messy when you have 100 users.
Objects group related data and actions into one clean unit.

Real project usage:
- React: Component props (`props`), state objects (`const [user, setUser] = useState({...})`),
  and inline style objects.
- Next.js: Page `metadata` exports, `params` / `searchParams`, and API JSON
  request/response bodies.
- Node.js: Request (`req`) and response (`res`) objects in Express, database
  records from MongoDB/PostgreSQL, and configuration objects.

D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
Think of a Smartphone sitting on your desk:
- Its Properties (facts/data about it) are:
  brand = "Pixel", storageGB = 128, batteryPercent = 85, isLocked = true
- Its Methods (actions it can perform) are:
  unlock(), takePhoto(), charge()
- If you remove its SIM tray, that's like using `delete phone.simCarrier`.
- Checking `"brand" in phone` is like asking "Does this phone have a brand,
  either built-in or inherited from the generic Phone blueprint?"
- Checking `Object.hasOwn(phone, "brand")` is like asking "Does THIS specific
  phone directly have its own `brand` sticker on it?"

E. SYNTAX
--------------------------------------------------------------------------------
// 1. Object Literal (most common way to create an object)
const user = {
  name: "Aarav",            // Data property
  age: 25,                  // Data property
  greet() {                 // Method shorthand (ES6+)
    return `Hi, I am ${this.name}`;
  },
};

// 2. Property Shorthand (when variable name === key name)
const role = "admin";
const account = { role };   // Same as { role: role }

// 3. Adding, Updating, and Deleting properties
user.city = "Bengaluru";    // Add new property
user.age = 26;              // Update existing property
delete user.city;           // Remove property

// 4. Checking if a property exists
"name" in user;                 // true (checks own + prototype chain)
"toString" in user;             // true (inherited from Object.prototype!)
Object.hasOwn(user, "name");    // true (own property only)
Object.hasOwn(user, "toString");// false (not directly on `user`)
--------------------------------------------------------------------------------
*/

// ============================================================================
// F. EXAMPLES
// ============================================================================

// Example 1 (Beginner-friendly): Modeling a Car with properties, methods,
// `delete`, `'key' in obj`, and `Object.hasOwn`.
function basicCarObjectExample() {
  console.log("--- Example 1: Basic Car Object ---");

  const mileageUnit = "km";

  // Creating an object using object literal syntax {}
  const car = {
    brand: "Honda",
    model: "Civic",
    year: 2023,
    mileage: 12000,
    mileageUnit, // Shorthand property: same as mileageUnit: mileageUnit
    isRunning: false,

    // Method using ES6 method shorthand; `this` refers to `car` when called as car.start()
    start() {
      this.isRunning = true;
      return `${this.brand} ${this.model} started!`;
    },

    getSummary() {
      return `${this.year} ${this.brand} ${this.model} (${this.mileage} ${this.mileageUnit})`;
    },
  };

  console.log("Summary:", car.getSummary());
  console.log("Start action:", car.start());
  console.log("Is running now?", car.isRunning);

  // Adding a new property dynamically
  car.color = "Silver";
  console.log("Added color:", car.color);

  // Deleting a property using `delete`
  const wasDeleted = delete car.color;
  console.log("Deleted color?", wasDeleted, "| car.color:", car.color);

  // Comparing `'key' in obj` vs `Object.hasOwn(obj, 'key')`
  console.log("'brand' in car:", "brand" in car);
  console.log("Object.hasOwn(car, 'brand'):", Object.hasOwn(car, "brand"));

  // `toString` is NOT defined by us, it is inherited from Object.prototype
  console.log("'toString' in car:", "toString" in car);
  console.log("Object.hasOwn(car, 'toString'):", Object.hasOwn(car, "toString"));
}

// Example 2 (Practical real-world): Node.js / API User Response Sanitizer &
// Safe Property Lookup on null-prototype objects.
function apiUserSanitizerExample() {
  console.log("\n--- Example 2: API User Sanitizer & Safe Lookup ---");

  // Imagine a user record fetched from a database in a Node.js API route
  const dbUser = {
    id: "usr_101",
    name: "Priya Sharma",
    email: "priya@example.com",
    passwordHash: "$2b$10$secretHashValue",
    role: "editor",
    getDisplayBadge() {
      return `${this.name} (${this.role.toUpperCase()})`;
    },
  };

  console.log("Badge:", dbUser.getDisplayBadge());

  // Make a shallow copy before deleting sensitive fields so we don't mutate dbUser
  const publicUser = { ...dbUser };
  delete publicUser.passwordHash;
  delete publicUser.getDisplayBadge; // Remove method before JSON serialization if needed

  console.log("Has passwordHash after delete?", Object.hasOwn(publicUser, "passwordHash"));
  console.log("Sanitized publicUser:", publicUser);

  // Real-world edge case: objects created with Object.create(null) have NO prototype.
  // Frameworks like Express/Fastify sometimes use null-prototype objects for req.query
  // or parsed headers to prevent prototype pollution.
  const safeQueryParams = Object.create(null);
  safeQueryParams.page = "2";
  safeQueryParams.sort = "asc";

  // Why `Object.hasOwn` is superior to `obj.hasOwnProperty`:
  // safeQueryParams.hasOwnProperty("page") would CRASH because it has no prototype!
  // Object.hasOwn works safely on ANY object.
  console.log("Query has 'page'?", Object.hasOwn(safeQueryParams, "page"));
  console.log("Query has 'constructor'?", "constructor" in safeQueryParams);
  console.log("dbUser has 'constructor' via `in`?", "constructor" in dbUser);
  console.log("dbUser has own 'constructor'?", Object.hasOwn(dbUser, "constructor"));
}

// ============================================================================
// G. STEP-BY-STEP EXECUTION (Tracing Example 1)
// ============================================================================
/*
Let's trace `basicCarObjectExample()` line by line:
1. `const mileageUnit = "km";` stores `"km"` in a local variable.
2. `const car = { ... };` allocates a new object in heap memory with properties
   `brand`, `model`, `year`, `mileage`, `mileageUnit: "km"`, `isRunning: false`,
   and two methods `start` and `getSummary`.
3. `car.getSummary()` invokes `getSummary` with `this` bound to `car`, returning
   `"2023 Honda Civic (12000 km)"`.
4. `car.start()` sets `car.isRunning` from `false` to `true` and returns
   `"Honda Civic started!"`.
5. `car.color = "Silver";` adds a new own property `color` to `car`.
6. `delete car.color;` removes `color` from `car` and evaluates to `true`.
   Reading `car.color` now returns `undefined`.
7. `"brand" in car` -> `true` (found on `car`).
   `Object.hasOwn(car, "brand")` -> `true` (direct own property).
8. `"toString" in car` -> `true` (JS walks up to `Object.prototype` and finds it).
   `Object.hasOwn(car, "toString")` -> `false` (`toString` is inherited, not own).

Expected Output (when running `node object-creation-and-properties.js`):
--------------------------------------------------------------------------------
--- Example 1: Basic Car Object ---
Summary: 2023 Honda Civic (12000 km)
Start action: Honda Civic started!
Is running now? true
Added color: Silver
Deleted color? true | car.color: undefined
'brand' in car: true
Object.hasOwn(car, 'brand'): true
'toString' in car: true
Object.hasOwn(car, 'toString'): false

--- Example 2: API User Sanitizer & Safe Lookup ---
Badge: Priya Sharma (EDITOR)
Has passwordHash after delete? false
Sanitized publicUser: { id: 'usr_101', name: 'Priya Sharma', email: 'priya@example.com', role: 'editor' }
Query has 'page'? true
Query has 'constructor'? false
dbUser has 'constructor' via `in`? true
dbUser has own 'constructor'? false
--------------------------------------------------------------------------------
*/

// ============================================================================
// H. COMMON MISTAKES
// ============================================================================
function commonMistakesObjectCreation() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Using `in` to check user-supplied keys (prototype collision bug)
  const wordCounts = { hello: 2, world: 1 };
  const userWord = "constructor";
  // WRONG: `userWord in wordCounts` is true because `constructor` is on Object.prototype!
  console.log("Mistake 1 (WRONG `'constructor' in wordCounts`):", userWord in wordCounts);
  // CORRECT: Use Object.hasOwn()
  console.log("Mistake 1 (CORRECT `Object.hasOwn`):", Object.hasOwn(wordCounts, userWord));

  // Mistake 2: Calling `obj.hasOwnProperty()` directly on null-prototype or overridden objects
  const nullProtoObj = Object.create(null);
  nullProtoObj.token = "abc123";
  try {
    // WRONG: Crashes because Object.create(null) does not inherit hasOwnProperty
    nullProtoObj.hasOwnProperty("token");
  } catch (err) {
    console.log("Mistake 2 Error:", err.name, "-", err.message);
  }
  // CORRECT: Static helper Object.hasOwn works on all objects
  console.log("Mistake 2 (CORRECT `Object.hasOwn`):", Object.hasOwn(nullProtoObj, "token"));

  // Mistake 3: Using an arrow function as an object method expecting `this` to be the object
  const counter = {
    count: 10,
    // Arrow functions do NOT have their own `this`; they inherit outer `this`
    badIncrement: () => {
      return typeof this?.count; // `this` is NOT `counter`!
    },
    // Regular method syntax binds `this` to `counter` when called as counter.goodIncrement()
    goodIncrement() {
      this.count += 1;
      return this.count;
    },
  };
  console.log("Mistake 3 (Arrow `this.count` type):", counter.badIncrement());
  console.log("Mistake 3 (Regular method `goodIncrement`):", counter.goodIncrement());

  // Mistake 4: Thinking `const` makes an object immutable
  const settings = { theme: "light" };
  settings.theme = "dark"; // Allowed! `const` locks the variable binding, not the object contents.
  console.log("Mistake 4 (`const` object mutated):", settings.theme);
  try {
    // Note: in non-strict mode, mutating a frozen object fails silently; in strict mode it throws TypeError.
    const frozen = Object.freeze({ role: "guest" });
    (() => {
      "use strict";
      frozen.role = "admin";
    })();
  } catch (err) {
    console.log("Mistake 4 (Strict mode frozen Error):", err.name, "-", err.message);
  }
}

// ============================================================================
// I. WHEN SHOULD I USE IT?
// ============================================================================
/*
- Use object literals `{}` whenever you want to group named fields or create
  configuration, state, or entity records (user, product, API payload).
- Use `Object.hasOwn(obj, key)` whenever you need to verify if a property
  actually belongs to `obj` (especially with dynamic keys or external input).
- Use `'key' in obj` only when you intentionally want to check both own AND
  inherited prototype properties (or checking if a method exists on a class instance).
- Use `delete obj.key` sparingly (e.g., removing a sensitive field from a copy
  or deleting an entry from a dictionary/map). If you frequently add and delete
  many dynamic keys, prefer a `Map` for better performance and cleaner semantics.
- Prefer creating a new object without the unwanted key (e.g., destructuring
  with rest: `const { password, ...safeUser } = user;`) in React/immutable code.
*/

// ============================================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================================
/*
1. `Object.hasOwn(obj, key)` vs `obj.hasOwnProperty(key)` vs `'key' in obj`:
   - `'key' in obj`: Checks own properties + entire prototype chain.
   - `obj.hasOwnProperty(key)`: Checks own properties only, BUT fails if `obj`
     was created via `Object.create(null)` or if `obj` defines its own
     `hasOwnProperty: "hack"` property.
   - `Object.hasOwn(obj, key)` (ES2022): Checks own properties only AND works
     even on `Object.create(null)` or objects with overridden `hasOwnProperty`.
     Note: Both `Object.hasOwn` and `in` return `true` even if the property value
     is `undefined` (e.g., `{ a: undefined }`).
2. `const` with objects:
   - `const obj = { a: 1 }` prevents reassigning `obj = { b: 2 }`, NOT mutating
     `obj.a = 2`. To prevent mutations at the top level, use `Object.freeze(obj)`.
3. Property key coercion:
   - Every normal object key is converted to a string (unless it is a `Symbol`).
   - `{ 1: "one" }` and `{ "1": "one" }` refer to the exact same key `"1"`.
4. `delete` operator details:
   - `delete` removes a property from an object and returns `true` (even if the
     property didn't exist!), or `false` in non-strict mode if the property is
     non-configurable (throws `TypeError` in strict mode).
   - Never use `delete` on arrays (`delete arr[1]`)—it leaves an empty slot
     (`undefined` hole) without changing `arr.length`. Use `splice` or `filter`.
*/

// ============================================================================
// K. QUICK REVISION
// ============================================================================
/*
- Object literals `{ key: value }` store grouped data (properties) and
  functions (methods).
- Method shorthand `greet() {}` is cleaner than `greet: function() {}` and binds
  `this` to the calling object (unlike arrow functions).
- `delete obj.key` removes a property; in immutable/React code, prefer rest
  destructuring or shallow copies instead of mutating original objects.
- Always prefer `Object.hasOwn(obj, key)` over `'key' in obj` or
  `obj.hasOwnProperty(key)` when checking if an object owns a property.
*/

// ============================================================================
// L. PRACTICE QUESTIONS
// ============================================================================
/*
Question 1:
Create an object `bankAccount` with `owner: "Neha"`, `balance: 500`, and two
methods: `deposit(amount)` and `withdraw(amount)`.
- `withdraw(amount)` should refuse to withdraw if `amount > this.balance` and
  return `"Insufficient funds"`, otherwise subtract and return the new balance.
Hint: Use `this.balance` inside regular method shorthand functions.
Expected behavior:
- `bankAccount.deposit(200)` -> `700`
- `bankAccount.withdraw(1000)` -> `"Insufficient funds"`
- `bankAccount.withdraw(150)` -> `550`

Question 2:
Write a function `countValidKeys(obj, keysToCheck)` that takes an object `obj`
and an array of key strings `keysToCheck`, and returns how many of those keys
are OWN properties of `obj` (ignoring inherited prototype keys like `"toString"`
or `"valueOf"`).
Hint: Loop through `keysToCheck` and use `Object.hasOwn(obj, key)`.
Expected behavior:
- `countValidKeys({ a: 1, b: undefined }, ["a", "b", "toString", "c"])` -> `2`
  (because `"a"` and `"b"` are own properties, even though `b` is `undefined`,
  while `"toString"` is inherited and `"c"` does not exist).
*/

// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
basicCarObjectExample();
apiUserSanitizerExample();
commonMistakesObjectCreation();
