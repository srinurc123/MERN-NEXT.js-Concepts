// ============================================================
// REACT INTERVIEW PREPARATION: 07 - Custom Hooks & Architecture
// ============================================================

/*
Q1. What is a Custom Hook and does it share state between components?
- Difficulty: Easy / Medium
- What interviewer expects: Reusable `use*` function sharing LOGIC, NOT state.
- Common Mistake: Saying "calling `useCart()` in two components shares the cart items!" (Only Context/global store shares state; a custom hook gives each caller separate state!).
- Speakable Answer: "A custom hook is a JavaScript function starting with `use` that calls React hooks (`useState`, `useEffect`) to extract reusable stateful logic like `useDebounce` or `useFetch`. Two components calling the same custom hook do NOT share state—each gets its own independent state instance."
*/

/*
Q2. How do you avoid Prop Drilling without immediately jumping to Redux?
- Difficulty: Medium
- What interviewer expects: Component composition (`children` / JSX slots) first, then Context API.
- Speakable Answer: "Before adding Redux or even Context, I often solve prop drilling using Component Composition—passing ready-made JSX via `children` or slot props like `sidebar={<UserMenu user={user} />}` so intermediate layout wrappers don't forward props they don't use. For truly app-wide values like Auth or Theme, I use Context."
*/

/*
Q3. What is an Error Boundary and what errors does it NOT catch?
- Difficulty: Medium
- What interviewer expects: Catches render/lifecycle errors in children; does NOT catch `onClick` or async `fetch`/`setTimeout`.
- Speakable Answer: "An Error Boundary is a wrapper component that catches unexpected JavaScript errors thrown during rendering of its child tree and renders a fallback UI instead of crashing the whole page. It does NOT catch errors inside event handlers (`onClick`) or async callbacks (`fetch`, `setTimeout`)—those still need standard `try/catch`."
*/

/*
Q4. `<Link>` vs `<a>` in React Router / Next.js?
- Difficulty: Easy
- What interviewer expects: Client-side SPA transition vs full browser page reload.
- Speakable Answer: "`<Link>` performs client-side navigation using the History API—updating the URL and swapping only the changed route component without reloading the page or wiping React state. A regular `<a>` tag triggers a full HTTP reload, so we reserve it for external URLs."
*/
