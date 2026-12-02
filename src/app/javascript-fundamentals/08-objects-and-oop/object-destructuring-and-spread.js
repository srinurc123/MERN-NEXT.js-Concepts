// ============================================================
// A. CONCEPT NAME: Object Destructuring, Spread (...), and Copying
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
1. Object Destructuring: Extract properties into variables by **key name**
   (`const { name, age } = user`). Supports renaming, defaults, nesting, and `...rest`.
2. Object Spread (`{ ...obj }`): Copies own enumerable properties into a new object —
   later properties overwrite earlier ones!
3. Reference vs Shallow Copy vs Deep Copy:
   - `const b = a`: Same reference (mutating `b.x` mutates `a.x`!).
   - `{ ...a }` / `Object.assign({}, a)`: **Shallow copy** (nested objects still shared).
   - `structuredClone(a)`: **Deep copy** (nested objects cloned independently).
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Unpack React props (`function Button({ label, disabled = false })`) cleanly.
- Immutably update state objects (`setUser({ ...user, name: "New" })`).
- Pick/omit fields cleanly with rest (`const { password, ...safeUser } = user`).
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
- Destructuring = Picking labeled items out of a toolbox by name (`{ hammer, tape }`)
  regardless of order.
- `{ password, ...safeUser } = user` = Removing a confidential page from a folder
  and keeping the rest in `safeUser`.
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
const { name: userName, role = "guest" } = user;      // rename + default
const { address: { city } } = user;                   // nested destructuring
const { password, ...publicUser } = user;             // omit `password` with rest

const updated = { ...user, role: "admin" };           // shallow clone + override
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Destructuring, renaming, defaults, and omitting a field
console.log("--- Example 1 ---");
const apiUser = {
  id: 1,
  name: "Riya",
  password: "secret",
  address: { city: "Pune" },
};

const {
  name: fullName,               // rename `name` -> `fullName`
  plan = "free",                // default (missing in apiUser)
  address: { city },            // nested destructuring (`address` itself is NOT a variable!)
  password,                     // extracted so `safeUser` excludes it
  ...safeUser                   // collects remaining own enumerable props
} = apiUser;

console.log("fullName:", fullName, "| plan:", plan, "| city:", city);
console.log("safeUser (no password):", safeUser);

// Example 2 (Practical): Spread override order + Shallow vs Deep copy
console.log("\n--- Example 2 ---");
const defaults = { theme: "light", pageSize: 10 };
const userPrefs = { theme: "dark" };
const finalConfig = { ...defaults, ...userPrefs }; // right-most key wins!
console.log("Merged config:", finalConfig);

const state = { user: { name: "Ali" }, count: 1 };
const shallowCopy = { ...state };
shallowCopy.user.name = "Changed"; // affects `state.user.name` too!
console.log("Shallow trap -> state.user.name:", state.user.name);

const deepCopy = structuredClone(state);
deepCopy.user.name = "Isolated";
console.log("Deep clone -> state:", state.user.name, "| deep:", deepCopy.user.name);

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Example 1)
// ============================================================
1. Looks up `apiUser.name` -> binds to `fullName` (`"Riya"`).
2. Looks up `apiUser.plan` (`undefined`) -> uses default `"free"`.
3. Enters `apiUser.address` -> extracts `city` (`"Pune"`).
4. Extracts `password` (`"secret"`), and `...safeUser` gets remaining `{ id, name, address }`.

Expected Output:
--- Example 1 ---
fullName: Riya | plan: free | city: Pune
safeUser (no password): { id: 1, name: 'Riya', address: { city: 'Pune' } }

--- Example 2 ---
Merged config: { theme: 'dark', pageSize: 10 }
Shallow trap -> state.user.name: Changed
Deep clone -> state: Changed | deep: Isolated
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Assuming `address` is created as a variable during nested `{ address: { city } }`
try {
  // `address` was only a path, NOT a bound variable!
  console.log(address);
} catch (err) {
  console.log("Mistake 1 (nested path not bound):", err.message);
}

// 2. Putting spread BEFORE defaults -> overrides don't work!
const broken = { theme: "dark", ...defaults }; // `defaults.theme` overwrites `"dark"`!
console.log("Mistake 2 (wrong spread order):", broken); // theme: "light"!

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Destructuring: Function params, API response unpacking, omitting keys (`{ secret, ...rest }`).
- `{ ...obj }`: Shallow merges and top-level immutable updates.
- `structuredClone(obj)`: Deep cloning nested state before heavy edits.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. `{ ...obj }` and `Object.assign({}, obj)` are **shallow** copies (and copy only own enumerable keys).
2. `JSON.parse(JSON.stringify(obj))` deep-copy trap: drops `undefined`, functions, `Symbol`s, converts `Date` to string, and crashes on circular references! Prefer `structuredClone(obj)`.
3. In `{ a: b } = obj`, `b` is the NEW variable name and `a` is the property key (many juniors confuse this!).
4. Destructuring `null` or `undefined` throws `TypeError` — guard with `const { a } = maybeNull || {}`.
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- Object destructuring matches by **key name** (`{ key: alias = default }`).
- `{ ...a, ...b }` merges left-to-right (later keys overwrite earlier ones).
- `{ ...obj }` is shallow; `structuredClone(obj)` is deep.
- Use `{ omittedKey, ...rest } = obj` to cleanly exclude properties.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Extract `email` as `userEmail` (default `"none"`) from `{ id: 5 }` in one line.
    Hint: `const { email: userEmail = "none" } = { id: 5 };`.

Q2. Update `city` inside `const person = { name: "Sam", addr: { city: "LA" } }` immutably
    using spread so `person.addr.city` stays `"LA"`.
    Hint: `const updated = { ...person, addr: { ...person.addr, city: "NYC" } };`.
*/
