/*
================================================================================
A. CONCEPT NAME: Nested Objects
================================================================================

B. WHAT IS IT?
A nested object is an object stored as a property value inside another object
(for example, `user.address.city`). You can nest objects multiple levels deep to
model complex, hierarchical data.

"Immutability" means NEVER modifying the original object directly in place.
Instead, when updating a nested property (like in React state), you create new
object copies along the path you are changing so the original object stays
untouched.

C. WHY DO WE NEED IT?
Real-world data is rarely flat. Almost every JSON response from a backend API
and every state tree in a frontend app is nested:
- API responses: `response.data.user.subscription.plan`
- React / Next.js state: `settings.notifications.email.marketing`
- Node.js config files: `config.database.pool.maxConnections`

In React, you MUST update nested state immutably because React checks whether
the state object's memory reference changed (`prevState === nextState`). If you
mutate a nested field directly (`user.address.city = "Delhi"`), the outer `user`
reference stays the same, and React may skip re-rendering!

D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
Think of folders inside folders on your computer:
`Projects -> Website -> Images -> logo.png`
Each folder is an object, and the folders inside it are nested objects.
Now imagine you want to save a v2 of `Projects` where ONLY `logo.png` changes,
while keeping `Projects_v1` completely intact:
You create a new `Projects_v2` folder, a new `Website` folder inside it, and a
new `Images` folder with the updated `logo.png`—while untouched folders like
`Docs` can simply be shared without copying. That is how immutable nested
updates work!

E. SYNTAX
--------------------------------------------------------------------------------
// 1. Defining a nested object
const user = {
  name: "Meera",
  address: {
    city: "Pune",
    pin: "411001",
  },
};

// 2. Reading nested properties
user.address.city; // "Pune"

// 3. Updating a nested property IMMUTABLY (spread at every changed level)
const updatedUser = {
  ...user,
  address: {
    ...user.address,
    city: "Hyderabad",
  },
};

// 4. Deep cloning an entire nested object (modern JS / Node 17+)
const deepCopy = structuredClone(user);
--------------------------------------------------------------------------------
*/

// ============================================================================
// F. EXAMPLES
// ============================================================================

// Example 1 (Beginner-friendly): Reading and immutably updating a nested student
// profile without mutating the original object.
function basicNestedProfileExample() {
  console.log("--- Example 1: Basic Nested Object & Immutable Update ---");

  const student = {
    name: "Karan",
    contact: {
      email: "karan@school.edu",
      phone: "9876543210",
    },
    grades: {
      math: 92,
      science: 88,
    },
  };

  // Reading nested values by chaining dot notation
  console.log("Email:", student.contact.email);
  console.log("Math grade:", student.grades.math);

  // Immutable update: we want to change `grades.math` to 95
  // Notice we spread `...student` AND spread `...student.grades`
  const updatedStudent = {
    ...student,
    grades: {
      ...student.grades,
      math: 95,
    },
  };

  console.log("Original math grade (unchanged):", student.grades.math);
  console.log("Updated math grade:", updatedStudent.grades.math);
  console.log("Updated science grade (preserved):", updatedStudent.grades.science);
}

// Example 2 (Practical real-world): Modeling an API response and performing
// React-style immutable nested state updates + structural sharing + structuredClone.
function reactApiAndStateUpdateExample() {
  console.log("\n--- Example 2: API Response & React Immutable State Update ---");

  // Typical JSON shape returned by a GET /api/me endpoint
  const apiResponse = {
    status: "success",
    data: {
      user: {
        id: "u_42",
        name: "Divya Nair",
        preferences: {
          theme: "light",
          notifications: {
            email: true,
            sms: false,
          },
        },
        billing: {
          plan: "pro",
          currency: "INR",
        },
      },
    },
  };

  // Suppose React state holds `apiResponse.data.user`
  const currentUserState = apiResponse.data.user;

  // Task: Toggle `preferences.notifications.sms` to `true` immutably
  // (like inside `setUser((prev) => ({ ... }))`)
  const nextUserState = {
    ...currentUserState,
    preferences: {
      ...currentUserState.preferences,
      notifications: {
        ...currentUserState.preferences.notifications,
        sms: true,
      },
    },
  };

  console.log("Old SMS setting:", currentUserState.preferences.notifications.sms);
  console.log("New SMS setting:", nextUserState.preferences.notifications.sms);
  console.log("New Email setting (kept):", nextUserState.preferences.notifications.email);

  // Reference checks (how React detects changes):
  console.log("Root reference changed?", currentUserState !== nextUserState);
  console.log("Preferences reference changed?", currentUserState.preferences !== nextUserState.preferences);
  // Structural sharing: `billing` wasn't modified, so its reference is reused!
  console.log("Untouched billing reused?", currentUserState.billing === nextUserState.billing);

  // When you need a completely independent deep copy (e.g., an editable draft form):
  const draftClone = structuredClone(currentUserState);
  draftClone.preferences.notifications.email = false;
  console.log("Original email after draftClone edit:", currentUserState.preferences.notifications.email);
  console.log("Draft email:", draftClone.preferences.notifications.email);
}

// ============================================================================
// G. STEP-BY-STEP EXECUTION (Tracing Example 1)
// ============================================================================
/*
Let's trace `basicNestedProfileExample()`:
1. `student` is created in memory. `student.contact` and `student.grades` are
   separate nested objects whose memory references are stored on `student`.
2. `student.contact.email` resolves `student.contact` first, then reads `.email` -> `"karan@school.edu"`.
3. `student.grades.math` resolves `student.grades`, then reads `.math` -> `92`.
4. To create `updatedStudent`:
   a) `{ ...student, ... }` creates a brand-new outer object copying `name`,
      `contact` (reference), and `grades` (temporarily).
   b) `grades: { ...student.grades, math: 95 }` creates a brand-new `grades`
      object copying `math: 92` and `science: 88`, then overrides `math` with `95`,
      and assigns this new `grades` object to `updatedStudent.grades`.
5. `student.grades` and `updatedStudent.grades` are now two different objects in
   memory! So `student.grades.math` stays `92`, while `updatedStudent.grades.math` is `95`.

Expected Output (when running `node nested-objects.js`):
--------------------------------------------------------------------------------
--- Example 1: Basic Nested Object & Immutable Update ---
Email: karan@school.edu
Math grade: 92
Original math grade (unchanged): 92
Updated math grade: 95
Updated science grade (preserved): 88

--- Example 2: API Response & React Immutable State Update ---
Old SMS setting: false
New SMS setting: true
New Email setting (kept): true
Root reference changed? true
Preferences reference changed? true
Untouched billing reused? true
Original email after draftClone edit: true
Draft email: false
--------------------------------------------------------------------------------
*/

// ============================================================================
// H. COMMON MISTAKES
// ============================================================================
function commonMistakesNestedObjects() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Shallow copy trap (mutating a nested object after `{ ...obj }`)
  const original = {
    name: "Vikram",
    address: { city: "Chennai", zip: "600001" },
  };
  const shallowCopy = { ...original };
  // WRONG: `shallowCopy.address` still points to the EXACT SAME object as `original.address`!
  shallowCopy.address.city = "Kochi";
  console.log("Mistake 1 (Original was mutated too!):", original.address.city);

  // Mistake 2: Forgetting to spread sibling properties inside the nested level
  const settings = {
    user: "Tina",
    theme: { mode: "dark", fontSize: 16 },
  };
  // WRONG: Forgot `...settings.theme`, so `fontSize` gets wiped out!
  const brokenUpdate = {
    ...settings,
    theme: { mode: "light" },
  };
  console.log("Mistake 2 (`fontSize` lost!):", brokenUpdate.theme);

  // Mistake 3: Accessing a deep property when an intermediate object is undefined
  const apiUser = { id: 1 }; // `profile` is missing!
  try {
    // Crashes: Cannot read properties of undefined (reading 'avatarUrl')
    console.log(apiUser.profile.avatarUrl);
  } catch (err) {
    console.log("Mistake 3 Error:", err.name, "-", err.message);
  }
}

// ============================================================================
// I. WHEN SHOULD I USE IT?
// ============================================================================
/*
- Use nested objects to organize logically grouped sub-data (like `user.address`,
  `order.shipping`, `config.db`) instead of polluting the top level with dozens
  of prefixed keys (`shippingStreet`, `shippingCity`, `shippingZip`).
- Use multi-level spread `{ ...obj, nested: { ...obj.nested, key: val } }` for
  React/Redux state updates (keeps untouched branches shared and preserves
  immutability).
- Use `structuredClone(obj)` when you need a full deep copy (for example,
  cloning a complex draft object before editing, or in tests).
- Avoid nesting too deeply (5+ levels) when designing your own schemas—if a
  nested update gets hard to read, consider flattening state or normalizing it
  by ID.
*/

// ============================================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================================
/*
1. Shallow Copy vs Deep Copy:
   - `{ ...obj }` and `Object.assign({}, obj)` only copy the TOP-LEVEL keys.
     Nested objects are still shared by reference!
   - `structuredClone(obj)` creates a true deep copy (handles nested objects,
     arrays, `Date`, `Map`, `Set`, and circular references), though it cannot
     clone functions or DOM nodes.
   - Legacy `JSON.parse(JSON.stringify(obj))` drops `undefined`, functions, and
     Symbols, turns `Date` into strings, and throws on circular references.
2. Why React requires immutable nested updates:
   - React uses shallow reference comparison (`Object.is`) on state and props.
     Mutating `state.nested.count++` keeps the same `state` reference, so React
     thinks nothing changed and skips re-rendering (or causes stale UI bugs).
3. Structural Sharing:
   - When you copy only the path from the root down to the modified nested
     object using spread syntax, untouched sibling objects (like `billing` in
     Example 2) keep the same reference. This saves memory AND allows `React.memo`
     components receiving `user.billing` to skip unnecessary re-renders!
*/

// ============================================================================
// K. QUICK REVISION
// ============================================================================
/*
- Nested objects store objects inside objects (`user.address.city`).
- `{ ...obj }` is a SHALLOW copy—mutating `copy.nested.x` mutates `obj.nested.x`.
- For React-safe immutable updates, spread every level on the path being changed.
- Use `structuredClone(obj)` when you need a full deep copy (without functions).
- Always guard against missing intermediate objects (e.g., with optional chaining `?.`).
*/

// ============================================================================
// L. PRACTICE QUESTIONS
// ============================================================================
/*
Question 1:
Given:
  const appConfig = {
    appName: "ShopFast",
    features: { darkMode: false, betaCheckout: false },
  };
Create `nextConfig` where `betaCheckout` is `true`, WITHOUT modifying `appConfig`.
Verify that `appConfig.features.betaCheckout` is still `false`.
Hint: Spread both `appConfig` and `appConfig.features`.
Expected behavior: `appConfig.features.betaCheckout === false` and
`nextConfig.features.betaCheckout === true`.

Question 2:
Why does `const copy = { ...user }; copy.profile.bio = "New";` change `user.profile.bio`
too? How would you fix it so `user` stays completely unchanged?
Hint: Think about what `{ ...user }` actually copies for `user.profile`.
Expected behavior: Explain shallow reference copying, and fix by spreading
`profile: { ...user.profile, bio: "New" }` (or using `structuredClone`).
*/

// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================
basicNestedProfileExample();
reactApiAndStateUpdateExample();
commonMistakesNestedObjects();
