// ============================================================
// REACT INTERVIEW PREP: 11 - Redux, React Router, Portals & API Integration
// ============================================================

/*
Q1. Compare Context API vs Redux / Redux Toolkit (RTK).
- Difficulty: Medium
- What interviewer expects: Built-in prop-drilling fix vs scalable state container with selectors & devtools.
- Approach: Define Context -> explain re-render limitation -> contrast RTK slices/selectors/Immer.
- Step-by-step: Context updates re-render every consumer calling `useContext`. RTK lets components subscribe to exact slices via `useSelector`, handles immutable updates cleanly via Immer inside `createSlice`, and supports async flows via `createAsyncThunk`.
- Common Mistake: Saying "Context can't hold functions" or "Redux is required in every React app."
- Short Interview Answer: "Context API is built into React and great for low-frequency data like Auth or Theme, but every `useContext` consumer re-renders when the Provider value changes. Redux Toolkit is better for complex, frequently updating global client state—giving us slices, Immer-powered immutable updates, `useSelector` re-render optimization, and DevTools."
*/

/*
Q2. What is a React Portal and how does event bubbling behave inside it?
- Difficulty: Medium
- What interviewer expects: `createPortal(jsx, domNode)` + React tree bubbling (NOT DOM tree bubbling!).
- Short Interview Answer: "`createPortal` renders a component's DOM markup into an outside container like `document.body`—solving CSS `overflow: hidden` and `z-index` clipping for modals and tooltips—while keeping it in the same React tree so Context and event bubbling to React parents still work."
*/

/*
Q3. Compare `fetch` vs `axios`, and `PUT` vs `PATCH`.
- Difficulty: Easy / Medium
- What interviewer expects: `res.ok` + manual `res.json()` in `fetch` vs auto-JSON/rejects in `axios`; full replace (`PUT`) vs partial update (`PATCH`).
- Short Interview Answer: "`fetch` is built-in with zero bundle size, but it doesn't reject on HTTP 404/500 (we must check `res.ok`) and requires `await res.json()`. `axios` auto-parses JSON, rejects on 4xx/5xx, and supports baseURL/interceptors out of the box. For updates, `PUT` replaces the whole resource while `PATCH` updates only specified fields."
*/

/*
Q4. In React Router, what are `<Outlet />`, `useParams()`, `useNavigate()`, and `<Navigate replace />`?
- Difficulty: Easy / Medium
- Short Interview Answer: "`<Outlet />` renders nested child routes inside a parent layout. `useParams()` reads dynamic URL segments like `:id`. `useNavigate()` redirects programmatically after actions like form submission, and `<Navigate to='/login' replace />` replaces history so pressing Back doesn't trap the user."
*/

/*
Q5. Why are `<input type="file">` inputs always uncontrolled in React?
- Difficulty: Easy
- Short Interview Answer: "For browser security, JavaScript cannot programmatically set the path/value of a file input. We read `e.target.files[0]` on change, optionally preview with `URL.createObjectURL` (cleaned up via `URL.revokeObjectURL`), and upload via `FormData`."
*/

/*
Q6. What changed in React 19 for `ref`, `useActionState`, `useFormStatus`, and React Compiler?
- Difficulty: Easy / Medium
- Short Interview Answer: "In React 19, function components accept `ref` directly as a prop without `forwardRef`. `useActionState` tracks async form action results + `isPending`, `useFormStatus()` (from `react-dom`) lets nested submit buttons read parent form pending state, and React Compiler can auto-memoize renders when enabled."
*/

/*
Q7. How do you test React components with React Testing Library (RTL)?
- Difficulty: Easy / Medium
- Short Interview Answer: "RTL encourages testing from the user's perspective rather than implementation details: `render(<Comp />)`, query elements by accessible roles (`screen.getByRole('button', { name: /save/i })`), simulate real clicks/typing with `userEvent`, mock `fetch`/MSW, and wait for async UI via `await screen.findByText(...)`."
*/
