// ============================================================
// NEXT.JS INTERVIEW PREP: 05 - Route Handlers & Server Actions
// ============================================================

/*
Q1. What are Route Handlers (`route.js`) and how do they differ from Server Actions?
- Difficulty: Easy / Medium
- Short Interview Answer: "Route Handlers (`app/api/.../route.js`) are custom HTTP endpoints exporting `GET`, `POST`, `PATCH`, `DELETE` using Web `Request`/`Response`—ideal for webhooks, mobile apps, and REST endpoints. Server Actions (`'use server'`) are `POST`-only server functions invoked directly from React forms/buttons, integrating with `useActionState`, `revalidatePath`, and `updateTag`."
*/

/*
Q2. Why can't `page.js` and `route.js` exist in the same folder?
- Difficulty: Easy
- Short Interview Answer: "Both map to the exact same URL segment—`page.js` serves HTML UI while `route.js` handles raw HTTP responses—so putting both in one folder creates a routing conflict. Put API routes in `app/api/.../route.js`."
*/

/*
Q3. What security checks MUST you write inside every Server Action?
- Difficulty: Medium
- Short Interview Answer: "Because Server Actions are reachable via direct `POST` requests (not only your UI), every Server Action must verify authentication (`session`), authorization/ownership, and validate inputs on the server—never trusting hidden form fields like `userId`."
*/

/*
Q4. How do you show loading state and validation errors with Server Actions?
- Difficulty: Medium
- Short Interview Answer: "Use React 19's `useActionState(actionFn, initialState)` in a Client Component, which provides `[state, formAction, isPending]`. Return `{ error: '...' }` from the Server Action instead of throwing for validation errors so the form stays mounted and renders messages inline."
*/
